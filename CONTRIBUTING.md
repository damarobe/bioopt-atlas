# Contributing to BioOpt Atlas

Contributions adding recent (2024–2026) peer-reviewed bio-inspired optimization algorithms, classic insect-inspired algorithms from the batch roadmap in the README, improved plates and mechanism figures, or executable Simulation Lab implementations are welcome.

## Adding a New Algorithm

1. **Add metadata** to `data/algorithms.json` (and mirror it in `js/data.js`) following the existing schema:
   - `id`, `acronym`, `name`, `year`, `status` (`"Original"` or `"Enhanced Variant"`), `predecessorId`
   - `family`, `group` (required for the `Insects & Arachnids` family: Ant, Bee, Firefly, Lepidoptera, Odonata, Orthoptera, …; otherwise `null`), `species`, `habitat`, `complexity`, `simSupported`
   - `biologicalInspiration` (array of paragraphs) and `bioMapping` (`bio`, `phase`, `math`)
   - `algorithmDescription`, `equations` (LaTeX), `variables`, `pseudocode`
   - `operators`, `strengths`, `failureModes`, `reportedBenchmarks`
   - `reference` (`authors`, `title`, `journal`, `year`, `volume`, `issue`, `pages`, `doi`, `bibKey`)
   A batch of entries can be written as a Python module in `tools/catalog/` (see `batch1_insects.py`) and merged with `python3 tools/catalog/merge_batch.py <module>`, which updates `data/algorithms.json`, `js/data.js` and the BibTeX file together. Verify every DOI against Crossref before merging; the entry `year` must equal `reference.year` (the year of the printed issue).
2. **Add BibTeX** to `references/bioopt_atlas.bib` (done by `merge_batch.py` when used).
3. **Add Visuals:**
   - Plate: add a scene function to one of `tools/plates/species_*.py` (register it in that module's `PLATES`), then run `python3 build.py <id>` to write `assets/plates/<id>.webp`.
   - Mechanism figure: add a spec function to `tools/diagrams/build_diagrams.py` (panels A geometry, B schedule from the published equations, C phase logic) and run `python3 build_diagrams.py <id>` to write `assets/diagrams/<id>-mech.svg`.
4. **Add to the engine:** implement the update rule as a `case` in `step()` of `js/sim-engine.js` using the D-dimensional helpers (`tryMove` for greedy acceptance, `moveTo` for unconditional replacement, `mergeSelect` for elitist merging), register it in `ALGO_LIST` (kind `Recent`, `Variant`, `Classic` or `Baseline`), and set `"simSupported": true`. All evaluations must go through `evalVec` so the budget stays exact.
5. **Run the tests:** `npm test`. The golden snapshot will report your new algorithm as missing; run `npm run update-golden`, then `npm run hd-benchmark` to add it to the reference results.
6. Open a Pull Request describing your additions.
