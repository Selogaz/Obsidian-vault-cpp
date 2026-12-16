---
tags:
  - note/specific/code
  - category/webdev
aliases:
  - props
deck: obsidian::webdev
icon: </>
color: "#ab4642"
created: 2026-05-26T21:19:07+03:00
updated: 2026-05-26T21:19:07+03:00
---

**props**
—
Пропсы - входные данные для компонентов.
Передача данных от родителя к дочернему компоненту.
<!--SR:!fsrs,2026-12-14T18:29:39.794Z,0,0.212,6.4133,1,1,0,0,2026-12-14T18:28:39.794Z-->

**Деструктуризация** пропсов в параметрах компонента.
```tsx
// Parent
<ListGroup items={cities} heading="Cities" />

// Child — типизация через interface
interface Props {
  items: string[];
  heading: string;
}

function ListGroup({ items, heading }: Props) {
  // ...
}
```
