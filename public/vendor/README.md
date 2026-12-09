# Vendored libraries

Served from here so the game needs no CDN at run time.

| File | What | Version | Licence |
| --- | --- | --- | --- |
| `react.production.min.js`, `react-dom.production.min.js` | React UMD builds | 18.3.1 | MIT |
| `three.min.js` | three.js | r147 (0.147.0) | MIT |
| `GLTFLoader.js` | three.js `examples/js/loaders/GLTFLoader.js` (sets `THREE.GLTFLoader`) | r147 | MIT |
| `dc-runtime.js` | Claude Design canvas runtime: renders the board templates and provides the `DCLogic` base class | as exported to `henders23/space_battle` (`boarding/dc-runtime.js`) | from Claude Design |

three r147 is the last release that ships the non-module `examples/js` loaders, which the battle board expects as
globals (`THREE`, `THREE.GLTFLoader`). Moving to a newer three.js means switching the board to ES modules.
