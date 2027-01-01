"""Batch 5, chosen from the user's open-access bibliography of 2024–2026 bio-inspired algorithms
(bio_inspired_optimization_OA_2024_2026.bib). All 102 DOIs in that file were checked against Crossref
(all resolve, none retracted). Entries already in the atlas (RCO, SBOA, BKA, HO, ArtPO, EHO, FLO) were skipped.
Each algorithm here was implemented from its open-access full text; MGO and SBFO also from the authors' code."""

AV = "Avian & Aerial Foragers"
PL = "Plants & Pollination"
MA = "Marine & Aquatic Organisms"
TM = "Terrestrial Mammals"

ENTRIES = [
  {
    "id": "mfbo", "acronym": "MFBO", "name": "Magnificent Frigatebird Optimization", "year": 2024, "status": "Original",
    "predecessorId": None, "family": AV, "group": None, "species": "Fregata magnificens (magnificent frigatebird)",
    "habitat": "Tropical Atlantic and eastern Pacific coasts and open sea", "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Frigatebirds rob better-fed birds in the air, then skim fish from the surface with ever finer strokes.",
    "summary": "MFBO is a two-phase, parameter-free population method. In the exploration phase each bird attacks a randomly chosen bird with a better objective value (kleptoparasitism); in the exploitation phase it makes a small move toward the best solution whose size shrinks as 1/t. Both moves are accepted greedily.",
    "biologicalInspiration": [
      "Magnificent frigatebirds cannot land on water and steal much of their food in flight, chasing boobies and tropicbirds until they drop or regurgitate their catch. They also take fish and squid from the sea surface without getting wet.",
      "The authors map the chase of a better-fed bird to a large move toward a random better solution, and the surface fishing to a small local step around the best solution."
    ],
    "bioMapping": [
      {"bio": "Chasing a bird that has food", "phase": "Exploration (kleptoparasitism)", "math": "x + (1 − 2r)(SS − I·x), SS ∈ {better birds}"},
      {"bio": "Skimming prey from the surface", "phase": "Exploitation", "math": "x + (1 − 2r)(best − x)/t"}
    ],
    "algorithmDescription": [
      "For each bird i the set CS_i of birds with a better objective value is formed and one of them, SS_i, is drawn at random. The candidate x + (1 − 2r)(SS_i − I·x), with r uniform in [0, 1] and I randomly 1 or 2, replaces the bird if it is no worse (Eqs. 4–6). The best bird, whose set is empty, uses the best solution itself.",
      "The second phase moves each bird by (1 − 2r)(best − x)/t, where t is the iteration counter, again with greedy acceptance (Eqs. 7–8). The page renders the division by t only as text, so it is taken from the paper's description of t as a control parameter that shrinks the step. MFBO shares its structure with Frilled Lizard Optimization and the Pufferfish Optimization Algorithm from the same group; it differs in the (1 − 2r) coefficient of the first phase and in moving toward the best rather than by a span-scaled random step in the second."
    ],
    "equations": [
      {"label": "Candidate prey set", "tex": "CS_i = \\{ X_k : F_k < F_i,\\; k \\in \\{1,\\dots,N\\} \\}"},
      {"label": "Phase 1 (exploration)", "tex": "x^{P1}_{i,j} = x_{i,j} + (1 - 2 r_{i,j}) \\left( SS_{i,j} - I_{i,j}\\, x_{i,j} \\right), \\qquad I_{i,j} \\in \\{1, 2\\}"},
      {"label": "Phase 2 (exploitation)", "tex": "x^{P2}_{i,j} = x_{i,j} + (1 - 2 r_{i,j}) \\, \\frac{\\text{best}_j - x_{i,j}}{t}"},
      {"label": "Greedy acceptance", "tex": "X_i \\leftarrow X^{P}_i \\;\\text{ if }\\; F^{P}_i \\le F_i"}
    ],
    "variables": [
      {"sym": "SS_i", "desc": "Randomly chosen bird from the better set CS_i"},
      {"sym": "I_{i,j}", "desc": "Random integer, 1 or 2"},
      {"sym": "r_{i,j}", "desc": "Uniform random number in [0, 1]"},
      {"sym": "t", "desc": "Iteration counter"}
    ],
    "pseudocode": [
      "Initialise N birds uniformly; evaluate",
      "for t = 1 … T do",
      "  for each bird i: pick SS_i from the better birds; phase-1 move; accept if no worse",
      "  phase-2 move toward the best scaled by 1/t; accept if no worse",
      "  update the best solution",
      "return the best solution"
    ],
    "operators": ["Fitter-Pool Targeting", "Elite Attraction", "Adaptive Decay Radius", "Greedy Selection"],
    "strengths": [
      "No tunable parameters apart from N and T.",
      "Moving toward any better bird keeps several attractors in play early on."
    ],
    "failureModes": [
      "The −I·x term makes the first phase depend on the coordinate origin.",
      "The 1/t step of the second phase becomes negligible after a few dozen iterations, so late progress rests on the first phase.",
      "Two evaluations per bird per iteration."
    ],
    "reportedBenchmarks": "The paper evaluates MFBO on 23 classical benchmark functions (unimodal, high-dimensional multimodal and fixed-dimension multimodal) and four engineering design problems (tension/compression spring, welded beam, speed reducer, pressure vessel), against twelve metaheuristics including GA, PSO, GWO, WOA, MPA and WSO, with a Wilcoxon signed-rank test.",
    "reference": {"authors": "Tareq Hamadneh, Khalid Kaabneh, Ibraheem AbuFalahah, Gulnara Bektemyssova, Galymzhan Shaikemelev, Dauren Umutkulov, Sayan Omarov, Zeinab Monrazeri, Frank Werner, Mohammad Dehghani",
                  "title": "Magnificent Frigatebird Optimization: A New Bio-Inspired Metaheuristic Approach for Solving Optimization Problems",
                  "journal": "Computers, Materials & Continua", "year": 2024, "volume": "80", "issue": "2", "pages": "2721–2741",
                  "doi": "10.32604/cmc.2024.054317", "bibKey": "hamadneh2024mfbo"}
  },
  {
    "id": "mgo", "acronym": "MGO", "name": "Moss Growth Optimization", "year": 2024, "status": "Original",
    "predecessorId": None, "family": PL, "group": None, "species": "Mosses (Bryophyta)",
    "habitat": "Damp forest floors, rocks and bark", "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Spores ride the prevailing wind; moss spreads sexually and by fragments; dried moss revives from its best state.",
    "summary": "MGO steers the population with a wind direction computed from the part of the population that lies on the far side of the best solution, then generates trials by spore dispersal along that wind and by dual propagation (copying parts of the best). Instead of greedy selection it uses cryptobiosis: every trial is recorded, and after ten records each moss restarts from the best state it has recorded.",
    "biologicalInspiration": [
      "Moss spores are carried by wind, and new plants grow where conditions suit them. Moss also reproduces sexually and vegetatively, by fragments that regrow.",
      "Many mosses survive drought in a state of cryptobiosis and resume growth when water returns. The authors use the wind for direction, the two kinds of reproduction for search moves, and cryptobiosis as a memory that replaces greedy selection."
    ],
    "bioMapping": [
      {"bio": "Prevailing wind", "phase": "Wind direction", "math": "D_wind = mean over the selected subgroup of (best − x)"},
      {"bio": "Spores carried by wind", "phase": "Spore dispersal search", "math": "x + step1 ⊙ D_wind (or step2 when rand ≤ d1)"},
      {"bio": "Sexual and vegetative spread", "phase": "Dual propagation search", "math": "one dimension from the best, or crossover with the best"},
      {"bio": "Revival after drought", "phase": "Cryptobiosis", "math": "after 10 records, x ← best recorded state"}
    ],
    "algorithmDescription": [
      "Each iteration starts by partitioning the population: for ⌊D/4⌋ randomly ordered dimensions (at least one), the individuals on the larger side of the best solution's coordinate are kept. The wind D_wind is the mean of (best − x) over the survivors, and their share α = |subgroup|/N sets the step2 magnitude through γ = 1/√(1 − α²).",
      "Spore dispersal adds step1 ⊙ D_wind with step1 = w(rand − 0.5)(1 − t/T), w = 2, or, with probability d1 = 0.2, the smaller step2. With probability 0.8 dual propagation follows: either one random dimension is set from the best solution plus a small step along the wind, or a random tenth of the dimensions are copied from the best.",
      "Trials do not replace the base population. Each is evaluated and recorded; after rec_num = 10 records (the base plus nine trial rounds) every moss restarts from its best recorded state. The paper's equations did not survive text extraction, so the update rules follow the MGO core as published in the authors' group's code (step and partition formulas annotated with the paper's equation numbers); the constants w = 2, d1 = 0.2, the 0.5 gate and rec_num = 10 match the paper's text."
    ],
    "equations": [
      {"label": "Wind direction", "tex": "D_{\\text{wind}} = \\frac{1}{|S|} \\sum_{x \\in S} \\left( x_{\\text{best}} - x \\right), \\qquad \\alpha = |S| / N"},
      {"label": "Spore dispersal", "tex": "x' = x + \\begin{cases} w\\,(\\mathbf{r} - 0.5)\\,E \\odot D_{\\text{wind}} & \\text{rand} > d_1 \\\\ 0.1\\,w\\,(\\mathbf{r} - 0.5)\\,E\\left(1 + \\tfrac{1}{2}\\left(1 + \\tanh \\tfrac{\\alpha}{\\gamma}\\right) E\\right) \\odot D_{\\text{wind}} & \\text{otherwise} \\end{cases}, \\quad E = 1 - \\tfrac{t}{T}"},
      {"label": "Dual propagation (with probability 0.8)", "tex": "x'_{k} = x_{\\text{best},k} + 0.1(\\text{rand} - 0.5)E\\, D_{\\text{wind},k} \\;\\;\\text{or}\\;\\; x' = (1 - \\mathbf{a}) \\odot x' + \\mathbf{a} \\odot x_{\\text{best}}"},
      {"label": "Cryptobiosis", "tex": "\\text{after } rec\\_num = 10 \\text{ records: } x_i \\leftarrow \\arg\\min_{r} f\\!\\left(x_i^{(r)}\\right)"}
    ],
    "variables": [
      {"sym": "S", "desc": "Subgroup left after the best-anchored partition"},
      {"sym": "w, d_1", "desc": "Step constant (2) and step-switch probability (0.2)"},
      {"sym": "\\mathbf{a}", "desc": "Binary mask, each entry 1 with probability 0.1"},
      {"sym": "rec\\_num", "desc": "Number of stored records before revival (10)"}
    ],
    "pseudocode": [
      "Initialise N mosses; evaluate; store them as the first record",
      "while FEs remain do",
      "  partition by the best; compute D_wind, step1, step2, step3 and the mask",
      "  for each moss: spore dispersal; with p = 0.8 dual propagation; clip; evaluate; record",
      "  if 10 records are stored: each moss restarts from its best record",
      "return the best solution"
    ],
    "operators": ["Elite Attraction", "Centroid Guidance", "Binomial Crossover Mask", "Dormancy Restart"],
    "strengths": [
      "The wind direction is an averaged descent direction from a subgroup, which is less noisy than following the best alone.",
      "Cryptobiosis lets the population try nine rounds from the same base without losing ground."
    ],
    "failureModes": [
      "Between revivals the base population does not move, so progress comes in steps of ten iterations.",
      "Dual propagation copies coordinates of the best, which can collapse diversity on deceptive functions.",
      "Step sizes are proportional to D_wind, so the search stalls if the subgroup collapses onto the best."
    ],
    "reportedBenchmarks": "The paper compares MGO with ten original and advanced algorithms on CEC 2017 (D = 30) and CEC 2022 (D = 20) with 30 search agents and 300,000 evaluations over 30 runs, and on four engineering design problems.",
    "reference": {"authors": "Boli Zheng, Yi Chen, Chaofan Wang, Ali Asghar Heidari, Lei Liu, Huiling Chen",
                  "title": "The moss growth optimization (MGO): concepts and performance", "journal": "Journal of Computational Design and Engineering",
                  "year": 2024, "volume": "11", "issue": "5", "pages": "184–221", "doi": "10.1093/jcde/qwae080", "bibKey": "zheng2024mgo"}
  },
  {
    "id": "sbfo", "acronym": "SBFO", "name": "Sharpbelly Fish Optimization", "year": 2025, "status": "Original",
    "predecessorId": None, "family": MA, "group": None, "species": "Hemiculter leucisculus (sharpbelly)",
    "habitat": "Rivers, lakes and reservoirs of East Asia", "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Shoaling sharpbellies dart toward food, gather where one has found it, scatter when it runs out and flee from disturbances.",
    "summary": "Sharpbelly Fish Optimization moves each fish by the sum of four velocity components: a fast swim toward the best solution whose speed rises as the fish's own objective worsens, a gathering pull toward the best, a random escape jolt with probability Pf, and a large dispersal jump once the best has not improved for Ts iterations. Positions are replaced unconditionally.",
    "biologicalInspiration": [
      "The sharpbelly is a small, fast surface-feeding cyprinid that forms loose shoals. Shoals converge where food is found, spread out to search when it is exhausted, and scatter at sudden disturbances.",
      "The authors turn these behaviours into four additive velocity terms."
    ],
    "bioMapping": [
      {"bio": "Fast swimming for food", "phase": "Swim", "math": "s_i·r ⊙ (best − x), s_i = 1 − f_i/(max f + ε)"},
      {"bio": "Gathering where food is found", "phase": "Gather", "math": "α·r ⊙ (best − x)"},
      {"bio": "Escape from disturbance", "phase": "Disturb", "math": "δ·N(0, 1) with probability P_f"},
      {"bio": "Dispersal when food runs out", "phase": "Disperse", "math": "0.2(ub − lb)(2r − 1) after T_s iterations without improvement"}
    ],
    "algorithmDescription": [
      "Each fish receives a velocity made of four terms and moves by it; the result is clipped to the bounds and replaces the old position without a greedy test (Eqs. 3–10). The swim speed s_i = 1 − f_i/(max_j f_j + ε) makes fish far below the worst move faster toward the best.",
      "After all fish have moved and been evaluated, the best is updated and a single stagnation counter is reset or incremented. The paper's parameter table is an image; the values α = 0.3, δ = 0.05(ub − lb), P_f = 0.4, T_s = 5 and a dispersal radius of 0.2(ub − lb) are taken from the authors' code (github.com/DYHuestc/SFO-project), which the atlas follows."
    ],
    "equations": [
      {"label": "Velocity", "tex": "V_i = s_i\\, \\mathbf{r}_1 \\odot (X_{\\text{best}} - X_i) + \\alpha\\, \\mathbf{r}_2 \\odot (X_{\\text{best}} - X_i) + \\mathbb{1}[r < P_f]\\, \\delta\\, \\mathcal{N}(0, I) + \\mathbb{1}[c \\ge T_s]\\, \\gamma (2\\mathbf{r}_3 - 1)(ub - lb)"},
      {"label": "Swim speed", "tex": "s_i = 1 - \\frac{f(X_i)}{\\max_j f(X_j) + \\varepsilon}"},
      {"label": "Position", "tex": "X_i \\leftarrow \\min\\!\\left(\\max(X_i + V_i,\\, lb),\\, ub\\right)"}
    ],
    "variables": [
      {"sym": "\\alpha", "desc": "Gathering weight (0.3)"},
      {"sym": "\\delta, P_f", "desc": "Disturbance magnitude 0.05(ub − lb) and probability 0.4"},
      {"sym": "\\gamma, T_s", "desc": "Dispersal radius 0.2 and stagnation threshold 5 iterations"},
      {"sym": "c", "desc": "Iterations since the best last improved"}
    ],
    "pseudocode": [
      "Initialise N fish; evaluate; set the best; c ← 0",
      "for t = 1 … T do",
      "  for each fish: build the four-term velocity; move; clip",
      "  evaluate all fish; if the best improved then c ← 0 else c ← c + 1",
      "return the best solution"
    ],
    "operators": ["Elite Attraction", "Gaussian Perturbation", "Regeneration Restart"],
    "strengths": [
      "Very simple: one evaluation per fish per iteration and no sorting.",
      "The stagnation-triggered dispersal gives a built-in restart."
    ],
    "failureModes": [
      "The swim speed uses the raw objective value, so it depends on the sign and offset of f (negative or shifted objectives change its meaning).",
      "All motion is toward a single attractor; without greedy selection the shoal keeps oscillating around it.",
      "Once dispersal fires it hits every fish until the best improves, which can scatter a converged shoal repeatedly."
    ],
    "reportedBenchmarks": "The paper tests SBFO on CEC 2022 (F1–F12, D = 10 and 20) with N = 30 and 1000 iterations over 30 runs against PSO, ACO, GA, GWO, SSA, BA and WOA, and on engineering problems including the pressure vessel.",
    "reference": {"authors": "Jian Liu, Rong Wang, Yonghong Deng, Xiaona Huang, Zhibin Li",
                  "title": "Sharpbelly Fish Optimization Algorithm: A Bio-Inspired Metaheuristic for Complex Engineering", "journal": "Biomimetics",
                  "year": 2025, "volume": "10", "issue": "7", "pages": "445", "doi": "10.3390/biomimetics10070445", "bibKey": "liu2025sbfo"}
  },
  {
    "id": "gbfio", "acronym": "GBFIO", "name": "Grizzly Bear Fat Increase Optimizer", "year": 2025, "status": "Original",
    "predecessorId": None, "family": TM, "group": None, "species": "Ursus arctos horribilis (grizzly bear)",
    "habitat": "Forests, alpine meadows and salmon rivers of western North America", "simSupported": True, "complexity": "O(N · D · T · (2 + F))",
    "tagline": "Before hibernation a grizzly forages on five food sources, hunts and guards its cubs, and fishes for salmon.",
    "summary": "GBFIO runs three greedy phases per bear and iteration: a searching phase that pulls the bear toward the five best solutions with steeply decreasing random weights; a hunting phase against the best (with probability 0.7) or a cub-protection phase against the best of three random bears; and a fishing phase of 25 small multiplicative steps.",
    "biologicalInspiration": [
      "Grizzly bears gain a large share of their body mass in late summer and autumn, eating fish, honey, shellfish, carrion and plants, hunting larger prey and defending cubs against predators such as coyotes.",
      "The authors rank the five best solutions as the five food sources, model hunting and cub care as moves relative to the best and to a 'coyote', and model salmon fishing as repeated small perturbations."
    ],
    "bioMapping": [
      {"bio": "Five food sources", "phase": "Searching", "math": "x + Σ r_k(L_k − x), k = 1…5"},
      {"bio": "Hunting prey", "phase": "Hunting (β ≤ 0.7)", "math": "x − A(2r₁x − r₂·best), A = α(2r − 1)"},
      {"bio": "Protecting cubs from a coyote", "phase": "Care", "math": "x − B(2r·cub₁ − r·coyote) − B(2r·cub₂ − r·coyote)"},
      {"bio": "Salmon fishing", "phase": "Fishing", "math": "25 × x ← (1 + η γ cos 2πr) x"}
    ],
    "algorithmDescription": [
      "In the searching phase the five best bears act as fish, honey, shellfish, corpse and plants. The candidate x + Σ_k r_k(L_k − x) uses r1 = 2·rand·rand, r2 = rand·rand, r3 = rand²·rand, r4 = rand⁴·rand and r5 = rand⁸·rand, so better sources pull harder on average (Eqs. 1–11).",
      "With probability 0.7 the bear hunts the best solution: ΔX = 2r1·x − r2·best and x − A·ΔX with A = α(2r − 1), α falling linearly from 2.5 to 0. Otherwise it protects its cubs: of three random bears the best is the coyote and the other two are cubs, and x − B(2r·cub1 − r·coyote) − B(2r·cub2 − r·coyote) with B = ρ(2r − 1), ρ falling from 1.25 to 0 (Eqs. 12–18).",
      "Finally the bear fishes 25 times, each attempt x ← (1 + F)x with F = η·γ·cos(2πr), η = 0.3 and γ falling from 1 to 0, accepted greedily (Eqs. 19–21). Every phase is greedy and the paper's code clips candidates to the bounds. The paper is inconsistent in places (the 0.7 threshold appears as 0.75 in its code, and the parameter list in Section 3.2 swaps η and ρ); the atlas follows the equations of Section 2."
    ],
    "equations": [
      {"label": "Searching", "tex": "X' = X + \\sum_{k=1}^{5} r_k \\left( L_k - X \\right), \\quad r_1 = 2 r r,\\; r_2 = r r,\\; r_3 = r^2 r,\\; r_4 = r^4 r,\\; r_5 = r^8 r"},
      {"label": "Hunting", "tex": "\\Delta X = 2 r_1 X - r_2 X_{\\text{best}}, \\qquad X' = X - A\\, \\Delta X, \\qquad A = \\alpha (2 r_3 - 1),\\; \\alpha: 2.5 \\to 0"},
      {"label": "Cub care", "tex": "X' = X - B\\,(2 r_4 X_{c1} - r_5 X_{\\text{coy}}) - B\\,(2 r_6 X_{c2} - r_7 X_{\\text{coy}}), \\qquad B = \\rho (2 r_8 - 1),\\; \\rho: 1.25 \\to 0"},
      {"label": "Fishing (25 attempts)", "tex": "X^{(f)} = (1 + F)\\, X^{(f-1)}, \\qquad F = \\eta\\, \\gamma \\cos(2\\pi r), \\; \\eta = 0.3,\\; \\gamma: 1 \\to 0"}
    ],
    "variables": [
      {"sym": "L_1 \\dots L_5", "desc": "The five best bears (fish, honey, shell, corpse, plants)"},
      {"sym": "X_{\\text{coy}}, X_{c1}, X_{c2}", "desc": "Best and the other two of three random bears"},
      {"sym": "\\beta", "desc": "Uniform draw choosing hunting (β ≤ 0.7) or care"},
      {"sym": "\\alpha, \\rho, \\gamma", "desc": "Linearly decreasing coefficients (2.5, 1.25, 1 → 0)"}
    ],
    "pseudocode": [
      "Initialise N bears; evaluate",
      "for t = 1 … T do",
      "  for each bear: searching move toward the five best (greedy)",
      "    hunting (β ≤ 0.7) or cub-care move (greedy)",
      "    25 fishing steps x ← (1 + F)x, each greedy",
      "return the best solution"
    ],
    "operators": ["Elite Attraction", "Multi-Population", "Adaptive Decay Radius", "Greedy Selection"],
    "strengths": [
      "The weighted pull toward five leaders is a smooth form of elitism.",
      "The fishing phase is a cheap, decreasing local search around each bear."
    ],
    "failureModes": [
      "Fishing scales the coordinates themselves (x ← (1 + F)x), so its step depends on the distance from the origin and vanishes for coordinates near zero.",
      "The hunting and care moves also contain terms proportional to x rather than to differences.",
      "27 evaluations per bear per iteration: at equal evaluations it runs far fewer iterations than most methods, and the paper's population of 150 and 500 iterations imply 2 million evaluations."
    ],
    "reportedBenchmarks": "The paper tests GBFIO on 31 functions (23 classical, 8 shifted and rotated) at D = 30 and 100 with N = 150 and 500 iterations, on CEC 2017 (D = 30, 300,000 evaluations) against GWO, TLBO, DE, PSO, CPA, TSA and WOA, and on four engineering design problems.",
    "reference": {"authors": "Moslem Dehghani, Mokhtar Aly, Jose Rodriguez, Ehsan Sheybani, Giti Javidi",
                  "title": "A Novel Nature-Inspired Optimization Algorithm: Grizzly Bear Fat Increase Optimizer", "journal": "Biomimetics",
                  "year": 2025, "volume": "10", "issue": "6", "pages": "379", "doi": "10.3390/biomimetics10060379", "bibKey": "dehghani2025gbfio"}
  },
  {
    "id": "ssmo", "acronym": "SSMO", "name": "Sooty Shearwater Migration Optimizer", "year": 2026, "status": "Original",
    "predecessorId": None, "family": AV, "group": None, "species": "Ardenna grisea (sooty shearwater)",
    "habitat": "Southern-hemisphere breeding islands and a figure-of-eight Pacific migration route", "simSupported": True, "complexity": "O(N · (D·L + log N) · T)",
    "tagline": "Shearwaters migrate in groups guided by experienced birds, ride the wind, remember good sites and forage harder where food is poor.",
    "summary": "SSMO ranks the flock into elites, a main group and weak birds each iteration. A bird moves by a blend of elite guidance (weighted unit directions toward the elites) and molting memory (a pull toward the best ever found), shifting from the first to the second as μ = 1 − (t/T)² falls, plus a wind term from two other birds. A masked Gaussian foraging perturbation, larger for birds worse than the median, follows, and the candidate replaces the bird only if strictly better.",
    "biologicalInspiration": [
      "Sooty shearwaters make one of the longest migrations of any animal, a figure-of-eight loop around the Pacific, using winds and following experienced birds. They moult during the non-breeding season and forage intensively in productive waters.",
      "The authors use the experienced birds as elite guides, the wind as a differential vector between flock members, moult as a memory of the best site, and foraging as a local perturbation whose intensity depends on how well a bird is doing."
    ],
    "bioMapping": [
      {"bio": "Following experienced birds", "phase": "Elite guidance", "math": "E = γ Σ_k e^{−k/L} (S_k − S)/‖S_k − S‖"},
      {"bio": "Riding the wind", "phase": "Wind-driven migration", "math": "W = η (S_{r2} − S_{r3}), η ~ N(0.5, 0.1²)"},
      {"bio": "Moult and site memory", "phase": "Molting memory", "math": "G = ψ (S_best − S)"},
      {"bio": "Intensive foraging", "phase": "Adaptive foraging", "math": "masked Gaussian, stronger above the median"}
    ],
    "algorithmDescription": [
      "The flock is sorted; the L = max(2, round(0.15N)) best are elites and the first M = max(5, round(0.6N)) form the elite-plus-main pool (Eqs. 3–4). Elite guidance sums the unit vectors from the bird to each elite, weighted by e^{−k/L}, and scales the sum by γ ∈ [0.6, 1.4] (Eqs. 5–7). Wind is η(S_r2 − S_r3) with r2 from the pool and r3 from the whole flock (Eqs. 8–10). Molting memory is ψ(S_best − S) with ψ ∈ [0.8, 1.4] (Eqs. 11–12).",
      "The migration candidate is S + μE + (1 − μ)G + W with μ = 1 − (t/T)² (Eqs. 13–14). Foraging then adds c(ub − lb)ξ on a random mask of dimensions: birds above the median use mask probability 0.35q and scale 0.03q, the others 0.12q and 0.005q, with q = 0.8 (Eqs. 15–17). The candidate is clipped and replaces the bird only if strictly better (Eqs. 19–20)."
    ],
    "equations": [
      {"label": "Elite guidance", "tex": "E_i = \\gamma_i \\sum_{k=1}^{L} e^{-k/L}\\, \\frac{S_k - S_i}{\\lVert S_k - S_i \\rVert + \\varepsilon}, \\qquad \\gamma_i \\in [0.6, 1.4]"},
      {"label": "Wind and molting memory", "tex": "W_i = \\eta_i\\,(S_{r_2} - S_{r_3}),\\; \\eta_i \\sim \\mathcal{N}(0.5, 0.1^2); \\qquad G_i = \\psi_i\\,(S_{\\text{best}} - S_i),\\; \\psi_i \\in [0.8, 1.4]"},
      {"label": "Migration", "tex": "\\tilde{S}_i = S_i + \\mu E_i + (1 - \\mu) G_i + W_i, \\qquad \\mu = 1 - (t / T_{\\max})^2"},
      {"label": "Adaptive foraging", "tex": "\\hat{S}_i = \\tilde{S}_i + c\\,(ub - lb) \\odot m_i \\odot \\xi_i, \\quad (p, c) = \\begin{cases} (0.35q,\\, 0.03q) & f(S_i) > \\text{median} \\\\ (0.12q,\\, 0.005q) & \\text{otherwise} \\end{cases}"}
    ],
    "variables": [
      {"sym": "L, M", "desc": "Elite count max(2, round(0.15N)) and pool size max(5, round(0.6N))"},
      {"sym": "\\mu", "desc": "Guidance-to-memory blend, 1 − (t/T)²"},
      {"sym": "m_i", "desc": "Binary mask, each dimension selected with probability p"},
      {"sym": "q", "desc": "Foraging intensity (0.8)"}
    ],
    "pseudocode": [
      "Initialise N birds; evaluate; S_best ← best",
      "for t = 1 … T do",
      "  sort; define elites (L) and the pool (M); compute the median objective",
      "  for each bird: E, W, G; migration candidate; masked Gaussian foraging; clip",
      "  replace the bird if strictly better; update S_best",
      "return S_best"
    ],
    "operators": ["Elite Attraction", "Differential Vector", "Binomial Crossover Mask", "Rank-Ordered Neighbors", "Greedy Selection"],
    "strengths": [
      "Unit-direction elite guidance is insensitive to how far away the elites are.",
      "The median split adapts the local perturbation to each bird's standing."
    ],
    "failureModes": [
      "Elite guidance has a fixed length of up to about γΣe^{−k/L} regardless of the problem's scale, so the step is large on small domains and small on large ones.",
      "The wind term is not damped by μ and keeps a differential step to the end."
    ],
    "reportedBenchmarks": "The paper evaluates SSMO with N = 30 on CEC 2017 at D = 30, 50 and 100 (10,000 × D evaluations, 30 runs) and CEC 2022 at D = 10 and 20 against eleven algorithms, on photovoltaic parameter identification and on engineering design problems with 15,000 evaluations.",
    "reference": {"authors": "Xiaohan Lin, Xiangkun Song, Jian Zhao",
                  "title": "Sooty Shearwater Migration Optimizer: A Novel Metaheuristic Algorithm for Engineering Optimization and Photovoltaic Parameter Identification",
                  "journal": "Biomimetics", "year": 2026, "volume": "11", "issue": "10", "pages": "751", "doi": "10.3390/biomimetics11100751", "bibKey": "lin2026ssmo"}
  },
]
