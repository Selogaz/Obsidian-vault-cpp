---
tags:
  - note/specific/exact
  - category/computer_science/sql
aliases:
deck: obsidian::computer_science::sql
cssclasses:
icon: 📝
color: "#d0a570"
created: 2026-12-23T22:34:08+04:00
updated: 2026-12-23T22:39:49+04:00
---

**Нужны все клиенты и их заказы за декабрь, даже если таких заказов нет. Куда в `customers LEFT JOIN orders` поставить условие на `orders.created_at`?**
—
В `ON`. Условие в `WHERE` отбросит клиентов без декабрьских заказов.[^1]
<!--SR:!fsrs,2026-12-26T07:30:28.188Z,2,2.3065,2.11121424,2,2,0,0,2026-12-24T07:30:28.188Z-->

## Подробнее

`ON` применяется во время соединения и решает, какие заказы считать парой клиенту. `WHERE` отсеивает уже готовые строки. У клиента совсем без заказов `created_at` равен `NULL`, а у клиента только со старыми заказами дата обычная, но не подходит. Проверку в `WHERE` не проходят оба.

Связано: [[left join для клиентов без заказов]]

[^1]: [PostgreSQL: Table Expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html)
