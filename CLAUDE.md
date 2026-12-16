# CLAUDE.md

Guidance for Claude working in this repo (Leeuum/Visual-Cauldron).

## What's here

- `index.html`, `cauldron.glb`: the Visual Cauldron landing page at visualcauldron.com (see README). Don't touch unless asked.
- `CNAME`: custom domain for GitHub Pages. Don't touch.
- `blank/`: the 3D jigsaw puzzle gate, live at **https://visualcauldron.com/blank/**. Solving it is meant to "enter the full site" (currently a blank placeholder). This is where most work happens.
  - `blank/index.html`: the whole puzzle in one ES-module file, no build step.
  - `blank/three.module.min.js`: three.js r170, self-hosted (the CDN isn't reachable from Claude's environment).
  - `blank/feet.js`: the 12 foot-shaped piece outlines, generated offline by `tools/feet/` (see its README).
  - `blank/foot.jpg`: the puzzle photo (the user's own). `IMG_SRC` at the top of index.html points to it.

## How the puzzle works (blank/index.html)

- Pieces: whole-foot outlines from `feet.js` (toe-to-toe pairs, toes interlaced; edge feet keep free toes; faint guide = outer outline) → `ExtrudeGeometry` with a small bevel → `dieCut()` regroups into the printed face (group 0, `capMat`) and the board edge/bottom (group 1, `sideMat` with a generated cardboard cross-section texture read via `uv1`).
- Realism is built **once at load**: per-piece warp, thickness/tint variation, worn rims via vertex colours, procedural linen normal/roughness maps, photo upscale + gentle sharpen + print grade (`crispen()`).
- Lighting: HemisphereLight fill + one warm DirectionalLight with a 512px PCFSoft shadow onto a `ShadowMaterial` ground; ACES tone mapping; white background.
- Physics: position-based push-apart collisions (from the user's Verletoy repo) using precomputed inscribed-disc clusters per piece. Held pieces are lifted (`HOLD`) and pass over others; locked pieces are static. Gravity, landing squash, slam + soft thud on snap, win ripple.
- Camera: heavy-drag orbit (dead zone, low sensitivity), pinch/wheel zoom.
- `?debug` exposes `window.__puz` (pieces, camera, drag, `setView(az, el)`) for scripted tests.

## User preferences

- The user usually talks by voice from an iPad. Keep replies short and plain, and report what changed.
- **Look:** realistic and subtle. "Less is more." No game-y effects: no rings, sparks, shake, glow or grow-on-pickup. Keep the physics and motion (drop, slam, squash, neighbour hops, win ripple).
- **Background:** plain white. No table.
- **Performance:** realism changes must not raise per-frame cost. Prefer build-time work (textures, vertex colours, geometry) over shader or lighting cost. Things tried and dropped for cost: pieces receiving shadows (~20% slower), env map, extra bevel segments, side normal map.
- **Camera:** must stay hard to move by accident.
- **No waits over 30 seconds.** Keep each test or command short, and skip long benchmarks.
- **Don't push after every change.** Commit locally, and push when the user says "push". Don't keep nagging about unpushed changes.
- **Agents:** the user has asked Claude to work solo unless they ask for agents.

## Git

- Commit author email: the user's GitHub noreply address, `191030386+Leeuum@users.noreply.github.com` (name `Liam`). Never use a personal email.
- Push straight to `main`. GitHub Pages deploys from it.

## Testing

Serve the folder over HTTP (ES modules need it), e.g. `cd blank && python3 -m http.server 8123`. Then check with Playwright and the preinstalled Chromium, using `--use-gl=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`:
- load `index.html?debug` and confirm there are no page errors;
- drag a few pieces to their slots through real pointer events and confirm they lock (`__puz.pieces[i].locked`);
- take close-up screenshots to judge changes visually.
