---
tags:
  - note/specific/exact
  - category/computer_science/sql
aliases: []
deck: obsidian::computer_science::sql
icon: 📝
color: "#d0a570"
created: 2027-01-01T15:40:31+04:00
updated: 2027-01-01T15:40:31+04:00
---

**Как выполнить DELETE, но сохранить данные?**
—
Обернуть его в транзакцию и откатить:
```sql
BEGIN; EXPLAIN ANALYZE DELETE ...; ROLLBACK;
```
