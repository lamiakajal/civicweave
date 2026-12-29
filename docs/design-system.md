# Design system

## Color tokens

Defined in `src/app/globals.css` and exposed as Tailwind utilities (`bg-primary`, `text-muted-foreground`, and so on).

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `background` | `#F8FAFC` | `#0B1220` | Page canvas |
| `surface` | `#FFFFFF` | `#111B2E` | Cards, forms |
| `foreground` | `#0B1220` | `#E6EDF7` | Text |
| `muted-foreground` | `#475569` | `#9FB0C8` | Secondary text |
| `primary` | `#14B8A6` | `#14B8A6` | Main actions, active states (text on it is Deep Navy) |
| `accent-text` | `#0F766E` | `#2DD4BF` | Teal used as text or small icons |
| `navy` | `#0B1220` | `#0B1220` | Sidebar, strong surfaces |
| `warning` | `#F59E0B` | `#F59E0B` | Priority and attention |
| `success`, `danger`, `info` | green, red, blue | softer tints | Status and feedback |

Teal `#14B8A6` is too light for text on white, so text-sized teal uses `accent-text`. Buttons put Deep Navy text on teal.

## Rules

- Never rely on color alone: statuses and priorities always carry a text label and, where useful, an icon (`Badge`).
- Visible focus ring on every interactive element (`:focus-visible` uses `--ring`).
- `prefers-reduced-motion` disables smooth scrolling and shortens transitions.
- The browser's normal page scrollbar and scrolling are never disabled. Wide content scrolls inside its own container.
- Light is the default theme; users can choose Light, Dark or System. The choice is stored in the browser.
- Layouts are mobile-first and avoid horizontal page overflow.

## Components

`Button`, `Card`, `Badge`, `Container`, `Logo`, `ThemeToggle`, `SiteHeader`, `SiteFooter` live in `src/components`. Add new primitives under `src/components/ui` and keep them free of data fetching.
