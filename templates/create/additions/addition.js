module.exports = {
  entry: async (params) => {
    const { app } = params;
    const quickAddApi = params.quickAddApi || app.plugins.plugins.quickadd?.api;

    try {
      if (!quickAddApi?.suggester) {
        new Notice('QuickAdd API is not available.');
        return;
      }

      const activeFile = app.workspace.getActiveFile();
      if (!isMarkdownFile(activeFile)) {
        new Notice('Open a parent note before creating an addition.');
        return;
      }

      const parentPath = activeFile.path;
      let contextRule;
      const validateContext = () =>
        assertParentContext(app, activeFile, parentPath, contextRule);
      validateContext();
      const tp = getTemplaterFunctions(app, validateContext, parentPath);
      const definitions = await loadAdditionDefinitions(
        app,
        'templates/create/additions'
      );

      const contextFolder = getFileFolder(activeFile.path);
      const visible = definitions.filter((item) =>
        matchesContext(item.contextFolder, contextFolder)
      );

      if (visible.length === 0) {
        new Notice(`No additions configured for folder: ${contextFolder}`);
        return;
      }

      const selected = await quickAddApi.suggester(
        visible.map((item) => `${item.emoji} ${item.title}`),
        visible
      );

      if (!selected) {
        new Notice('Addition creation cancelled.');
        return;
      }
      if (!visible.includes(selected)) {
        throw new Error('The selected addition is not available in this context.');
      }
      contextRule = selected.contextFolder;
      validateContext();

      if (selected.targetKind === 'canvas') {
        const targetFolder = selected.folder || 'files';
        const canvasTitle = `${activeFile.basename} (${getTodayDate()}) - ${selected.title}`;
        const canvasPath = getUniquePathWithExtension(
          app,
          targetFolder,
          canvasTitle,
          '.canvas'
        );

        const createdCanvas = await app.vault.create(
          canvasPath,
          JSON.stringify({ nodes: [], edges: [] }, null, 2)
        );

        const canvasTarget = canvasPath.split('/').pop();
        validateContext();
        await ensureParentHasDirectLink(
          app,
          activeFile,
          canvasTarget,
          selected.emoji,
          validateContext
        );

        const leaf = app.workspace.getLeaf(true);
        await leaf.openFile(createdCanvas);
        new Notice(`Canvas addition created: ${canvasTarget}`);
        return;
      }

      if (!isMarkdownFile(selected.aggregatorTemplateFile)) {
        throw new Error(
          `Missing aggregator.md for addition type: ${selected.id}`
        );
      }

      const hasConcreteTemplate = isMarkdownFile(selected.templateFile);
      let concreteTitle = '';

      if (hasConcreteTemplate) {
        concreteTitle = await askRequiredConcreteTitle(quickAddApi);
        if (!concreteTitle) {
          new Notice('Addition creation cancelled: title is required.');
          return;
        }
      }
      validateContext();

      const aggregatorFolder = hasConcreteTemplate
        ? 'base/additions/aggregators'
        : selected.folder || 'base/additions/aggregators';
      const aggregatorBaseName = `${activeFile.basename} - ${selected.id}`;
      const aggregatorPath = `${aggregatorFolder}/${aggregatorBaseName}.md`;

      let aggregatorFile = app.vault.getAbstractFileByPath(aggregatorPath);
      if (aggregatorFile && !isMarkdownFile(aggregatorFile)) {
        throw new Error(`Aggregator path is occupied: ${aggregatorPath}`);
      }
      if (!aggregatorFile) {
        aggregatorFile = await tp.file.create_new(
          selected.aggregatorTemplateFile,
          aggregatorBaseName,
          false,
          aggregatorFolder
        );
      }

      if (!isLiveMarkdownInFolder(app, aggregatorFile, aggregatorFolder)) {
        throw new Error(`Cannot create aggregator: ${aggregatorPath}`);
      }
      if (aggregatorFile.path !== aggregatorPath) {
        throw new Error(`Aggregator templates must keep the name "${aggregatorBaseName}" so the aggregator can be reused. Created file: ${aggregatorFile.path}`);
      }

      await ensureParentHasAggregatorLink(
        app,
        activeFile,
        aggregatorBaseName,
        selected.emoji,
        validateContext
      );

      if (!hasConcreteTemplate) {
        const leaf = app.workspace.getLeaf(true);
        await leaf.openFile(aggregatorFile);
        new Notice(`Aggregator ready: ${aggregatorFile.basename}`);
        return;
      }

      const targetFolder = selected.folder || 'base/additions';
      const concretePath = getUniquePathWithExtension(
        app,
        targetFolder,
        concreteTitle,
        '.md'
      );
      const concreteBaseName = concretePath
        .split('/')
        .pop()
        .replace(/\.md$/, '');

      let createdFile = await tp.file.create_new(
        selected.templateFile,
        concreteBaseName,
        false,
        targetFolder
      );

      if (!isLiveMarkdownInFolder(app, createdFile, targetFolder)) {
        throw new Error(`Cannot create concrete note: ${concretePath}`);
      }

      const leaf = app.workspace.getLeaf(true);
      await leaf.openFile(createdFile);

      new Notice(`Addition created: ${createdFile.basename}`);
    } catch (error) {
      const message = error?.message || String(error);
      new Notice(`Addition macro error: ${message}`);
      console.error('Addition macro error', error);
    }
  },
};

