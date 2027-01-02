"""Batch 6, from the same open-access 2024–2026 bibliography. Two originals (PWO, SPO) and two variants whose base
algorithm is in the atlas (CCMGO → MGO, CL-PO → Parrot). DOIs verified against Crossref; none retracted."""

TM = "Terrestrial Mammals"
INS = "Insects & Arachnids"
PL = "Plants & Pollination"
AV = "Avian & Aerial Foragers"

ENTRIES = [
  {
    "id": "pwo", "acronym": "PWO", "name": "Painted Wolf Optimization", "year": 2026, "status": "Original",
    "predecessorId": None, "family": TM, "group": None, "species": "Lycaon pictus (African wild dog, painted wolf)",
    "habitat": "Savanna and open woodland of sub-Saharan Africa", "simSupported": True, "complexity": "O(N · D² · T)",
    "tagline": "Before a hunt the pack holds a sneezing rally; once enough wolves vote, they set off together toward the leader's prey.",
    "summary": "PWO lets the whole pack decide each iteration whether to explore or exploit through a voting rally: every wolf whose cost is close enough to the alpha's adds a fixed vote, and the total is compared with a random threshold. Exploring wolves jump relative to a random wolf or to the alpha and the pack mean; exploiting wolves close in on the alpha dimension by dimension. Moves are unconditional.",
    "biologicalInspiration": [
      "African wild dogs hold a social rally before hunting, and field studies have found that the pack leaves to hunt only after enough members have 'sneezed'; dominant animals need fewer sneezes to start a hunt than subordinates.",
      "PWO turns this quorum into a pack-wide switch: votes from wolves near the alpha accumulate into a rally strength, which decides the phase of the whole pack in that iteration."
    ],
    "bioMapping": [
      {"bio": "Sneeze vote", "phase": "Voting rally", "math": "rally += 0.04 if cost_i − AI·cost_α ≤ cost_α"},
      {"bio": "Quorum to start a hunt", "phase": "Phase switch", "math": "explore if rally < round(a·E0/AI + r)"},
      {"bio": "Searching the range", "phase": "Exploration", "math": "random-wolf jump or (alpha − mean) − rally·|alpha − x|"},
      {"bio": "Closing on the prey", "phase": "Exploitation", "math": "x_j ← α_j − (rally + a·A1·AI)|α_j − x_j|"}
    ],
    "algorithmDescription": [
      "With a falling linearly from 2 to 0, the alpha influence is AI = |0.04/a|. Each non-alpha wolf with cost − AI·cost_α ≤ cost_α adds 0.04 to the rally strength, and the threshold is round(a·E0/AI + r) with E0 = 2r − r′ (Eqs. 1–3). Because the threshold scales as a², the pack explores early and exploits late.",
      "When exploring, each wolf loops over the dimensions and, with probability 0.5 per dimension, either sets its whole position to the scalar X_rand,j − A1·|(2·AI·r1 + r2)X_rand,j − x_j| (Eqs. 4–5) or to (alpha − mean) − rally·|alpha − x| (Eq. 6). The paper's Eq. 5 writes a vector update from one scalar, and the author's code does exactly that, so the atlas follows it: every coordinate receives the same value. When exploiting, each coordinate moves to α_j − A2·|α_j − x_j| with A2 = rally + a·A1·AI (Eqs. 7–9).",
      "Positions are evaluated at the start of each iteration and only the alpha is kept greedily. The code divides by a, which is zero in the last iteration; the atlas floors a at 1e-12."
    ],
    "equations": [
      {"label": "Alpha influence and rally", "tex": "AI = \\left|\\frac{0.04}{a}\\right|, \\qquad \\text{rally} = \\sum_{i \\ne \\alpha} 0.04\\; \\mathbb{1}\\!\\left[f_i - AI\\, f_\\alpha \\le f_\\alpha\\right], \\qquad a = 2\\left(1 - \\tfrac{t}{T}\\right)"},
      {"label": "Threshold", "tex": "\\theta = \\operatorname{round}\\!\\left( \\frac{a\\,(2 r_3 - r_4)}{AI} + r_4 \\right), \\qquad \\text{explore if rally} < \\theta"},
      {"label": "Exploration", "tex": "X_i \\leftarrow X_{\\text{rand},j} - A_1 \\left| (2\\,AI\\, r_1 + r_2)\\, X_{\\text{rand},j} - x_{i,j} \\right| \\;\\;\\text{or}\\;\\; X_i \\leftarrow (X_\\alpha - \\bar X) - \\text{rally}\\, |X_\\alpha - X_i|"},
      {"label": "Exploitation", "tex": "x_{i,j} \\leftarrow X_{\\alpha,j} - \\left(\\text{rally} + a A_1 AI\\right) |X_{\\alpha,j} - x_{i,j}|, \\qquad A_1 = 2 a r_1 - a"}
    ],
    "variables": [
      {"sym": "AI", "desc": "Alpha influence |0.04/a|"},
      {"sym": "\\text{rally}", "desc": "Accumulated votes (0.04 per voting wolf)"},
      {"sym": "\\theta", "desc": "Random rally threshold"},
      {"sym": "a", "desc": "Control parameter, 2 → 0"}
    ],
    "pseudocode": [
      "Initialise N wolves",
      "for t = 1 … T do",
      "  clip and evaluate every wolf; update the alpha",
      "  compute AI, the rally strength and the threshold",
      "  if rally < threshold: exploration moves (per dimension, random-wolf or alpha–mean)",
      "  else: per-dimension approach to the alpha",
      "return the alpha"
    ],
    "operators": ["Elite Attraction", "Centroid Guidance", "Risk-Gated Switching"],
    "strengths": [
      "The pack-level vote is an unusual, cheap switching rule that needs no tuning.",
      "One evaluation per wolf per iteration."
    ],
    "failureModes": [
      "The first exploration move assigns the same scalar to every coordinate, which puts the wolf on the main diagonal of the search space. Problems whose optimum lies on that diagonal are solved trivially: unshifted test functions with the optimum at the origin, and Schwefel and Styblinski–Tang, whose optima have equal coordinates (PWO reaches near-zero error on both in the HD benchmark while failing on the shifted functions).",
      "The vote compares f_i with (1 + AI)·f_α, so it depends on the sign and offset of the objective; with f_α ≤ 0 the rally behaves differently.",
      "No greedy selection: positions jump every iteration and only the alpha is remembered."
    ],
    "reportedBenchmarks": "The paper evaluates PWO on standard benchmark suites and real-world engineering problems against established metaheuristics, with the source code released at github.com/saeidsheikhi/Painted-Wolf-Optimization.",
    "reference": {"authors": "Saeid Sheikhi", "title": "Painted Wolf Optimization: A Novel Nature-Inspired Metaheuristic Algorithm for Real-World Optimization Problems",
                  "journal": "Computers, Materials & Continua", "year": 2026, "volume": "87", "issue": "2", "pages": "7",
                  "doi": "10.32604/cmc.2026.077788", "bibKey": "sheikhi2026pwo"}
  },
  {
    "id": "spo", "acronym": "SPO", "name": "Sunn Pest Optimization", "year": 2026, "status": "Original",
    "predecessorId": None, "family": INS, "group": "True bug", "species": "Eurygaster integriceps (sunn pest) and its natural enemies",
    "habitat": "Wheat fields and mountain overwintering sites of West and Central Asia", "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Sunn pests migrate on the wind, settle into fields, and are culled by ground beetles, a fungus and egg parasitoids when they stagnate.",
    "summary": "SPO alternates a wind-driven migration (Lévy-scaled moves relative to the best for the first 40 % of the run, then differential moves) with three escalating natural-enemy operators triggered by a stagnation counter: the Carabid operator re-seeds part of the above-average population, the Beauveria operator re-draws the coordinates farthest from the best around it, and the Parasitoid operator re-seeds 30 % of the non-elite population and resets the counter.",
    "biologicalInspiration": [
      "The sunn pest is a major wheat pest that migrates between mountain overwintering sites and lowland fields, carried partly by wind. Its populations are kept in check by predatory carabid beetles, the entomopathogenic fungus Beauveria bassiana and egg parasitoids.",
      "The author uses migration for the main search and the three natural enemies as stagnation-triggered diversification operators of increasing strength."
    ],
    "bioMapping": [
      {"bio": "Wind-assisted migration", "phase": "Lévy migration (t < 0.4T)", "math": "x + 0.01·L(β) ⊙ (x − best) + 0.3w·r ⊙ (best − x)"},
      {"bio": "Settling and spreading in fields", "phase": "Differential migration", "math": "x + 1.5w·r ⊙ (best − x) + 0.5·r ⊙ (x_r1 − x_r2)"},
      {"bio": "Carabid predation", "phase": "stag ≥ 8", "math": "re-seed ⌈0.2|W|⌉ above-mean members"},
      {"bio": "Beauveria infection", "phase": "stag ≥ 16", "math": "⌈0.3D⌉ farthest coordinates ← best + N(0, (0.01·range)²), greedy"},
      {"bio": "Egg parasitoids", "phase": "stag ≥ 24", "math": "re-seed ⌊0.3(N − 1)⌋ non-elite members"}
    ],
    "algorithmDescription": [
      "The wind coefficient w falls linearly from 0.9 to 0.2 (Eq. 2). For t < 0.4T every individual takes a Lévy migration step (Mantegna, β = 1.5, scale 0.01) relative to the best plus a wind-weighted pull toward it (Eq. 3); afterwards it takes a differential migration step with α1 = 1.5w and α2 = 0.5 (Eq. 6). Migration replaces positions without a greedy test.",
      "A stagnation counter increases whenever the best fails to improve by 1e-10 (Eq. 7), and is raised to 24 if the population variance around its centroid falls below 1e-4 of its initial value (Eqs. 8–9). The Carabid (≥ 8), Beauveria (≥ 16) and Parasitoid (≥ 24) operators then fire every iteration while the counter stays above their thresholds (Eqs. 10–17); Parasitoid resets it. Finally the worst 10 % are replaced by copies of the best (Eq. 18).",
      "Where the paper is ambiguous the atlas takes the reading closest to the text: the Carabid operator re-seeds the worst members of the above-mean set W, the Beauveria noise uses 0.01·range as a standard deviation, and its dimension count uses the ceiling of Eq. 12."
    ],
    "equations": [
      {"label": "Wind coefficient", "tex": "w(t) = w_{\\max} - \\frac{t}{T}\\,(w_{\\max} - w_{\\min}), \\qquad w_{\\max} = 0.9,\\; w_{\\min} = 0.2"},
      {"label": "Lévy migration (t < 0.4T)", "tex": "X_i \\leftarrow X_i + 0.01\\, L(\\beta) \\odot (X_i - X_{\\text{best}}) + 0.3\\, w\\, \\mathbf{r}_1 \\odot (X_{\\text{best}} - X_i)"},
      {"label": "Differential migration", "tex": "X_i \\leftarrow X_i + 1.5\\, w\\, \\mathbf{r}_1 \\odot (X_{\\text{best}} - X_i) + 0.5\\, \\mathbf{r}_2 \\odot (X_{r_1} - X_{r_2})"},
      {"label": "Beauveria operator", "tex": "\\hat x_{i,d} = x_{\\text{best},d} + \\mathcal{N}\\!\\left(0, (0.01\\,(ub_d - lb_d))^2\\right), \\quad d \\in J_i = \\operatorname{top}_{\\lceil 0.3D \\rceil} |x_{i,d} - x_{\\text{best},d}|"}
    ],
    "variables": [
      {"sym": "w", "desc": "Wind coefficient, 0.9 → 0.2"},
      {"sym": "L(\\beta)", "desc": "Mantegna Lévy step, β = 1.5"},
      {"sym": "stag", "desc": "Iterations without improvement (thresholds 8, 16, 24)"},
      {"sym": "W", "desc": "Members with above-mean fitness"}
    ],
    "pseudocode": [
      "Initialise N pests; record the initial diversity",
      "for t = 1 … T do",
      "  update w; Lévy migration if t < 0.4T else differential migration; evaluate; update the best",
      "  update stag; if diversity < threshold: stag ← max(stag, 24)",
      "  if stag ≥ 8: Carabid; if stag ≥ 16: Beauveria; if stag ≥ 24: Parasitoid, stag ← 0",
      "  replace the worst 10 % with copies of the best",
      "return the best"
    ],
    "operators": ["Lévy Flight", "Elite Attraction", "Differential Vector", "Regeneration Restart", "Coordinate Subspace Sampling"],
    "strengths": [
      "The escalating restart operators give a structured response to stagnation instead of a single reset rule.",
      "The Beauveria operator repairs only the coordinates that are farthest from the best."
    ],
    "failureModes": [
      "Migration has no greedy step, and elitism overwrites the worst 10 % with the best every iteration, which collapses diversity quickly and keeps triggering the restart operators.",
      "While the counter stays above 8 or 16, the Carabid and Beauveria operators fire every iteration, which costs many evaluations.",
      "Several details are underspecified in the paper (which above-mean members Carabid removes, whether 0.01·range is a variance or a standard deviation)."
    ],
    "reportedBenchmarks": "The paper tests SPO on 16 functions from CEC 2017 and CEC 2022 at D = 10 and 30 with N = 30 and 1000 iterations over 30 runs, against GA, PSO, DE, L-SHADE, WOA, GWO and GBFIO, and applies it to placing 25 monitoring stations in a precision-agriculture network.",
    "reference": {"authors": "Samet Diri", "title": "Sunn Pest Optimization (SPO): A Phase-Differentiated Bio-Inspired Metaheuristic for Global Optimization with Application to Precision Agriculture Monitoring Networks",
                  "journal": "Biomimetics", "year": 2026, "volume": "11", "issue": "9", "pages": "676", "doi": "10.3390/biomimetics11090676", "bibKey": "diri2026spo"}
  },
  {
    "id": "ccmgo", "acronym": "CCMGO", "name": "Crisscross Moss Growth Optimization", "year": 2025, "status": "Enhanced Variant",
    "predecessorId": "mgo", "family": PL, "group": None, "species": "Mosses (Bryophyta)",
    "habitat": "Damp forest floors, rocks and bark", "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "MGO with a crisscross pass: mosses swap material pairwise and blend two of their own dimensions.",
    "summary": "CCMGO keeps MGO's wind direction, spore dispersal, dual propagation and cryptobiosis, lets the number of partition divisions grow with the evaluation count, and adds a crisscross pass after each MGO iteration: horizontal crossover between random pairs and vertical crossover between two dimensions of the same individual, both accepted greedily.",
    "biologicalInspiration": [
      "As in MGO, the moss metaphor covers spore dispersal, sexual and vegetative propagation and survival by cryptobiosis.",
      "The added crisscross search comes from the crisscross optimization algorithm (Meng et al., 2014) and is not tied to moss biology."
    ],
    "bioMapping": [
      {"bio": "Moss growth (as MGO)", "phase": "MGO iteration", "math": "wind, spores, dual propagation, cryptobiosis"},
      {"bio": "Exchange between neighbouring cushions", "phase": "Horizontal crossover", "math": "H_i = r x_i + (1 − r) x_k + c (x_i − x_k), c ∈ [−1, 1]"},
      {"bio": "Internal recombination", "phase": "Vertical crossover", "math": "x_{j1} ← r x_{j1} + (1 − r) x_{j2}"}
    ],
    "algorithmDescription": [
      "The MGO update is unchanged except that the number of partition divisions is (FEs/MaxFEs + 1)·D/4 instead of D/4 (Eq. 15), so later iterations use more dimensions to select the wind subgroup.",
      "After each MGO iteration the population is paired at random; each pair produces two horizontal offspring per Eqs. 12–13, each kept if it beats its own parent. Each individual then blends two random dimensions (Eq. 14), again greedily. The paper does not say how pairs are formed or which slot the vertical offspring replaces; the atlas follows the original crisscross optimizer (random pairing, the first dimension replaced) and applies the pass to MGO's base population, writing any gain into the current record so that cryptobiosis keeps it."
    ],
    "equations": [
      {"label": "Growing division count", "tex": "\\text{divide\\_num} = \\left(\\frac{FEs}{MaxFEs} + 1\\right) \\frac{D}{4}"},
      {"label": "Horizontal crossover", "tex": "H_{i,j} = r_1 x_{i,j} + (1 - r_1) x_{k,j} + c_1 (x_{i,j} - x_{k,j}), \\quad H_{k,j} = r_2 x_{k,j} + (1 - r_2) x_{i,j} + c_2 (x_{k,j} - x_{i,j})"},
      {"label": "Vertical crossover", "tex": "V_{i,j_1} = r_3\\, x_{i,j_1} + (1 - r_3)\\, x_{i,j_2}"}
    ],
    "variables": [
      {"sym": "r_1, r_2, r_3", "desc": "Uniform in [0, 1]"},
      {"sym": "c_1, c_2", "desc": "Uniform in [−1, 1]"},
      {"sym": "j_1, j_2", "desc": "Two distinct random dimensions"}
    ],
    "pseudocode": [
      "Initialise as MGO",
      "while FEs remain do",
      "  one MGO iteration with divide_num = (FEs/MaxFEs + 1)·D/4",
      "  horizontal crossover over random pairs (greedy)",
      "  vertical crossover for every individual (greedy)",
      "return the best"
    ],
    "operators": ["Elite Attraction", "Centroid Guidance", "Arithmetic Crossover", "Dormancy Restart", "Greedy Selection"],
    "strengths": [
      "Horizontal crossover with c ∈ [−1, 1] extrapolates beyond the pair, which helps on unimodal and ill-conditioned problems.",
      "Greedy crisscross steps give MGO the monotone progress it otherwise lacks between revivals."
    ],
    "failureModes": [
      "The crisscross pass costs about 2N evaluations per iteration, tripling MGO's cost per iteration.",
      "Vertical crossover blends coordinates of different variables, which helps only when the optimum has similar values across dimensions."
    ],
    "reportedBenchmarks": "The paper compares CCMGO with MGO and other algorithms on CEC 2017 (29 functions, D = 30, N = 30, 300,000 evaluations, 30 runs) and applies it to reservoir production optimization.",
    "reference": {"authors": "Tong Yue, Tao Li", "title": "Crisscross Moss Growth Optimization: An Enhanced Bio-Inspired Algorithm for Global Production and Optimization",
                  "journal": "Biomimetics", "year": 2025, "volume": "10", "issue": "1", "pages": "32", "doi": "10.3390/biomimetics10010032", "bibKey": "yue2025ccmgo"}
  },
  {
    "id": "clpo", "acronym": "CL-PO", "name": "Comprehensive-Learning Parrot Optimizer", "year": 2026, "status": "Enhanced Variant",
    "predecessorId": "parrot", "family": AV, "group": None, "species": "Pyrrhura molinae (green-cheeked parakeet), as in PO",
    "habitat": "Dry forests and woodland of central South America", "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Parakeets that stop improving learn dimension by dimension from the best memories of their flock-mates.",
    "summary": "CL-PO keeps the four Parrot Optimizer behaviours for parrots that are still improving, and sends any parrot whose personal best has not improved for two iterations to a comprehensive-learning step: for each dimension it copies, with a rank-dependent probability, the better of two random peers' personal bests, and moves a random fraction of the way toward that exemplar.",
    "biologicalInspiration": [
      "Parrots learn foraging and vocal behaviour socially from flock-mates.",
      "The learning strategy itself comes from comprehensive-learning PSO (Liang et al., 2006), where each dimension of a particle can learn from a different peer's personal best."
    ],
    "bioMapping": [
      {"bio": "Foraging, staying, communicating, fear of strangers", "phase": "PO behaviours (not stagnant)", "math": "unchanged PO updates"},
      {"bio": "Learning from flock-mates", "phase": "Comprehensive learning (sc ≥ 2)", "math": "x_j ← x_j + r(pbest_{f(j),j} − x_j)"}
    ],
    "algorithmDescription": [
      "Every parrot keeps a personal best and a counter sc of iterations without improving it. A parrot with sc < 2 runs one of the four PO behaviours chosen at random, exactly as in PO. A parrot with sc ≥ 2 builds an exemplar: for each dimension, with probability P_c = 0.5·(e^{10(i−1)/N} − 1)/(e^{10} − 1), it takes that coordinate from the better of two random peers' personal bests, otherwise from its own; if no dimension was borrowed, one random dimension learns from a better peer (Eqs. 6–8).",
      "The parrot then moves x_j ← x_j + r(exemplar_j − x_j). Moves are unconditional, as in PO; the personal best and counter are updated greedily. The paper does not say whether rank index 1 is the best parrot; the atlas assumes it is, so the best parrots learn least, as in CLPSO."
    ],
    "equations": [
      {"label": "Learning probability", "tex": "P_{c,i} = a + b\\, \\frac{e^{10 (i - 1)/N} - 1}{e^{10} - 1}, \\qquad a = 0,\\; b = 0.5"},
      {"label": "Exemplar", "tex": "f_i(j) = \\begin{cases} \\arg\\min_{k \\in \\{k_1, k_2\\}} f(p_k) & r < P_{c,i} \\\\ i & \\text{otherwise} \\end{cases}"},
      {"label": "Learning step", "tex": "x_{i,j} \\leftarrow x_{i,j} + r\\,(p_{f_i(j),j} - x_{i,j}), \\qquad \\text{triggered when } sc_i \\ge \\delta = 2"}
    ],
    "variables": [
      {"sym": "sc_i", "desc": "Iterations since parrot i's personal best improved"},
      {"sym": "\\delta", "desc": "Stagnation trigger (2)"},
      {"sym": "p_k", "desc": "Personal best of parrot k"},
      {"sym": "P_{c,i}", "desc": "Rank-dependent learning probability (0 to 0.5)"}
    ],
    "pseudocode": [
      "Initialise as PO; personal bests ← positions; sc ← 0",
      "for t = 1 … T do",
      "  for each parrot: if sc ≥ 2 then comprehensive-learning step else a random PO behaviour",
      "  evaluate; update the personal best and sc",
      "return the best"
    ],
    "operators": ["Lévy Flight", "Centroid Guidance", "Elite Attraction", "Rank-Ordered Neighbors"],
    "strengths": [
      "Learning per dimension from different peers mixes building blocks that the four PO behaviours cannot combine.",
      "The trigger targets only stagnant parrots, so PO's own behaviour is left intact elsewhere."
    ],
    "failureModes": [
      "Without greedy selection the position wanders even after a good exemplar step; only the personal best is kept.",
      "With δ = 2, most parrots are stagnant most of the time in PO, so the learning step dominates after the first iterations."
    ],
    "reportedBenchmarks": "The paper compares CL-PO with PO and other algorithms on CEC 2017 (N = 30, 300,000 evaluations, 30 runs) and applies it to reservoir production optimization.",
    "reference": {"authors": "Boyang Yu, Yizhong Zhang", "title": "A Bio-Inspired Comprehensive Learning Strategy-Enhanced Parrot Optimizer: Performance Evaluation and Application to Reservoir Production Optimization",
                  "journal": "Biomimetics", "year": 2026, "volume": "11", "issue": "2", "pages": "135", "doi": "10.3390/biomimetics11020135", "bibKey": "yu2026clpo"}
  },
]
