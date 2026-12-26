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
<!--SR:!fsrs,2026-12-27T07:38:11.784Z,1,0.640075,7.82431862,2,4,1,0,2026-12-26T07:38:11.784Z-->

## Подробнее

| Нужный фрагмент | Где искать причину |
|---|---|
| Не найден | Поиск: разбиение, эмбеддинги, запрос, число результатов |
| Найден | [[ошибка генерации в rag\|Генерация]] |

Связано: [[RAG]]

[^1]: [Husain, Shankar: How should I approach evaluating my RAG system?](https://hamel.dev/blog/posts/evals-faq/how-should-i-approach-evaluating-my-rag-system.html)
