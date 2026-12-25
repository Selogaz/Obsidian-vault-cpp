---
tags:
  - note/specific/exact
  - category/computer_science/sql
aliases:
deck: obsidian::computer_science::sql
cssclasses:
icon: 📝
color: "#d0a570"
created: 2026-12-25T13:58:46+04:00
updated: 2026-12-25T13:58:46+04:00
---

| course | score |
|---|---:|
| SQL | 5 |
| SQL | 3 |
| SQL | 5 |
| Git | 3 |
| Git | 4 |
| CSS | 5 |
```sql
SELECT course, AVG(score)
FROM reviews
WHERE score < 4
GROUP BY course;
```
**Нужны курсы со средней оценкой ниже 4. Какой лишний курс вернёт запрос и как его исправить?**
—
SQL: `WHERE` отбросит его пятёрки до подсчёта, и средняя станет 3 вместо 4.33. Вместо `WHERE` нужно `HAVING AVG(score) < 4`: оно отбирает готовые группы.[^1]

## Подробнее

Порядок: `WHERE` → `GROUP BY` и подсчёт → `HAVING`.

```sql
SELECT course, AVG(score)
FROM reviews
GROUP BY course
HAVING AVG(score) < 4;
```

| Условие | Результат |
|---|---|
| `WHERE score < 4` | SQL 3, Git 3 |
| `HAVING AVG(score) < 4` | Git 3.5 |

[^1]: [PostgreSQL: Table Expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html)
