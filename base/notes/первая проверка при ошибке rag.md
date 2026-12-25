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
<!--SR:!fsrs,2026-12-26T06:55:02.942Z,2,2.29815136,3.4641143,2,2,0,0,2026-12-24T06:55:02.942Z-->

## Подробнее

| Нужный фрагмент | Где искать причину |
|---|---|
| Не найден | Поиск: разбиение, эмбеддинги, запрос, число результатов |
| Найден | [[ошибка генерации в rag\|Генерация]] |

Связано: [[RAG]]

[^1]: [Husain, Shankar: How should I approach evaluating my RAG system?](https://hamel.dev/blog/posts/evals-faq/how-should-i-approach-evaluating-my-rag-system.html)
