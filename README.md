# ScreenCapture — Screen Recorder (React + Vite)

A simple, clean web app for recording your screen using the browser's
native **MediaRecorder** and **getDisplayMedia** APIs — no backend, no
installs.

## Features

- Record your entire screen, a window, or a browser tab
- Start / Stop recording controls (auto-disabled while not applicable)
- Live mm:ss recording timer
- Video preview after stopping
- One-click download as `.webm`
- Success / error messaging
- Two pages: **Home** and **Recorder**, with a shared nav bar
- Responsive, light-themed UI built with Tailwind CSS

## Project structure

```
src/
 ├── components/
 │   ├── Navbar.jsx        # Top nav bar with title + page links
 │   ├── Recorder.jsx       # Core recording logic (MediaRecorder API)
 │   └── VideoPreview.jsx   # Playback + download for the finished clip
 ├── App.jsx                # Page routing (Home / Recorder) + Home content
 ├── main.jsx                # React entry point
 └── index.css               # Tailwind base + a few small tweaks
```

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (usually `http://localhost:5173`).

> **Note:** Screen recording requires a *secure context* (HTTPS or
> `localhost`). It won't work over a plain `http://` network IP.

## Build for production

```bash
npm run build
npm run preview
```

## How it works (quick overview)

1. **Start Recording** calls `navigator.mediaDevices.getDisplayMedia()`,
   which opens the browser's native screen/window/tab picker.
2. The returned `MediaStream` is passed into a `MediaRecorder` instance.
3. As data comes in (`ondataavailable`), chunks are collected in a ref.
4. **Stop Recording** stops the recorder and all tracks; `onstop` combines
   the chunks into a `Blob` and creates an object URL for playback/download.
5. If the user stops sharing via the browser's own "Stop sharing" bar
   instead of the in-app button, the same stop logic runs automatically.

## Browser support

Chrome, Edge, and Firefox on desktop all support screen recording via
these APIs. Safari's support is limited/partial — Chrome or Edge is
recommended for the smoothest experience.
