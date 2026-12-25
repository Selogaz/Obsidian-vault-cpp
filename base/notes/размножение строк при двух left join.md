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

**У товара 3 фото и 4 отзыва. Сколько строк он даст, если к `products` присоединить через `LEFT JOIN` и `photos`, и `reviews` по `product_id`?**
—
12: каждое фото встанет в пару с каждым отзывом (3 × 4).[^1]

## Подробнее

Второй `JOIN` работает с результатом первого: после `photos` у товара 3 строки, и к каждой присоединяются 4 отзыва. Складывать 3 + 4 нельзя, потому что строки первого шага не выводятся отдельно, а достраиваются.

Если совпадений справа нет, `LEFT JOIN` оставляет одну строку с `NULL`: товар без фото с 4 отзывами даст 4 строки.

Связано: [[left join для клиентов без заказов]]

[^1]: [PostgreSQL: Table Expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html)
