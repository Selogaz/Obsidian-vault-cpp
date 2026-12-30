---
tags:
  - note/specific/exact
  - category/computer_science/ai-engineering
aliases: []
deck: obsidian::computer_science::ai-engineering
icon: 📝
color: "#d0a570"
created: 2026-12-29T20:17:45+04:00
updated: 2026-12-29T20:20:34+04:00
---

**12-Factor App**
—
Набор из 12 архитектурных правил для создания современных облачных веб-приложений и сервисов(SaaS), которые легко масштабировать, переносить между серверами и обновлять без простоев.
<!--SR:!fsrs,2026-12-31T07:30:57.241Z,1,1.37716224,6.71744685,2,4,0,0,2026-12-30T07:30:57.241Z-->

1. [[Codebase (12-Factor App)|Codebase]]
2. [[Dependencies (12-Factor App)|Dependencies]]
3. [[Config (12-Factor App)|Config]]
4. [[Backing services (12-Factor App)|Backing services]]
5. [[Build, release, run (12-Factor App)|Build, release, run]]
6. [[Processes (12-Factor App)|Processes]]
7. [[Port binding (12-Factor App)|Port binding]]
8. [[Concurrency (12-Factor App)|Concurrency]]
9. [[Disposability (12-Factor App)|Disposability]]
10. [[Dev-prod parity (12-Factor App)|Dev/prod parity]]
11. [[Logs (12-Factor App)|Logs]]
12. [[Admin processes (12-Factor App)|Admin processes]]

Контейнер по своей природе эфемерен: его могут убить, перезапустить или перенести на другой узел в любой момент. Принципы **stateless-процессов (№6)**, **конфигов через ENV (№3)**, **быстрого старта и graceful shutdown (№9)** и **логов в stdout (№11)** делают приложение полностью готовым к работе в Docker и Kubernetes без доработок.
