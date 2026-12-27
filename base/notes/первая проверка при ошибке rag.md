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
<!--SR:!fsrs,2026-12-30T07:49:44.102Z,3,2.23566403,7.81172267,2,5,1,0,2026-12-27T07:49:44.102Z-->

## Подробнее

| Нужный фрагмент | Где искать причину |
|---|---|
| Не найден | Поиск: разбиение, эмбеддинги, запрос, число результатов |
| Найден | [[ошибка генерации в rag\|Генерация]] |

Связано: [[RAG]]

[^1]: [Husain, Shankar: How should I approach evaluating my RAG system?](https://hamel.dev/blog/posts/evals-faq/how-should-i-approach-evaluating-my-rag-system.html)
