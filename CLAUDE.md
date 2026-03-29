# Store — Next.js + NestJS Интернет-магазин (Turborepo)

## ⚠️ ГЛАВНОЕ ПРАВИЛО — Agent Teams (читать ПЕРВЫМ)

**ЛЮБАЯ задача от пользователя (фича, баг-фикс, рефакторинг, улучшение) ОБЯЗАТЕЛЬНО выполняется через Agent Teams.**

Это правило имеет ВЫСШИЙ приоритет. Нет исключений. Даже если задача кажется простой — запускай Agent Teams.

**ЗАПРЕЩЕНО писать или редактировать код самостоятельно.** Весь код пишется ТОЛЬКО через агентов (Coder, Backend). Claude НЕ имеет права вносить изменения в код напрямую — только координирует агентов и проверяет результат. Если кажется что "проще сделать самому за 10 секунд" — всё равно запускай агента. Костыли появляются именно когда обходишь процесс.

- Запускать **team-lead** который координирует команду
- Порядок: **Architect → Backend → Coder → Designer → Reviewer → Security → Optimizer → Patterns → Tester → Manager**
- Агенты: `.claude/agents/` — `team-lead.md`, `architect.md`, `backend.md`, `coder.md`, `designer.md`, `reviewer.md`, `security.md`, `optimizer.md`, `patterns.md`, `tester.md`, `manager.md`
- Код без ревью **Reviewer** — НЕ готов
- Код без тестов **Tester** — НЕ завершён
- Если задача только фронт — пропустить Backend. Если только бэк — пропустить Coder. Но Reviewer и Tester — ВСЕГДА.

## Автокоррекция при нарушении правил

Когда пользователь указывает на нарушение правила (или Claude замечает сам), НЕМЕДЛЕННО выполнить ВСЕ 3 шага:

1. **СТОП** — прекратить текущую работу
2. **Feedback memory** — создать файл `memory/feedback_<описание>.md` с:
   - Какое правило нарушено
   - Что именно произошло (конкретный пример)
   - Почему это плохо (последствия)
   - Как предотвратить (конкретный запрет)
3. **Усилить CLAUDE.md** — добавить конкретный запрет в соответствующую секцию, чтобы нарушение стало физически невозможным

Только после этих 3 шагов — продолжить работу через правильный процесс.

Цель: каждое нарушение УСИЛИВАЕТ правила. Одна и та же ошибка не повторяется дважды.

## Как работать с этим проектом (правила для Claude)

### 1. Чеклист перед каждой задачей
Перед написанием кода явно сообщать:
- Что собираюсь сделать
- Какие файлы будут затронуты
- Какие тесты напишу или обновлю
- Ждать подтверждения перед началом

**ОБЯЗАТЕЛЬНО после написания/редактирования каждого файла** — прогнать через чеклист аудита (MEMORY.md) перед тем как считать задачу завершённой. Не пропускать ни одного пункта. Не полагаться на "я и так помню правила" — проверять явно.

**При добавлении нового правила в этот файл** — СРАЗУ добавить соответствующий пункт в чеклист аудита (MEMORY.md). Правило без пункта в чеклисте = правило которое будет забыто.

**ПЕРЕД написанием нового файла** — прочитать самый похожий существующий файл, проверить какие компоненты/хуки/утилиты уже есть. Не изобретать — переиспользовать.

### 2. Ветки и коммиты
- Каждый новый функционал — новая ветка, checkout от `develop`
- Формат имени ветки: `feature/название-фичи`
- Один коммит = одна завершённая фича или модуль
- Не делать коммит пока тесты не проходят
- Формат: `feat: описание` / `fix: описание` / `refactor: описание`
- После завершения фичи — merge в `develop`, потом `develop` → `release-candidate` → `main`

### 3. Swagger документация
- Установлен `@nestjs/swagger`
- Документация доступна: http://localhost:3001/api/docs
- Все контроллеры должны иметь `@ApiTags()` и описания

### 4. Стиль кода (можно изменить в любой момент)
- Одинарные кавычки везде
- Точка с запятой в конце строк
- Отступ: 2 пробела
- Именование: camelCase для переменных, PascalCase для классов/типов
- Async/await вместо .then()/.catch()
- Не использовать `any` без крайней необходимости
- **Типы должны отражать реальность, без костылей**:
  - Если поле может быть `undefined` (API не всегда возвращает) — тип `?` (опциональный), не обязательный
  - ЗАПРЕЩЕНО `as unknown as Type`, `as any`, `// @ts-ignore` для обхода типов — это скрывает баги
  - Если TypeScript ругается — значит есть реальная проблема, нужно её исправить, а не замолчать
  - Defensive coding: `data.field ?? []` / `data.field ?? {}` для опциональных полей из API
  - Типы пишутся один раз правильно — потом TypeScript сам ловит ошибки во всех местах использования

