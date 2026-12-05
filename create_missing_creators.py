#!/usr/bin/env python3
"""Создаёт недостающие карточки авторов из поля creator в заметках-источниках."""

from __future__ import annotations

import argparse
import sys
from collections import defaultdict
from pathlib import Path


CREATOR_TYPES = {
    'source/article/paper': 'creator/researcher',
    'source/video/recording': 'creator/contentmaker',
}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dry-run', action='store_true', help='Показать изменения без записи заметок.')
    args = parser.parse_args()
    root = Path.cwd()
    engine_dir = root / '.claude' / '_engine'
    if not (engine_dir / 'vault.py').is_file():
        print('Запустите скрипт из корня хранилища с установленным ядром .claude/_engine.', file=sys.stderr)
        return 1

    sys.dont_write_bytecode = True
    sys.path.insert(0, str(engine_dir))
    from engine.links import is_wikilink, link_name, link_target
    from engine.validate import Engine
    from engine.vault import Vault, tags_of
    from engine.write import WriteError, Writer

    try:
        vault = Vault(str(root), use_cache=not args.dry_run)
        engine = Engine(vault)
        writer = Writer(engine)
        creator_schema = engine.schemas.for_type('creator')
        source_schema = engine.schemas.for_type('source')
        if not creator_schema or not creator_schema.enforce_folder or not source_schema or not source_schema.enforce_folder:
            raise ValueError('В хранилище отсутствует манифест Creator или Source с папкой назначения.')
        category_source = creator_schema.fields['category']['source']
        allowed = engine.sources.resolve(category_source, {})
        if not allowed.resolved:
            raise ValueError('Ядро не смогло определить допустимые категории авторов.')
    except (OSError, ValueError, KeyError) as error:
        print(error, file=sys.stderr)
        return 1

    creator_folder = creator_schema.enforce_folder.rstrip('/') + '/'
    source_folder = source_schema.enforce_folder.rstrip('/') + '/'
    category_names = sorted(allowed.values, key=str.casefold)
    creator_types = {}
    for tag in engine.schemas.type_tags():
        if tag.startswith('creator/'):
            schema = engine.schemas.for_type(tag)
            if schema and schema.enforce_folder == creator_schema.enforce_folder:
                creator_types[tag] = schema.name

    def category_links(values):
        return [value for value in as_list(values) if is_wikilink(value)
                and link_name(value) in allowed.values and vault.resolve_link(value)]

    def linked_categories(links):
        for link in as_list(links):
            target = vault.resolve_link(link) if is_wikilink(link) else None
            if target:
                yield from category_links(vault.frontmatter_of(target).get('category'))

    authors = defaultdict(list)
    type_hints = defaultdict(set)
    source_updates = {}
    affected_sources = {}
    problems = []
    for path in vault.notes():
        if not path.startswith(source_folder):
            continue
        props = vault.frontmatter_of(path)
        tags = tags_of(props)
        if not any(tag == 'source' or tag.startswith('source/') for tag in tags) or 'mark/log' in tags:
            continue

        targets = list(dict.fromkeys(link_target(link) for link in as_list(props.get('creator'))
                                     if is_wikilink(link)))
        targets = [target for target in targets if target.startswith(creator_folder)
                   and target[len(creator_folder):] and '/' not in target[len(creator_folder):]]
        if not targets:
            continue

        missing = [target for target in targets if vault.resolve_link(target) is None]
        current = props.get('category')
        categories = category_links(current)
        if not current:
            # Follow the source manifest: inherit from its place or a linked creator.
            inherited = (list(linked_categories(props.get('meta')))
                         or list(linked_categories(props.get('problem')))
                         or list(linked_categories(as_list(props.get('creator')))))
            categories = list(dict.fromkeys(inherited))
            if not categories and missing and category_names:
                chosen = choose_option(
                    f'Выберите категорию для {path}.',
                    {name: name for name in category_names},
                    args.dry_run,
                )
                if chosen:
                    categories = [f'[[{chosen}]]']
            if categories:
                source_updates[path] = categories

        if not categories:
            problems.append(f'{path} — укажите допустимую категорию и повторите запуск.')
            continue
        affected_sources[path] = targets
        suggested_types = {CREATOR_TYPES[tag] for tag in tags if tag in CREATOR_TYPES}
        for target in missing:
            authors[target].extend(categories)
            type_hints[target].update(suggested_types)

    created = 0
    for target, values in authors.items():
        title = target[len(creator_folder):]
        if vault.resolve_link(target):
            continue
        hints = type_hints[target] & creator_types.keys()
        if len(hints) == 1:
            creator_type = next(iter(hints))
        else:
            creator_type = choose_option(f'Выберите тип карточки для {title}.', creator_types, args.dry_run)
        if not creator_type:
            problems.append(f'{target} — требуется выбрать тип карточки.')
            continue
        try:
            result = writer.new(
                creator_type, title,
                {'aliases': [], 'category': list(dict.fromkeys(values))},
                dry_run=args.dry_run,
            )
        except (OSError, WriteError) as error:
            problems.append(format_error(target, error))
            continue
        print(f'{"Будет создана" if args.dry_run else "Создана"} {result.path} ({creator_type})')
        created += 1

    for path, categories in source_updates.items():
        if args.dry_run:
            print(f'Будет заполнена category в {path} — {", ".join(categories)}')
            continue
        try:
            if vault.read_note(path).frontmatter.get('category'):
                continue
            writer.change(path, set_values={'category': categories})
            print(f'Заполнена category в {path} — {", ".join(categories)}')
        except (OSError, WriteError) as error:
            problems.append(format_error(path, error))

    if not args.dry_run:
        for path, targets in affected_sources.items():
            source = vault.frontmatter_of(path)
            schema = engine.schemas.for_note(path, source)
            field = schema.fields.get('creator', {}) if schema else {}
            permitted = engine.sources.resolve(field.get('source'), source)
            for target in targets:
                if not vault.resolve_link(target):
                    problems.append(f'{path} → [[{target}]] — карточка отсутствует.')
                elif permitted.resolved and link_name(target) not in permitted.values:
                    problems.append(f'{path} → [[{target}]] — проверьте тег creator и общую category.')

    print(f'\nК созданию: {created}.' if args.dry_run else f'\nСоздано карточек: {created}.')
    for problem in problems:
        print(problem, file=sys.stderr)
    return 1 if problems else 0


def as_list(value):
    if value is None:
        return []
    return value if isinstance(value, list) else [value]


def choose_option(prompt, options, dry_run):
    if dry_run:
        return None
    print(f'\n{prompt}')
    keys = list(options)
    for index, key in enumerate(keys, start=1):
        print(f'  {index}. {options[key]}')
    while True:
        try:
            answer = input('Номер (Enter — пропустить): ').strip()
        except EOFError:
            return None
        if not answer:
            return None
        if answer.isdecimal() and 1 <= int(answer) <= len(keys):
            return keys[int(answer) - 1]
        print('Введите номер из списка.')


def format_error(path, error):
    lines = [finding.line() for finding in getattr(error, 'findings', [])]
    return f'{path} — {error}' + ''.join(f'\n  {line}' for line in lines)


if __name__ == '__main__':
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        print('\nЗапуск прерван. Скрипт можно запустить повторно.', file=sys.stderr)
        raise SystemExit(130)
