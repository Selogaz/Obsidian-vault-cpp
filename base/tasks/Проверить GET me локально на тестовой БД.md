---
tags:
  - category/webdev
  - task/default
aliases:
description: Подтверждено в рантайме, что /me стартует и отдаёт верные данные.
id: ПОМ-29
attribute: quality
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
created: 2026-12-03T22:49:24+04:00
updated: 2026-12-03T22:49:24+04:00
---

Локальный прогон без `.env`: свои Postgres и Redis в Docker, `prisma db push`, данные вставлены SQL во временную базу.

- Приложение стартует, DI собирается, `GET /api/me` отвечает; без cookie — 401.
- Все поля сошлись с ожидаемыми, включая дубли рамок, NPC, чужие записи и fallback названия на `en`.
- Попутно: `prisma migrate deploy` на чистой БД падает (`relation "Class" does not exist`), `seed.js` устарел (`prisma.ruleset`).