### 5. Безопасность — приоритет
- **Код должен быть невозможно взломать** — думать как атакующий при каждом решении
- **Валидация на КАЖДОМ уровне**: frontend (Zod), backend (class-validator), база (Prisma constraints)
- **Никогда не доверять данным от клиента**: всегда валидировать, санитизировать, проверять типы
- **SQL injection**: только Prisma ORM, никаких raw SQL без параметризации
- **XSS**: не использовать `dangerouslySetInnerHTML`, экранировать пользовательский ввод
- **CSRF/CORS**: строгая настройка CORS (только разрешённые origins), httpOnly cookies
- **Авторизация**: КАЖДЫЙ endpoint проверяет права доступа (JWT guard + Roles guard). Никогда не полагаться только на frontend-проверки — backend ВСЕГДА проверяет повторно
- **ID пользователя**: брать ТОЛЬКО из JWT токена (`req.user`), НИКОГДА из тела запроса или query параметров
- **Rate limiting**: защита от brute-force и DDoS на критичных эндпоинтах (auth, orders, reviews)
- **Загрузка файлов**: проверять тип, размер, содержимое. Не доверять расширению файла
- **Секреты**: никогда не логировать токены, пароли, ключи. Не коммитить `.env`
- **Ошибки**: не раскрывать внутреннюю информацию (stack traces, SQL ошибки) пользователю — только generic messages
- **Зависимости**: не устанавливать пакеты без необходимости, проверять что пакет популярный и поддерживаемый

### 6. Ошибки в admin-мутациях — ОБЯЗАТЕЛЬНО
- **КАЖДАЯ мутация в admin** (`useMutation`) ОБЯЗАНА иметь `onError: (err) => reportAdminError(err, 'Контекст')`
- Импортировать: `import { reportAdminError } from '@/lib/errorReporter'`
- `reportAdminError` делает: `toast.error()` + `api.post('/logs', ...)` — пользователь видит уведомление, лог сохраняется
- Контекст = понятное описание: `'Создание товара'`, `'Обновление категории'`, `'Удаление тега'`
- Касается всех хуков: `useAdmin.ts`, `useProducts.ts` (категории/теги), любых новых admin-хуков
- Мутация без `onError` = баг будет проглочен молча

### 7. Качество кода — уровень Senior
- **Писать код как Senior-разработчик, думать как архитектор высшего класса**
- Код должен выглядеть так, будто его писал опытный инженер из топовой компании — чистый, продуманный, масштабируемый
- Никаких "костылей", обходных решений ради скорости, или "потом поправим"
- Каждое решение должно быть обоснованным: правильные паттерны, правильные абстракции, правильная структура
- Если решение выглядит как "костыль" — остановиться и найти правильный подход
- Код должен быть самодокументируемым: понятные имена, логичная структура, очевидный flow
- Думать о масштабируемости, производительности и поддерживаемости при каждом решении

### 7. Валидация форм — обязательно глубоко продумывать
- **Перед реализацией любой формы** — явно ответить: какие поля обязательны? Есть ли ограничения длины? Должны ли значения быть уникальными? Какие форматы допустимы?
- **Уникальность**: если поле должно быть уникальным (slug, name, email) — проверять на КАЖДОМ уровне:
  - Zod: формат (regex, maxLength)
  - Backend: `ConflictException` с ключевым словом в сообщении (`'Slug'` или `'Название'`)
  - Frontend: `setError('fieldName', { message: '...' })` — ошибка инлайн под полем
- **Ошибки — инлайн под конкретным полем** через `setError()`, НЕ в общем блоке `<div className={s.error}>`
- **Zod схема** — не только `.min(1)`, но и `.max()`, `.regex()` где применимо
- **Backend update()** — проверять уникальность исключая текущую запись: `findFirst({ where: { slug, NOT: { id } } })`
- **Паттерн обработки конфликтов на фронтенде**: `mutateAsync` + `try/catch` → детект по keyword в `error.message` → `setError`

