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
updated: 2026-12-23T22:39:48+04:00
---

**Какое соединение сохранит клиентов без заказов?**
—
`LEFT JOIN`, клиенты слева.[^1]
<!--SR:!fsrs,2026-12-25T06:59:02.593Z,1,0.42437996,5.20002037,2,2,0,0,2026-12-24T06:59:02.593Z-->

## Подробнее

Для каждой строки слева в результате будет хотя бы одна строка. Если заказов нет, столбцы заказа заполняются `NULL`. `INNER JOIN` такого клиента отбросит.

```sql
SELECT c.name, o.amount
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id;
```

[^1]: [PostgreSQL: Table Expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html)
