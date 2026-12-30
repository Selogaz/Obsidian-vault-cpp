---
tags:
  - note/basic/primary
  - category/computer_science/ai-engineering
aliases: []
deck: obsidian::computer_science::ai-engineering
icon: 📝
color: "#70a0b5"
created: 2026-11-26T01:47:21+04:00
updated: 2026-12-27T19:15:40+04:00
---

**Модель вернула JSON точно по схеме. Можно ли верить значениям?**
—
Нет. Схема задаёт форму ответа, а значения нужно проверять отдельно.[^src]
<!--SR:!fsrs,2027-01-10T07:05:49.474Z,11,10.97104786,2.1043314,2,3,0,0,2026-12-30T07:05:49.474Z-->

## Подробнее

Ability of model to return data in JSON format instead of unstructured text. For example:
```js
import { z } from 'zod'

const response = await agent.generate('Help me plan my day.', {
  structuredOutput: {
    schema: z.array(
      z.object({
        name: z.string(),
        activities: z.array(z.string()),
      }),
    ),
  },
})
```

Structured output and model routing compose nicely together:
- route to a cheaper/faster model for structured extraction tasks
- they tend to require less reasoning than open-ended generation.

[^src]: [Claude: Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
