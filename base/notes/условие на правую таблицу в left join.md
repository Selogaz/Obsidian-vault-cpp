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

```text
customers      orders
id | name      id | customer_id | created_at
---+------     ---+-------------+-----------
 1 | Анна      11 | 1           | 2026-12-10
 2 | Борис     12 | 2           | 2026-11-05
 3 | Вера
```
```sql
SELECT c.name, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id;
```
**Нужны все три клиента, но заказы только за декабрь. Куда добавить условие на `o.created_at`: в `ON` или в `WHERE`?**
—
В `ON`. Условие в `WHERE` отбросит Бориса и Веру: у них нет декабрьских заказов.[^1]
<!--SR:!fsrs,2027-01-08T06:46:09.252Z,8,8.25137487,7.35578302,2,6,1,0,2026-12-31T06:46:09.252Z-->

## Подробнее

`ON` применяется во время соединения и решает, какие заказы считать парой клиенту. `WHERE` отсеивает уже готовые строки. У Веры заказов нет, и `created_at` равен `NULL`. У Бориса дата обычная, но ноябрьская. Проверку в `WHERE` не проходят оба.

```sql
SELECT c.name, o.id
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.id
  AND o.created_at >= '2026-12-01'
  AND o.created_at < '2027-01-01';
```

| name | id |
|---|---|
| Анна | 11 |
| Борис | `NULL` |
| Вера | `NULL` |

Связано: [[потеря клиентов без заказов при соединении таблиц]]

[^1]: [PostgreSQL: Table Expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html)
