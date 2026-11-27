# Helpio design system

Source of truth: `src/clients/default/styles/themeConfig.tsx` (antd tokens, `BRAND`) and `src/clients/default/styles/style.scss` (CSS variables, mixins). Use Tailwind utilities that map onto these values. Never introduce new hex colours.

## Personality
Trustworthy, calm, fast. One clear primary action per card. Money, safety and progress are always visible and explained in plain words.

## iOS style (the look of every app screen)
Helpio should feel like a native iPhone app: grey grouped background, white inset groups, large titles, frosted bars, bottom sheets, flat tinted buttons. The root font is the browser's 16px (Tailwind rem = 16px) and the font is the system font (SF Pro on Apple devices).

## Colour
| Role | Tailwind | Use |
|---|---|---|
| Page | `bg-slate-100` (≈ iOS grouped `#F2F2F7`) | the scroll area of every screen (set by the shell) |
| Groups / cards | `bg-white rounded-2xl` (hero cards `rounded-3xl`) | **no border, no shadow** |
| Separators | `bg-slate-200/80` hairlines, inset to the text start | `ListRow` / `.ios-group` draw them |
| Tint | `indigo-600` (pressed `indigo-700`) | primary buttons (flat), links, selected chips, checkmarks |
| Tinted button | `bg-indigo-50 text-indigo-700` | secondary actions (`EmptyState`, `Book`) |
| Fill | `bg-slate-200/60` | search fields, idle chips |
| Destructive | `red-600` text, `red-500` icon tiles | remove, decline, log out |
| Switch / success | `emerald-500` | antd Switch, success notices |
| Hero gradient | `bg-linear-to-br from-indigo-500 to-violet-500` | **at most one card per screen** (the live job / hired pro). Never on buttons |
| Provider zone | `bg-slate-900` + `amber-300/400` | "for professionals" cards |
| Text | `slate-900` titles · `slate-700` body · `slate-500` secondary · `slate-400` hints |  |

Status always pairs colour with a text label (`StatusBadge`), never colour alone. No new hex colours.

## Layout (mobile shell)
- `clients/default/main/mainLayout.tsx`: 430px column; a top bar on the grey page (logo on tab screens, **back chevron + centred title + optional text action** on detail screens), the scroll area (`px-5 py-5`, `id="app-scroll"`, scrolls to top on navigation) and a frosted tab bar (`bg-white/90 backdrop-blur-xl`). Both bars pad for the safe area (`pt-safe` / `pb-safe`).
- Screens describe their top bar with `useScreen({ title, back, hideTabs, action })` from `pages/main/screen.context.ts`, called in the page (logic) layer. `back`: `true` (history), a path, or a handler (e.g. a previous step). Full-screen tasks (chat, post-job details) set `hideTabs`.
- Page root: `flex flex-col gap-6`; pages with a `BottomBar` use `min-h-full flex flex-col` so the bar sits at the bottom.
- Sticky under the top bar: `sticky -top-5 -mx-5 bg-slate-100/95 px-5 py-2 backdrop-blur-xl`.
- Carousels: `HScroll`. Grids: 4 columns for icon tiles, 2 for paired actions.
- Works from 360px to 430px with no horizontal page scroll.

## Typography (iOS ramp, `index.css` `@theme`)
| Token | Size | Use |
|---|---|---|
| `text-largetitle` | 32/38 bold | the screen's title (`LargeTitle`, one h1 per screen) |
| `text-title2` | 22/28 bold | section titles (`SectionHeader`), job/pro names |
| `text-title3` | 20/25 semibold | hero numbers, card titles |
| `text-headline` | 17/22 semibold | row and card titles |
| `text-body` | 16/22 | body text, list rows, **every input (iPhones zoom into inputs under 16px)** |
| `text-subhead` | 15/20 | secondary body, chips, notices |
| `text-footnote` | 13/18 | meta, group headers (uppercase), footers |
| `text-caption` | 12/16 | badges, tiny labels: **the smallest size allowed** (tab labels at 11px are the only exception) |

Don't use `text-xs/sm/base/lg` or arbitrary `text-[10px]` in app UI. Money: `formatINR()`.

## Shape and depth
- Groups and cards `rounded-2xl`, hero cards `rounded-3xl`, icon tiles `rounded-lg` (30px) / `rounded-2xl` (56px), chips and badges `rounded-full`.
- Buttons: antd sizes are themed to 50px (`size="large"`) / 44px / 36px, radius 14/12/10, flat. Every tap target ≥ 44px (pad small text buttons with `-my-2 py-2`).
- Selected state is a checkmark (`ListRow selected`) or a filled chip, not a ring.

