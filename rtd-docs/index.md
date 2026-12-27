# kubelka-munk-paint-mixer-js

Zero-dependency ECMAScript module implementing **10-band Kubelka-Munk subtractive reflectance mixing**, **CIEDE2000 perceptual Delta-E00 scoring**, and **seeded reverse Hex-to-paint recipe solving** across six artist pigments (`Cadmium Red`, `Cadmium Yellow`, `Cobalt Blue`, `Magenta`, `Titanium White`, `Ivory Black`).

Extracted from the core mixing engine powering **[Paint Mixing Game](https://colormatchinggame.io/paint-mixing-game)** and **[Color Matching Game](https://colormatchinggame.io/)**.

## Why 10-Band Kubelka-Munk Beats RGB Linear Mixing

Linear RGB interpolation averages complementary channels toward grey (turning Cobalt Blue + Cadmium Yellow murky). By combining pigment absorption ($K$) and scattering ($S$) across 10 spectral bands weighted by D65 color-matching functions:

- **Cobalt Blue + Cadmium Yellow** yields clean, luminous greens.
- **Titanium White** carries high scattering strength (`sWeight = 5.5`), brightening mixes naturally like opaque gouache or acrylic.
- **Ivory Black** carries low scattering (`sWeight = 0.26`), deepening shadows smoothly without crushing hue instantly.

## Live Tools & Interactive Reference Guides

- **[Paint Mixing Game](https://colormatchinggame.io/paint-mixing-game)** — Open 6-tube sandbox, 40 preset formulas, URL preset sharing (`?mix=`), and reverse Hex-to-paint solver.
- **[Color Matching Game](https://colormatchinggame.io/)** — Daily 3, Unlimited, 5-Brush, and Challenge modes scored by CIEDE2000 accuracy.
- **[Color Theory Game](https://colormatchinggame.io/color-theory)** — Artist RYB and Digital HSL wheel harmony drills.
- **[Color Mixing Chart](https://colormatchinggame.io/guides/color-mixing-chart)** — 46 printable Kubelka-Munk formulas across greens, purples, browns, pastels, and neutrals.
- **[How to Make Brown Paint](https://colormatchinggame.io/guides/how-to-make-brown-paint)** — 3 core methods, 8 brown recipes, and live mud troubleshooter.

## Quick Start

```js
import { mixPigments, rgbToHex, solveHexToRecipe } from './src/index.js';

const green = mixPigments([0, 2, 2, 0, 0, 0]);
console.log(rgbToHex(green));

const solved = solveHexToRecipe('#6c9a5e');
console.log(solved.formula, solved.mixHex, solved.acc);
```

## Pigment Parameters

| Pigment | Code | Hex Preview | Scattering Weight (`sWeight`) |
| :--- | :---: | :---: | :---: |
| Cadmium Red | `R` | `#ee4016` | `1.00` |
| Cadmium Yellow | `Y` | `#ffeb00` | `0.95` |
| Cobalt Blue | `B` | `#0082db` | `0.88` |
| Magenta | `M` | `#dc009e` | `1.48` |
| Titanium White | `W` | `#fafbf9` | `5.50` |
| Ivory Black | `Bk` | `#242424` | `0.26` |

## Testing

```bash
node --test test/mixer.test.js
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

## License

MIT © 2026 [Jack Song — Color Matching Game](https://colormatchinggame.io/). Creative color-mixing and color-harmony skill game, not a medical eye test.
