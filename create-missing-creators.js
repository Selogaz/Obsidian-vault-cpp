// QuickAdd user script. Run it from the source note that has the broken links.
const CREATOR_MACRO = 'templates/create/creators/creators.js';
const CREATOR_FOLDER = 'base/creators/';

module.exports = async ({ app, quickAddApi, obsidian }) => {
  const { Notice, MarkdownView, getFrontMatterInfo, parseYaml, parseLinktext } = obsidian;
  const source = app.workspace.getActiveFile();
  if (source?.extension !== 'md') {
    new Notice('Откройте заметку-источник с полем creator.');
    return;
  }

  await app.workspace.getActiveViewOfType(MarkdownView)?.save();
  const info = getFrontMatterInfo(await app.vault.read(source));
  const frontmatter = info.exists ? parseYaml(info.frontmatter) : null;
  const candidates = new Map();
  for (const value of asList(frontmatter?.creator)) {
    const candidate = creatorTarget(value, parseLinktext);
    if (candidate && !app.metadataCache.getFirstLinkpathDest(candidate.linkpath, source.path)) {
      candidates.set(candidate.path, candidate);
    }
  }

  const missing = [...candidates.values()].filter(({ path }) => !app.vault.getAbstractFileByPath(path));
  if (!missing.length) {
    new Notice('В creator нет ссылок, для которых нужно создать карточки.');
    return;
  }

  const selected = missing.length === 1 ? missing : await quickAddApi.suggester(
    [`Все отсутствующие карточки (${missing.length})`, ...missing.map(({ title }) => title)],
    [missing, ...missing.map(candidate => [candidate])],
    'Для каких авторов создать карточки?'
  );
  if (!selected?.length) return;

  const macroFile = app.vault.getFileByPath(CREATOR_MACRO);
  if (!macroFile) throw new Error(`Макрос Add Creator не найден (${CREATOR_MACRO}).`);

  // Run the same vault-local CommonJS script as the QuickAdd choice.
  const macro = { exports: {} };
  new Function('module', 'Notice', await app.vault.read(macroFile))(macro, Notice);
  if (typeof macro.exports.entry !== 'function') {
    throw new Error('В скрипте Add Creator отсутствует entry.');
  }

  const categories = asList(frontmatter?.category).filter(Boolean);
  if (categories.length) {
    new Notice(`При создании выберите категорию источника: ${categories.join(', ')}`, 9000);
  } else {
    new Notice('Выберите категорию автора. Metadata Validator сможет перенести её в источник.', 9000);
  }

  const created = [];
  for (const { title, linkpath, path } of selected) {
    if (app.vault.getAbstractFileByPath(path) || app.metadataCache.getFirstLinkpathDest(linkpath, source.path)) continue;

    await macro.exports.entry({
      app,
      quickAddApi: {
        inputPrompt: async () => title,
        suggester: async (labels, values) => {
          const choice = await quickAddApi.suggester(labels, values, `Тип автора · ${title}`);
          if (app.vault.getAbstractFileByPath(path)) return undefined;
          return choice;
        },
      },
    });

    const file = app.vault.getFileByPath(path);
    if (!file) break;
    created.push(file);
  }

  if (!created.length) return;

  const validator = app.plugins.plugins['metadata-validator'];
  if (typeof validator?.validateAndUpdate === 'function') {
    const dataview = app.plugins.plugins.dataview?.api;
    // A new file can be open before Obsidian and Dataview have indexed it.
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const indexed = created.every(file => app.metadataCache.getFileCache(file)?.frontmatter
        && (!dataview || dataview.page(file.path)));
      if (indexed) break;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    await validator.validateAndUpdate(source);
  }

  new Notice(`Создано карточек: ${created.length} из ${selected.length}. Откройте источник для проверки creator.`);
};

function creatorTarget(value, parseLinktext) {
  if (typeof value !== 'string') return null;
  const match = /^\[\[([^\[\]|]+)(?:\|[^\[\]]*)?\]\]$/.exec(value.trim());
  if (!match) return null;

  const linkpath = parseLinktext(match[1]).path.trim();
  const target = linkpath.startsWith(CREATOR_FOLDER) ? linkpath.slice(CREATOR_FOLDER.length) : linkpath;
  const title = target.replace(/\.md$/i, '');
  // Add Creator sanitizes file names. Only pass names it can create verbatim.
  if (!title || title !== title.trim() || /[\\/:*?"<>|]/.test(title) || /^\.+$/.test(title)) return null;
  return { title, linkpath, path: `${CREATOR_FOLDER}${title}.md` };
}

function asList(value) {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}
