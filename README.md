# Klok

A minimal digital clock widget built with Tauri v2. Runs on Windows and macOS.

## Features

- **Always-on-top** — stays visible above other windows (toggleable)
- **Bundled fonts** — ships with 5 fonts: Orbitron, Share Tech Mono, JetBrains Mono, Major Mono Display, and Roboto Mono
- **Custom fonts** — drop `.woff2` files in `public/fonts/` and register them in CSS
- **Customizable** — change color, 12/24h format, show/hide seconds and date
- **Frameless** — draggable borderless window with transparent background
- **Lightweight** — vanilla JS, no framework overhead

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Rust](https://www.rust-lang.org/tools/install) (latest stable)
- Tauri v2 system dependencies:
  - **Windows**: Edge WebView2 (included in Windows 10/11)
  - **macOS**: Xcode Command Line Tools (`xcode-select --install`)

## Getting Started

```bash
# Install dependencies
npm install

# Run in development mode
npm run tauri dev

# Build for production
npm run tauri build
```

## Adding Custom Fonts

1. Place your `.woff2` font file in `public/fonts/`
2. Add an `@font-face` declaration in `src/styles.css`:
   ```css
   @font-face {
     font-family: 'My Custom Font';
     src: url('/fonts/MyCustomFont.woff2') format('woff2');
     font-weight: 400;
     font-style: normal;
   }
   ```
3. Add an `<option>` to the font selector in `index.html`:
   ```html
   <option value="'My Custom Font', sans-serif">My Custom Font</option>
   ```

## Project Structure

```
klok/
├── index.html              # Main HTML
├── src/
│   ├── main.js             # Clock logic & settings
│   └── styles.css          # Styling & font imports
├── public/
│   └── fonts/              # Drop custom font files here
├── src-tauri/
│   ├── Cargo.toml          # Rust dependencies
│   ├── tauri.conf.json     # Tauri configuration
│   ├── capabilities/       # Window permissions
│   └── src/main.rs         # Rust entry point
├── package.json
└── vite.config.js
```
