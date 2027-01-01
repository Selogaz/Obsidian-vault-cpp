---
tags:
  - note/specific/exact
  - category/computer_science/sql
aliases:
deck: obsidian::computer_science::sql
cssclasses:
icon: 📝
color: "#d0a570"
created: 2026-12-25T12:56:49+04:00
updated: 2026-12-25T12:56:49+04:00
---

```text
products       photos             reviews
id | name      id | product_id    id | product_id
---+-------    ---+-----------    ---+-----------
 1 | Чайник    11 | 1             21 | 1
               12 | 1             22 | 1
               13 | 1             23 | 1
                                  24 | 1
```
```sql
SELECT p.name, ph.id, r.id
FROM products p
LEFT JOIN photos ph ON ph.product_id = p.id
LEFT JOIN reviews r ON r.product_id = p.id;
```
**Сколько строк вернёт запрос?**
—
12: каждое фото встанет в пару с каждым отзывом (3 × 4).[^1]
<!--SR:!fsrs,2027-01-24T06:47:51.052Z,24,23.8839053,1,2,3,0,0,2026-12-31T06:47:51.052Z-->

## Подробнее

Второй `JOIN` работает с результатом первого: после `photos` у товара 3 строки, и к каждой присоединяются 4 отзыва. Складывать 3 + 4 нельзя, потому что строки первого шага не выводятся отдельно, а достраиваются.

Если совпадений справа нет, `LEFT JOIN` оставляет одну строку с `NULL`: товар без фото с 4 отзывами даст 4 строки.

Связано: [[потеря клиентов без заказов при соединении таблиц]]

[^1]: [PostgreSQL: Table Expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html)
