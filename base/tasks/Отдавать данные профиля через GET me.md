---
tags:
  - category/webdev
  - task/default
aliases:
description: GET /api/me отдаёт баланс, рамки и статистику профиля из БД.
id: ПОМ-27
attribute: feature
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
created: 2026-12-03T22:49:23+04:00
updated: 2026-12-03T22:49:23+04:00
---

Профиль должен получать всё для отображения через `/me`. Чего нет в БД — остаётся на моках.

Ответ: `user: { id, nickname, balance, frames: [{id, imageUrl}], stats: { totalGames, favoriteClass, favoriteRace, lastGame } }`.

- balance — `Wallet.rubies` (только чтение, кошелёк не создаётся).
- frames — купленные рамки (`ShopPurchase` → `ShopItem` FRAME), без дублей.
- totalGames — участия в комнатах, favoriteClass/Race — самые частые у персонажей игрока, lastGame — последняя комната.
- Логика в `me.service.ts`, контроллер тонкий. Если дополнительный запрос падает, `/me` всё равно отдаёт id и ник — чтобы не ломать проверку сессии.
