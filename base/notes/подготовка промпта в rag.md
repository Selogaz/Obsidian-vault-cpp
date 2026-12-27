---
tags:
  - note/specific/exact
  - category/computer_science/ai-engineering
aliases:
deck: obsidian::computer_science::ai-engineering
cssclasses:
icon: 📝
color: "#d0a570"
created: 2026-12-26T17:56:02+04:00
updated: 2026-12-26T17:56:02+04:00
---

**RAG-бот получил вопрос. Что код сделает до вызова LLM?**
—
Найдёт близкие по смыслу фрагменты базы и вставит их текст в промпт вместе с вопросом.[^1]
<!--SR:!fsrs,2026-12-29T08:00:20.158Z,2,2.3065,4.743334,2,3,0,0,2026-12-27T08:00:20.158Z-->

## Подробнее

LLM видит только этот промпт. О фрагментах, которые в него не попали, она не знает.

Связано: [[RAG]], [[RAG и фрагменты]]

[^1]: [Anthropic: Contextual Retrieval](https://www.anthropic.com/engineering/contextual-retrieval)
