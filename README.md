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

## Vercel

[Import this project into Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAndriy-Kulak%2Fmirage-drift). Use the repository root. The included `vercel.json` selects Vite, `npm run build` and `dist`. From an authenticated Vercel CLI, `vercel` creates a preview.

## Mobile and testing

The phone profile renders fewer pixels, simplifies the vegetation and lowers the reflection resolution. For the widest view, turn the phone sideways. The pause menu also has an automatic flight option.

With Chrome installed, run `npm run dev` and then `npm test` in another terminal. The tests use port 5187 by default. Set `BASE` to test another origin. The desktop test visits all five gates, enters free flight, restarts and flies manually. The phone test rotates the viewport and sends two simultaneous touches to steer and boost. For WebKit layout and menu checks, run `npx playwright install webkit` and `WEBKIT=1 node mobile.mjs`.
