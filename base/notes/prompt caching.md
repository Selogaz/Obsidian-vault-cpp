---
tags:
  - note/basic/primary
  - category/computer_science/ai-engineering
aliases: []
deck: obsidian::computer_science::ai-engineering
icon: 📝
color: "#70a0b5"
created: 2026-11-26T01:17:46+04:00
updated: 2026-12-27T19:15:40+04:00
---

**Как расположить части промпта, чтобы работал prompt caching?**
—
Неизменное в начало, меняющееся в конец: кэшируется только совпавшее начало.[^src]
<!--SR:!fsrs,2026-12-30T06:47:05.530Z,2,2.3065,2.11121424,2,2,0,0,2026-12-28T06:47:05.530Z-->

## Подробнее

introduced in 2024: OpenAI announced it on October 1, 2024[^date]
It putting examples in a cached system prompt rather than the user turn.
In 2026 its standart practice for cost and latency reasons.

[^src]: [OpenAI: Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching)
[^date]: [OpenAI: Prompt Caching in the API](https://openai.com/index/api-prompt-caching/)
