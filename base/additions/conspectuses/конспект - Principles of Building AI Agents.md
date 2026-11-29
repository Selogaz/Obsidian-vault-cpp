---
tags:
  - source/article/paper
  - mark/log/conspectus
  - category/webdev
aliases: []
description:
status: 🟦
source:
  - "[[Principles of Building AI Agents]]"
start: 2026-11-26T00:45:51+04:00
end:
summary:
next:
url:
icon: 📓
color: "#6f97c8"
created: 2026-11-26T00:45:51+04:00
updated: 2026-11-26T12:17:05+04:00
---

> [!toc]+
> ```table-of-contents
> ```

# Промптинг [[LLM]]

История AI:
- 2017г, статья Google "Attention is all you need"
- 2022 [[OpenAI]] представили миру ChatGPT

[[Anthropic]]
[[Gemini]]
[[Llama]]
[[Mistral]]
[[DeepSeek]]
[[Qwen]]

Accuracy vs cost/latency

low effort gives a low latency

## Rules of great prompts

- system prompt
	- clear role
	- specific constraints( always do that way, not another)
	- explicit instructions what to avoid
- more examples for LLM
	- more examples = more guidance, but also more time.

[[prompt caching]]

Ask a model to give you a prompt, if you're not sure where to start.

код базового агента mastra
```js
import { Memory } from '@mastra/memory'
import { Agent } from '@mastra/core/agent'

export const agent = new Agent({
  name: 'my-agent',
  instructions: 'You are a helpful assistant',
  model: 'openai/gpt-5.1',
})
```

## Model routing

Adds an ability to quickly test and experiment with different models.

Mastra have a built-in model routing. Its gives a way to make one-line fix to swap in a different model or provider. Instead of needing to rip out a provider SDK.

### Structured output

[[structured output]]