### 8. Состояние загрузки кнопок — ОБЯЗАТЕЛЬНО
- **Любая кнопка, которая ждёт ответа сервера** — ОБЯЗАНА показывать спиннер пока идёт запрос
- Компонент: `<Spinner size="sm" />` из `@/components/ui/Spinner` (маленький, для инлайн-использования)
- **Кнопка с текстом**: заменять текст на `<Spinner size="sm" /><span className="ml-2">Текст...</span>`
- **Кнопка-иконка**: заменять иконку на `<Spinner size="sm" />`
- Паттерн через react-if: `<If condition={isPending}><Then>спиннер</Then><Else>обычное содержимое</Else></If>`
- Кнопка при этом должна быть `disabled={isPending}` — предотвращать двойной клик
- Примеры: кнопка избранного (сердечко), оформить заказ, создать/сохранить категорию/тег/товар, сменить статус заказа
- **НЕ** применять к кнопкам без сетевых запросов (Zustand, localStorage и т.д.)

### 9. Тесты
- Перед написанием тестов подумать: покрывает ли тест реальное поведение?
- Тестировать happy path, ошибки (404, 403, 409) и граничные случаи
- Не писать тесты "для галочки" — каждый тест должен ловить реальный баг
- После каждой новой фичи запускать `pnpm test` и убеждаться что всё зелёное
- **Smoke-тесты для каждой страницы**: при создании новой страницы обязательно писать `page.spec.tsx` рядом, который проверяет:
  - Страница рендерится без ошибок (не крашится)
  - Ключевой контент виден (заголовки, кнопки, labels)
  - Состояния: загрузка, ошибка, пустое, авторизация/не авторизован
  - Основные действия работают (клик кнопок вызывает нужные функции)
- **Тесты для КАЖДОГО компонента — ОБЯЗАТЕЛЬНО**:
  - Каждый новый/изменённый компонент в `components/` ОБЯЗАН иметь `ComponentName.spec.tsx` рядом
  - Нет теста = компонент не готов. Не переходить к следующей задаче без тестов
  - Минимальный набор: рендер без краша, ключевой контент, клик-действия, граничные случаи (undefined/пустые данные)
  - **Defensive-тесты**: если компонент принимает данные из API — обязательно тест с `undefined`/пустыми полями
  - Урок: ProductCard без тестов крашил страницу на `undefined reviews` — тест бы поймал это сразу
- **Тесты на каждый фикс бага — ОБЯЗАТЕЛЬНО**:
  - Исправил баг → СРАЗУ пишешь тест, который ловит именно этот баг
  - Тест должен падать БЕЗ фикса и проходить С фиксом
  - Без теста баг может вернуться — регрессия
  - Урок: фикс `server: true` в api.ts без теста = никто не заметит если `server: true` уберут

## Команды

| Команда | Описание |
|---------|----------|
| `pnpm dev` | Запустить frontend (:3000) и backend (:3001) |
| `pnpm build` | Собрать все apps |
| `pnpm test` | Запустить все unit тесты |
| `pnpm lint` | ESLint по всему монорепо |
| `pnpm --filter backend test` | Тесты только backend |
| `pnpm --filter frontend dev` | Только frontend |
| `pnpm --filter backend dev` | Только backend |
| `pnpm --filter shared prisma:migrate` | Создать и применить миграцию |
| `pnpm --filter shared prisma:generate` | Регенерировать Prisma client |
| `pnpm --filter shared prisma:studio` | Открыть Prisma Studio (:5555) |
| `pnpm --filter shared prisma:seed` | Загрузить тестовые данные |

## Архитектура

```
store/                          ← монорепо корень
  apps/
    frontend/                   ← Next.js 14 App Router, порт 3000
    backend/                    ← NestJS, порт 3001
  packages/
    shared/                     ← Prisma client + schema, Zod схемы, общие типы
  turbo.json
  package.json
```

## Структура Frontend (apps/frontend/src/)

### Принцип: folder-per-component
- Каждый компонент — своя папка: `ComponentName/ComponentName.tsx` + `.styled.ts` + `.types.ts` + `index.ts`
- `index.ts` — barrel export: `export { ComponentName } from './ComponentName'`
- Под-компоненты (используются ТОЛЬКО родителем) — подпапки внутри родителя
- shadcn/ui компоненты (`button.tsx`, `badge.tsx`) — плоские файлы, без папок
- **`components/`** = переиспользуемые (нужны на 2+ страницах)
- **`app/.../page-folder/`** = привязаны к одной странице (co-located)

