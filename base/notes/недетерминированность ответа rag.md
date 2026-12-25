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

**Делает ли RAG ответ детерминированным?**
—
Нет. Он добавляет в промпт найденный текст, а отвечает LLM.[^1]
<!--SR:!fsrs,2026-12-26T06:59:19.579Z,2,2.3065,2.11121424,2,2,0,0,2026-12-24T06:59:19.579Z-->

## Подробнее

Поэтому бот может ошибиться, даже если в базе всё верно: поиск принёс не то или модель исказила найденное.

Связано: [[RAG]], [[первая проверка при ошибке rag]]

[^1]: [Lewis et al., 2020: Retrieval-Augmented Generation](https://arxiv.org/abs/2005.11401)
