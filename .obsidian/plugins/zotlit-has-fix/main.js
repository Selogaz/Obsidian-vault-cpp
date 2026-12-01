// Workaround: ZotLit ships `...:is(:where(.zt\:group):has(:focus-visible:not(.cm-content)) *)`.
// In Chromium this makes every DOM insertion trigger a near-full style recalc
// (~160 ms per callout/properties block in this vault). This plugin removes only
// the `:has(` branches of that selector list; the rest of the rule is kept.
// Upstream report: https://zotlit-forum.aidenlx.site/t/104
const { Plugin } = require("obsidian");

const NEEDLE = ":has(:focus-visible";

function splitTopLevel(sel) {
  const parts = []; let depth = 0, cur = "";
  for (const ch of sel) {
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    if (ch === "," && depth === 0) { parts.push(cur.trim()); cur = ""; } else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function fixRules(list) {
  let n = 0;
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i];
    if (r.cssRules) n += fixRules(r.cssRules);
    if (!r.selectorText || !r.selectorText.includes(NEEDLE)) continue;
    const keep = splitTopLevel(r.selectorText).filter((s) => !s.includes(NEEDLE));
    const parent = r.parentRule || r.parentStyleSheet;
    const body = r.style.cssText;
    parent.deleteRule(i);
    if (keep.length) parent.insertRule(`${keep.join(", ")} { ${body} }`, i);
    n++;
  }
  return n;
}

module.exports = class ZotlitHasFix extends Plugin {
  onload() {
    const run = () => {
      let n = 0;
      for (const s of Array.from(document.styleSheets)) {
        const txt = s.ownerNode && s.ownerNode.textContent;
        if (!txt || !txt.includes("zt-pdf-annotation-overlay")) continue;
        try { n += fixRules(s.cssRules); } catch (e) { console.warn("[zotlit-has-fix]", e); }
      }
      if (n) console.log(`[zotlit-has-fix] patched ${n} rule(s)`);
    };
    let t = null;
    const schedule = () => { clearTimeout(t); t = setTimeout(run, 200); };
    this.app.workspace.onLayoutReady(run);
    this.registerEvent(this.app.workspace.on("css-change", schedule));
    const mo = new MutationObserver(schedule);
    mo.observe(document.head, { childList: true });
    this.register(() => { mo.disconnect(); clearTimeout(t); });
  }
};