```
app/
  (auth)/login/            ← страница входа, кнопка Google OAuth
  (shop)/products/         ← каталог + co-located: ProductCatalog, ProductFilters, CategoryButton, TagButton
  (shop)/products/[slug]/  ← страница товара + co-located: ProductGallery, ProductInfo, ProductReviews
  (shop)/cart/             ← корзина (Zustand, localStorage)
  (shop)/checkout/         ← форма доставки (COURIER|PICKUP|POST)
  (account)/account/profile/    ← профиль пользователя
  (account)/account/orders/     ← мои заказы
  (account)/account/orders/[id]/← детали заказа
  (admin)/admin/dashboard/ ← аналитика (Recharts графики)
  (admin)/admin/products/  ← таблица товаров
  (admin)/admin/products/new/  ← добавить товар + теги
  (admin)/admin/products/[id]/ ← редактировать товар
  (admin)/admin/orders/    ← все заказы с фильтрами
  (admin)/admin/orders/[id]/← детали + смена статуса
components/
  ui/                      ← shadcn (плоские) + кастомные (folder-per-component)
    Breadcrumbs/           ← Breadcrumbs.tsx + styled + types + index.ts
    Spinner/
    Dropdown/
    StarRating/            ← + StarIcon (под-компонент)
    ImageUpload/           ← + ImageThumb (под-компонент)
    TextField/
    TextareaField/
    SelectField/
    CheckboxField/
    button.tsx, badge.tsx, input.tsx, textarea.tsx  ← shadcn (не трогать)
  layout/
    Header/                ← Header.tsx + styled + spec + index.ts
      UserMenu/            ← под-компонент хедера
      UserTrigger/         ← под-компонент хедера
  providers/               ← QueryProvider/, ThemeProvider/ (инфраструктура)
  product/
    ProductCard/           ← переиспользуемая карточка товара
  review/
    ReviewCard/
    ReviewForm/
    ReviewList/            ← + ReviewListItem (под-компонент)
    ReviewModal/
  admin/
    StatsCard/
    StatusBadge/
lib/
  api.ts                   ← fetch-клиент к backend (:3001)
  hooks/                   ← React Query хуки (useProducts, useOrders, useAdmin, useReviews, useAuth)
  constants/               ← общие константы (order.ts, format.ts)
  validations/             ← Zod схемы (импортировать из packages/shared)
store/
  cart.ts                  ← Zustand + persist middleware
```

## Структура Backend (apps/backend/src/)

```
auth/
  auth.service.ts          ← Google OAuth flow, JWT выдача в httpOnly cookie
  auth.service.spec.ts     ← ТЕСТЫ
  strategies/
    google.strategy.ts     ← passport-google-oauth20
    jwt.strategy.ts        ← проверка JWT из cookie
  guards/
    jwt-auth.guard.ts
    roles.guard.ts
users/
  users.service.ts
  users.service.spec.ts    ← ТЕСТЫ
products/
  products.service.ts      ← CRUD, фильтры по тегам/категориям
  products.service.spec.ts ← ТЕСТЫ
  products.controller.ts
  dto/
categories/
  (аналогично products)
tags/
  tags.service.ts
  tags.service.spec.ts     ← ТЕСТЫ
  tags.controller.ts
orders/
  orders.service.ts        ← создание заказа, смена статуса
  orders.service.spec.ts   ← ТЕСТЫ
  orders.controller.ts
analytics/
  analytics.service.ts     ← агрегация: выручка, топ товары, статусы
  analytics.service.spec.ts← ТЕСТЫ
  analytics.controller.ts  ← @Roles(Role.ADMIN) только для админов
```

## Стек

- **Монорепо**: Turborepo + pnpm workspaces
- **Frontend**: Next.js 14 App Router, TypeScript, Tailwind CSS, shadcn/ui, Zustand, Zod
- **Backend**: NestJS, TypeScript, Passport, JWT (httpOnly cookie), class-validator
- **База данных**: Supabase (PostgreSQL) + Prisma ORM
- **Auth**: Google OAuth 2.0 → JWT (без паролей)
- **Аналитика**: Recharts (фронт) + Prisma aggregations (бэк)
- **Тесты**: Jest + `@nestjs/testing` + `jest-mock-extended`

## Правила кода

### Общие
- TypeScript strict mode везде
- `@/` алиас для импортов внутри каждого app

