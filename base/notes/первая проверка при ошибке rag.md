---
tags:
  - note/specific/exact
  - category/computer_science/ai-engineering
aliases:
deck: obsidian::computer_science::ai-engineering
cssclasses:
icon: 📝
color: "#d0a570"
created: 2026-12-23T22:34:09+04:00
updated: 2026-12-23T22:34:09+04:00
---

**В базе знаний всё верно, а RAG-бот ошибся. Что проверить первым?**
—
Попал ли нужный фрагмент в результаты поиска.[^1]
<!--SR:!fsrs,2027-01-07T06:39:07.614Z,7,7.18136647,7.79913932,2,6,1,0,2026-12-31T06:39:07.614Z-->

## Подробнее

| Нужный фрагмент | Где искать причину |
|---|---|
| Не найден | Поиск: разбиение, эмбеддинги, запрос, число результатов |
| Найден | [[ошибка генерации в rag\|Генерация]] |

Связано: [[RAG]]

[^1]: [Husain, Shankar: How should I approach evaluating my RAG system?](https://hamel.dev/blog/posts/evals-faq/how-should-i-approach-evaluating-my-rag-system.html)