function assertParentContext(app, parent, originalPath, contextFolder) {
  if (!isMarkdownFile(parent) || parent.path !== originalPath ||
      app.vault.getAbstractFileByPath(originalPath) !== parent ||
      app.workspace.getActiveFile() !== parent) {
    throw new Error('Addition context changed. Return to the parent note and try again.');
  }
  // Vault protection boundaries; addition-specific rules come only from profiles.
  if (/^(templates|base\/categories|home\/databases|periodic\/statuses)(\/|$)/.test(originalPath) ||
      originalPath === 'home/prefixes.md') {
    throw new Error('Open a parent note outside the protected vault configuration.');
  }
  if (contextFolder !== undefined && !matchesContext(contextFolder, getFileFolder(originalPath))) {
    throw new Error('This addition is not allowed in the current context.');
  }
}

function getTemplaterFunctions(app, validateContext, parentPath) {
  const templater = app.plugins.plugins['templater-obsidian']?.templater;

  if (!templater?.create_new_note_from_template) {
    throw new Error('Templater API is not available.');
  }

  return {
    file: {
      create_new: async (template, filename, openNew, folder) => {
        if (!isMarkdownFile(template)) {
          throw new Error('Addition templates must be Markdown files.');
        }
        const targetFolder = app.vault.getAbstractFileByPath(folder);
        if (!isFolder(targetFolder)) {
          throw new Error(`Addition folder not found: ${folder}`);
        }
        const content = await app.vault.read(template);
        validateContext();
        // Templater awaits file creation before rendering. Check again inside
        // that render, and at its end, so a tab switch cannot save an addition
        // using another parent's context. The on-disk template stays unchanged.
        const parent = `tp.app.vault.getAbstractFileByPath(${JSON.stringify(parentPath)})`;
        const check = `if (${parent}?.extension !== "md" || tp.app.workspace.getActiveFile() !== ${parent} || tp.config.active_file !== ${parent}) throw new Error("Addition context changed. Please retry from the parent note.");`;
        const guardedTemplate = `<%* ${check} tp.config.template_file = tp.app.vault.getAbstractFileByPath(${JSON.stringify(template.path)}); -%>\n${content}\n<%* ${check} -%>`;
        const existingFiles = new Set(app.vault.getFiles());
        const created = await templater.create_new_note_from_template(
          guardedTemplate,
          targetFolder,
          filename,
          openNew
        );
        validateContext();
        // A template may rename its own note, but must return the new live
        // Markdown file in the configured folder, never an existing/foreign file.
        if (!isLiveMarkdownInFolder(app, created, targetFolder.path) || existingFiles.has(created)) {
          throw new Error(`Templater did not return a new Markdown note in ${targetFolder.path}.`);
        }
        return created;
      },
    },
  };
}

async function askRequiredConcreteTitle(quickAddApi) {
  if (typeof quickAddApi?.inputPrompt !== 'function') {
    throw new Error('QuickAdd inputPrompt API is not available.');
  }

  const raw = await quickAddApi.inputPrompt('🔤 Title');
  return sanitizeFileName(raw);
}

