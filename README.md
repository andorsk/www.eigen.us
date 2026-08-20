# www.eigen.us

A landing page about building the life a kid will one day arrive into — *the future is being born*.

Static HTML/CSS/JS. No build step, no dependencies. GitHub Pages serves it as-is.

| File | What it is |
| --- | --- |
| `index.html` | All the words |
| `styles.css` | Colors, type, layout (design tokens at the top) |
| `main.js` | The forming-light animation, scroll reveals, the day counter |
| `CNAME` | Custom domain |
| `.nojekyll` | Tells Pages to skip Jekyll |

## Things you'll probably want to edit

- **The "days in" counter** — `main.js`, `BUILDING_SINCE`: the day you started
  building toward it. Months are zero-based, so `Date.UTC(2026, 0, 1)` is 1 Jan 2026.
- **The four readout cells** (including `~2 years out`) — bottom of the hero in `index.html`.
- **The order of things** — four stages under `<!-- ░░ THE ORDER OF THINGS ░░ -->`.
- **Colors** — the `:root` block at the top of `styles.css`. Everything derives
  from `--ember`, `--gold`, `--void`.
- **Email** — `mailto:hello@eigen.us` appears twice in `index.html`.

Nothing invents a name, a date, or a due date. Add them when you want to.

## Local preview

```
python3 -m http.server 8080
```

## Hosting

GitHub Pages, `main` branch, root folder. The custom domain in `CNAME` is
`www.eigen.us` (GitHub's recommended setup — the apex then redirects to it).

DNS at GoDaddy:

| Type | Name | Value |
| --- | --- | --- |
| CNAME | `www` | `andorsk.github.io` |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

The four A records make the bare `eigen.us` work too. Once DNS resolves, tick
**Enforce HTTPS** in Settings → Pages.

To use the bare domain as primary instead, put `eigen.us` in `CNAME` and set the
same value as the custom domain in Settings → Pages.