### Frontend
- Server Components по умолчанию, `"use client"` только для событий/браузерных API/Zustand
- Никаких прямых обращений к БД из frontend — только через Backend API
- `lib/api.ts` — единственное место для fetch к backend
- **Условный рендеринг — только через `react-if`**:
  - `condition ? <A/> : <B/>` → `<If condition={...}><Then><A/></Then><Else><B/></Else></If>`
  - `condition && <A/>` → `<When condition={...}><A/></When>`
  - Ранний return (`if (isLoading) return ...`) — оставлять как есть, это flow control
  - `cn()` условия в className и текстовые тернарники — оставлять как есть
- **Обработчики событий — только именованные функции**:
  - НЕ писать инлайн: `onClick={() => setOpen(false)}` или `onChange={(e) => setValue(e.target.value)}`
  - Выносить в именованную функцию: `const handleClose = () => setOpen(false);` → `onClick={handleClose}`
  - Имена: `handle` + действие: `handleSubmit`, `handleToggleTheme`, `handleRemoveItem`
  - Для параметрических обработчиков: функция возвращает функцию: `const handleSelectImage = (index: number) => () => { ... };`
  - Исключение: `onLoad`, `onError` на `<Image>` / `<img>` — можно оставить инлайн (они техничные, а не пользовательские)
- **Читаемость JSX — приоритет**:
  - Сложную разметку (больше 5-7 строк) выносить в именованные константы перед `return`
  - Пример: `const userAvatar = (<div>...</div>);` → в JSX просто `{userAvatar}`
  - Трансформации данных (`.map`, `.filter`) НЕ писать inline в пропсах — выносить в `useMemo`: `const categoryOptions = useMemo(() => categories.map(...), [categories])` → `options={categoryOptions}`
  - Render props и children-as-function — избегать. Предпочитать простой API: `trigger={node}` и `children` как обычный ReactNode
  - Компонент в return должен читаться как оглавление: видишь структуру, не вникая в детали
- **Форматирование компонентов**:
  - Между блоком импортов и компонентом — **2 пустые строки**
  - Между функциями-обработчиками — **1 пустая строка**
  - Группировка: сначала все хуки, потом все обработчики, потом return
- **useEffect — минимизировать**:
  - **ЗАПРЕЩЕНО** использовать `useEffect` для загрузки данных (data fetching) — только React Query (`useQuery` / `useMutation`)
  - Хуки для запросов: `lib/hooks/useProducts.ts`, `lib/hooks/useOrders.ts`, `lib/hooks/useAdmin.ts`, `lib/hooks/useReviews.ts`
  - Если нужен новый запрос — создать хук в соответствующем файле `lib/hooks/`, не писать `useEffect` + `api.get`
  - НЕ использовать `useEffect` для обновления стейта в ответ на другой стейт — лишний ре-рендер
  - Логику, привязанную к действию пользователя, вешать на обработчик события, а не на `useEffect`
  - Если `useEffect` нужен (подписки, DOM API) — инкапсулировать в кастомный хук или компонент
  - Допустимые случаи: Zustand hydration (`setHydrated`), подписка на внешние события, интеграция с non-React API
- **Утилитарная логика — в `lib/utils.ts`**:
  - Чистые функции (форматирование, вычисления, трансформации) выносить в `lib/utils.ts`
  - Если одна и та же логика встречается 2+ раза — обязательно вынести
  - Примеры: `getInitials(name, email)`, `formatPrice(price)`, `pluralize(count, forms)`
- **Поля форм — только через переиспользуемые компоненты**:
  - `<label>` + `<input>` → `<TextField>` из `components/ui/TextField`
  - `<label>` + `<textarea>` → `<TextareaField>` из `components/ui/TextareaField`
  - `<label>` + `<select>` → `<SelectField>` из `components/ui/SelectField`
  - `<label>` + `<input type="checkbox">` → `<CheckboxField>` из `components/ui/CheckboxField`
  - ЗАПРЕЩЕНО дублировать label + input inline — всегда использовать компоненты выше
  - Стили полей централизованы в `*.styled.ts` каждого компонента
  - Все поля поддерживают `error` проп для inline-ошибок и `forwardRef` для интеграции с React Hook Form
