# «Зерно» — спешелти-кофе и обжарка (лендинг)

## Концепт

**Design system: "Artisanal Origin"** — tactile editorial, тёплый, ремесленный.
Большие фотографии кофе, асимметричная редакторская сетка, мягкая форма (radius 4px),
глубина через тональные слои и волосяные линии — **без теней, без градиентов,
без синего/фиолетового/неона**. Шрифт-дисплей **Fraunces** (выразительный
высококонтрастный serif), тело — **Hanken Grotesk**, метки — Hanken 700 ALL-CAPS.
Палитра: крем, эспрессо, зелёный (сырое зерно), медь (CTA/цена).

Копирайт — русский, короткий, конкретный. Tasting notes — обычным текстом, без эмодзи.

## Stitch ref

Базируется на Stitch-референсе «Artisanal Origin» + ресёрч спешелти-кофеен:
полноэкранный атмосферный hero (пар над чашкой), редакторские bleed-фото,
сезонный список обжарки с tasting-notes и зелёными flavor-чипами, тёмная
эспрессо-полоса для подписки.

## Сигнатура — «Путь зерна»

Горизонтальное путешествие на **чистом CSS scroll-snap** (НЕ GSAP pin):
`overflow-x:auto; scroll-snap-type:x mandatory`, 5 станций-панелей
(Ферма → Обжарка → Помол → Пролив → Чашка), фоны шагают от `--green` (сырое)
через коричневые к `--espresso` (чашка). Кнопки prev/next + точки прогресса,
активная точка по позиции скролла, клавиатура (←/→/Home/End), reduced-motion
(без smooth). Лента скроллится **внутри себя** — страница остаётся 100% ширины.

## Структура

- **header** — минимальный, вордмарк «Зерно» + рукописный знак, прозрачный над hero
  → frosted при скролле; бургер на мобиле.
- **hero** — full-bleed фото (пар над чашкой), Fraunces «Кофе как ритуал»,
  медный CTA «Забронировать столик» + микролинк «Меню дня».
- **intro/atmosphere** — короткая редакторская строка + 2 bleed-фото (обжарка / руки).
- **«Путь зерна»** — сигнатурная горизонтальная лента.
- **menu** — сезонная обжарка 01–06, tasting-note строкой + цена медью + зелёные чипы.
- **subscription** — тёмная эспрессо-полоса, 3 плана, медный CTA.
- **team** — 3 портрета бариста, имя + метод заваривания (label).
- **find us** — часы + адрес + Яндекс map-widget iframe (без ключа).
- **footer** — тёплая тёмная полоса, метки, ссылки.

## Архитектура файлов

```
zerno-coffee/
├─ index.html              ← разметка (block builders читают её)
├─ css/
│  ├─ settings.css         ← токены (палитра, шрифты, --container 1280, --pad-x, reveal vars)
│  ├─ base.css             ← reset, overflow-guards, surfaces, grain, .btn/.chip, REVEAL contract
│  └─ blocks/              ← по файлу на секцию (пишут block builders)
│     ├─ header.css  hero.css  intro.css  path.css  menu.css
│     ├─ subscription.css  team.css  find.css  footer.css
├─ js/
│  ├─ main.js              ← точка входа, импорт ES-модулей
│  └─ modules/
│     ├─ reveal.js         ← КАНОНИЧЕСКИЙ (скопирован verbatim из advokat-praktika)
│     ├─ nav.js            ← frosted header + бургер-drawer (aria-driven)
│     └─ bean-path.js      ← «Путь зерна» scroll-snap контроллер
└─ img/                    ← 8 локальных фото (curator) + CREDITS.txt
```

## Жёсткие правила (соблюдены)

- **REVEAL**: `reveal.js` скопирован verbatim. Контракт в base.css ОДИН раз:
  `[data-reveal]{opacity:0; transform:translateY(14px)}` → `.is-revealed`.
  Блоки только переключают `.is-revealed`, своего gating не изобретают.
  Reduced-motion blanket показывает всё.
- **NO OVERFLOW @390px**: `html{overflow-x:clip}` + `body{overflow-x:hidden}`.
  Full-bleed через `.u-bleed` (100vw, clipped). Лента «Путь зерна» скроллится внутри.
- **MOBILE GRID**: мобильные оверрайды должны переиспользовать те же `nth-child`
  селекторы, что и десктоп (block builders — внимание к специфичности).
- Wide container, image-led, короткий текст, полосы-band, smooth reveals, локальные фото.

## Как запустить

Статика, сборка не нужна. Из папки проекта:

```bash
cd D:/claudeME/zerno-coffee
python -m http.server 5173
# открыть http://localhost:5173
```

Нужен HTTP-сервер (а не file://), потому что `main.js` — ES-модуль с импортами.
Любой статик-сервер подойдёт (`npx serve`, Live Server и т.п.).

## Проверка перед сдачей

- [ ] Все `<img>` указывают на существующие файлы в `img/`.
- [ ] Нет горизонтального скролла страницы на 390px (лента скроллит внутри).
- [ ] Все `[data-reveal]` проявляются; reduced-motion показывает всё сразу.
- [ ] Бургер открывает/закрывает drawer, Esc закрывает, ссылки закрывают.
- [ ] «Путь зерна»: prev/next, точки, клавиатура, активная точка по скроллу.
- [ ] Колонки корректно стекаются на мобиле (block builders).
