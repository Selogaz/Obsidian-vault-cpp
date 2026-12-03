---
tags:
  - category/webdev
  - task/default
aliases: []
description: Объяснить, откуда сервер берёт роль и кого пропускает GET /api/admin/ping.
id: ПОМ-23
attribute:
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
start:
end: 2026-12-02
icon: ✓
color: "#d8d8d8"
created: 2026-11-26T13:59:13+04:00
updated: 2026-12-02T23:54:44+04:00
---

Проследи `GET /api/admin/ping` от `apps/api/src/auth/admin.controller.ts` до `access-jwt.guard.ts` и `roles.guard.ts`. Найди, где сервер узнаёт, кто отправил запрос, и где проверяет роль.

## Прогноз и сверка с кодом

| Кто делает запрос           | Какой ответ получит | Где это решается                                                                                         |
|--------------------------------------------|--------------------------------------|------------------------------------------------------------------------------------------------------------------------|
| Гость                                 | 401                                  | AccessJwtGuard останавливает запрос при чтении куки                                    |
| Пользователь с `role = user`  | 403                                  | [[RolesGuard]] проверяет роль, если не ['admin'], то не пускает |
| Пользователь с `role = admin` | 200 ОК, { status: 'ok'}            | [[RolesGuard]] пропускает запрос, `ping()` возвращает ответ    |
