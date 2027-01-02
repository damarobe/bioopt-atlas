"""Batch 11: four algorithms from the user's second Scopus export (2,685 papers, 2022–2026, exported 2 January 2027),
limited to bio-inspired originals not yet in the atlas whose authors' code or open-access full text could be read.
RBMO and ALA follow the authors' MATLAB code (github.com/ShengweiFu/RBMO, github.com/StevenShaw98/Artificial-Lemming-Algorithm);
WaOA and PFOA follow the open-access papers. DOIs verified against Crossref (none retracted, no notices)."""

AV = "Avian & Aerial Foragers"
MA = "Marine & Aquatic Organisms"
TM = "Terrestrial Mammals"

ORIGIN = ("On the atlas smoke test it solves unshifted 10-D Rastrigin and Rosenbrock to 10⁻¹² but not the shifted versions: "
          "the term r·(target − I·x) with I = 2 pulls toward the origin (Kudela 2022, doi 10.1038/s42256-022-00579-0).")

ENTRIES = [
  {
    "id": "rbmo", "acronym": "RBMO", "name": "Red-billed Blue Magpie Optimizer", "year": 2024, "status": "Original",
    "predecessorId": None, "family": AV, "group": None, "species": "Urocissa erythroryncha (red-billed blue magpie)",
    "habitat": "Forests and open woodland of East and Southeast Asia",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Magpies search in small parties or large flocks, then close in on the food together, and store what they find.",
    "summary": "RBMO alternates a search phase and an attack phase, each followed by food storage, which keeps the better of old and new positions. In both phases a magpie uses the mean of a random party: 2–5 birds or 10 to N birds, with equal probability. It searches by moving along the difference between that mean and a random magpie, and attacks by sampling around the best food with a Gaussian step scaled by the distance to the party mean and a shrinking factor.",
    "biologicalInspiration": [
      "Red-billed blue magpies forage on the ground and in trees, alone, in small groups or in larger flocks, and take insects, fruit, small vertebrates and eggs. They cooperate when hunting larger prey and cache food for later.",
      "RBMO turns the group sizes into two kinds of party means, the cooperative attack into a Gaussian move around the best food, and caching into an elitist memory."
    ],
    "bioMapping": [
      {"bio": "Small parties and large flocks", "phase": "Group mean", "math": "mean of p ∈ [2, 5] or q ∈ [10, N] magpies"},
      {"bio": "Searching for food", "phase": "Search", "math": "x + r·(mean − x_R1)"},
      {"bio": "Attacking prey together", "phase": "Attack", "math": "X_food + CF·(mean − x)⊙N(0, 1)"},
      {"bio": "Storing food", "phase": "Memory", "math": "keep the better of old and new"}
    ],
    "algorithmDescription": [
      "Search: with probability ε = 0.5 the party is p ∈ [2, 5] random magpies, otherwise q ∈ [10, N]; the magpie moves to x + r·(mean − x_R1) with one random scalar r and a random magpie R1.",
      "Attack: X_food + CF·(mean − x)⊙N(0, 1)^D with CF = (1 − t/T)^(2t/T) and a fresh party of the same two sizes.",
      "After each phase, food storage keeps each magpie's better position. The loops update a working copy in place, so later magpies in a phase use the earlier ones' unchecked candidates, as in RBMO.m. An iteration costs 2N evaluations; the atlas follows the authors' code."
    ],
    "equations": [
      {"label": "Search", "tex": "x' = x + r\\,\\big(\\overline{X}_{p\\,|\\,q} - x_{R_1}\\big), \\quad p \\in [2, 5],\\ q \\in [10, N]"},
      {"label": "Attack", "tex": "x' = X_{\\text{food}} + CF\\,\\big(\\overline{X}_{p\\,|\\,q} - x\\big) \\odot \\mathcal{N}(0, 1), \\quad CF = (1 - t/T)^{2t/T}"},
      {"label": "Food storage", "tex": "x \\leftarrow \\begin{cases} x' & f(x') \\le f(x) \\\\ x & \\text{otherwise} \\end{cases}"}
    ],
    "variables": [
      {"sym": "\\overline{X}_{p|q}", "desc": "Mean of a random party of p or q magpies"},
      {"sym": "\\varepsilon", "desc": "Probability of the small party (0.5)"},
      {"sym": "CF", "desc": "Step control, 1 → 0"},
      {"sym": "X_{\\text{food}}", "desc": "Best position found"}
    ],
    "pseudocode": [
      "Initialise N magpies; evaluate",
      "for t = 1 … T do",
      "  search: move along (party mean − random magpie); food storage",
      "  attack: Gaussian step around the food scaled by (party mean − x); food storage",
      "return the food"
    ],
    "operators": ["Centroid Guidance", "Differential Vector", "Elite Attraction", "Gaussian Perturbation", "Greedy Selection"],
    "strengths": [
      "Every move is built from differences between positions, so the method is invariant to shifts of the coordinate system: it gives the same results on shifted and unshifted functions in the atlas smoke test.",
      "The two party sizes mix local and global averages; solves the shifted 10-D sphere to 10⁻¹²."
    ],
    "failureModes": [
      "The search step uses one random scalar r for all coordinates, so it moves along a single line per magpie.",
      "q is drawn from [10, N], so the method needs at least ten magpies."
    ],
    "reportedBenchmarks": "The paper tests RBMO on CEC 2014 and CEC 2017, 2-D and 3-D UAV path planning and engineering design problems against a range of classical and recent methods.",
    "reference": {"authors": "Shengwei Fu, Ke Li, Haisong Huang, Chi Ma, Qingsong Fan, Yunwei Zhu",
                  "title": "Red-billed blue magpie optimizer: a novel metaheuristic algorithm for 2D/3D UAV path planning and engineering design problems",
                  "journal": "Artificial Intelligence Review", "year": 2024, "volume": "57", "issue": "6", "pages": "134",
                  "doi": "10.1007/s10462-024-10716-3", "bibKey": "fu2024rbmo"}
  },
  {
    "id": "ala", "acronym": "ALA", "name": "Artificial Lemming Algorithm", "year": 2025, "status": "Original",
    "predecessorId": None, "family": TM, "group": None, "species": "Lemmus lemmus (Norway lemming)",
    "habitat": "Arctic tundra and mountain heath of northern Europe",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Lemmings migrate far, dig burrows, forage around them and dodge predators; an energy factor that falls over the run decides which.",
    "summary": "ALA draws an energy E = 2·ln(1/r)·θ for each lemming, with θ = 2·atan(1 − FE/maxFE) falling over the run. High-energy lemmings explore: they migrate around the best position with a Brownian mixture of their own and a random lemming's offset, or dig toward the best along the difference to a random lemming. Low-energy lemmings exploit: they forage along a spiral around the best, or evade predators with a Lévy step. Moves are kept only if they improve.",
    "biologicalInspiration": [
      "Norway lemmings are known for population cycles and long-distance mass migrations. Between migrations they dig burrow systems, forage near them, and escape predators such as owls, foxes and stoats with rapid zigzag runs.",
      "ALA maps migration and burrow digging to exploration and foraging and predator evasion to exploitation, with an energy factor that decreases over the run."
    ],
    "bioMapping": [
      {"bio": "Long-distance migration", "phase": "Exploration (E > 1, p = 0.3)", "math": "X* + F·RB⊙(r1(X* − x) + (1 − r1)(x − x_rand))"},
      {"bio": "Digging holes", "phase": "Exploration (E > 1)", "math": "x + F·r(1 + sin(FE/2))·(X* − x_rand)"},
      {"bio": "Foraging", "phase": "Exploitation (E ≤ 1)", "math": "X* + F·x·spiral·r"},
      {"bio": "Evading predators", "phase": "Exploitation (E ≤ 1)", "math": "X* + F·G·Lévy⊙(X* − x)"}
    ],
    "algorithmDescription": [
      "θ = 2·atan(1 − FE/maxFE) and F = ±1 per iteration; each lemming draws E = 2·ln(1/r)·θ. E > 1: with probability 0.3 migration, X* + F·RB⊙(r1⊙(X* − x) + (1 − r1)⊙(x − x_rand)) with RB ~ N(0, 1)^D and r1 ~ U(−1, 1)^D; otherwise digging, x + F·r·(1 + sin(FE/2))·(X* − x_rand).",
      "E ≤ 1: with probability 0.5 foraging, X* + F·x·spiral·r with spiral = ‖X* − x‖·(sin 2πr + cos 2πr); otherwise evading, X* + F·G·Lévy(1.5)⊙(X* − x) with G = 2·sign(r − 0.5)·(1 − FE/maxFE).",
      "All candidates are computed from the positions at the start of the iteration and accepted only if better. The atlas follows the authors' ALA.m in its function-evaluation form."
    ],
    "equations": [
      {"label": "Energy", "tex": "E = 2\\ln(1/r)\\,\\theta, \\quad \\theta = 2\\arctan(1 - FE/FE_{\\max})"},
      {"label": "Migration", "tex": "x' = X^* + F\\, R_B \\odot \\big(r_1 \\odot (X^* - x) + (1 - r_1) \\odot (x - x_{\\text{rand}})\\big)"},
      {"label": "Foraging", "tex": "x' = X^* + F\\, x \\cdot \\lVert X^* - x \\rVert (\\sin 2\\pi r_3 + \\cos 2\\pi r_3)\\, r"},
      {"label": "Evading", "tex": "x' = X^* + F\\, G\\, \\mathrm{Levy}(1.5) \\odot (X^* - x), \\quad G = 2\\,\\mathrm{sign}(r - 0.5)(1 - FE/FE_{\\max})"}
    ],
    "variables": [
      {"sym": "E", "desc": "Energy of a lemming; E > 1 explores"},
      {"sym": "F", "desc": "Direction flag, ±1 per iteration"},
      {"sym": "R_B", "desc": "Brownian (standard normal) vector"},
      {"sym": "X^*", "desc": "Best position found"}
    ],
    "pseudocode": [
      "Initialise N lemmings; evaluate",
      "while FE < budget do",
      "  θ, F; for each lemming draw E",
      "    E > 1: migrate (p = 0.3) or dig",
      "    E ≤ 1: forage on a spiral (p = 0.5) or evade with a Lévy step",
      "  evaluate; keep improvements; update X*",
      "return X*"
    ],
    "operators": ["Energy-Factor Switching", "Brownian Motion", "Lévy Flight", "Spiral Path", "Greedy Selection"],
    "strengths": [
      "Three of the four moves use only differences of positions, and moves are greedy; on the atlas smoke test it gives the same errors on shifted and unshifted functions and reaches 0.7 on shifted Rosenbrock.",
      "ln(1/r) has an exponential distribution, so a few lemmings keep exploring until late in the run."
    ],
    "failureModes": [
      "The foraging move scales the lemming's own position x by the spiral factor, a step that depends on the coordinates' magnitude.",
      "The digging step uses sin(FE/2), which oscillates with the evaluation counter rather than with the search state."
    ],
    "reportedBenchmarks": "The paper compares ALA with 17 methods on CEC 2017 (D = 10, 30, 50, 100) and CEC 2022, and applies it to engineering design, photovoltaic model identification and FOPID tuning.",
    "reference": {"authors": "Yaning Xiao, Hao Cui, Ruba Abu Khurma, Pedro A. Castillo",
                  "title": "Artificial lemming algorithm: a novel bionic meta-heuristic technique for solving real-world engineering optimization problems",
                  "journal": "Artificial Intelligence Review", "year": 2025, "volume": "58", "issue": "3", "pages": "84",
                  "doi": "10.1007/s10462-024-11023-7", "bibKey": "xiao2025ala"}
  },
  {
    "id": "waoa", "acronym": "WaOA", "name": "Walrus Optimization Algorithm", "year": 2023, "status": "Original",
    "predecessorId": None, "family": MA, "group": None, "species": "Odobenus rosmarus (walrus)",
    "habitat": "Arctic coasts, sea ice and shallow shelf seas",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Walruses follow the strongest of the herd to feed, migrate toward other herds, and escape predators within a shrinking range.",
    "summary": "WaOA runs three greedy phases per walrus and iteration. It moves toward the strongest walrus (feeding), toward or away from a random walrus depending on which is better (migration), and then makes a local move whose range shrinks as 1/t (escaping predators).",
    "biologicalInspiration": [
      "Walruses live in large herds led by the strongest animals, feed on the sea floor, migrate with the seasons between sea ice and land haul-outs, and defend themselves against polar bears and killer whales.",
      "WaOA maps the leadership of the strongest walrus to the best solution, migration to a move relative to a random member, and escape to a local search with a range that shrinks with the iteration count."
    ],
    "bioMapping": [
      {"bio": "Feeding behind the strongest walrus", "phase": "Phase 1", "math": "x + r·(SW − I·x)"},
      {"bio": "Migration", "phase": "Phase 2", "math": "toward x_k if better, else away"},
      {"bio": "Escaping predators", "phase": "Phase 3", "math": "x + lb/t + (ub/t − r·lb/t)"}
    ],
    "algorithmDescription": [
      "Phase 1: x_j + r·(SW_j − I·x_j) with SW the best walrus, r ~ U(0, 1) and I ∈ {1, 2} per coordinate. Phase 2: for a random walrus k ≠ i, x_j + r·(x_k,j − I·x_j) if F_k < F_i, else x_j + r·(x_j − x_k,j).",
      "Phase 3, as Eq. 7 of the paper is printed and its MathML confirms: x_j + lb_j/t + (ub_j/t − r·lb_j/t). For symmetric bounds lb = −ub this equals x_j + r·ub_j/t, a step in the positive direction only; the atlas implements the printed formula.",
      "Each phase keeps its candidate only if it improves, so an iteration costs 3N evaluations. The atlas follows the open-access paper (Sci. Rep. 13, 8775)."
    ],
    "equations": [
      {"label": "Feeding", "tex": "x_{ij}^{P1} = x_{ij} + r\\,(SW_j - I\\, x_{ij})"},
      {"label": "Migration", "tex": "x_{ij}^{P2} = \\begin{cases} x_{ij} + r\\,(x_{kj} - I\\, x_{ij}) & F_k < F_i \\\\ x_{ij} + r\\,(x_{ij} - x_{kj}) & \\text{otherwise} \\end{cases}"},
      {"label": "Escaping (as printed)", "tex": "x_{ij}^{P3} = x_{ij} + \\Big(\\tfrac{lb_j}{t} + \\big(\\tfrac{ub_j}{t} - r \\cdot \\tfrac{lb_j}{t}\\big)\\Big)"}
    ],
    "variables": [
      {"sym": "SW", "desc": "Strongest walrus: the best solution"},
      {"sym": "I", "desc": "Random integer, 1 or 2, per coordinate"},
      {"sym": "lb/t, ub/t", "desc": "Local bounds that shrink with the iteration count"}
    ],
    "pseudocode": [
      "Initialise N walruses; evaluate",
      "for t = 1 … T do",
      "  for each walrus: feeding toward SW (greedy); migration relative to a random walrus (greedy);",
      "    escaping within the local bounds (greedy)",
      "return the strongest walrus"
    ],
    "operators": ["Elite Attraction", "Differential Vector", "Shrinking Local Box", "Greedy Selection"],
    "strengths": [
      "Three greedy moves per iteration: a walrus never gets worse.",
      "Phase 2 compares the walrus with a random one and moves away from it when it is worse, a simple repulsion rule."
    ],
    "failureModes": [
      ORIGIN,
      "The printed phase-3 step is one-sided for symmetric bounds (x + r·ub/t), so the local search cannot move in the negative direction of any coordinate. On the shifted 10-D sphere the atlas smoke test ends at an error of 21."
    ],
    "reportedBenchmarks": "The paper tests WaOA on 68 benchmark functions (unimodal, multimodal, CEC 2015, CEC 2017) and four engineering problems against ten methods.",
    "reference": {"authors": "Pavel Trojovský, Mohammad Dehghani",
                  "title": "A new bio-inspired metaheuristic algorithm for solving optimization problems based on walruses behavior",
                  "journal": "Scientific Reports", "year": 2023, "volume": "13", "issue": "1", "pages": "8775",
                  "doi": "10.1038/s41598-023-35863-5", "bibKey": "trojovsky2023waoa"}
  },
  {
    "id": "pfoa", "acronym": "PFOA", "name": "Pufferfish Optimization Algorithm", "year": 2024, "status": "Original",
    "predecessorId": None, "family": MA, "group": None, "species": "Tetraodontidae (pufferfish)",
    "habitat": "Tropical and subtropical coastal seas",
    "simSupported": True, "complexity": "O(N² + N · D · T)",
    "tagline": "A predator attacks a pufferfish; the pufferfish inflates into a spiny ball and the predator is pushed back.",
    "summary": "PFOA moves each member toward a randomly chosen better member (the predator attacking a pufferfish), then makes a local move whose range shrinks as 1/t (the pufferfish's defence). Both moves are accepted only if they are not worse.",
    "biologicalInspiration": [
      "Pufferfish defend themselves by rapidly filling their elastic stomachs with water, turning into a much larger, often spiny ball that predators find hard to swallow; many also carry tetrodotoxin.",
      "PFOA models the predator's approach as a move toward a better solution and the predator being repelled by the inflated fish as a local random step around the current position."
    ],
    "bioMapping": [
      {"bio": "Predator attacking a pufferfish", "phase": "Phase 1", "math": "x + r·(SP − I·x), SP a random better member"},
      {"bio": "Inflation defence", "phase": "Phase 2", "math": "x + (1 − 2r)(ub − lb)/t"}
    ],
    "algorithmDescription": [
      "Phase 1: SP is chosen at random among the members with a better objective value, and the member moves to x + r·(SP − I·x), r and I ∈ {1, 2} drawn per coordinate. The best member has no better member; the paper does not say what it does, and the atlas skips phase 1 for it.",
      "Phase 2: x + (1 − 2r)·(ub − lb)/t per coordinate. Both phases accept a candidate if it is not worse (Eqs. 6 and 8; Algorithm 1 writes a strict comparison).",
      "The atlas follows the open-access paper (Biomimetics 9, 65). Its update rules are the same as those of the Kookaburra Optimization Algorithm (Dehghani et al. 2023, Biomimetics 8, 470, doi 10.3390/biomimetics8060470), which is therefore not added separately."
    ],
    "equations": [
      {"label": "Candidate set", "tex": "CP_i = \\{X_k : F_k < F_i,\\ k \\ne i\\}, \\quad SP_i \\sim \\mathcal{U}(CP_i)"},
      {"label": "Phase 1", "tex": "x_{ij}^{P1} = x_{ij} + r_{ij}\\,(SP_{ij} - I_{ij}\\, x_{ij}), \\quad I_{ij} \\in \\{1, 2\\}"},
      {"label": "Phase 2", "tex": "x_{ij}^{P2} = x_{ij} + (1 - 2 r_{ij})\\, \\frac{ub_j - lb_j}{t}"}
    ],
    "variables": [
      {"sym": "CP_i", "desc": "Members better than member i"},
      {"sym": "SP_i", "desc": "The selected better member"},
      {"sym": "I", "desc": "Random integer, 1 or 2"}
    ],
    "pseudocode": [
      "Initialise N pufferfish; evaluate",
      "for t = 1 … T do",
      "  for each member: phase 1 toward a random better member (keep if not worse)",
      "    phase 2 local move of range (ub − lb)/t (keep if not worse)",
      "return the best"
    ],
    "operators": ["Fitter-Pool Targeting", "Shrinking Local Box", "Greedy Selection"],
    "strengths": [
      "Moving toward a random better member rather than the single best keeps some diversity.",
      "The phase-2 box of width (ub − lb)/t shrinks fast: at t = 100 it is 1 % of the domain, a simple local search."
    ],
    "failureModes": [
      ORIGIN,
      "Building the candidate set costs O(N) per member, O(N²) per iteration.",
      "The same rules were published as the Kookaburra Optimization Algorithm a year earlier."
    ],
    "reportedBenchmarks": "The paper tests PFOA on CEC 2017 (D = 10 to 100) and CEC 2011 real-world problems against twelve methods.",
    "reference": {"authors": "Osama Al-Baik, Saleh Alomari, Omar Alssayed, Saikat Gochhait, Irina Leonova, Uma Dutta, Om Parkash Malik, Zeinab Montazeri, Mohammad Dehghani",
                  "title": "Pufferfish Optimization Algorithm: A New Bio-Inspired Metaheuristic Algorithm for Solving Optimization Problems",
                  "journal": "Biomimetics", "year": 2024, "volume": "9", "issue": "2", "pages": "65",
                  "doi": "10.3390/biomimetics9020065", "bibKey": "albaik2024pfoa"}
  }
]
