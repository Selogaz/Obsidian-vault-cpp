---
tags:
  - note/specific/exact
  - category/computer_science/sql
aliases:
deck: obsidian::computer_science::sql
cssclasses:
icon: 📝
color: "#d0a570"
created: 2026-12-23T22:34:09+04:00
updated: 2026-12-23T22:39:49+04:00
---

**У клиента 7 нет платежей, и `SELECT SUM(amount) FROM payments WHERE client_id = 7` вернул `NULL`. Как изменить запрос, чтобы он вернул 0?**
—
Написать `COALESCE(SUM(amount), 0)` вместо `SUM(amount)`.[^1]
<!--SR:!fsrs,2026-12-25T07:40:14.837Z,1,0.48892084,5.18509795,2,3,0,0,2026-12-24T07:40:14.837Z-->

## Подробнее

`SUM` без строк или только по `NULL` возвращает `NULL`, а не ноль. `COALESCE` берёт первое значение, которое не `NULL`.

Связано: [[left join для клиентов без заказов]]

[^1]: [PostgreSQL: Aggregate Functions](https://www.postgresql.org/docs/current/functions-aggregate.html)
