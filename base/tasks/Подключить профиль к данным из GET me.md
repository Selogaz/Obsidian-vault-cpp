---
tags:
  - category/webdev
  - task/default
aliases:
description: Профиль показывает реальные данные из /me, остальное на моках.
id: ПОМ-28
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

Профиль подмешивает данные из `/me` поверх мока витрины (`mergeUserIntoOverview` в `services/profile-overview.ts`).

- Реальные: всего игр, любимые класс и раса, последняя игра, список рамок.
- На моке: время в игре, смерти, победы, квесты, достижения, подписи под значениями, надетая рамка.
- Совместимо со старым `/me`: без `stats`/`frames` профиль показывает мок.
