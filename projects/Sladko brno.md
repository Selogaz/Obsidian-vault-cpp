---
tags:
  - status/hold
  - project/single
  - priority/high
aliases: []
description:
addition:
status: ❄
priority: ⏫
category:
meta:
problem:
creator:
production:
start: 2026-09-29
end:
url:
cover:
icon: ✏️
color: "#b87535"
created: 2026-09-29T13:17:01+04:00
updated: 2026-11-04T11:44:12+04:00
---

# Tasks
- [x] Отправить резюме созвона Сергею #task/next_action ➕ 2026-11-30 ✅ 2026-12-01
	- 2026-11-30T13:35:08+04:00 → 2026-11-30T13:57:04+04:00

- [ ] #context/work/dev Отправить заказчику вопросы 22–26 по доработкам блока 17 🔺 ➕ 2026-11-25
	- > Вопросы готовы в `artefacts/docs/customer-questions.md`, раздел «Доработки по письму 23.11». В первую очередь уточнить ассортимент cukroví и как передавать сложные запросы кондитеру.
- [ ] #task/one-off #context/work/dev Сверить, выкачена ли `launch-integration` на рабочий сервер ⏫ ➕ 2026-11-25
	- > Ветка сведена 10.11. В плане от 23.11 выкатка ещё не подтверждена. Сверить фактическую версию и, если ветка ещё не на сервере, согласовать выкатку перед развёртыванием блока 17.
- [ ] #task/one-off #context/work/dev Согласовать объём и цену пунктов 17.6 и 17.7 ⏫ ➕ 2026-11-25
	- > Пункты из письма от 23.11 про различение продуктов и подключение кондитера. По ним в плане отдельно отмечена несогласованная цена.
- [ ] #task/one-off #context/work/dev Проверить обязательную подпись входящих вебхуков Instagram на продакшене ⏫ ➕ 2026-10-21
	- > App Secret заменён и подпись проверена на живом событии 02.11. Уточнить, включена ли обязательная проверка после выкатки `launch-integration`. Если её ещё нет, включение и живая проверка входят в выкатку.
- [ ] #task/one-off #context/work/dev Проверить внешнюю доступность служебных маршрутов и закрыть открытые через nginx (подъюнит 11.1) ⏫ ➕ 2026-10-21
	- > Сверить `/test/lead`, `/poll/gmail`, `/reminders/run` и `/docs` по ROADMAP. Instagram уже был включён по записи от 05.11, поэтому сверяем фактическое состояние защиты.
- [ ] #task/one-off #context/work/dev Разобрать переписки для блока 17.0 🔼 ➕ 2026-11-25
	- > Первый шаг доработок из `artefacts/docs/plan-persona-voice.md`. Это разбор без правок на сервере, ответы заказчика для него не нужны.
- [ ] #task/one-off #context/work/dev Завести приватный git из `sladkobrno-prod` без секретов. `git clone` с сервера не использовать: там откат на `863fa74` без SendPulse и выключателя 🔽 ➕ 2026-10-21

- [x] #task/one-off Сравнил новое и старое тз - разницы почти нет ➕ 2026-11-02 ✅ 2026-11-02
- [x] #task/one-off Заменил instagram app secret на корректный ➕ 2026-11-02 ✅ 2026-11-02
- [x] #task/one-off Залить новые правки в соответствии с новым тз ⏫ ➕ 2026-10-31 ✅ 2026-11-02
- [x] #task/one-off #task/waiting_for #context/work/dev Получить доступы к Meta ➕ 2026-10-22 ✅ 2026-10-26
- [x] #task/one-off Создать аккаунт на developers.meta ➕ 2026-10-22 ✅ 2026-10-22
- [x] #task/one-off Проверить работоспособность проекта ➕ 2026-09-29 ✅ 2026-10-05
	- [x] #task/one-off Получить доступы к серверу ➕ 2026-09-30 ✅ 2026-09-30
	- [x] #task/one-off #task/next_action Скопировать активную сессию из firefox в chrome, чтобы клод мог все проверить. ➕ 2026-09-30 ✅ 2026-10-02
	- 2026-09-29T13:19:55+04:00 → 2026-09-30T12:30:55+04:00
- [-] #task/next_action Уточнить у заказчика: "запустить бота" = включить ответы в Instagram (снять `instagram_disabled.flag`)? Telegram-демо уже работает с сентября 🔺 ➕ 2026-10-21 ❌ 2026-10-22
- [x] #task/one-off Проверить, оплачен ли VPS (срок был 2026-10-10, проформа 193,60 CZK) или перенесён на аккаунт клиента. Бэкапов нет 🔺 ➕ 2026-10-21 ✅ 2026-10-22
- [x] #task/one-off #context/work/dev Архив боевого каталога и `Foto` вне сервера (подъюнит 11.0) ➕ 2026-10-21 ✅ 2026-11-02
- [x] #task/waiting_for Продлить домен sladkobrno.cz ➕ 2026-10-21 📅 2026-11-05 ✅ 2026-11-06
- [x] #task/one-off Не останавливать `sladkobrno-bot`, пока выключатель Instagram не вынесен из него (подъюнит 11.4) ➕ 2026-10-21 ✅ 2026-11-02
- [-] #task/one-off Переоформить аккаунты на клиента: VPS, SendPulse, OpenAI, Telegram-бот, Meta ➕ 2026-10-21 ❌ 2026-11-02
- [x] #task/one-off #context/work/dev Подтвердить решения владельца: доставка, счёт, самовывоз, демо-бот. Согласовать доработки 11.x ➕ 2026-10-21 ✅ 2026-10-26

~~~~tabs
tab: ☰ TOC
```table-of-contents
```

tab: ✔️ Tasks
```tasks
path includes {{query.file.path}}
group by heading
hide task count
```

tab: ➕ Additions
~~~tabs
tab: 🗣️ Interim
`BUTTON[add-addition]`
![[interim.base#📋 Workflow: Kanban (v)]]

tab: ✅ Task notes
`BUTTON[add-task-note]` `BUTTON[add-milestone-note]`
![[tasks.base#📋 Workflow: Kanban (v)]]
~~~
~~~~

# Description

3 Проект от Никиты Асташко

Код и доки: `~/Projects/work/Astashko/sladko` (наводка – `artefacts/docs/NEXT-SESSION.md`), боевая копия – `sladkobrno-prod`.

На сервере два сервиса:
- `sladkobrno-bot` – Telegram-демо `@sladko_brno1234_bot`, в нём же выключатель "инста вкл/выкл";
- `sladkobrno-web` – Instagram-бот (FastAPI).

# Смена ssh пароля

Зайти в Servers and VPS
Нажать на ID сервера
recovery console
Нажать "send ctrl alt del"
Нажимать Esc до тех пор, пока не появится GRUB меню
Ubuntu → e
На строке, где linux заменить ro на rw, удалить console=ttyS0, добавить init=/bin/bash
ctrl + x

```
mount -o remount,rw /
```
```
passwd root
```

`sync`
`reboot -f`

# Защита вебхука

`enforce` – это режим, в котором сервер принимает от Instagram только сообщения с правильной подписью. Остальные отклоняются ещё до того, как бот их прочитает.

Каждое событие от Meta (сообщение клиента, эхо ответа владельца, прочтение, реакция) приходит с заголовком X-Hub-Signature-256: sha256=<хеш>. Хеш считается по тексту запроса с помощью секрета Instagram-приложения. Этот секрет знают только Meta и наш сервер. Поэтому если подпись сошлась, запрос точно от Meta и в пути не менялся.

# Правки

Бот не должен пересказывать просьбу клиента. Должен отвечать коротко.
