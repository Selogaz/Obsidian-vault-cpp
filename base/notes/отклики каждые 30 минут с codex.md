---
tags:
  - note/basic/primary
aliases: []
icon: 📝
color: "#70a0b5"
created: 2026-11-29T23:00:51+04:00
updated: 2026-11-29T23:00:51+04:00
---

```
```
```zsh
systemd-run --user --unit=hh-batch \
  --service-type=exec \
  --on-active=1s \
  --on-unit-inactive=30min \
  --timer-property=AccuracySec=1s \
  --working-directory="/home/exuberance/Projects/resume/ai-2026-13" \
  --setenv=PATH="$HOME/.npm/_npx/6b069a0882e32249/node_modules/.bin:$PATH" \
  "$(command -v codex)" -a never \
  -c 'sandbox_workspace_write.network_access=true' \
  -c "sandbox_workspace_write.writable_roots=[\"$HOME/.playwriter\"]" \
  exec --sandbox workspace-write \
  'Прочитай AGENTS.md, NEXT-SESSION.md и правила Playwriter. За запуск обработай до 10 откликов hh.ru.  Фиксируй попытку перед кликом и проверяй результат через tools/app.py. При капче остановись и запиши причину.'
```
