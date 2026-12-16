# Foot piece generator (offline)

Writes the outlines in `blank/feet.js`. Needs Node and `npm i d3-contour@4`.

1. `foot3.js`: the foot silhouette as a signed distance field: heel, arch, ball and five toes on a slanted toe line. Its partner foot is the same foot turned 180° about the toe line's midpoint, so their toes interlace.
2. `pack4.js` (with `pack3.js`): searches for the lattice that packs toe-to-toe pairs most tightly. Paste the result into `L` in `gen.mjs`.
3. `node gen.mjs 4.3 0.7 [seed]`: picks the 12 most compact feet (0.7 = lattice rotation) and splits the plane so every point goes to the nearest foot. Toes win over soles, and the edge feet keep their own outline. It traces the shared outlines, fits them to the photo frame, computes collision discs and writes `pieces.json`.
4. `node prev.js`: previews the result over the photo. Then wrap `pieces.json` as `export default ...;` in `blank/feet.js`.
