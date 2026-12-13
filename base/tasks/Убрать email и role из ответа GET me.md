---
tags:
  - category/webdev
  - task/default
aliases:
description: GET /api/me не отдаёт email и role, фронт не читает эти поля.
id: ПОМ-26
attribute: improvement
project:
  - "[[Подземелья Максвелла]]"
milestone:
status: 🟩
priority: ◽
related:
blockedBy:
category:
  - "[[webdev]]"
meta:
problem:
creator:
production:
url:
start: 2026-12-03
end: 2026-12-03
icon: ✓
color: "#d8d8d8"
created: 2026-12-03T22:49:22+04:00
updated: 2026-12-03T22:49:22+04:00
---

Просьба техлида после отката прода: `GET /api/me` больше не отдаёт `email` и `role`.

- Бэкенд: `apps/api/src/auth/me.controller.ts`, меняется только `select`.
- Фронт: типы `/me` в `services/auth.ts` и `types/auth.ts`, убрана подстановка почты вместо ника в `ProfileContent`, `ProfileNicknameCard`, `LKAvatarDropdown`.
- Роль для других сервисов по-прежнему идёт через `internal/auth`.
