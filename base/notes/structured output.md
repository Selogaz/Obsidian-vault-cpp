---
tags:
  - note/basic/primary
aliases: []
icon: 📝
color: "#70a0b5"
created: 2026-11-26T01:47:21+04:00
updated: 2026-11-26T01:47:21+04:00
---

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
