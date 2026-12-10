#!/usr/bin/env node
/**
 * Добавляет в плагин Abyss Tasks «Done со всеми подзадачами»:
 * пункт в окне статусов и приоритетов (ПКМ по чекбоксу задачи),
 * пункт в контекстном меню задачи и команду в палитре.
 *
 * Положите файл в корень хранилища и выполните там:
 *   node install-done-tree.js            установить
 *   node install-done-tree.js --remove   убрать
 * Затем выключите и включите Abyss Tasks (или перезапустите Obsidian).
 * После обновления плагина установку нужно повторить.
 */
const fs = require('fs');
const path = require('path');

const START = '/*done-tree:start*/';
const END = '/*done-tree:end*/';
const CODE = '\n/*done-tree:code*/';
// Место в сборке плагина, где собирается контекстное меню задачи.
const MENU_ANCHOR =
  /let\{node:[\w$]+,target:(?<target>[\w$]+),[^{}]*\}=[\w$]+,(?<menu>[\w$]+)=new [\w$]+\.Menu;(?:[\w$]+\(\k<menu>,[\w$]+\),)+?(?=[\w$]+\(\k<menu>,\[\.\.\.)/g;

// Окно статусов и приоритетов: вставка идёт после списка статусов.
const STATUS_ANCHOR =
  /cls:"abyss-status-popover"\}\)[^]{0,800}?[\w$]+\((?<popover>[\w$]+),(?<options>[\w$]+),(?<popup>[\w$]+)\.close\),(?=[\w$]+\(\k<popover>,[\w$]+\),)/g;

// Этот код дописывается в main.js плагина и выполняется внутри Obsidian.
function runtime() {
  const obsidian = require('obsidian');
  const Plugin = module.exports.default;
  const isActive = (task) => task.status === 'open' || task.status === 'in-progress';
  const notify = (text) => new obsidian.Notice(`Abyss Tasks: ${text}`, 6000);
  const unwrap = (result) => {
    if (result.ok) return result.value;
    throw new Error(result.error.message);
  };

  async function listTasks(api, query) {
    const tasks = [];
    let cursor;
    do {
      const page = unwrap(await api.tasks.list({ ...query, limit: 500, ...(cursor && { cursor }) }));
      tasks.push(...page.items);
      cursor = page.nextCursor;
    } while (cursor);
    return tasks;
  }

  async function resolve(api, source) {
    const found = unwrap(await api.tasks.resolve({ source }));
    return found.type === 'found' ? found.task : null;
  }

  async function taskAtCursor(app, api) {
    const view = app.workspace.getActiveViewOfType(obsidian.MarkdownView);
    if (!view?.file || view.getMode() !== 'source') return null;
    const source = { path: view.file.path, line: view.editor.getCursor().line };
    await view.save();
    return resolve(api, source);
  }

  async function pickTask(app, api) {
    const tasks = await listTasks(api, { statuses: ['open', 'in-progress'] });
    const parents = new Set(tasks.map((task) => task.parentTarget).filter(Boolean));
    const choices = tasks.filter((task) => parents.has(task.target));
    if (!choices.length) throw new Error('нет задач с незавершёнными подзадачами');

    return new Promise((done) => {
      const modal = new (class extends obsidian.FuzzySuggestModal {
        getItems() { return choices; }
        getItemText(task) { return `${task.title}  —  ${task.source.path}`; }
        onChooseItem(task) { done(task); }
        // onClose приходит раньше onChooseItem.
        onClose() { setTimeout(() => done(null), 0); }
      })(app);
      modal.open();
    });
  }

  // Ревизии меняются после каждой записи, поэтому задача перечитывается по месту.
  async function complete(api, node) {
    let lastError;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const task = await resolve(api, node.source);
      if (task && task.markdownTitle === node.markdownTitle) {
        if (!isActive(task)) return;
        const result = await api.tasks.complete({
          target: task.target,
          expectedRevision: task.revision,
          requestId: `tree-${Date.now()}-${node.source.line}-${attempt}`,
          expiresAt: Date.now() + 60000,
        });
        if (result.ok) return;
        lastError = result.error.message;
        // Если запись могла пройти частично, повторять нельзя.
        if (result.effects !== 'unchanged') break;
      }
      await sleep(200);
    }
    throw new Error(lastError ?? `задача «${node.title}» изменилась или пропала`);
  }

  // source = { path, line } из меню; без него берётся курсор или список.
  async function completeTree(plugin, source) {
    let api;
    let done = 0;
    try {
      api = unwrap(plugin.getApi(1, { consumerId: 'done-tree' }));
      const root = source
        ? await resolve(api, source)
        : ((await taskAtCursor(plugin.app, api)) ?? (await pickTask(plugin.app, api)));
      if (!root) {
        if (source) notify('задача не найдена');
        return;
      }

      const inFile = await listTasks(api, { path: root.source.path });
      const queue = [];
      const collect = (node) => {
        if (node.status === 'cancelled') return;
        if (isActive(node)) queue.push(node);
        inFile.filter((task) => task.parentTarget === node.target).forEach(collect);
      };
      collect(inFile.find((task) => task.target === root.target) ?? root);
      if (!queue.length) return notify('закрывать нечего');

      // Снизу вверх: дети раньше родителя, а вставка следующего повтора
      // не сдвигает строки, которые ещё не обработаны.
      queue.sort((a, b) => b.source.line - a.source.line);
      for (const node of queue) {
        await complete(api, node);
        done += 1;
      }
      notify(`закрыто задач: ${done}`);
    } catch (error) {
      console.error('[done-tree]', error);
      notify(`${error.message} (закрыто до ошибки: ${done})`);
    } finally {
      api?.dispose();
    }
  }

  // Принимает и задачу, и ссылку на неё: у подзадачи строка отсчитывается от родителя.
  function sourceOf(item) {
    let ref = (item.target ?? item).ref;
    let line = 0;
    while (ref.parent) {
      line += ref.relativeLine;
      ref = ref.parent.ref;
    }
    return { path: ref.filePath, line: line + ref.line };
  }

  function addStatusRow(popover, task, close, plugin) {
    popover.createDiv({ cls: 'abyss-status-popover-divider' });
    const row = popover.createDiv({ cls: 'abyss-status-popover-row' });
    row.setAttrs({ role: 'menuitem', tabindex: '0' });
    obsidian.setIcon(row.createSpan(), 'list-checks');
    row.createSpan({ cls: 'abyss-status-popover-name', text: 'Done со всеми подзадачами' });
    const run = () => {
      const source = sourceOf(task);
      close();
      completeTree(plugin, source);
    };
    row.addEventListener('click', run);
    row.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      event.stopPropagation();
      run();
    });
  }

  const onload = Plugin.prototype.onload;
  Plugin.prototype.onload = async function (...args) {
    await onload.apply(this, args);
    this.addCommand({
      id: 'complete-task-tree',
      name: 'Done со всеми подзадачами',
      callback: () => completeTree(this),
    });
    globalThis.abyssDoneTreeMenu = (menu, target) => {
      if (!target) return;
      menu.addItem((item) =>
        item
          .setTitle('Done со всеми подзадачами')
          .setIcon('list-checks')
          .setSection('priority')
          .onClick(() => completeTree(this, sourceOf(target))),
      );
    };
    globalThis.abyssDoneTreeStatus = (popover, task, close) => addStatusRow(popover, task, close, this);
    this.register(() => {
      delete globalThis.abyssDoneTreeMenu;
      delete globalThis.abyssDoneTreeStatus;
    });
  };
}

