---
tags:
  - category/webdev
  - task/default
aliases:
description: Объяснить, откуда сервер берёт роль и кого пропускает GET /api/admin/ping.
id: ПОМ-23
attribute:
project:
  - "[[Подземелья Максвелла]]"
milestone:
status: 📥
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
start:
end:
icon: ✓
color: "#d8d8d8"
created: 2026-11-26T13:59:13+04:00
updated: 2026-11-26T13:59:13+04:00
---

Проследи `GET /api/admin/ping` от `apps/api/src/auth/admin.controller.ts` до `access-jwt.guard.ts` и `roles.guard.ts`. Найди, где сервер узнаёт, кто отправил запрос, и где проверяет роль.

## Прогноз и сверка с кодом

| Кто делает запрос | Какой ответ получит | Где это решается |
| --- | --- | --- |
| Гость | | |
| Пользователь с `role = user` | | |
| Пользователь с `role = admin` | | |