- **Формы — React Hook Form + Zod**:
  - ЗАПРЕЩЕНО использовать `useState` для управления формами — только `useForm` из `react-hook-form`
  - Валидация через Zod: `resolver: zodResolver(schema)` — не ручные проверки
  - Zod схема формы определяется в `page.constants.ts` (или `ComponentName.constants.ts`)
  - Поля регистрируются через `{...register('fieldName')}`, ошибки — `errors.fieldName?.message`
  - Для нестандартных полей (теги, toggle-группы) — использовать `watch` + `setValue`
  - Трансформация данных (строка → число, строка → массив) — в `onSubmit`, не в схеме
  - Сабмит: `handleSubmit((data) => mutation.mutate(data))` — не `api.post` напрямую
- **Большие JSX-блоки — выносить в отдельные компоненты**:
  - ЗАПРЕЩЕНО хранить JSX в переменных (`const card = (<div>...</div>)`) — это должен быть отдельный компонент
  - Секции страницы → отдельные файлы в той же директории: `StatusSection.tsx`, `PricingSection.tsx`
  - Для форм: использовать `FormProvider` + `useFormContext` в секциях, а не пробрасывать `register`/`errors` через пропсы
  - Стили: секции импортируют `{ s } from './page.styled'` (общие стили страницы)
  - Пропсы секций: типы в `page.types.ts` этой же страницы
  - **Максимум ~40 строк JSX в return** — если return больше, разбивать на секции-компоненты. Страница = композиция секций, не монолитная разметка
- **Максимум 5-6 пропсов на компонент**:
  - Если больше — группировать связанные пропсы в объекты, использовать композицию или контекст
  - Связанные callbacks → передавать один объект `actions` или вынести логику в хук/контекст
  - Данные одной сущности → передавать объект целиком, не разбирать на поля
  - Признак проблемы: компонент получает >6 пропсов = компонент делает слишком много, нужно разбить
- **`.map()` — многострочный JSX выносить в отдельный компонент**:
  - Если `.map()` callback содержит >5 строк JSX — вынести в отдельный компонент-элемент
  - Файл элемента: рядом с родителем, имя = единственное число от списка: `OrderItemRow.tsx`, `ReviewItem.tsx`
  - Пропсы: через `interface` в `page.types.ts` или `ComponentName.types.ts`
  - Стили: импортировать `{ s } from './page.styled'` или `'./ParentComponent.styled'`
  - Результат: `.map((item) => <OrderItemRow key={item.id} {...item} />)` — чистый однострочник
- **Константы и интерфейсы — в отдельных файлах**:
  - Интерфейсы/типы → `page.types.ts` (для страниц) или `ComponentName.types.ts` (для компонентов)
  - Константы вне компонента → `page.constants.ts` или `ComponentName.constants.ts`
  - В компонентном файле НЕ должно быть module-level констант или интерфейсов — только импорты и сам компонент
  - Общие константы (STATUS_LABELS, DELIVERY_LABELS, formatCurrency, formatDate) — в `lib/constants/`
  - Исключение: shadcn/ui компоненты (`components/ui/button.tsx` и т.д.) — не трогать
- **useEffect — минимизировать использование**:
  - ЗАПРЕЩЕНО: `useEffect` для derived state — использовать `useMemo` или вычислять в рендере
  - ЗАПРЕЩЕНО: `useEffect(() => setHydrated(true), [])` — использовать Zustand `onRehydrateStorage`
  - ЗАПРЕЩЕНО: `useEffect` + `watch('field')` в React Hook Form — использовать `watch(callback)` с проверкой `{ name: field }`
  - useEffect допустим ТОЛЬКО для: подписки на внешние события, таймеры, DOM API
- **Переиспользование компонентов**:
  - Если UI-элемент по своей природе универсальный (спиннер, дропдаун, модалка, бейдж) — сразу делать отдельным компонентом в `components/ui/`, даже если пока используется 1 раз
  - Если одинаковый JSX встречается 2+ раз — выносить в компонент немедленно, не ждать третьего
  - Перед созданием нового компонента — проверить существующие в `components/ui/`, `components/product/`, `components/layout/`
  - Критерий: "будет ли этот элемент нужен на другой странице?" — если да, это отдельный компонент
- **Изображения — `next/image` вместо `<img>`**:
  - Всегда использовать `Image` из `next/image`
  - Аватары: `width`/`height` фиксированные, домен в `next.config.ts` `remotePatterns`
  - Пользовательские изображения (неизвестные URL): `unoptimized` prop
  - Lightbox (полный размер произвольных URL): `<img>` с `eslint-disable` — единственное исключение
