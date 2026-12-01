---
id: default
name: Converted default
version: 1.0.0
author: ZotLit
description: Converted from legacy Literature Note Templates.
contract: 3
filename: |
  <%_ const name = [zt.title, zt.citationKey, zt.DOI, zt.key].find(value => value != null && value !== false && value !== ""); _%><%= String(name ?? "").replaceAll("/", " - ") %><%= suffix() %>
language: eta
frontmatter:
  - key: tags
    js: |-
      (() => {
        const t = (zt.itemType ?? "").toLowerCase();

        const source =
          /blogpost|document|conferencepaper|forumpost|journalarticle|letter|preprint|magazinearticle|newspaperarticle|report|thesis|webpage/.test(t)
            ? "article/paper"
          : /book/.test(t)
            ? "book"
          : /manuscript/.test(t)
            ? "course"
          : /film/.test(t)
            ? "cinematic/movie"
          : /podcast|radiobroadcast/.test(t)
            ? "podcast"
          : /videorecording|tvbroadcast/.test(t)
            ? "video/recording"
          : "other";

        return [`source/${source}`];
      })()
    merge: replace
  - key: aliases
    js: "[zt.title].filter(Boolean)"
    merge: replace
  - key: category
    js: |-
      (() => {
        const segments = [...new Set(
          zt.collections
            .flatMap(c => c.path)
            .map(s => s.replace(/\+/, "").trim())
            .filter(Boolean)
        )];

        return segments
          .filter(s => /🗺️/.test(s))
          .map(s => `[[${s.replace(/🗺️/g, "").trim()}]]`)
          .filter(s => s !== "[[]]");
      })()
    merge: replace
  - key: meta
    js: |-
      (() => {
        const segments = [...new Set(
          zt.collections
            .flatMap(c => c.path)
            .map(s => s.replace(/\+/, "").trim())
            .filter(Boolean)
        )];

        return segments
          .filter(s => /⇶|🔬|🔎/.test(s))
          .map(s => `[[${s.replace(/⇶|🔬|🔎/g, "").trim()}]]`)
          .filter(s => s !== "[[]]");
      })()
    merge: replace
  - key: problem
    js: |-
      (() => {
        const segments = [...new Set(
          zt.collections
            .flatMap(c => c.path)
            .map(s => s.replace(/\+/, "").trim())
            .filter(Boolean)
        )];

        return segments
          .filter(s => /⚡️/.test(s))
          .map(s => `[[${s.replace(/⚡️/g, "").trim()}]]`)
          .filter(s => s !== "[[]]");
      })()
    merge: replace
  - key: related
    js: |-
      zt.relatedItems
        .map(item =>
          item.noteLink(
            item.title ?? item.shortTitle ?? item.citationKey ?? item.key
          )
        )
        .filter(Boolean)
    merge: replace
  - key: citekey
    expr: zt.citationKey
    merge: replace
  - key: creator
    js: |-
      zt.authors.map(c =>
        `[[base/creators/${c.fullName}|${c.fullName}]]`
      )
    merge: replace
  - key: production
    js: |-
      zt.publisher
        ? [`[[base/productions/${zt.publisher}|${zt.publisher}]]`]
        : []
    merge: replace
  - key: url
    js: |-
      (() => {
        const url = zt.url?.trim();
        if (!url) return [];

        let host = "";
        try {
          host = new URL(url).hostname
            .replace(/^www\./, "")
            .toLowerCase();
        } catch {}

        let label;

        if (
          host === "youtube.com" ||
          host.endsWith(".youtube.com") ||
          host === "youtu.be"
        ) {
          label = "YouTube";
        } else {
          label =
            zt.publicationTitle?.trim() ||
            zt.publisher?.trim() ||
            zt.libraryCatalog?.trim() ||
            host ||
            "Source";
        }

        label = label.replace(/[\[\]]/g, "");

        return [`[${label}](<${url}>)`];
      })()
    merge: append
  - key: zotero
    js: |-
      zt.citationKey
        ? `[🇿](zotero://select/items/@${zt.citationKey})`
        : `[🇿](${zt.backlink})`
    merge: replace
  - key: status
    js: |-
      (() => {
        const names = zt.tags.map(t => t.name);

        if (names.some(t => /inbox|📥/i.test(t))) return "📥";
        if (names.some(t => /todo|🟥/i.test(t))) return "🟥";
        if (names.some(t => /wip|🟦/i.test(t))) return "🟦";
        if (names.some(t => /atom|⚛/i.test(t))) return "⚛";
        if (names.some(t => /done|🟩/i.test(t))) return "🟩";

        return undefined;
      })()
    merge: replace
  - key: rating
    js: |-
      ["🌕", "🌔", "🌓", "🌒", "🌑"]
        .find(x => zt.tags.some(t => t.name.includes(x)))
    merge: replace
  - key: scientificity
    js: |-
      ["🅰️", "🅱️", "👓", "📢", "💬"]
        .find(x => zt.tags.some(t => t.name.includes(x)))
    merge: replace
  - key: published
    js: zt.date?.year ?? null
    merge: replace
  - key: created
    js: |-
      (() => {
        const d = new Date();
        const pad = n => String(n).padStart(2, "0");

        const offset = -d.getTimezoneOffset();
        const sign = offset >= 0 ? "+" : "-";
        const offsetHours = pad(Math.floor(Math.abs(offset) / 60));
        const offsetMinutes = pad(Math.abs(offset) % 60);

        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${sign}${offsetHours}:${offsetMinutes}`;
      })()
    merge: keep
  - key: start
    js: new Date().toISOString()
    merge: keep
---
<% if (zt.citationKey != null && zt.citationKey !== false) { %>
[🇿 Zotero](zotero://select/items/@<%= zt.citationKey %>)
<% } else { %>
[🇿 Zotero](<%= zt.backlink %>)
<% } %>
💤

--- zotlit:annotation ---
<%_
const callouts = {
  "#5fb236": "key idea",
  "#f19837": "exact idea/term/example",
  "#ffd400": "with references or requires clarification",
  "#e56eee": "well-spoken",
};

const callout = callouts[zt.colorHex?.toLowerCase()] ?? "annotation";
const page = zt.pageLabel ?? zt.page;

function formatComment(comment) {
  return comment
    .split(/\r?\n/)
    .map(line => line.trim() ? `- 💎 ${line}` : "")
    .join("\n");
}
_%><% bq(() => { _%>[!quote|<%= zt.colorHex %>]+ <%= callout %>
<% if (zt.text) { _%>
«<%= zt.text %>»<% if (zt.backlink && page != null) { %> ([Page <%= page %>](<%= zt.backlink %>))<% } %>
<% } %><% if (zt.imgLink) { _%>
<%= embed(zt.imgLink) %><% if (zt.backlink && page != null) { %>
[View on page <%= page %>](<%= zt.backlink %>)<% } %>
<% } %><% if (zt.comment) { %>

<%= formatComment(zt.comment) %><% } _%><%_ }) _%>
