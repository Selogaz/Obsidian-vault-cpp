<% "---" %>
tags:<% `\n  -  ${String(tp.user.manifest("target.query", "", "templates/create/periodic/day") || "").replace(/^#/, "")}` %>
up:<%- (u => `\n  - "[[periodic/weekly/${u}|${u}]]"`)(moment(tp.file.title, "YYYY-MM-DD").format("YYYY-[W]WW")) %>
reviewed: false
cssclasses:
  - hide-backlinks
icon: <% `"${tp.user.manifest("fields.icon.fixed", "", "templates/create/periodic/day")}"` %>
created: <% tp.date.now("YYYY-MM-DDTHH:mm:ssZ") %>
updated: <% tp.date.now("YYYY-MM-DDTHH:mm:ssZ") %>
<% "---" %>
<%* if (moment(tp.file.title, "YYYY-MM-DD").day() !== 0) { tR += "\n## Минимум дня\n- [ ] 5 откликов\n- [ ] Рабочий блок 1,5 ч (Максвелл / тестовое / заказ)\n- [ ] Прогулка 15 мин\n" } %>

