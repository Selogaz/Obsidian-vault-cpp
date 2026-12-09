#!/usr/bin/env node
/**
 * Добавляет в плагин Abyss Tasks «Done со всеми подзадачами»:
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

  function sourceOf(target) {
    let node = target;
    let line = 0;
    while (node.type === 'subtask') {
      line += node.ref.relativeLine;
      node = node.ref.parent;
    }
    return { path: node.ref.filePath, line: line + node.ref.line };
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
    this.register(() => delete globalThis.abyssDoneTreeMenu);
  };
}

// Меню помечено парой START/END, остальное дописано в конец файла после CODE.
function strip(code) {
  const tail = code.indexOf(CODE);
  const head = tail === -1 ? code : code.slice(0, tail);
  const from = head.indexOf(START);
  return from === -1 ? head : head.slice(0, from) + head.slice(head.indexOf(END, from) + END.length);
}

function patch(code) {
  const matches = [...code.matchAll(MENU_ANCHOR)];
  if (matches.length !== 1) {
    throw new Error('Эта версия Abyss Tasks не поддерживается (не найдено меню задачи). Файл не изменён.');
  }
  const { 0: found, index, groups } = matches[0];
  const at = index + found.length;
  const hook = `${START}globalThis.abyssDoneTreeMenu?.(${groups.menu},${groups.target}),${END}`;
  return `${code.slice(0, at)}${hook}${code.slice(at)}${CODE};(${runtime})();\n`;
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
