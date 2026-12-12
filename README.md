# Blueprint Scale Bookmarklet

A compact architectural blueprint resize and scale calculator that can be dragged straight to your browser's bookmarks bar and launched as a floating widget on any webpage.

## Features

- **Drag-and-Drop Bookmarklet**: Zero external scripts, works across strict Content Security Policy (CSP) sites.
- **Scale & Target Width Modes**: Calculate print percentage (`%`), multiplier (`x`), new dimensions, and equivalent imperial/metric scale.
- **Sheet & Roll Fit Check**: Validates ARCH A–E and 24"/36"/42" plotter rolls with automatic 90° rotation checking.
- **Wall Scale Helper**: Derive drawing scale from a measured wall length.
- **Unit Switching & Quick Actions**: Switch between `in`, `cm`, and `mm`, flip orientation (`⇄`), and copy percentage or dimensions in one click.

## Deploying to GitHub Pages

1. Push this repository to GitHub (`main` or `master` branch):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) will automatically build and publish the static site (`dist/`) so anyone can visit your GitHub Pages URL and drag the **📐 Blueprint Scale** bookmarklet to their bookmarks bar.

## Local Development

```bash
npm install
npm run dev
```

To build the static production bundle:

```bash
npm run build
```
