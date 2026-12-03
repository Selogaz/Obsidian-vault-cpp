---
tags:
  - category/webdev
  - task/default
aliases: []
description: Выяснить, какие поля пользователя доступны фронтенду через GET /api/me.
id: ПОМ-22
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
created: 2026-11-26T13:59:12+04:00
updated: 2026-12-02T22:41:00+04:00
---

Открой `apps/api/src/auth/me.controller.ts` и сравни `select` в `GET /api/me` с `model User` из `schema.prisma`.

## Наблюдения

- Какие поля приходят на фронтенд?
	- `user: { id, email, role }`
- Хватит ли этого ответа, чтобы показать никнейм в личном кабинете?
	- понятия не имею. Вроде бы nickname не приходит на фронт. Получается, что нет.

Показать никнейм из этого ответа нельзя. `nickname` есть в модели `User`, но контроллер не включает его в `select`.
