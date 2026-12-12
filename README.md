# Mirage Drift

Fly Nix and Morrow through a drowned casino resort. Trace the gold diamond on the compass to collect five Arcana, then explore the reef at your own pace.

## Play locally

Use Node.js 22.12 or newer and a WebGL 2 browser.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Press **F** for an automatic tour. Manual controls take over as soon as you steer.

| Action | Keyboard or mouse |
| --- | --- |
| Fly forward or backward | W / S |
| Turn | A / D or drag |
| Climb or dive | Space / C |
| Boost | Hold Shift while moving forward |
| Show or hide controls and compass | H |
| Toggle sound | M |
| Pause or restart | Esc |

On touchscreens, steer with the left stick and use the buttons on the right to rise, dive or boost. Audio starts on the first interaction.

## Build

`npm run build` produces a static site in `dist/`. All artwork, fonts and audio are local or synthesized in the browser. The game uses Three.js and Vite. No backend or API keys are required.
