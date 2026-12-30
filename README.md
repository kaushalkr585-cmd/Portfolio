# KaushalKumar XP

My personal portfolio built to look and behave like a Windows XP desktop. Instead of a standard scrolling landing page, visitors boot in, log on, and open apps like About Me, My Resume, My Projects, Contact Me, and a few classic XP utilities.

I built it with React 19, TypeScript, and Vite 8, with five small Node serverless functions in `api/` for chat, email, web search, video search, and page browsing.

## What is inside

### Desktop and shell
- Boot screen, Welcome login (primary and guest accounts), log off, switch user, restart, standby, shut down, and a blue screen Easter egg triggered from Command Prompt.
- Draggable desktop icons that select on single click and open on double-click (double-tap on touch), marquee selection, and right-click context menus.
- Start Menu with click-to-open All Programs and Recently Used submenus, Quick Launch pinning, Taskbar volume control, and `Alt+Tab` window switching.
- Distinct three-tab Properties dialogs (`General`, `Shortcut`, `Summary`) for each app, while `My Computer` opens System Properties and the desktop background opens Display Properties.
- Display Properties with three Luna themes (Blue, Olive Green, Silver), 21 wallpapers (with a custom hillside wallpaper as the default), CRT scanlines toggle, and Starfield / Mystify / XP Logo screensavers.
- Short XP-style open, minimize, restore, maximize, close, menu, and dialog animations that turn off automatically under `prefers-reduced-motion`.
- Mobile responsive layout down to phone widths, with a compact taskbar tray drawer and fitted mobile sizing for the Start Menu, Resume, iPod Classic, and Media Player.

### Portfolio apps
- **About Me:** Bio split into three sections, social links (Instagram, GitHub, LinkedIn, Editing Portfolio), and Skills and Software lists using local brand SVGs.
- **My Resume:** Zoomable (`70%` to `150%`) and printable resume layout.
- **My Projects:** Real project showcase for Ragvion, Nexarion, and my Video Editing & Motion Portfolio, each with screenshots and 1080p60 demo videos.
- **Contact Me:** Working email composer backed by Resend through `/api/contact`, with form validation, `reply_to` set to the sender, and `Ctrl+Enter` to send.

### Bell (AI assistant)
- Lives inside Live Messenger and pops up as a notification toast after login.
- Press `Alt+B` anywhere on the desktop to toggle a compact Quick Chat popup without opening the full messenger window.
- Uses an animated pixel-art calico cat avatar that switches to a typing animation while replying.
- Powered by Groq via `/api/chat`, with built-in local fallback answers and the ability to open portfolio apps when asked.

### Internet Explorer 6 Lite
- Classic IE6 toolbar, address bar, links bar, Favorites, and an MSN-style start page.
- Web search through `/api/search` (Wikipedia and Hacker News APIs) and YouTube video search through `/api/yt-search`.
- Auto Mode inspects framing headers and SPA shells to choose between a sanitized Lite Reader proxy (`/api/browse`) and a direct iframe. Sites that block framing or require scripts beyond that can be opened externally in one click.

### Music and media
- **iPod Classic:** Interactive 6th-gen style player with a drag-to-scroll Click Wheel, nested menus (`Music`, `Artists`, `Albums`, `Songs`, `Shuffle Songs`, `Settings`), Silver and Black finishes, and 21 tracks with album covers.
- **Windows Media Player:** Synced with the same audio engine and Web Audio visualizer (`Battery`, `Bars`, `Scope`, `Alchemy`), plus YouTube tabs for Iron Man clips and music videos.

### Utilities and games
My Computer, Control Panel, Recycle Bin (dynamic full/empty icon and item restore), System Properties, About Portfolio (`winver`), Search Results (with an animated pixel-art detective fox), Image Viewer, Paint (embedded JS Paint), Minesweeper, Calculator, Notepad, Command Prompt (`help`, `neofetch`, `theme`, `wallpaper`, `bsod`), Task Manager, Run, and Help and Support Center (`F1`).

## Keyboard shortcuts

- `Alt+B`: Toggle Bell Quick Chat
- `Ctrl+Esc`: Open Start Menu
- `F1`: Open Help and Support Center
- `Alt+F4`: Close active window
- `Alt+Tab`: Switch open windows
- `Ctrl+Shift+Esc` or `Ctrl+Alt+Delete`: Open Task Manager
- `Esc`: Close open menus, popups, dialogs, or Bell Quick Chat

## Project structure

```text
api/            Vercel Node functions (browse, chat, contact, search, yt-search)
server/         Shared HTTP helpers used by the API routes
src/
  apps/         Windowed desktop apps (About Me, Resume, Projects, IE6, iPod, WMP, etc.)
  components/   Desktop chrome, taskbar, start menu, window frame, boot/login, Bell UI
  data/         Portfolio config, app registry, wallpapers, videos, buddies
  lib/          Music engine, Bell chat client, calculator, search, sound effects
  types/        Shared TypeScript types
public/
  xp/           Windows XP icons, brand SVGs, wallpapers, sounds, cursors, music & covers
  projects/     Project screenshots and 1080p60 demo videos
  jspaint/      Embedded JS Paint assets and license
tests/          Desktop and deployment tests
tools/          Helper scripts (emoticon builder, R2 music preparation)
```

## Running locally

Requirements: Node.js 22.18+ (for `npm test` and `npm run media:prepare`) and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local`.

All apps load without API keys. To enable live AI chat and real contact emails locally, fill in `.env.local`:

- `GROQ_API_KEY`: Enables Bell's Groq responses (falls back to built-in answers if empty).
- `GROQ_MODEL`: Optional model override (default `openai/gpt-oss-120b`).
- `RESEND_API_KEY`: Enables email delivery from Contact Me.
- `CONTACT_TO_EMAIL`: Optional recipient override.
- `RESEND_FROM`: Optional verified sender override (defaults to Resend's test sender).
- `VITE_MUSIC_BASE_URL`: Optional HTTPS base URL for serving MP3s remotely (for example, from Cloudflare R2). Leave empty to use local files in `public/xp/music/`.

Keep `.env.local` private. It is already listed in `.gitignore`.

## Scripts

- `npm run dev`: Start Vite dev server with the `/api/*` middleware enabled.
- `npm run build`: Type-check (`tsc -b`) and build production assets into `dist/`.
- `npm run preview`: Serve `dist/` locally with the same `/api/*` middleware.
- `npm run lint`: Run Oxlint across the repo.
- `npm test`: Run Node tests in `tests/` (uses mocks, does not send real emails).
- `npm run media:prepare`: Stage MP3 files into `r2-upload/` for remote hosting.

## Deployment

The repo includes `vercel.json` and the serverless routes in `api/`. For Vercel setup, environment variables, and moving the MP3 library to Cloudflare R2, see [DEPLOYMENT.md](DEPLOYMENT.md).

## Credits and notes

- Layout inspired by Windows XP and Mitch Ivin's XP portfolio.
- Paint uses bundled JS Paint assets; see `public/jspaint/LICENSE.txt`.
- Brand icons in About Me come from Devicon and Simple Icons.
- The local MP3 files in `public/xp/music/` are only bundled for personal demo playback. For a public deployment, swap in tracks cleared for streaming or serve them separately as described in `DEPLOYMENT.md`.
