# Chip Dickles: Storm Runner — GitHub Pages Repo

Live host: **GitHub Pages**

## Publish in minutes
1. Create a new **public** repo on GitHub (e.g., `chip-dickles-game`).
2. Upload these files: `index.html`, `style.css`, `game.js` (and any `/assets` you add).
3. Go to **Settings → Pages**:
   - Source: `Deploy from a branch`
   - Branch: `main` and folder `/root`
4. GitHub builds your site → live at:
   `https://YOUR-USERNAME.github.io/chip-dickles-game/`

## Use your WordPress.com site
Create a Page and add a **Custom HTML** block with:
```html
<div class="chip-game-wrap">
  <iframe src="https://YOUR-USERNAME.github.io/chip-dickles-game/"
          allow="fullscreen; gamepad; xr-spatial-tracking"
          allowfullscreen loading="lazy"></iframe>
</div>
<style>
  .chip-game-wrap{position:relative;width:100%;max-width:1200px;margin:0 auto;aspect-ratio:16/9;background:#0b0f1a}
  .chip-game-wrap iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
  @supports not (aspect-ratio:1){.chip-game-wrap{padding-top:56.25%}}
</style>
```

## Custom domain (optional)
- Settings → Pages → **Custom domain** → `chipdickles.com`
- Add a DNS **CNAME** record: `chipdickles.com` → `YOUR-USERNAME.github.io`

## Mobile tip
On iOS/Android, open the page and **Add to Home Screen** for an app-like icon.