## Motion and interaction
- Rows and cards: `active:bg-slate-100` / `active:bg-slate-50` highlight. Text buttons and icons: `active:opacity-60`. Coloured buttons: `active:opacity-80`. **No scale on press.**
- Overlays: `Sheet` (bottom sheet with grabber) for every form, picker or detail; `ActionSheet` for confirmations (hire, decline, delete, remove). No Popconfirm, centred Modal, Popover or Dropdown in the app.
- Toasts use antd `message` (styled as a frosted capsule in `style.scss`).
- Forms: `FormSection` (`.ios-group`) rows with a small label over a borderless value; two short fields side by side in `.ios-split`; free content (chips, maps, photos) in `.ios-pad`.

## States (every data section)
| State | Pattern |
|---|---|
| Loading | `PageSkeleton` for the page, antd `Skeleton` for a section |
| Empty | An icon and one helpful line (add a `ui/EmptyState` when first needed); hide optional sections entirely |
| Error | An inline error notice with a retry action (add a `ui/AlertBanner` when first needed) |
| Data | the normal layout |

## Landing and marketing copy
- One page serves both audiences, with no "who are you?" toggle. Every section speaks to customers, providers or both.
- **Customer value is speed and ease:** "quotes in minutes", "done today", "pay only for approved work". Lead with search.
- **Provider value is earnings and control:** concrete ₹ figures, "choose your jobs", "work near home", "weekly payouts", "payment secured in escrow".
- Trust content is written for both sides: escrow protects customers *and* guarantees provider payment.
- Give both audiences a path in the first screenful (`AudienceCard` pair), then a dedicated section each further down.
- Provider sections use the dark surface (`bg-slate-900`) with amber accents (`amber-300/400`) so they read as a distinct "for professionals" zone. Customer surfaces stay indigo.
- Every section ends in one clear action. Repeat the main CTAs at the bottom of the page.

## Marketplace rules
- **Privacy before hire:** distances use `~`, map areas are fuzzed circles, and customers show as "Customer A.". Exact address and phone are never shown before hire.
- **Trust visibility:** pay-after-approval, start PIN, 25/50/75/100% proof and masked chat are explained where they matter (`TrustStrip` on the landing page).
- **Gated actions:** quoting stays locked until verification is approved, and the provider can't start until escrow is funded. Always show why something is locked.
- **Safety:** an active-job surface always offers Safety (red).

## Admin console (desktop)
The admin console (`/admin/*`) is the one desktop surface. It keeps the palette, type and tokens above, with denser data.
- **Shell:** `AdminLayout` (white 240px sidebar, `bg-slate-50` page, content `max-w-[1440px]` with `px-8 py-6`). Below `lg` it shows "Open the admin console on a computer" instead.
- **Page:** `PageHeader` (`text-2xl font-bold` title, one-line description, actions on the right), then content. One page per sidebar section.
- **Data:** antd `Table` inside `rounded-2xl border border-slate-100 bg-white shadow-sm`, server-side pages (`?page=` in the URL), filters in the header's actions. Status is a `StatusBadge`, never colour alone.
- **Actions:** small buttons in the last column; destructive ones are `danger` and ask for a reason in a `Modal` (required when the person affected is told why). One primary per row.
- **Log-in pages** (`/admin/login`, `/admin/request-access`) sit outside the shell in a centred `max-w-md` card and reuse the auth fields and `EmailCodeStep`.
- **No gradients** in the console: it's a tool, not a marketing surface.

## Accessibility
- Every clickable element is a `<button type="button">` or a link, and icon-only buttons need an `aria-label`.
- Tap targets are at least 44px. Inputs use 16px text.
- Toggles use `aria-pressed`, expanders `aria-expanded`, progress `role="progressbar"`, alerts `role="alert"|"status"`.
- Text contrast must meet AA. Don't put `slate-400` text on `slate-50` for anything important.

## Gotchas (this codebase)
- `style.scss` puts its element defaults (`p`, `h1`–`h6`, `a`, `button`…) in `@layer base`, so Tailwind utilities on those elements win. antd's own styles are still unlayered: overriding an antd component's look still needs `!` utilities.
- Tailwind v4 syntax: `bg-linear-to-br` (not `bg-gradient-to-br`), and important is written `!` (the codebase uses the prefix form `!bg-white`).
- `erasableSyntaxOnly`: no TS `enum`, so use `as const` objects plus a derived union (see `common/CommonEnum.ts`).
- lucide-react v1 uses canonical names only (`CircleCheck`, not `CheckCircle2`). Import `Map as MapIcon` so the global `Map` isn't shadowed.
- antd static `message`/`Modal.confirm` don't receive theme context. Use `App.useApp()` for messages and `ActionSheet` for confirms.
- antd `Form.Item` passes `value`/`onChange` to its child: wrap custom rows (e.g. a picker row) in a small component that ignores them.
- Admin shares `style.scss`/`themeConfig.tsx`: inputs only lose their frame inside `.ios-group`, so admin's outlined inputs are unaffected.
