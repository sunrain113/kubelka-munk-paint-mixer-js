# kubelka-munk-paint-mixer-js

Zero-dependency vanilla JavaScript (`ESM`) module for **10-band Kubelka-Munk subtractive paint mixing**, **CIEDE2000 perceptual Delta-E00 scoring**, and **seeded coordinate-descent reverse Hex-to-paint recipe solving** across six artist pigments (`Cadmium Red`, `Cadmium Yellow`, `Cobalt Blue`, `Magenta`, `Titanium White`, `Ivory Black`).

Extracted from the production mixing engine behind **[Paint Mixing Game](https://colormatchinggame.io/paint-mixing-game)** and **[Color Matching Game](https://colormatchinggame.io/)**.

## Why RGB Fails for Paint Mixing

In additive RGB interpolation, mixing Cobalt Blue (`#0082db`) and Cadmium Yellow (`#ffeb00`) averages toward muddy grey. Real paint absorbs and scatters light across the visible spectrum. Modeling each pigment with 10-band reflectance spectra $R(\lambda)$ and Kubelka-Munk $K/S$ ratios lets **blue + yellow produce vivid green** naturally while handling tinting strength (such as Titanium White dominating Ivory Black).

## Live Studio Tools Powered by This Engine

- **[Paint Mixing Game Sandbox](https://colormatchinggame.io/paint-mixing-game)** — Open 6-tube palette, 40 preset formulas, `?mix=` URL preset loading, and instant reverse Hex-to-paint solver.
- **[Color Matching Game](https://colormatchinggame.io/)** — Free browser-native Daily 3, Unlimited, 5-Brush, and Challenge modes scored via CIEDE2000.
- **[Color Theory Game](https://colormatchinggame.io/color-theory)** — Interactive Artist RYB and Digital HSL color-wheel harmony challenges.
- **[Printable Color Mixing Chart](https://colormatchinggame.io/guides/color-mixing-chart)** — 46 physical Kubelka-Munk formulas organized by color family.
- **[How to Make Brown Paint Guide](https://colormatchinggame.io/guides/how-to-make-brown-paint)** — 3 core brown-mixing methods, 8 recipes, and live mud troubleshooter.

## Quick Start (Node 18+ / Browser ESM)

```js
import {
  mixPigments,
  rgbToHex,
  rgbToLab,
  deltaE2000,
  accuracyFromDeltaE,
  solveHexToRecipe
} from './src/index.js';

// 2 drops Cadmium Yellow + 2 drops Cobalt Blue -> Clover Green
const greenRgb = mixPigments([0, 2, 2, 0, 0, 0]);
console.log(rgbToHex(greenRgb));

// Reverse-solve any target hex color into a 6-pigment recipe
const recipe = solveHexToRecipe('#e8856c');
console.log(recipe.formula, recipe.mixHex, `${recipe.acc}%`);

// Score perceptual difference in CIELAB / CIEDE2000 space
const dE = deltaE2000(rgbToLab([184, 92, 66]), rgbToLab(recipe.mixRgb));
console.log(`Delta-E00: ${dE.toFixed(2)}, Accuracy: ${accuracyFromDeltaE(dE)}%`);
```

## Formula & Scoring Reference

- **Kubelka-Munk Mapping:** $K/S = (1 - R)^2 / (2R)$ per spectral band, weighted by each pigment's scattering strength `sWeight`, then inverted via $R = 1 + (K/S) - \sqrt{(K/S)^2 + 2(K/S)}$ and integrated against D65-normalized 10-band CIE XYZ weights.
- **Studio Accuracy Curve:** `Accuracy (%) = 100 * exp(-(dE00 / 36)^1.25)` rounded to `0.1%`.
- **Reverse Hex Solver:** Ranks a studio seed grid of 100+ single/dual-pigment recipes by CIEDE2000 distance, then refines the top 4 seeds via 22 iterations of quarter-drop (`0.25`) coordinate descent.

## Interactive Browser Sandbox (`docs/index.html`)

Open `docs/index.html` locally or visit the static browser sandbox on GitHub Pages to mix the 6 pigments live and reverse-solve any hex color into a studio recipe.

## Running Tests

Zero external dependencies required (Node.js 18+ built-in test runner):

```bash
npm test
```

## Official Mirrors & Archival Copies

- **GitHub Pages Sandbox:** [sunrain113.github.io/kubelka-munk-paint-mixer-js](https://sunrain113.github.io/kubelka-munk-paint-mixer-js/)
- **Read the Docs Specification:** [kubelka-munk-paint-mixer-js.readthedocs.io](https://kubelka-munk-paint-mixer-js.readthedocs.io/en/latest/)
- **CERN Zenodo DOI Archive:** [doi.org/10.5281/zenodo.25678441](https://doi.org/10.5281/zenodo.25678441)
- **Figshare DOI Archive:** [doi.org/10.6084/m9.figshare.35497264](https://doi.org/10.6084/m9.figshare.35497264)
- **Internet Archive:** [archive.org/details/kubelka-munk-paint-mixer-js-v1.0.0](https://archive.org/details/kubelka-munk-paint-mixer-js-v1.0.0)
- **Hugging Face Static Space:** [huggingface.co/spaces/jacksong113/kubelka-munk-paint-mixer](https://huggingface.co/spaces/jacksong113/kubelka-munk-paint-mixer)
- **Codeberg Repository & Pages:** [codeberg.org/jacksong/kubelka-munk-paint-mixer-js](https://codeberg.org/jacksong/kubelka-munk-paint-mixer-js) · [jacksong.codeberg.page/kubelka-munk-paint-mixer-js](https://jacksong.codeberg.page/kubelka-munk-paint-mixer-js/)
- **GitLab Mirror:** [gitlab.com/szengning/kubelka-munk-paint-mixer-js](https://gitlab.com/szengning/kubelka-munk-paint-mixer-js)
- **Black Duck Open Hub:** [openhub.net/p/kubelka-munk-paint-mixer-js](https://openhub.net/p/kubelka-munk-paint-mixer-js)
- **Interactive Micro-Demos & Live Listings:** [CodePen](https://codepen.io/Jack-Song/pen/KwqPawX) · [JSFiddle](https://jsfiddle.net/jacksong113/s9e5L4qn/) · [Game Jolt](https://gamejolt.com/games/color-matching-game-paint-mixer/1139636) · [iDev.Games](https://idev.games/game/color-matching-game-kubelka-munk-paint) · [Wordleverse](https://wordleverse.net/games/color-matching-game-7)
- **Community Showcases:** [HTML5 Game Devs Forum](https://www.html5gamedevs.com/topic/78640-color-matching-game-%E2%80%94-zero-dependency-10-band-kubelka-munk-subtractive-paint-mixer-ciede2000-hex-solver-vanilla-js/) · [itch.io Devlog #1](https://sunrain113.itch.io/color-matching-game/devlog/1925632/devlog-1-10-band-kubelka-munk-paint-mixer-ciede2000-hex-solver-live-open-source-sandboxes) · [itch.io Release Post](https://itch.io/t/7990792/color-matching-game-free-6-tube-kubelka-munk-subtractive-paint-mixer-browser-no-signup) · [Peerlist Scroll](https://peerlist.io/scroll/post/ACTHBARERKB9JOG8DHE7MG7LJNEDJL)

## License

MIT © 2026 [Jack Song — Color Matching Game](https://colormatchinggame.io/)
