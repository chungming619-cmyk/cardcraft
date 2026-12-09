# CardCraft

A clean, fast, 100% client-side Social Carousel & Quote Card Studio for Threads, LinkedIn, Instagram, and X creators.

## Features

- **Zero-backend static app**: Pure `index.html`, `styles.css`, and `app.js` — deploy instantly on Vercel, Netlify, or GitHub Pages with zero build step.
- **Multi-slide Markdown editor**: Paste text or Markdown separated by `---` to split slides automatically, with Previous/Next navigation and slide counter.
- **Creator details**: Customize author name, `@handle`, and toggle slide numbers.
- **High-res aspect ratios**:
  - `4:5` (`1080×1350`) for Threads & Instagram
  - `1:1` (`1080×1080`) Square
  - `16:9` (`1200×675`) for X & LinkedIn
- **Themes & Pro Kit**:
  - 3 free themes unlocked by default (`Minimal Paper`, `Midnight Tech`, `Editorial Swiss`).
  - 4 locked Pro theme previews (`Noir Magazine`, `Notion Warm`, `Cyber Gradient`, `Vogue Serif`) with a Pro Creator Kit modal linking to `GUMROAD_URL` in `app.js`.
  - **Import Pro Themes (`.json`)**: Upload a JSON theme pack to unlock and persist custom themes in `localStorage`.
- **Crisp client-side export**: Download the current slide as a pixel-exact PNG or download all slides as a ZIP archive.

## Configuration

Update `GUMROAD_URL` at the top of `app.js` with your Gumroad product URL:

```js
const GUMROAD_URL = "https://gumroad.com/";
```

## Pro Theme Pack JSON Format

Buyers can import a `.json` file containing an array of theme objects (or `{ "themes": [...] }`):

```json
{
  "themes": [
    {
      "id": "noir-magazine",
      "name": "Noir Magazine",
      "style": "paper",
      "bg": "#121110",
      "text": "#F5EFE6",
      "muted": "#A39B8B",
      "accent": "#D4AF37",
      "border": "rgba(212, 175, 55, 0.25)",
      "quoteBg": "rgba(212, 175, 55, 0.08)",
      "codeBg": "rgba(212, 175, 55, 0.14)",
      "fontHeading": "\"Instrument Serif\", Georgia, serif",
      "fontBody": "\"Inter\", sans-serif",
      "fontMeta": "\"JetBrains Mono\", monospace"
    }
  ]
}
```