// Вставки в меню помечены парами START/END, остальное дописано в конец файла после CODE.
function strip(code) {
  const tail = code.indexOf(CODE);
  const head = tail === -1 ? code : code.slice(0, tail);
  return head.replace(new RegExp(`${escape(START)}[^]*?${escape(END)}`, 'g'), '');
}

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function insert(code, anchor, hook) {
  const matches = [...code.matchAll(anchor)];
  if (matches.length !== 1) {
    throw new Error('Эта версия Abyss Tasks не поддерживается (не найдено меню задачи). Файл не изменён.');
  }
  const { 0: found, index, groups } = matches[0];
  const at = index + found.length;
  return `${code.slice(0, at)}${START}${hook(groups)}${END}${code.slice(at)}`;
}

function patch(code) {
  const withMenu = insert(code, MENU_ANCHOR, (g) => `globalThis.abyssDoneTreeMenu?.(${g.menu},${g.target}),`);
  const withStatus = insert(
    withMenu,
    STATUS_ANCHOR,
    (g) => `globalThis.abyssDoneTreeStatus?.(${g.popover},${g.options}.task,${g.popup}.close),`,
  );
  return `${withStatus}${CODE};(${runtime})();\n`;
}

function main() {
  const file = path.join(__dirname, '.obsidian', 'plugins', 'abyss-tasks', 'main.js');
  if (!fs.existsSync(file)) {
    throw new Error(`Не найден ${file}. Положите скрипт в корень хранилища с установленным Abyss Tasks.`);
  }
  const original = strip(fs.readFileSync(file, 'utf8'));
  const remove = process.argv.includes('--remove');
  const result = remove ? original : patch(original);
  // Проверка синтаксиса до записи.
  new Function('module', 'exports', 'require', result);
  fs.writeFileSync(file, result);
  console.log(`${remove ? 'Убрано' : 'Установлено'}. Выключите и включите Abyss Tasks в настройках Obsidian.`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
