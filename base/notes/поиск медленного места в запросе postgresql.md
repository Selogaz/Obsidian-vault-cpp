---
tags:
  - note/specific/exact
  - category/computer_science/sql
aliases: []
deck: obsidian::computer_science::sql
cssclasses:
icon: 📝
color: "#d0a570"
created: 2026-12-23T22:34:09+04:00
updated: 2026-12-23T22:36:24+04:00
---

**Чем в PostgreSQL посмотреть, на что уходит время запроса?**
—
`EXPLAIN ANALYZE`: выполняет запрос и показывает план с реальным временем.[^1]
<!--SR:!fsrs,2026-12-30T07:33:24.630Z,4,4.19933095,5.19004872,2,3,0,0,2026-12-26T07:33:24.630Z-->

## Подробнее

Обычный `EXPLAIN` показывает только оценки и запрос не выполняет.

> [!warning] Осторожно
> `EXPLAIN ANALYZE` с `UPDATE` или `DELETE` действительно изменит данные.

Что искать: чтение всей таблицы (`Seq Scan`) там, где нужна малая часть строк. См. [[java индексы|индексы]].

[^1]: [PostgreSQL: Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)