- **Производительность — приоритет**:
  - `useCallback` для обработчиков, передаваемых в дочерние компоненты или в зависимости хуков
  - `useMemo` для тяжёлых вычислений (фильтрация, сортировка, маппинг больших массивов)
  - `React.memo()` на компонентах, которые получают те же пропсы но рендерятся из-за родителя
  - Ленивая загрузка: `dynamic(() => import(...))` для тяжёлых компонентов (графики, редакторы)
  - Изображения: всегда `sizes` prop на `<Image>`, `priority` только для above-the-fold
  - НЕ создавать объекты/массивы внутри JSX — выносить в константы или `useMemo`

### Backend
- НИКОГДА не создавать `new PrismaClient()` — импортировать `db` из `packages/shared/src/db`
- Один модуль = один домен (products, orders, users, auth, tags, categories, analytics)
- Каждый `*.service.ts` ОБЯЗАТЕЛЬНО имеет `*.service.spec.ts` рядом
- `@Roles(Role.ADMIN)` guard на всех admin-эндпоинтах
- **"Return the resource" — мутации ВСЕГДА возвращают актуальные данные**:
  - `POST` / `PUT` / `DELETE` — возвращать обновлённое состояние ресурса, а не просто `void` или созданный объект
  - Цель: frontend обновляет кэш из ответа мутации без лишнего GET-запроса
  - Пример: `DELETE /favorites/:id` → `{ ids: string[] }` (актуальный список после удаления)
  - Пример: `PUT /orders/:id/status` → возвращать обновлённый заказ
  - Пример: `POST /categories` → возвращать созданную категорию с полями которые генерирует сервер (id, createdAt)
  - **Исключение**: операции где "актуальное состояние" — очень большой объём данных (списки с пагинацией) — там invalidateQueries

### Тесты (NestJS)
- Мокировать Prisma через `jest-mock-extended`: `mockDeep<PrismaClient>()`
- Тестировать: happy path, ошибки (404, 409, 403), граничные случаи
- Запускать перед каждым коммитом: `pnpm test`

## Переменные окружения

```bash
# Database (Supabase: Settings → Database → URI)
DATABASE_URL="postgresql://..."

# JWT
JWT_SECRET="..."                        # openssl rand -base64 32

# Google OAuth (console.cloud.google.com)
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GOOGLE_CALLBACK_URL="http://localhost:3001/api/auth/google/callback"

# Next.js
NEXT_PUBLIC_API_URL="http://localhost:3001"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Файл `.env` — gitignored, `.env.example` — коммитится.
`DATABASE_URL` также должен быть в `~/.zshrc` для MCP postgres сервера.

## Gotchas

- Prisma singleton: `globalThis` паттерн в `packages/shared/src/db.ts` — не менять
- `NEXT_PUBLIC_*` переменные вшиваются при сборке, не в runtime
- Google OAuth callback URL в Google Console должен точно совпадать с `GOOGLE_CALLBACK_URL`
- JWT передаётся как `httpOnly` cookie — frontend не может читать его через JS, это нормально
- Route groups `(auth)`, `(shop)`, `(admin)` НЕ попадают в URL — внутри нужна папка с реальным именем (`admin/`, `account/`)
- shadcn/ui компоненты в `components/ui/` — добавлять через `npx shadcn@latest add <name>`
- Корзина (Zustand) хранится только в localStorage, синхронизация с БД только при оформлении заказа
- Analytics API: только для роли ADMIN, проверяется через `RolesGuard`

## Supabase + Prisma — критически важно

- `DATABASE_URL` с портом `6543` (transaction pooler) **ОБЯЗАТЕЛЬНО** требует `?pgbouncer=true` иначе Prisma падает с ошибкой `prepared statement does not exist`
- `db.ts` автоматически добавляет `?pgbouncer=true` если его нет — не убирать эту логику
- `env.ts` в backend загружает `.env` с `override: true` ДО инициализации Prisma — не убирать
- Перед запуском `pnpm dev` убить старые процессы: `pkill -f "nest.js start"; pkill -f "next dev"`
- Никогда не запускать `pnpm dev` дважды — накапливаются зомби-процессы на портах 3000/3001
- **После каждой миграции** (`prisma:migrate`) — запускать `pnpm --filter shared prisma:seed` чтобы тестовые данные были актуальны. Пустая БД = фичи работают но ничего не показывают

## Next.js 15 — важные изменения

- `searchParams` в Server Components теперь `Promise<{...}>` — нужно `await searchParams`
- `params` в динамических роутах тоже `Promise<{slug: string}>` — нужно `await params`
- Пример: `({ searchParams }: { searchParams: Promise<{ q?: string }> })` → `const sp = await searchParams`
- `Content-Type: application/json` на GET-запросах вызывает 500 в NestJS — не ставить заголовок если нет тела запроса

## MCP серверы (активны автоматически)

- **postgres**: прямые SQL запросы к Supabase — "Покажи все заказы за эту неделю"
- **context7**: актуальные доки Next.js, NestJS, Prisma, Zustand — "use context7 — как сделать Guard?"
- **memory**: граф знаний, факты сохраняются между сессиями

## Design System

### Философия
- **Минимализм**: только необходимое, без декоративных элементов
- **Ясность**: одно главное действие на экране, CTA всегда очевиден
- **Лёгкость**: много воздуха (generous whitespace), мягкие приятные цвета
- **Интуитивность**: пользователь не должен думать — где нажать и так понятно

### Цветовая палитра
| Роль | Light | Dark | Назначение |
|------|-------|------|-----------|
| background | `#f8fafc` (slate-50) | `#0f172a` (slate-900) | Фон страниц |
| card | `#ffffff` | `#1e293b` (slate-800) | Карточки, панели |
| primary | `#4361ee` (indigo) | `#6366f1` (indigo-500) | Кнопки, акценты, ссылки |
| muted | `#f1f5f9` (slate-100) | `#1e293b` (slate-800) | Второстепенные фоны |
| border | `#e2e8f0` (slate-200) | `#334155` (slate-700) | Разделители, границы |
| text | `#0f172a` (slate-900) | `#f1f5f9` (slate-100) | Основной текст |
| muted-text | `#64748b` (slate-500) | `#94a3b8` (slate-400) | Подписи, вторичный текст |

