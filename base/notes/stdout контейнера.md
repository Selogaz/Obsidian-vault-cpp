---
tags:
  - note/specific/exact
  - category/computer_science/ai-engineering
aliases: []
deck: obsidian::computer_science::ai-engineering
icon: 📝
color: "#d0a570"
created: 2026-12-29T20:15:30+04:00
updated: 2026-12-29T20:16:42+04:00
---

**Stdout контейнера**
—
канал, куда главный процесс внутри контейнера пишет свои обычные сообщения и данные, а рантайм(Docker/[[kubernetes]]) перехватывает их как логи и вывод
<!--SR:!fsrs,2027-01-06T07:33:12.585Z,5,4.9500047,7.65556346,2,5,0,0,2027-01-01T07:33:12.585Z-->

Это делают, т.к. по подходу [[12-Factor App]] приложению не нужно знать, где лежит диск и кто собирает логи – оно просто пишет в `stdout/stderr`, а сборщики (Fluentd, Vector, Filebeat) забирают поток централизовано.
