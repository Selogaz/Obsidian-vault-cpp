---
tags:
  - note/specific/exact
  - category/webdev
aliases:
  - familyId
deck:
cssclasses:
icon: 📝
color: "#d0a570"
created: 2026-12-03T01:18:43+04:00
updated: 2026-12-03T01:18:43+04:00
---

`familyId` — постоянный идентификатор одного входа в аккаунт в бэкенде [[Подземелья Максвелла|Подземелий Максвелла]]. При входе сервер создаёт новый `familyId`. При обновлении токена сервер создаёт новую строку `RefreshSession` с новым `sid` и переносит в неё тот же `familyId`.[^rotation]

Например, после входа в Chrome строка с `sid = 1` имеет `familyId = A`. После обновления токена в той же сессии у новой строки `sid = 2` и прежний `familyId = A`. Отдельный вход на телефоне получает `familyId = B`.

Access JWT содержит `sub` (ID аккаунта) и `familyId`. На защищённом запросе сервер проверяет, что в Postgres для этой пары есть действующая строка `RefreshSession`. При смене пароля сервер отзывает остальные сессии аккаунта. Если пароль поменяли в Chrome, сессия `A` продолжает работать, а телефон с `familyId = B` получает `401` при следующей проверке, даже если срок его access JWT ещё не истёк.[^revocation]

[[Подземелья Максвелла — план смены никнейма и пароля#Завершение сессий на других устройствах|План завершения сессий на других устройствах]]

[^rotation]: `DnD-backend/apps/api/src/auth/auth.service.ts`, методы `login` и `refreshRotate`.
[^revocation]: `DnD-backend/apps/api/src/auth/session-check.service.ts` и метод `changePassword` в `auth.service.ts`.