HSL значения для globals.css:
- background light: `210 40% 98%` / dark: `222 47% 11%`
- primary light: `231 82% 60%` / dark: `239 84% 67%`
- border light: `214 32% 91%` / dark: `215 28% 27%`
- muted light: `210 40% 96%` / dark: `217 33% 17%`

### Типографика
- Шрифт: **Inter** (уже подключён)
- H1 (страница): `text-2xl font-semibold` — НЕ bold, bold выглядит тяжело
- H2 (секция): `text-lg font-medium`
- Тело: `text-sm` (14px) или `text-base` (16px)
- Подписи: `text-xs text-muted-foreground`
- НЕ использовать `text-4xl` / `font-black` — слишком громко

### Компоненты
- **Кнопки**: `rounded-lg` (не `rounded-full`), одна `primary` кнопка на экран
- **Карточки**: `rounded-xl border border-border bg-card shadow-sm` — тонкая граница, лёгкая тень
- **Инпуты**: `rounded-lg border border-input bg-background` — без лишнего
- **Бейджи/теги**: `rounded-full` допустимо (маленькие пилюли)
- **Иконки**: lucide-react, `h-4 w-4` (inline) или `h-5 w-5` (кнопки)

### Переиспользование компонентов (строгое правило)
- **Перед созданием** нового компонента — проверить `components/ui/`, `components/product/`, `components/layout/`
- **Общие UI** (Button, Badge, Input, Card) — только из `components/ui/`, никакого inline дублирования
- **Если похожий есть** — расширять через props, не создавать копию
- **Правило 3**: один и тот же JSX встречается 3+ раза → выносить в компонент
- **Страницы** содержат только логику и композицию, не стили напрямую
- Структура: `ui/` — атомарные, `product/` — доменные, `layout/` — структурные, `admin/` — админские

### Отступы и сетка
- Padding страницы: `px-4 py-8` мобайл → `px-6 py-12` десктоп
- Gap в сетке: `gap-4` (16px) стандарт, `gap-6` (24px) для карточек
- Padding карточки: `p-4` мобайл, `p-6` десктоп
- Секции разделять: `mt-12` или `mt-16`, НЕ `mt-4`

### UX правила
- Максимум **1 primary button** на экран — остальные `ghost` или `outline`
- Empty state: иконка + заголовок + описание + action кнопка
- Загрузка: skeleton-плейсхолдеры, НЕ спиннеры
- Ошибки валидации: inline под полем, красный текст `text-destructive text-xs`
- Hover эффекты: мягкие (`hover:bg-accent`), без резких переходов
- Transitions: `transition-colors duration-150` на интерактивных элементах
