# BioOpt Atlas

**An Illustrated, Interactive Encyclopedia & Benchmark Laboratory of Bio-Inspired Optimization Algorithms — recent (2024–2026) and classic insect-inspired methods**

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Live%20Site-1b5e58?style=flat-square)](https://pages.github.com/)
[![Algorithms](https://img.shields.io/badge/Algorithms-38%20Verified%20(2007--2026)-c4622d?style=flat-square)](#catalog-overview)
[![License: MIT](https://img.shields.io/badge/License-MIT-334155?style=flat-square)](LICENSE)

BioOpt Atlas bridges the gap between static textbook recipes and scattered MATLAB/Python code dumps. Every algorithm pairs a **painted naturalist plate**, a **three-panel mechanism figure**, **biology-to-mathematics mappings**, **typeset equations and pseudocode**, **operator fingerprinting**, **verified academic references (DOI + BibTeX)**, and a **real-math browser Simulation Lab** with head-to-head benchmarking and origin-bias testing.

---

## Key Features

- **78 Verified Algorithms:** 32 from 2024–2026 (27 originals and 5 explicitly linked enhanced variants, `MESBOA → SBOA`, `ISFOA → SFWOA`, `CCMGO → MGO`, `CL-PO → Parrot`, `MSCPO → CPO`; batches 5–7 added MFBO, MGO, SBFO, GBFIO, SSMO, PWO, SPO, CCMGO, CL-PO, BEPSO, AHPSO and MSCPO from an open-access 2024–2026 bibliography) and 24 classic algorithms in four batches (batch 1: ACO_R, ABC, FA, MFO, BOA, DA, ALO, GOA; batch 2: SSO, BWO, FOA, DFO, MBO, BAS, GSO-G, FDO; batch 3: SLO, BSO → BAS; batch 4, chosen from the [shahind/Nature-Inspired-Algorithms](https://github.com/shahind/Nature-Inspired-Algorithms) list: CS, BA, FPA, CSO, BSA, BES), 7 more from Andrey Dik's MQL5 article series in batch 8 (BEA, ChOA, COA, CVO, BWO-Beluga, AOA, ACA), 6 widely used swarm methods in batch 9 (GWO, WOA, SSA, SMA, HHO, HGS), 5 open-access originals from a Scopus export in batch 10 (MPA, AVOA, GTO, POA, TSO), 4 from a second Scopus export in batch 11 (RBMO, ALA, WaOA, PFOA), across 7 biological families plus one physics reference family (AOA, Archimedes). Insect entries carry a `group` (Ant, Bee, Firefly, Lepidoptera, Odonata, Orthoptera, …).
- **78 Naturalist Plates:** Painterly, depth-of-field scenes of each organism in its habitat (fur, feather and scale stroke textures, hill-lit volumes, atmospheric haze). Generated from code in `tools/plates/` and served as 1920×1200 WebP from `assets/plates/`.
- **63 Three-Panel Mechanism Figures:** One bespoke vector figure per algorithm in `assets/diagrams/<id>-mech.svg`:
  - **A · Search geometry** — agents, elite, peers and the algorithm's own operator vectors (Lévy/Brownian paths, spirals, shrinking boxes, Cauchy fans, tier radii) drawn on a filled-contour fitness landscape.
  - **B · Control schedule** — parameter curves computed from the published equations (e.g. `n(t)`, `E(t)`, `L(t)`, `P(B > 0.5)`, cyclic `N(t)`, mode-probability stacks) with phase bands and thresholds.
  - **C · Phase logic** — the branch structure of one iteration, taken from the pseudocode.
- **Optimization Simulation Lab:**
  - **80 Executable Optimizers:** all 78 catalogued algorithms plus classical `PSO` and `DE/rand/1/bin` baselines, implemented once for any dimension in `js/sim-engine.js` (D = 2 drives the visual lab).
  - **Equal-evaluation fairness (default):** every optimizer stops after exactly N × T objective evaluations; requests beyond the budget are refused, not counted. Charts and the benchmark plot error against evaluations. An *equal iterations* mode is kept for comparison and is labelled as not budget-fair.
  - **2D map & 3D surface views:** HiDPI rendering with 5 perceptual colour maps, histogram-balanced colour scaling, analytic hill-shading, vector iso-contours (marching squares), axes, colour bar and optimum markers; the 3D view orbits with drag and zooms with the wheel.
  - **Overlays:** phase-coloured agents, fading trails, best-so-far trajectory, centroid, leader vectors and a cumulative search-footprint density map.
  - **Replay scrubber:** every iteration is recorded; scrub backwards and forwards with synchronized chart cursors.
  - **Head-to-head comparison** on the same landscape and PRNG seed, with a **centre-bias stress test** (shifted optimum or Schwefel).
  - **Telemetry:** log-error convergence, Hussain et al. exploration/exploitation (`XPL% / XPT%`) and swarm diversity charts.
  - **Monte-Carlo benchmark:** 10–50 matched-seed trials run asynchronously at an equal evaluation budget, reported as median/IQR convergence bands vs evaluations, box-and-strip plots of final error, a statistics table (incl. mean FEs and iterations) and a Wilcoxon signed-rank test (exact for n ≤ 25).
  - **Export:** PNG figure of the stage, CSV and JSON telemetry. Keyboard: `Space` run/pause, `→`/`←` step, `R` reset, `V` 2D/3D.
- **Benchmark functions:** 35 two-dimensional landscapes in the lab (the classic 2-D test functions from the [pyMetaheuristic](https://github.com/Valdecy/pyMetaheuristic) list — Beale, Booth, Branin, Bukin 6, Cross-in-Tray, Drop-Wave, Easom, Eggholder, Goldstein–Price, Hölder Table, Matyas, McCormick, Michalewicz, Schaffer 2/4/6, six- and three-hump camel, Bohachevsky — added to the original nine), and 35 scalable functions for the high-dimensional benchmark: a core suite of 10 and an extended suite of 25 (Alpine 1, Bent Cigar, Discus, Dixon–Price, EGRR, HappyCat, HGBat, Katsuura, Pinter, Qing, Quintic, Ridge, Salomon, Schumer–Steiglitz, Schwefel 2.21/2.22, Sum of Powers, rotated ellipsoid, Step 2, Trid, Weierstrass, Whitley, Cosine Mixture, Csendes, Chung–Reynolds). All are written from their standard definitions (no code is taken from pyMetaheuristic, which is GPL-3); functions whose optimum is not at the origin or not 0 are shifted by their known x* and f* so that the reported error is f − f*. Tests check every function at its optimum.
- **High-Dimensional Benchmark:** a CEC-style core suite of 10 shifted and rotated functions (Sphere, high-conditioned Elliptic, Zakharov, Rosenbrock, Rastrigin, Ackley, Griewank, Lévy, Schwefel 2.26, Styblinski–Tang) at D = 5–50 with an equal budget of *k* × D evaluations.
  - **Reference results** (all 80 optimizers, 2000 × D evaluations) generated by `tools/hd-benchmark.mjs`: the core suite at D = 10 and 30 (10 runs; `data/hd-results.json`, per-run target hits and curves in `data/hd-runs.json`), at D = 5 (5 runs; `data/hd-scale.json`), the six rotatable core functions without rotation at D = 10 (10 runs; `data/hd-robust.json`) and the extended suite at D = 10 (5 runs; `data/hd-ext.json`). Every run records the first evaluation at which its error fell below each of 21 targets (10² … 10⁻⁸) and its best-so-far error on a log-spaced budget grid.
  - **In-browser runner** with the same engine and protocol: choose D, budget, runs, functions and optimizers; results table coloured by rank, Friedman average ranks and χ² test, median convergence vs evaluations, CSV export.
- **Performance Analytics:** eight views of the reference results, each with a "how to read it" note and a data-driven summary, recomputed in the browser for any selection of algorithms and for D = 10, D = 30 or both pooled:
  - **Critical-difference diagram** — Friedman test plus Nemenyi post-hoc CD (studentized-range quantile computed numerically; matches Demšar's table) with the groups that cannot be separated.
  - **Box-and-whisker plots** of final error per run (median, IQR, 1.5 × IQR whiskers, outliers, individual runs).
  - **Error histograms** for one function, or across all problems after per-problem normalisation.
  - **Radar charts** of normalised Best, Mean, Worst, SD and runtime.
  - **Taylor diagram** comparing each algorithm's error profile with the virtual best solver (correlation, normalised SD, centred RMSD, plus a bias table).
  - **Exploration vs exploitation** (XPL% / XPT% from dimension-wise diversity) over the budget and as a ratio for every algorithm.
  - **Pareto fronts** of mean rank against runtime or against run-to-run SD.
  - **Parameter sensitivity surfaces** (contour map and rotatable 3D surface) for PSO (w, c), DE (F, CR), ABC (limit, colony size), FA (γ, α₀) and BWO (cannibalism, mutation), produced by `tools/sensitivity.mjs`.
- **Performance Metrics & Runtime Analysis:** a sortable metrics table grouped, after Halim, Ismail & Das (2021, [10.1007/s10462-020-09906-6](https://doi.org/10.1007/s10462-020-09906-6)), into effectiveness (mean rank, normalised optimality gap NOG, CVaR₉₀ of log error, success probability), efficiency (ERT, SP1, PAR-10, AUC of the runtime ECDF, wall time), robustness (degradation under rotation) and scalability (scaling exponent of ERT over D = 5, 10, 30), with a chosen target and CSV export; and fifteen figures after the IOHinspector gallery: runtime ECDF, fixed-budget convergence with IQR bands, ERT against dimension, target × budget heatmap (absolute and relative to the best), pairwise Kolmogorov–Smirnov tests, win fractions, violin plots, runtime histograms, single-objective empirical attainment function and A − B difference, Shapley contributions to the virtual best solver, cumulative ECDF difference with a DKW band, performance and data profiles, an ECDF atlas, the extended-suite rank heatmap and rotation robustness.
- **Multi-objective Evaluation (separate panel):** `js/mo-engine.js` implements ZDT1–4, ZDT6 and DTLZ1–2, three standard baselines (NSGA-II, MOEA/D-Tchebycheff, MOPSO with a crowding archive) and the indicators hypervolume (exact, 2-D and 3-D), IGD+, additive ε, R2, spacing, generalized spread Δ*, hypervolume AUC over the budget and attainment-surface uncertainty (share of the objective box between the 10 % and 90 % attainment surfaces). `tools/mo-benchmark.mjs` writes `data/mo-results.json`; the panel shows the indicator table, Pareto fronts, HV over the budget, attainment surfaces, indicator box plots and a rank summary.
- **Tested:** `npm test` runs Node's built-in test runner on the engine (determinism, exact budgets, bounds, monotone best-so-far, benchmark optima, a golden snapshot of final errors), the statistics (checked against SciPy, plus hand-computed cases for every performance metric), the multi-objective indicators and baselines, and the catalogue (schema, `js/data.js` mirror, assets, BibTeX, reference results). GitHub Actions runs it on Node 18/20/22 and gates the Pages deployment.
- **Offline:** KaTeX 0.16.11 is bundled in `vendor/katex/`; the site has no CDN dependency.
- **Operator Fingerprint Matrix:** Cross-algorithm comparison across 10 concrete mathematical mechanisms (`Lévy Flight`, `Cauchy Mutation`, `Brownian Motion`, `Differential Vector`, `Spiral Path`, `Trigonometric Wave`, `Elite Attraction`, `Centroid Guidance`, `Multi-Population`, `Greedy Selection`).
- **Zero Build Step:** Pure static HTML/CSS/ES6 JS — runs offline via `index.html` or deploys immediately to GitHub Pages.

---

## Catalog Overview

| Acronym | Algorithm | Year | Type | Biological Family | DOI |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **AAO** | Aye-Aye Optimizer | 2026 | Original | Terrestrial Mammals | [10.1007/s44196-026-01608-1](https://doi.org/10.1007/s44196-026-01608-1) |
| **GSO** | Glider Snake Optimizer | 2026 | Original | Reptiles & Gliders | [10.1007/s10462-026-11504-x](https://doi.org/10.1007/s10462-026-11504-x) |
| **ISFOA** | Improved Superb Fairy-wren OA | 2026 | Variant (of SFWOA) | Avian & Aerial Foragers | [10.3390/biomimetics11020093](https://doi.org/10.3390/biomimetics11020093) |
| **SFOA** | Starfish Optimization Algorithm | 2025 | Original | Marine & Aquatic Organisms | [10.1007/s00521-024-10694-1](https://doi.org/10.1007/s00521-024-10694-1) |
| **RCO** | Red-Crowned Crane Optimization | 2025 | Original | Avian & Aerial Foragers | [10.3390/biomimetics10090565](https://doi.org/10.3390/biomimetics10090565) |
| **MESBOA** | Multi-Population Enhanced SBOA | 2025 | Variant (of SBOA) | Avian & Aerial Foragers | [10.3390/biomimetics10110761](https://doi.org/10.3390/biomimetics10110761) |
| **SFWOA** | Superb Fairy-wren Optimization | 2025 | Original | Avian & Aerial Foragers | [10.1007/s10586-024-04901-w](https://doi.org/10.1007/s10586-024-04901-w) |
| **SBOA** | Secretary Bird Optimization | 2024 | Original | Avian & Aerial Foragers | [10.1007/s10462-024-10729-y](https://doi.org/10.1007/s10462-024-10729-y) |
| **BKA** | Black-Winged Kite Algorithm | 2024 | Original | Avian & Aerial Foragers | [10.1007/s10462-024-10723-4](https://doi.org/10.1007/s10462-024-10723-4) |
| **APO** | Arctic Puffin Optimization | 2024 | Original | Avian & Aerial Foragers | [10.1016/j.advengsoft.2024.103694](https://doi.org/10.1016/j.advengsoft.2024.103694) |
| **CPO** | Crested Porcupine Optimizer | 2024 | Original | Terrestrial Mammals | [10.1016/j.knosys.2023.111257](https://doi.org/10.1016/j.knosys.2023.111257) |
| **HO** | Hippopotamus Optimization | 2024 | Original | Terrestrial Mammals | [10.1038/s41598-024-54910-3](https://doi.org/10.1038/s41598-024-54910-3) |
| **ArtPO** | Artificial Protozoa Optimizer | 2024 | Original | Microorganisms & Protists | [10.1016/j.knosys.2024.111737](https://doi.org/10.1016/j.knosys.2024.111737) |
| **EEFO** | Electric Eel Foraging Optimization | 2024 | Original | Marine & Aquatic Organisms | [10.1016/j.eswa.2023.122200](https://doi.org/10.1016/j.eswa.2023.122200) |
| **BSLO** | Blood-Sucking Leech Optimizer | 2024 | Original | Marine & Aquatic Organisms | [10.1016/j.advengsoft.2024.103696](https://doi.org/10.1016/j.advengsoft.2024.103696) |
| **EHO** | Elk Herd Optimizer | 2024 | Original | Terrestrial Mammals | [10.1007/s10462-023-10680-4](https://doi.org/10.1007/s10462-023-10680-4) |
| **PO** | Puma Optimizer | 2024 | Original | Terrestrial Mammals | [10.1007/s10586-023-04221-5](https://doi.org/10.1007/s10586-023-04221-5) |
| **PO-Parrot** | Parrot Optimizer | 2024 | Original | Avian & Aerial Foragers | [10.1016/j.compbiomed.2024.108064](https://doi.org/10.1016/j.compbiomed.2024.108064) |
| **FLO** | Frilled Lizard Optimization | 2024 | Original | Reptiles & Gliders | [10.32604/cmc.2024.053189](https://doi.org/10.32604/cmc.2024.053189) |
| **WO** | Walrus Optimizer | 2024 | Original | Marine & Aquatic Organisms | [10.1016/j.eswa.2023.122413](https://doi.org/10.1016/j.eswa.2023.122413) |
| **ACO_R** | Ant Colony Optimization for Continuous Domains | 2008 | Classic · Ant | Insects & Arachnids | [10.1016/j.ejor.2006.06.046](https://doi.org/10.1016/j.ejor.2006.06.046) |
| **ABC** | Artificial Bee Colony | 2007 | Classic · Bee | Insects & Arachnids | [10.1007/s10898-007-9149-x](https://doi.org/10.1007/s10898-007-9149-x) |
| **FA** | Firefly Algorithm | 2009 | Classic · Firefly | Insects & Arachnids | [10.1007/978-3-642-04944-6_14](https://doi.org/10.1007/978-3-642-04944-6_14) |
| **MFO** | Moth-Flame Optimization | 2015 | Classic · Lepidoptera | Insects & Arachnids | [10.1016/j.knosys.2015.07.006](https://doi.org/10.1016/j.knosys.2015.07.006) |
| **BOA** | Butterfly Optimization Algorithm | 2019 | Classic · Lepidoptera | Insects & Arachnids | [10.1007/s00500-018-3102-4](https://doi.org/10.1007/s00500-018-3102-4) |
| **DA** | Dragonfly Algorithm | 2016 | Classic · Odonata | Insects & Arachnids | [10.1007/s00521-015-1920-1](https://doi.org/10.1007/s00521-015-1920-1) |
| **ALO** | Ant Lion Optimizer | 2015 | Classic · Odonata | Insects & Arachnids | [10.1016/j.advengsoft.2015.01.010](https://doi.org/10.1016/j.advengsoft.2015.01.010) |
| **GOA** | Grasshopper Optimisation Algorithm | 2017 | Classic · Orthoptera | Insects & Arachnids | [10.1016/j.advengsoft.2017.01.004](https://doi.org/10.1016/j.advengsoft.2017.01.004) |
| **SSO** | Social Spider Optimization | 2013 | Classic · Spider | Insects & Arachnids | [10.1016/j.eswa.2013.05.041](https://doi.org/10.1016/j.eswa.2013.05.041) |
| **BWO** | Black Widow Optimization | 2020 | Classic · Spider | Insects & Arachnids | [10.1016/j.engappai.2019.103249](https://doi.org/10.1016/j.engappai.2019.103249) |
| **FOA** | Fruit Fly Optimization | 2012 | Classic · Fly | Insects & Arachnids | [10.1016/j.knosys.2011.07.001](https://doi.org/10.1016/j.knosys.2011.07.001) |
| **DFO** | Dispersive Flies Optimisation | 2014 | Classic · Fly | Insects & Arachnids | [10.15439/2014F142](https://doi.org/10.15439/2014F142) |
| **MBO** | Monarch Butterfly Optimization | 2019 | Classic · Lepidoptera | Insects & Arachnids | [10.1007/s00521-015-1923-y](https://doi.org/10.1007/s00521-015-1923-y) |
| **BAS** | Beetle Antennae Search | 2017 | Classic · Beetle | Insects & Arachnids | [10.48550/arXiv.1710.10724](https://doi.org/10.48550/arXiv.1710.10724) |
| **GSO-G** | Glowworm Swarm Optimization | 2009 | Classic · Firefly | Insects & Arachnids | [10.1007/s11721-008-0021-5](https://doi.org/10.1007/s11721-008-0021-5) |
| **FDO** | Fitness Dependent Optimizer | 2019 | Classic · Bee | Insects & Arachnids | [10.1109/ACCESS.2019.2907012](https://doi.org/10.1109/ACCESS.2019.2907012) |
| **SLO** | Seven-spot Ladybird Optimization | 2013 | Classic · Beetle | Insects & Arachnids | [10.1155/2013/378515](https://doi.org/10.1155/2013/378515) |
| **BSO** | Beetle Swarm Optimization (variant of BAS) | 2018 | Classic · Beetle | Insects & Arachnids | [10.48550/arXiv.1808.00206](https://doi.org/10.48550/arXiv.1808.00206) |
| **BEA** | Bacterial Evolutionary Algorithm | 1999 | Classic (MQL5 batch) | Microorganisms & Protists | [10.1109/91.797983](https://doi.org/10.1109/91.797983) |
| **ChOA** | Chimp Optimization Algorithm (BChimp rules) | 2020 | Classic (MQL5 batch) | Terrestrial Mammals | [10.1016/j.eswa.2020.113338](https://doi.org/10.1016/j.eswa.2020.113338) |
| **COA** | Coyote Optimization Algorithm | 2018 | Classic (MQL5 batch) | Terrestrial Mammals | [10.1109/CEC.2018.8477769](https://doi.org/10.1109/CEC.2018.8477769) |
| **CVO** | Corona Virus Optimization | 2022 | Classic (MQL5 batch) | Microorganisms & Protists | [10.1007/s11227-021-04100-z](https://doi.org/10.1007/s11227-021-04100-z) |
| **BWO (Beluga)** | Beluga Whale Optimization | 2022 | Classic (MQL5 batch) | Marine & Aquatic Organisms | [10.1016/j.knosys.2022.109215](https://doi.org/10.1016/j.knosys.2022.109215) |
| **AOA** | Archimedes Optimization Algorithm | 2021 | Classic (MQL5 batch) | Physics-Inspired (Reference) | [10.1007/s10489-020-01893-z](https://doi.org/10.1007/s10489-020-01893-z) |
| **ACA** | Andean Condor Algorithm | 2019 | Classic (MQL5 batch) | Avian & Aerial Foragers | [10.1007/s11047-018-9675-0](https://doi.org/10.1007/s11047-018-9675-0) |
| **GWO** | Grey Wolf Optimizer | 2014 | Classic | Terrestrial Mammals | [10.1016/j.advengsoft.2013.12.007](https://doi.org/10.1016/j.advengsoft.2013.12.007) |
| **WOA** | Whale Optimization Algorithm | 2016 | Classic | Marine & Aquatic Organisms | [10.1016/j.advengsoft.2016.01.008](https://doi.org/10.1016/j.advengsoft.2016.01.008) |
| **SSA** | Salp Swarm Algorithm | 2017 | Classic | Marine & Aquatic Organisms | [10.1016/j.advengsoft.2017.07.002](https://doi.org/10.1016/j.advengsoft.2017.07.002) |
| **SMA** | Slime Mould Algorithm | 2020 | Classic | Microorganisms & Protists | [10.1016/j.future.2020.03.055](https://doi.org/10.1016/j.future.2020.03.055) |
| **HHO** | Harris Hawks Optimization | 2019 | Classic | Avian & Aerial Foragers | [10.1016/j.future.2019.02.028](https://doi.org/10.1016/j.future.2019.02.028) |
| **HGS** | Hunger Games Search | 2021 | Classic | Terrestrial Mammals | [10.1016/j.eswa.2021.114864](https://doi.org/10.1016/j.eswa.2021.114864) |
| **MPA** | Marine Predators Algorithm | 2020 | Classic | Marine & Aquatic Organisms | [10.1016/j.eswa.2020.113377](https://doi.org/10.1016/j.eswa.2020.113377) |
| **AVOA** | African Vultures Optimization Algorithm | 2021 | Classic | Avian & Aerial Foragers | [10.1016/j.cie.2021.107408](https://doi.org/10.1016/j.cie.2021.107408) |
| **GTO** | Artificial Gorilla Troops Optimizer | 2021 | Classic | Terrestrial Mammals | [10.1002/int.22535](https://doi.org/10.1002/int.22535) |
| **POA** | Pelican Optimization Algorithm | 2022 | Classic | Avian & Aerial Foragers | [10.3390/s22030855](https://doi.org/10.3390/s22030855) |
| **TSO** | Tuna Swarm Optimization | 2021 | Classic | Marine & Aquatic Organisms | [10.1155/2021/9210050](https://doi.org/10.1155/2021/9210050) |
| **RBMO** | Red-billed Blue Magpie Optimizer | 2024 | Original | Avian & Aerial Foragers | [10.1007/s10462-024-10716-3](https://doi.org/10.1007/s10462-024-10716-3) |
| **ALA** | Artificial Lemming Algorithm | 2025 | Original | Terrestrial Mammals | [10.1007/s10462-024-11023-7](https://doi.org/10.1007/s10462-024-11023-7) |
| **WaOA** | Walrus Optimization Algorithm | 2023 | Original | Marine & Aquatic Organisms | [10.1038/s41598-023-35863-5](https://doi.org/10.1038/s41598-023-35863-5) |
| **PFOA** | Pufferfish Optimization Algorithm | 2024 | Original | Marine & Aquatic Organisms | [10.3390/biomimetics9020065](https://doi.org/10.3390/biomimetics9020065) |

### Insect series roadmap

Classic insect-inspired algorithms are added in batches, and only when the original paper could be read in full, so that the implementation follows the paper rather than a secondary account. Batch 1 covers ACO_R, ABC, FA, MFO, BOA, DA, ALO and GOA; batch 2 SSO, BWO, FOA, DFO, MBO, BAS, GSO-G and FDO; batch 3 SLO and BSO. Waiting for the full texts: Water Strider Algorithm (Kaveh & Dadras Eslamlou 2020, 10.1016/j.istruc.2020.03.033), Pity Beetle Algorithm (Kallioras, Lagaros & Avtzis 2018, 10.1016/j.advengsoft.2018.04.007), Cricket Algorithm (Canayaz & Karci 2016, 10.1007/s10489-015-0706-6), Termite Colony Optimization (Hedayatzadeh et al. 2010, 10.1109/IRANIANCEE.2010.5507009) and Mosquito Flying Optimization (Alauddin 2016, 10.1109/ICEEOT.2016.7754783). Cockroach Swarm Optimization (Chen & Tang, ICCET 2010) is excluded: its IEEE record carries a notice of retraction. Remaining entries of the taxonomy (bee variants, locust swarms, roach infestation, jumper firefly, artificial butterfly, Eurygaster and others) follow as their texts become available. Each batch adds a verified reference, an engine implementation, a plate, a mechanism figure and refreshed HD reference results.

Batch 4 draws on the list at [shahind/Nature-Inspired-Algorithms](https://github.com/shahind/Nature-Inspired-Algorithms): Cuckoo Search, Bat Algorithm and Flower Pollination follow Yang's arXiv full texts (and his reference code for the BA loudness/pulse-rate schedule; FPA uses the paper's switch direction, global pollination when rand < p, whereas the reference code inverts it). Chicken Swarm Optimization, Bird Swarm Algorithm and Bald Eagle Search could not be read in full (paywalled), so their update rules follow the authors' own MATLAB code from that repository; their entries say so. CSO and BSA multiply positions by (1 + noise), which biases them toward the origin; the HD suite is shifted, so this does not help them there, but on unshifted 2D landscapes they look better than they are. Biogeography-Based Optimization and Collective Animal Behavior (CAB) were candidates but dropped: their full texts could not be retrieved.

Batch 5 comes from an open-access bibliography of 2024–2026 algorithms (102 DOIs, all checked against Crossref; none retracted). Seven of its originals were already in the atlas (RCO, SBOA, BKA, HO, ArtPO, EHO, FLO). Of the rest, five were specified well enough to implement: Magnificent Frigatebird Optimization (MFBO) and Grizzly Bear Fat Increase Optimizer (GBFIO) from their papers, Sooty Shearwater Migration Optimizer (SSMO) from its paper, Moss Growth Optimization (MGO) from the paper's constants plus the MGO core in the authors' group's code (the paper's equations did not survive text extraction), and Sharpbelly Fish Optimization (SBFO) from the paper plus the authors' code for the parameter values. Not added, with the reason: Pufferfish Optimization Algorithm (its two update equations are identical to Frilled Lizard Optimization, already in the atlas, from the same group); Dendritic Growth Optimization (no perturbation rule or parameter values are given); Rat Optimization Algorithm (the constant Ξ and the symbol ι of its jump step are undefined); Blackcap Optimization Algorithm (two conflicting position updates and an undefined D-dimensional direction); Crocodile Optimization Algorithm, Rhinopithecus Swarm Optimization, Swift Flight Optimizer and Channa argus optimizer (equations available only as images or with key indices undefined). The remaining entries of the list are candidates for later batches; many 2026 entries are from one group's template (two greedy phases toward a better member and a shrinking local step) and would add little beyond FLO and MFBO.

Batch 6 continues with the same list. Painted Wolf Optimization (PWO) follows the paper and the author's code (github.com/saeidsheikhi/Painted-Wolf-Optimization), including its exploration move that writes one scalar into every coordinate; Sunn Pest Optimization (SPO) follows the paper. Two variants whose base is in the atlas were added: Crisscross Moss Growth (CCMGO → MGO) and the Comprehensive-Learning Parrot Optimizer (CL-PO → Parrot). Not added: Black-Backed Jackal Optimization (the step scales λ and η and the scavenging probability are not given), Narwhal Optimizer (two conflicting switching rules and no acceptance or boundary rule), Beaver Behavior Optimizer (its equations do not survive extraction from the open PDF and the authors' code is on a host this build cannot reach), and the Scientific Reports papers (Flower Fertilization, Sterna Migration, Star-nosed Mole and others), whose open copies give the equations only as images.

Batch 8 adds seven algorithms from Andrey Dik's MQL5 series on population optimization: the Bacterial Evolutionary Algorithm (Nawa & Furuhashi 1999), the Chimp Optimization Algorithm in Dik's BChimp form (Khishe & Mosavi 2020; zero-mean coefficient A, no chaotic phase), the Coyote Optimization Algorithm (Pierezan & Coelho 2018), Corona Virus Optimization (Salehan & Deldari 2022), Beluga Whale Optimization (Zhong, Li & Meng 2022), the Archimedes Optimization Algorithm (Hashim et al. 2021; physics-inspired, listed under a separate reference family) and the Andean Condor Algorithm (Almonacid & Soto 2019, a binary method that Dik adapted to continuous search). Their update rules follow Dik's ports, converted to minimisation; each entry lists where they differ from the original papers. Beluga Whale Optimization contracts toward the origin and fails on shifted functions, which its entry documents. Batch 9 adds six widely used swarm methods: the Grey Wolf Optimizer (Mirjalili, Mirjalili & Lewis 2014), the Whale Optimization Algorithm (Mirjalili & Lewis 2016) and the Salp Swarm Algorithm (Mirjalili et al. 2017), implemented after EvoloPy (Faris, Aljarah, Mirjalili, Castillo & Merelo 2016), and the Slime Mould Algorithm (Li et al. 2020), Harris Hawks Optimization (Heidari et al. 2019) and Hunger Games Search (Yang et al. 2021), implemented after the authors' MATLAB code. GWO, WOA, SSA and SMA come from the lists supplied with batch 8; HHO and HGS were added because their authors' code is in the same repository as SMA's. Five of the six contract toward the origin: on the atlas smoke test they solve unshifted 10-D Rastrigin to 10⁻¹² but not the shifted version, a benchmarking artefact described by Kudela (2022, [10.1038/s42256-022-00579-0](https://doi.org/10.1038/s42256-022-00579-0)); the entries say so. Still to add from those lists: Manta Ray Foraging, Artificial Ecosystem-based Optimization and the Satin Bowerbird Optimizer (full texts paywalled; no authors' code found), and the Bees Algorithm, Cuckoo Optimization Algorithm, Dolphin Echolocation, Hunting Search, Deer Hunting, Sailfish and Barnacles Mating.

Batch 10 comes from a Scopus export of 557 metaheuristic papers supplied by the user. Of its open-access original proposals not yet in the atlas, five could be implemented from a source read in full: the Marine Predators Algorithm (Faramarzi et al. 2020), the African Vultures Optimization Algorithm and the Artificial Gorilla Troops Optimizer (Abdollahzadeh, Gharehchopogh & Mirjalili 2021), from the authors' MATLAB code, and the Pelican Optimization Algorithm (Trojovský & Dehghani 2022) and Tuna Swarm Optimization (Xie et al. 2021), from the open-access papers. The Cheetah Optimizer (its pseudocode is only in the supplementary code), the Artificial Hummingbird Algorithm and Prairie Dog Optimization (full texts not reachable here) and the many other originals in the export — among them Lion Optimization, Pity Beetle, Coral Reefs, Migrating Birds, Seven-spot Ladybird, African Buffalo, Killer Whale, Raccoon, Tasmanian Devil, Aphid, Eurasian Oystercatcher, Komodo Mlipir and the Termite Life Cycle Optimizer — remain candidates.

Batch 11 comes from a second Scopus export (2,685 papers, 2022–2026). Four bio-inspired originals not yet in the atlas could be implemented from a source read in full: the Red-billed Blue Magpie Optimizer (Fu et al. 2024) and the Artificial Lemming Algorithm (Xiao et al. 2025), from the authors' MATLAB code, and the Walrus Optimization Algorithm (Trojovský & Dehghani 2023) and the Pufferfish Optimization Algorithm (Al-Baik et al. 2024), from the open-access papers. RBMO and ALA build every move from differences of positions and give the same results on shifted and unshifted functions; WaOA and PFOA do not. WaOA's escape step is implemented as Eq. 7 is printed, which for symmetric bounds only moves in the positive direction. The Kookaburra Optimization Algorithm (Dehghani et al. 2023) uses the same update rules as PFOA and is noted in the PFOA entry rather than added separately. The Hermit Crab Optimization Algorithm was left out because its paper omits the switching rule, the pseudocode and the history update. Many other 2022–2026 originals in that export (Artificial Rabbits, Coati, Crayfish, Nutcracker, Osprey, Zebra, Serval, Fennec Fox, Clouded Leopard, Siberian Tiger, Lyrebird, Elk Herd, Horned Lizard, Cuckoo Catfish, Fire Hawk, Piranha Foraging and others) remain candidates.

Batch 7 adds the two PSO variants of Varna & Husbands (Biomimetics 2024), BEPSO and AHPSO, implemented from the authors' public MATLAB code (github.com/FTVarna/BEPSO and github.com/FTVarna/AHPSO, written for their 2021 IEEE SSCI versions; the journal paper's pseudocode is an image, and its text uses a smaller BEPSO signal radius and turns AHPSO's paired-particle model on), and MSCPO, a CPO variant implemented from its paper on top of the atlas's CPO. Not added: the multi-strategy SBOA (MISBOA; its feedback-control gains are not given and its cosine-similarity rule is degenerate as printed), the butterfly/triangular-walk CPO (BTCPO; its threshold schedule contradicts the text), the Lagrange-interpolation Black Widow optimizer (LIBWONN; no formula for the predicted point, and its "black widow" is a different algorithm from the BWO in the atlas), and the IJIES originals, which follow one group's two-phase template and, as in the Bolas Spider paper, leave constants such as I and kr and the population settings unstated.

---

## Repository Structure

```text
bioopt-atlas/
├── index.html                           # Main wiki & simulation lab entry point
├── css/
│   └── styles.css                       # Naturalist editorial & dark-lab stylesheet
├── js/
│   ├── data.js                          # Embedded algorithm catalog (offline-ready)
│   ├── sim-engine.js                    # D-dimensional engine: PRNG, 35 2D landscapes, 35 N-D functions, 80 optimizers, FE budgets
│   ├── stats.js                         # quantiles, Wilcoxon, Friedman, χ², Nemenyi CD, Taylor, Pareto, ERT, PAR-10, CVaR, ECDF, KS, profiles, Shapley
│   ├── hd-bench.js                      # High-dimensional benchmark UI (reference + live runner)
│   ├── analytics.js                     # Performance Analytics: CD, box, histogram, radar, Taylor, XPL, Pareto, sensitivity
│   ├── sensitivity-results.js           # Generated hyperparameter sweeps (mirror of data/sensitivity.json)
│   ├── hd-results.js                    # Generated reference results (mirror of data/hd-results.json)
│   ├── hd-runs.js, hd-scale.js, hd-robust.js, hd-ext.js   # Generated: per-run hits/curves, D = 5, unrotated, extended suite
│   ├── perf-panel.js                    # Performance Metrics & Runtime Analysis (table + IOHinspector-style figures)
│   ├── mo-engine.js                     # Multi-objective problems, NSGA-II / MOEA/D / MOPSO, indicators
│   ├── mo-results.js                    # Generated multi-objective results (mirror of data/mo-results.json)
│   ├── mo-panel.js                      # Multi-objective evaluation panel
│   ├── lab-ui.js                        # 2D/3D renderers, overlays, replay, charts, async benchmark & stats
│   └── app.js                           # Family gallery, search/filters, article reader, operator matrix
├── assets/
│   ├── plates/                          # 78 naturalist plates (1920×1200 WebP)
│   └── diagrams/                        # 78 three-panel mechanism figures (SVG)
├── tools/
│   ├── plates/                          # Procedural painting toolkit + species scenes → WebP
│   ├── diagrams/                        # Mechanism-figure library + per-algorithm specs → SVG
│   ├── hd-benchmark.mjs                 # Reference benchmark, suites core / scale / robust / ext (worker threads)
│   ├── mo-benchmark.mjs                 # Multi-objective reference benchmark
│   └── sensitivity.mjs                  # Hyperparameter sensitivity sweeps (worker threads)
├── data/
│   ├── algorithms.json                  # Canonical machine-readable algorithm database
│   ├── hd-results.json                  # High-dimensional reference results (errors, curves, XPL%, runtimes)
│   ├── hd-runs.json, hd-scale.json, hd-robust.json, hd-ext.json   # per-run target hits, D = 5, unrotated, extended suite
│   ├── mo-results.json                  # Multi-objective indicators, fronts, HV traces, attainment surfaces
│   └── sensitivity.json                 # Hyperparameter sensitivity grids
├── tests/                               # node:test suites + SciPy fixtures + golden snapshot
├── vendor/katex/                        # Bundled KaTeX (MIT)
├── references/
│   └── bioopt_atlas.bib                 # Complete verified BibTeX bibliography
├── .github/
│   ├── workflows/test.yml               # CI: npm test on Node 18/20/22
│   ├── workflows/deploy.yml             # GitHub Pages deployment (runs tests first)
│   └── ISSUE_TEMPLATE/new-algorithm.md  # Issue template for submitting new entries
├── CITATION.cff                         # GitHub Citation File Format metadata
├── CONTRIBUTING.md                      # Schema & contribution workflow
├── LICENSE                              # MIT License
├── .gitignore
└── .nojekyll
```

---

## Local Development & GitHub Pages Deployment

### Run Locally
No build toolchain is required. Open `index.html` directly in a browser, or run a local static server:

```bash
python3 -m http.server 8000
# Visit http://localhost:8000
```

### Tests
Requires Node 18 or newer; no dependencies to install.

```bash
npm test                 # all suites
npm run update-golden    # refresh tests/fixtures-golden.json after an intentional engine change
npm run hd-benchmark     # regenerate the core reference results and per-run data (~70 min on 2 cores)
node tools/hd-benchmark.mjs --suite robust          # unrotated core functions, D = 10
node tools/hd-benchmark.mjs --suite scale --dims 5  # core suite at D = 5 (for ERT scaling)
node tools/hd-benchmark.mjs --suite ext             # extended 25-function suite, D = 10
node tools/mo-benchmark.mjs                          # multi-objective results (~1 min)
npm run sensitivity      # regenerate the hyperparameter sensitivity grids
```

The golden snapshot pins final errors of every optimizer on fixed seeds, so any change to an update rule, a benchmark function or the budget accounting fails CI until it is reviewed and the snapshot is refreshed deliberately.

### Regenerate the visuals (optional)
The plates and figures are committed, so this is only needed after editing them. Requires Python 3 with `numpy`, `scipy`, `matplotlib`, `pillow` and `playwright` (with a Chromium/Chrome binary for rasterising).

```bash
cd tools/plates   && python3 build.py            # all plates, or: python3 build.py aao sboa
cd tools/diagrams && python3 build_diagrams.py   # all figures, or: python3 build_diagrams.py cpo
```

### Deploy to GitHub Pages
1. Push this repository to GitHub (`main` branch).
2. Open **Settings → Pages → Build and deployment**.
3. Select **Source: GitHub Actions** (uses `.github/workflows/deploy.yml` automatically on every push to `main`), or **Deploy from a branch** (`main` / `/ (root)`).

---

## License & Citation

Released under the [MIT License](LICENSE). See [`CITATION.cff`](CITATION.cff) or use GitHub's **Cite this repository** button for academic citation metadata.
