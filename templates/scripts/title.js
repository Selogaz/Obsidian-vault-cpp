// Keep the no-argument template API, but reject another invocation's context.
module.exports = async function title() {
  const tp = app.plugins.plugins['templater-obsidian']?.templater
    ?.current_functions_object;
  if (!tp?.user || this !== tp.user || tp.user.title !== title) {
    throw new Error('Templater context changed. Please retry creating the addition.');
  }
  const target = tp?.config?.target_file;
  if (!target || target.extension !== 'md') {
    throw new Error('Title requires a Markdown target.');
  }

  const originalPath = target.path;
  const parentPath = target.parent?.path;
  if (!parentPath ||
      /^(base\/categories|home\/databases|templates|periodic\/statuses)(\/|$)/.test(originalPath) ||
      originalPath === 'home/prefixes.md') {
    throw new Error(`Refusing to rename a protected file: ${originalPath}`);
  }
  if (app.vault.getAbstractFileByPath(originalPath) !== target) {
    throw new Error('The target note no longer exists.');
  }

  // QuickAdd already supplies a title. No rename is needed in that case.
  if (!/^Untitled(?:[ \-]\d+)?$/.test(target.basename)) return;

  const raw = await tp.system.prompt('🔤 Title');
  if (raw == null || !String(raw).trim()) {
    throw new Error('Addition creation cancelled: title is required.');
  }
  const name = String(raw).trim();
  if (/[\\/:*?"<>|#\[\]\x00-\x1f]/.test(name) || /^\.+$/.test(name) || /[. ]$/.test(name)) {
    throw new Error('The title contains characters that cannot be used in a note name.');
  }

  // The user may have switched tabs or another template may have run while
  // the prompt was open. Only the captured, still-unchanged file is eligible.
  if (target.extension !== 'md' || target.path !== originalPath ||
      app.vault.getAbstractFileByPath(originalPath) !== target) {
    throw new Error('The target note changed while the title prompt was open.');
  }
  const prefix = parentPath === '/' ? '' : `${parentPath}/`;
  const destination = `${prefix}${name}.md`;
  const existing = app.vault.getAbstractFileByPathInsensitive(destination);
  if (existing && existing !== target) {
    throw new Error(`A note already exists: ${destination}`);
  }
  if (destination === originalPath) return;

  // tp.file.rename closes over mutable Templater state; a saved tp is not
  // enough. Rename the captured TFile directly instead.
  await app.fileManager.renameFile(target, destination);
};
