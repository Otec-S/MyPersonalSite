# Мой персональный сайт

Одностраничное портфолио Сергея Григораша: React-приложение с i18n, адаптивной вёрсткой и автоматическим деплоем.

**Продакшен:** [otec-s.github.io/MyPersonalSite](https://otec-s.github.io/MyPersonalSite/)

## Возможности

- **Интернационализация** — переключение языка RU / EN в шапке; тексты загружаются из `public/locales/`
- **Интерактивный градиент** — следует за курсором на экранах ≥ 1000px; на меньших — фиксированная позиция
- **Якорная навигация** — отслеживает видимые секции при прокрутке; плавная прокрутка по клику
- **Адаптивная вёрстка** — основной брейкпоинт 1000px: на узких экранах навигация скрывается, у секций появляются sticky-заголовки
- **Блок «Опыт»** — при наведении активный раздел подсвечивается, остальные затемняются
- **Публикации** — посты из LinkedIn: секция на главной и отдельная страница на каждый пост на русском и английском, переключатель языка остаётся на той же странице
- **Сертификаты** — горизонтальная карусель (CSS scroll-snap); клик открывает полноэкранное модальное окно; раздел скрывается, если нет изображений
- **Переключение темы** — светлая/тёмная тема через кнопку в шапке; по умолчанию всегда тёмная, ручной выбор сохраняется в `localStorage`
- **Социальные ссылки** — GitHub, LinkedIn, Telegram, email в шапке
- **Доступность** — `aria-label` на интерактивных элементах, семантическая разметка

## Технологии

| Категория | Стек |
|-----------|------|
| UI | React 18, TypeScript |
| Сборка | Vite 8, `@vitejs/plugin-react-swc` |
| Стили | CSS Modules, PostCSS + autoprefixer |
| i18n | i18next, react-i18next, i18next-http-backend |
| Иконки | vite-plugin-svgr (SVG как React-компоненты) |
| Качество кода | ESLint 9 (flat config), Prettier |
| Тесты | Vitest, Testing Library, jsdom |

<div>
  <img src="https://github.com/devicons/devicon/blob/master/icons/react/react-original-wordmark.svg" title="React" alt="React" width="40" height="40"/>&nbsp;
  <img src="https://github.com/devicons/devicon/blob/master/icons/typescript/typescript-original.svg" title="TypeScript" alt="TypeScript" width="40" height="40"/>&nbsp;
  <img src="https://github.com/devicons/devicon/blob/master/icons/vitejs/vitejs-original.svg" title="Vite" alt="Vite" width="40" height="40"/>&nbsp;
  <img src="https://github.com/devicons/devicon/blob/master/icons/postcss/postcss-original.svg" title="PostCSS" alt="PostCSS" width="40" height="40"/>&nbsp;
  <img src="https://github.com/devicons/devicon/blob/master/icons/html5/html5-original.svg" title="HTML" alt="HTML" width="40" height="40"/>&nbsp;
  <img src="https://github.com/devicons/devicon/blob/master/icons/css3/css3-original.svg" title="CSS" alt="CSS" width="40" height="40"/>&nbsp;
</div>

## Быстрый старт

```bash
npm install        # установка зависимостей
npm run dev        # локальная разработка (Vite dev server)
npm run build      # production-сборка в dist/ (base: /MyPersonalSite/)
npm run preview    # предпросмотр сборки из dist/
npm run lint       # проверка ESLint
npm test           # юнит- и компонентные тесты (Vitest)
```

Сборка для корневого домена (reg.ru и аналоги):

```bash
npm run build:dist2   # сборка в dist2/ (base: /)
npm run preview:dist2 # предпросмотр сборки из dist2/
npm run test:build    # проверка собранного dist2/: страницы постов, 404, sitemap
```

## Структура проекта

```
src/
  components/
    about/             # секция «Обо мне»
    experience/        # секция «Опыт»
    certificates/      # карусель сертификатов + модальное окно
    posts/             # секция «Публикации», разбор файлов постов
    post-page/         # страница поста
    not-found/         # страница «не найдено»
    header/            # шапка, переключатель языка
    theme-toggle/      # переключатель светлой/тёмной темы
    navigation/        # якорная навигация
    social-media/      # ссылки на соцсети
    gradient/          # фоновый градиент
    smooth-scroll/     # плавная прокрутка по якорям
    card/, stack-item/ # вспомогательные UI-компоненты
    shared/
      constants.ts
      links.ts         # внешние ссылки (резюме, соцсети)
      routing.ts       # адреса /{язык}/posts/{slug}/ и смена языка
      hooks/           # useSectionVisibility, usePageMeta
  content/posts/       # посты: <дата-slug>/ru.md и en.md
  assets/
    icons/             # SVG-иконки
    certificates/      # изображения сертификатов (.webp и др.)
  utils/i18n/          # конфигурация i18next
  styles/reset.css
public/locales/
  ru/translation.json
  en/translation.json
```

## Сертификаты

Файлы кладутся в `src/assets/certificates/` (`.png`, `.jpg`, `.jpeg`, `.webp`, `.pdf`). Файлы подхватываются автоматически через `import.meta.glob` в `certificates.data.ts` — ручная регистрация не нужна. Заголовок карточки формируется из имени файла: `claude-101.webp` → «Claude 101».

## Публикации

Каждый пост — папка `src/content/posts/<YYYY-MM-DD-slug>/` с файлами `ru.md` и `en.md`:

```markdown
---
title: Первое предложение поста, как в LinkedIn
date: 2026-12-15
linkedinUrl: https://www.linkedin.com/feed/update/urn:li:activity:7538464845373984768/
original: true
---

Текст поста как в LinkedIn: абзацы через пустую строку, ссылки становятся кликабельными.
```

`original: true` ставится только в файле на языке оригинала; на другой версии показывается пометка «Перевод с …». Тесты не пропустят пост без перевода, с пустым заголовком или текстом, с разными датой или ссылкой в двух файлах.

Новый пост:

```bash
npm run new-post -- --url "<ссылка на пост>" --slug "short title" --lang ru
```

Скрипт берёт дату из id поста и создаёт оба файла с пустыми заголовком и текстом. В Claude Code то же делает команда `/add-post`: вставьте текст поста и ссылку, она заполнит оба файла с переводом и запустит тесты. Без вашего согласия она ничего не коммитит.

При сборке пререндер сохраняет HTML каждой страницы поста на обоих языках и `404.html`, а `sitemap.xml` собирается из списка постов.

## Деплой

| Цель | Workflow | Сборка | Папка |
|------|----------|--------|-------|
| GitHub Pages | `.github/workflows/deploy.yml` | `npm run build` | `dist/` |
| reg.ru (FTP) | `.github/workflows/deploy-regru.yml` | `npm run build:dist2` | `dist2/` |

Оба workflow запускаются при push в ветку `main` и вручную через `workflow_dispatch`. На каждый pull request в `main` workflow `.github/workflows/ci.yml` запускает lint, тесты, сборку `dist2/` и `npm run test:build`.

Для GitHub Pages `base` в `vite.config.ts` задан как `/MyPersonalSite/`. Для reg.ru используется `--mode root` (или `VITE_BUILD_TARGET=root`), который переключает `base` на `/`, выходную папку на `dist2/` и генерирует `.htaccess` с CSP и защитными HTTP-заголовками.

## Контекст для AI

Файл [`CLAUDE.md`](./CLAUDE.md) содержит соглашения по коду, структуру компонентов и правила для AI-агентов.
