"use strict";
const { Plugin, TFile } = require("obsidian");

const BLOCKS = "[data-abyss-task-file][data-abyss-task-line]";
const COLOR = "--abyss-tag-color";
const TEXT = "--abyss-tag-text-color";
const EFFORT = /(?:^|\s)(#effort\/[\p{L}\p{N}_/-]+)/giu;
const TASK = /^[\s>]*(?:[-*+]|\d+[.)]) \[.\] /u;

module.exports = class AbyssEffortColors extends Plugin {
  onload() {
    this.files = new Map(); // path -> { mtime, lines }
    this.painted = new Map(); // block -> { color, text, applied }
    this.observers = new Map();
    this.timer = null;

    this.app.workspace.onLayoutReady(() => {
      this.watch(activeWindow.document);
      this.watch(document);
      this.app.workspace.iterateAllLeaves((leaf) => this.watch(leaf.view.containerEl.ownerDocument));
      this.scan();
    });
    this.registerEvent(this.app.workspace.on("window-open", (_, win) => this.watch(win.document)));
    this.registerEvent(this.app.workspace.on("window-close", (_, win) => this.unwatch(win.document)));
    this.registerEvent(this.app.vault.on("modify", () => this.later()));
    // Смена цветов в настройках Abyss Tasks
    this.registerEvent(this.app.vault.on("raw", (path) => {
      if (String(path).endsWith("plugins/abyss-tasks/data.json")) this.later();
    }));
  }

  onunload() {
    window.clearTimeout(this.timer);
    for (const doc of [...this.observers.keys()]) this.unwatch(doc);
    for (const block of [...this.painted.keys()]) this.restore(block);
  }

  watch(doc) {
    if (this.observers.has(doc)) return;
    const observer = new MutationObserver(() => this.scan());
    observer.observe(doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-abyss-task-file", "data-abyss-task-line"],
    });
    this.observers.set(doc, observer);
  }

  unwatch(doc) {
    this.observers.get(doc)?.disconnect();
    this.observers.delete(doc);
  }

  later() {
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.scan(), 200);
  }

  scan() {
    for (const block of this.painted.keys()) if (!block.isConnected) this.painted.delete(block);
    for (const doc of this.observers.keys()) {
      for (const block of doc.querySelectorAll(BLOCKS)) this.paint(block);
    }
  }

  paint(block) {
    const file = this.app.vault.getAbstractFileByPath(block.dataset.abyssTaskFile);
    if (!(file instanceof TFile)) return;
    const cached = this.files.get(file.path);
    if (cached?.mtime !== file.stat.mtime) {
      this.readLines(file);
      if (!cached) return;
    }
    const line = this.files.get(file.path).lines[Number(block.dataset.abyssTaskLine)] ?? "";
    const color = TASK.test(line) ? this.colorOf(line) : undefined;
    if (color) this.apply(block, color);
    else this.restore(block);
  }

  readLines(file) {
    const mtime = file.stat.mtime;
    const old = this.files.get(file.path);
    if (old?.loading === mtime) return;
    this.files.set(file.path, { mtime: old?.mtime, lines: old?.lines ?? [], loading: mtime });
    this.app.vault.cachedRead(file).then((text) => {
      this.files.set(file.path, { mtime, lines: text.split(/\r?\n/u) });
      if (this.observers.size > 0) this.scan();
    }).catch((error) => {
      this.files.delete(file.path);
      console.error("[abyss-effort-colors]", error);
    });
  }

  colorOf(line) {
    const groups = this.app.plugins.plugins["abyss-tasks"]?.settings?.tagGroups ?? [];
    for (const [, raw] of line.matchAll(EFFORT)) {
      const tag = raw.toLowerCase();
      const group = groups.find((g) => g.color && (g.mode === "prefix"
        ? this.under(tag, g.prefix)
        : (g.tags ?? []).some((t) => this.normal(t) === tag)));
      if (group) return group.color;
    }
    return undefined;
  }

  normal(tag) {
    return `#${String(tag ?? "").trim().replace(/^#/u, "").replace(/\/$/u, "").toLowerCase()}`;
  }

  under(tag, prefix) {
    const base = this.normal(prefix);
    return base !== "#" && (tag === base || tag.startsWith(`${base}/`));
  }

  apply(block, color) {
    const current = block.style.getPropertyValue(COLOR);
    const saved = this.painted.get(block);
    if (saved && current === saved.applied && saved.applied === color) return;
    // Цвет поставили не мы: запоминаем его, чтобы вернуть
    const original = saved && current === saved.applied
      ? saved
      : { color: current, text: block.style.getPropertyValue(TEXT) };
    this.painted.set(block, { color: original.color, text: original.text, applied: color });
    block.style.setProperty(COLOR, color);
    block.style.removeProperty(TEXT);
  }

  restore(block) {
    const saved = this.painted.get(block);
    if (!saved) return;
    this.painted.delete(block);
    if (block.style.getPropertyValue(COLOR) !== saved.applied) return;
    for (const [name, value] of [[COLOR, saved.color], [TEXT, saved.text]]) {
      if (value) block.style.setProperty(name, value);
      else block.style.removeProperty(name);
    }
  }
};