function sanitizeFileName(value) {
  const normalized = String(value || '').trim();
  if (!normalized) return '';
  return normalized.replace(/[\\/:*?"<>|]/g, '-').trim();
}

async function loadAdditionDefinitions(app, rootPath) {
  const root = app.vault.getAbstractFileByPath(rootPath);
  if (!isFolder(root)) {
    throw new Error(`Additions root folder not found: ${rootPath}`);
  }

  const result = [];

  for (const child of root.children) {
    if (!isFolder(child)) {
      continue;
    }

    const profileFile = app.vault.getAbstractFileByPath(
      `${child.path}/profile.md`
    );
    const aggregatorTemplateFile = app.vault.getAbstractFileByPath(
      `${child.path}/aggregator.md`
    );
    const templateFile = app.vault.getAbstractFileByPath(
      `${child.path}/template.md`
    );

    if (!isMarkdownFile(profileFile)) {
      continue;
    }

    const manifest = await readManifest(app, profileFile);
    if (!Object.prototype.hasOwnProperty.call(manifest, 'contextFolder') ||
        typeof manifest.contextFolder !== 'string') {
      new Notice(`Skipped addition profile: ${profileFile.path}. Set contextFolder explicitly; use an empty string for a universal addition.`);
      continue;
    }
    const id = child.name;
    const targetKind = String(manifest.targetKind || 'note').toLowerCase();

    if (targetKind !== 'canvas' && !isMarkdownFile(aggregatorTemplateFile)) {
      continue;
    }

    result.push({
      id,
      emoji: String(manifest.emoji || '➕'),
      title: String(manifest.title || id),
      targetKind,
      contextFolder: normalizeManifestString(
        manifest.contextFolder
      ).toLowerCase(),
      folder: normalizeManifestString(manifest.folder),
      aggregatorTemplateFile: isMarkdownFile(aggregatorTemplateFile)
        ? aggregatorTemplateFile
        : null,
      templateFile: isMarkdownFile(templateFile) ? templateFile : null,
    });
  }

  return result;
}

async function readManifest(app, manifestFile) {
  const cached = app.metadataCache.getFileCache(manifestFile)?.frontmatter;
  if (cached) {
    return cached;
  }

  const content = await app.vault.read(manifestFile);
  const lines = content.split('\n');
  if (lines[0]?.trim() !== '---') {
    return {};
  }

  const data = {};
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === '---') {
      break;
    }

    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) continue;

    const key = match[1].trim();
    const raw = match[2].trim();
    data[key] = raw.replace(/^['\"]|['\"]$/g, '');
  }

  return data;
}

function getFileFolder(filePath) {
  const parts = String(filePath).split('/');
  parts.pop(); // remove filename
  return parts.join('/').toLowerCase();
}

function matchesContext(configContext, activeFileFolder) {
  const value = String(configContext || '').toLowerCase();

  if (!value) return true;
  if (value === 'any' || value === '*') return true;
  if (activeFileFolder === value) return true;
  if (activeFileFolder.startsWith(value + '/')) return true;

  return false;
}

function normalizeManifestString(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

async function ensureParentHasAggregatorLink(
  app,
  activeFile,
  aggregatorBaseName,
  emoji,
  validateContext
) {
  validateContext();
  await app.fileManager.processFrontMatter(activeFile, (frontmatter) => {
    validateContext();
    const existingTargets = normalizeLinks(frontmatter.addition);
    const hasLink = existingTargets.some(
      (target) => target.toLowerCase() === aggregatorBaseName.toLowerCase()
    );

    if (hasLink) {
      return;
    }

    const link = `[[${aggregatorBaseName}|${emoji || '➕'}]]`;
    const next = [frontmatter.addition].flat().filter(Boolean);
    next.push(link);
    frontmatter.addition = next;
  });
}

async function ensureParentHasDirectLink(app, activeFile, targetName, emoji, validateContext) {
  validateContext();
  await app.fileManager.processFrontMatter(activeFile, (frontmatter) => {
    validateContext();
    const existingTargets = normalizeLinks(frontmatter.addition);
    const hasLink = existingTargets.some(
      (target) => target.toLowerCase() === targetName.toLowerCase()
    );

    if (hasLink) {
      return;
    }

    const link = `[[${targetName}|${emoji || '➕'}]]`;
    const next = [frontmatter.addition].flat().filter(Boolean);
    next.push(link);
    frontmatter.addition = next;
  });
}

function getUniquePathWithExtension(app, folder, title, extension) {
  let counter = 0;

  while (true) {
    const suffix = counter === 0 ? '' : ` ${counter}`;
    const path = `${folder}/${title}${suffix}${extension}`;
    if (!app.vault.getAbstractFileByPath(path)) {
      return path;
    }
    counter += 1;
  }
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeLinks(value) {
  return [value]
    .flat()
    .filter(Boolean)
    .map((item) => extractLinkTarget(String(item)))
    .filter(Boolean);
}

function extractLinkTarget(link) {
  const match = link.match(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/);
  if (!match) return null;
  return match[1].split('/').pop().replace(/\.md$/, '');
}

function isFolder(node) {
  return Boolean(node && Array.isArray(node.children));
}

function isMarkdownFile(node) {
  return Boolean(
    node && node.extension === 'md' && typeof node.path === 'string'
  );
}

function isLiveMarkdownInFolder(app, file, folder) {
  if (!isMarkdownFile(file) || app.vault.getAbstractFileByPath(file.path) !== file) {
    return false;
  }
  const expectedFolder = folder === '/' ? '' : folder.replace(/\/$/, '');
  return file.path.slice(0, Math.max(0, file.path.lastIndexOf('/'))) === expectedFolder;
}
