"""Batch 7, from the open-access 2024–2026 bibliography: the two PSO variants of Varna & Husbands (Biomimetics 2024),
implemented from the authors' public MATLAB code, and MSCPO (a CPO variant). DOIs verified against Crossref."""

AV = "Avian & Aerial Foragers"
TM = "Terrestrial Mammals"

VH = {"authors": "Fevzi Tugrul Varna, Phil Husbands",
      "title": "Two New Bio-Inspired Particle Swarm Optimisation Algorithms for Single-Objective Continuous Variable Problems Based on Eavesdropping and Altruistic Animal Behaviours",
      "journal": "Biomimetics", "year": 2024, "volume": "9", "issue": "9", "pages": "538", "doi": "10.3390/biomimetics9090538"}

ENTRIES = [
  {
    "id": "bepso", "acronym": "BEPSO", "name": "Biased Eavesdropping PSO", "year": 2024, "status": "Original",
    "predecessorId": None, "family": AV, "group": None, "species": "Mixed-species foraging flocks (eavesdropping on contact calls)",
    "habitat": "Woodland and forest where several bird species forage together", "simSupported": True, "complexity": "O(N² · D · T)",
    "tagline": "A particle that finds something better calls out; neighbours of its own group come, and eavesdroppers from the other group may exploit the call.",
    "summary": "BEPSO is a heterogeneous PSO. Every improving particle broadcasts slightly mutated copies of its new position to nearby particles. Receivers decide whether to use such a call according to whether the caller is from their own group and to a bias they have learned from past calls; otherwise they take an alternative guide. Every 20 iterations the swarm alternates between this broadcast mode and a three-subswarm mode in which positive, negative and unbiased particles follow their own subswarm's best.",
    "biologicalInspiration": [
      "Many animals give contact or food calls that attract members of their own group to a resource, and other species often eavesdrop on those calls. Whether eavesdropping pays depends on experience.",
      "BEPSO splits the swarm into two groups that treat each other as conspecifics or heterospecifics, lets improving particles 'call', and lets each particle build a positive or negative bias toward acting on calls from what happened to it after following them."
    ],
    "bioMapping": [
      {"bio": "Contact call after finding food", "phase": "Broadcast", "math": "mutated copies of an improved position sent within a signal radius"},
      {"bio": "Eavesdropping across groups", "phase": "Call acceptance", "math": "accept if bias = 1, or same group & bias = 0, or other group & bias = −1"},
      {"bio": "Learning from experience", "phase": "Bias", "math": "±0.01Δf² accumulated; bias ±1 at |20|"},
      {"bio": "Forming bias-based flocks", "phase": "Multi-swarm mode", "math": "three subswarms follow their own best"}
    ],
    "algorithmDescription": [
      "The velocity update is PSO with a sigmoid inertia falling from 0.99 to 0.2 (raised by 0.15 for particles worse than the swarm mean, lowered for better ones), c1 falling from 2.5 to 0.5 and c2 rising from 0.5 to 2.5, a velocity limit of 0.15·span and synchronous evaluation. The social guide is the global best, a received call, or the subswarm best.",
      "After evaluation, each particle that improved sends calls from a point between its old and new positions. The radius is drawn from the lower or upper half of [0.01, 0.10]·span·D depending on a coin flip and the caller's fitness, and at most n/8 nearest particles receive a call. Each call is the caller's position with each coordinate moved toward a bound with probability 0.1. A receiver that does not accept the call takes an alternative guide: a blend of four receivers, a random non-receiver, or the most dissimilar of half the swarm.",
      "A particle that used a call accumulates positive or negative evidence (0.01 times the squared change of its objective) until it reaches ±20 and becomes biased; biases reset when 80 % of particles are biased. Broadcasting and the multi-swarm mode stop for the last 10 % of iterations, which are plain global-best PSO.",
      "The atlas follows the authors' public code (github.com/FTVarna/BEPSO), written for the 2021 conference version (doi:10.1109/SSCI50451.2021.9660113). The 2024 journal paper describes the same mechanism, but with a radius range of 0.001–0.01·span·D and a swarm of 40; its pseudocode is only an image."
    ],
    "equations": [
      {"label": "Velocity", "tex": "v_i \\leftarrow w_i v_i + c_1 \\mathbf{r}_1 \\odot (p_i - x_i) + c_2 \\mathbf{r}_2 \\odot (g_i - x_i), \\quad |v_{ij}| \\le 0.15\\,(ub - lb)"},
      {"label": "Schedules", "tex": "w(t) = 0.99 - \\frac{0.79}{1 + e^{-5(2t/T - 1)}} \\pm 0.15, \\quad c_1 = 2.5 - 2t/T, \\quad c_2 = 0.5 + 2t/T"},
      {"label": "Call acceptance", "tex": "\\text{accept} \\iff b_k = 1 \\;\\lor\\; (\\text{same group} \\land b_k = 0) \\;\\lor\\; (\\text{other group} \\land b_k = -1)"},
      {"label": "Bias evidence", "tex": "\\alpha_k \\mathrel{+}= 0.01\\,\\Delta f_k^2 \\text{ if improved}, \\quad \\beta_k \\mathrel{-}= 0.01\\,\\Delta f_k^2 \\text{ otherwise}; \\quad b_k = \\pm 1 \\text{ at } |{\\cdot}| \\ge 20"}
    ],
    "variables": [
      {"sym": "g_i", "desc": "Social guide: global best, received call, or subswarm best"},
      {"sym": "b_k", "desc": "Learned bias of particle k: −1, 0 or +1"},
      {"sym": "SR", "desc": "Signal radius in [0.01, 0.10]·span·D (code)"},
      {"sym": "n/8", "desc": "Maximum number of receivers per call"}
    ],
    "pseudocode": [
      "Initialise positions, zero velocities, random biases",
      "for t = 1 … T do",
      "  every 20 iterations toggle multi-swarm mode; every 10 re-split the two groups",
      "  update velocities (guide: gbest, received call or subswarm best) and positions; evaluate all",
      "  if t < 0.9T: every improved particle broadcasts calls; receivers accept or take an alternative guide",
      "return the global best"
    ],
    "operators": ["Elite Attraction", "Multi-Population", "Binomial Crossover Mask", "Arithmetic Crossover"],
    "strengths": [
      "Calls spread new information locally rather than through a single global best, which slows premature convergence.",
      "The learned bias lets particles stop following calls that have not helped them."
    ],
    "failureModes": [
      "Each improving particle computes distances to the whole swarm, so a broadcast round costs O(N²·D).",
      "The signal radius scales with D·span, so in high dimensions nearly every particle is within range and the receiver cap becomes the only limit.",
      "Many interacting rules (groups, biases, radii, mode switches) make the behaviour hard to analyse or tune."
    ],
    "reportedBenchmarks": "The journal paper tests BEPSO and AHPSO on CEC 2013, 2014 and 2017 at D = 30, 50 and 100 with 10,000·D evaluations, and on constrained real-world problems, against 13 PSO variants, L-SHADE and I-CPA.",
    "reference": dict(VH, bibKey="varna2024bepso")
  },
  {
    "id": "ahpso", "acronym": "AHPSO", "name": "Altruistic Heterogeneous PSO", "year": 2024, "status": "Original",
    "predecessorId": None, "family": TM, "group": None, "species": "Vampire bats and other food-sharing animals (reciprocal altruism)",
    "habitat": "Roosts and colonies where individuals share resources", "simSupported": True, "complexity": "O(N · (D + α) · T)",
    "tagline": "Particles need energy to act; those short of it borrow from altruistic lenders, and how they move depends on who helped them.",
    "summary": "AHPSO gives every particle a current energy and an activation threshold. Active particles move as in PSO. An inactive particle either fails to qualify for help and follows the least altruistic particle's personal best, or borrows energy from up to α lenders; a successful borrower follows the most altruistic particle's personal best, and one still short of energy follows the mean of half its lenders with a damped velocity.",
    "biologicalInspiration": [
      "Reciprocal altruism, such as food sharing among vampire bats, lets individuals survive lean periods by borrowing from others, and lenders tend to help those who have helped before.",
      "AHPSO models particles as energy-driven agents. The ratio of lends to borrows is a particle's altruism, which decides whether others will lend to it and which particle it learns from."
    ],
    "bioMapping": [
      {"bio": "Energy to forage", "phase": "Activation", "math": "active iff E_c ≥ E_a"},
      {"bio": "Asking for help", "phase": "Qualification", "math": "φ = (L_i/B_i)·(δ/n) ≥ β"},
      {"bio": "Sharing food", "phase": "Borrowing", "math": "each lender gives (E_a − E_c)/α if it can"},
      {"bio": "Learning from helpers", "phase": "Social guide", "math": "most- or least-altruistic pbest, or the lenders' mean"}
    ],
    "algorithmDescription": [
      "Velocities follow PSO with the same sigmoid inertia, c1 and c2 schedules and velocity limit as BEPSO, but particles are updated and evaluated one at a time. For the last 10 % of iterations every particle is treated as active.",
      "An inactive particle computes φ = (L_i/B_i)(δ/n), where L and B count its lends and borrows and δ is the number of active particles. If φ < β (β is 0.7 or the mean altruism, each with probability 0.5) its social term points at the personal best of the least altruistic other particle. Otherwise it asks α random particles for (E_a − E_c)/α each; lenders with enough energy give it and increase their lend count. If the borrower is then active it follows the most altruistic particle's personal best; if not, it follows the mean position of half its lenders, and its velocity is multiplied by its energy.",
      "Energies are redrawn every iteration (E_c ∈ [0.1, 1], E_a ∈ [0.5, 1]) and lend/borrow counts every 5. The atlas follows the authors' public code (github.com/FTVarna/AHPSO, written for the 2021 conference version, doi:10.1109/SSCI50451.2021.9660149) with its defaults, where the paired-particle model of the 2024 journal version is switched off and α = 20; the journal text uses α ∈ [10, 18], energies redrawn every 5 iterations and the paired model on."
    ],
    "equations": [
      {"label": "Activation and qualification", "tex": "\\text{active} \\iff E_{c,i} \\ge E_{a,i}, \\qquad \\varphi_i = \\frac{L_i}{B_i}\\cdot\\frac{\\delta}{n}, \\qquad \\text{help if } \\varphi_i \\ge \\beta"},
      {"label": "Energy request", "tex": "E_r = \\frac{E_{a,i} - E_{c,i}}{\\alpha}, \\qquad E_{c,i} \\leftarrow \\min\\!\\left(1, E_{c,i} + \\textstyle\\sum_{\\text{lenders with } E_c \\ge E_r} E_r\\right)"},
      {"label": "Velocity (borrower still inactive)", "tex": "v_i \\leftarrow E_{c,i}\\left[ w v_i + c_1 \\mathbf{r}_1 \\odot (p_i - x_i) + c_2 \\mathbf{r}_2 \\odot (\\bar x_{\\text{lenders}} - x_i) \\right]"}
    ],
    "variables": [
      {"sym": "E_c, E_a", "desc": "Current and activation energy"},
      {"sym": "L_i, B_i", "desc": "Number of times particle i lent and borrowed; altruism = L/B"},
      {"sym": "\\delta", "desc": "Number of active particles"},
      {"sym": "\\alpha", "desc": "Number of potential lenders (20 in the code)"}
    ],
    "pseudocode": [
      "Initialise positions, zero velocities, energies and lend/borrow counts",
      "for t = 1 … T do",
      "  choose β; count active particles δ",
      "  for each particle: active → PSO; inactive → refused (least-altruistic pbest) or borrow (most-altruistic pbest / lenders' mean, damped)",
      "  move, clip, evaluate, update pbest and gbest",
      "  redraw energies; every 5 iterations redraw lend/borrow counts",
      "return the global best"
    ],
    "operators": ["Elite Attraction", "Centroid Guidance", "Energy-Factor Switching", "Rank-Ordered Neighbors"],
    "strengths": [
      "Particles that are refused or still inactive learn from other particles' memories instead of the global best, which keeps diversity.",
      "Cheap: the energy bookkeeping adds O(α) work per inactive particle."
    ],
    "failureModes": [
      "Because energies and counts are redrawn so often, 'altruism' is mostly random noise; the mechanism acts largely as a randomised choice of social guide.",
      "With fewer than α + 1 particles the lender pool covers almost the whole swarm (the atlas caps α at N − 1)."
    ],
    "reportedBenchmarks": "Reported together with BEPSO: CEC 2013, 2014 and 2017 at D = 30, 50 and 100 with 10,000·D evaluations, constrained real-world problems, and 13 PSO variants, L-SHADE and I-CPA for comparison.",
    "reference": dict(VH, bibKey="varna2024ahpso")
  },
  {
    "id": "mscpo", "acronym": "MSCPO", "name": "Multi-Strategy Enhanced Crested Porcupine Optimizer", "year": 2026, "status": "Enhanced Variant",
    "predecessorId": "cpo", "family": TM, "group": None, "species": "Hystrix cristata (crested porcupine), as in CPO",
    "habitat": "Rocky hills, savanna and scrub of Africa and southern Europe", "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "CPO with chaotic opposition start-up and three of its four defences rebuilt around difference vectors.",
    "summary": "MSCPO keeps CPO's four-defence structure and cyclic population reduction. It initialises with a Kent chaotic map plus opposition-based learning, replaces the first (sight) defence by a difference step that is uniform or Lévy-scaled, replaces the second (sound) defence by a dual-differential perturbation, keeps the odour defence, and replaces the fourth (physical-attack) defence by a periodic, peer-relative perturbation.",
    "biologicalInspiration": [
      "As in CPO, a crested porcupine escalates its defence from visual and acoustic warnings to odour and finally a physical attack as a threat approaches.",
      "The four strategies of MSCPO are algorithmic changes and are not tied to new biology."
    ],
    "bioMapping": [
      {"bio": "(start-up)", "phase": "KCOL", "math": "Kent map r = 0.4, 10 iterations; keep the better of x and lb + ub − x"},
      {"bio": "Sight", "phase": "APO-DME", "math": "x + ε(x_r1 − x_r2) or x + 0.5·Lévy(x_r1 − x_r2)"},
      {"bio": "Sound", "phase": "ADDP", "math": "mask mid point + F(x_r1 − x_r2) + F(x_best − x) with p = 0.5"},
      {"bio": "Odour", "phase": "unchanged", "math": "CPO odour defence"},
      {"bio": "Physical attack", "phase": "PDAP", "math": "x + η(P − I·x) if P is better, else x + η(x − P); η = sin 2πU1 + cos 2πU2"}
    ],
    "algorithmDescription": [
      "Initial positions come from a Kent chaotic map (control parameter 0.4, 10 iterations) scaled to the bounds; each is compared with its opposite point lb + ub − x and the better one is kept (Eqs. 12–15).",
      "The first defence becomes APO-DME: with equal probability x + ε(x_r1 − x_r2) with ε ~ U(0, 1), or x + F_L·Lévy⊙(x_r1 − x_r2) with F_L = 0.5 and Mantegna β = 1.5 (Eqs. 16–20). The second becomes ADDP: a mid point built with two binary masks from x, CPO's y = (x + x_r)/2 and a difference vector, to which, with probability 0.5, F(x_r1 − x_r2) + F(x_best − x) is added (Eqs. 21–22). The paper does not define y in the visible text; the atlas uses CPO's definition.",
      "The fourth defence becomes PDAP: with η = sin(2πU1) + cos(2πU2) and a random peer P, the particle moves to x + η(P − I·x), I ∈ {1, 2}, if P is better, or to x + η(x − P) otherwise (Eqs. 23–24). The odour defence, the cyclic population reduction and greedy acceptance are those of the atlas's CPO implementation."
    ],
    "equations": [
      {"label": "Kent map and opposition", "tex": "K_{m+1} = \\begin{cases} K_m / 0.4 & K_m \\le 0.4 \\\\ (1 - K_m)/0.6 & \\text{otherwise} \\end{cases}, \\qquad \\breve x = lb + ub - x"},
      {"label": "APO-DME (sight)", "tex": "x' = x + \\begin{cases} \\varepsilon\\,(x_{r_1} - x_{r_2}) & r < 0.5 \\\\ 0.5\\,\\text{Lévy}(\\beta) \\odot (x_{r_1} - x_{r_2}) & \\text{otherwise} \\end{cases}"},
      {"label": "ADDP (sound)", "tex": "x_{\\text{mid}} = U_1 x + (1 - U_1)\\left(y + U_2 (x_{r_1} - x_{r_2})\\right), \\quad x' = x_{\\text{mid}} + F (x_{r_1} - x_{r_2}) + F (x_{\\text{best}} - x) \\text{ w.p. } 0.5"},
      {"label": "PDAP (physical attack)", "tex": "\\eta = \\sin 2\\pi U_1 + \\cos 2\\pi U_2, \\qquad x' = \\begin{cases} x + \\eta (P - I x) & f(x) > f(P) \\\\ x + \\eta (x - P) & \\text{otherwise} \\end{cases}"}
    ],
    "variables": [
      {"sym": "U_1, U_2", "desc": "Binary masks (ADDP) or uniform draws (PDAP)"},
      {"sym": "F", "desc": "Shared random scale in [0, 1]"},
      {"sym": "P", "desc": "Random peer"},
      {"sym": "y", "desc": "CPO's mid point (x + x_r)/2"}
    ],
    "pseudocode": [
      "KCOL initialisation (chaotic positions and their opposites, keep the better)",
      "for t = 1 … T do",
      "  cyclic population reduction as in CPO",
      "  for each active porcupine: APO-DME, ADDP, odour or PDAP by CPO's two random gates; keep if better",
      "return the best"
    ],
    "operators": ["Chaotic Map", "Lévy Flight", "Differential Vector", "Trigonometric Wave", "Population Reduction", "Greedy Selection"],
    "strengths": [
      "Removing the global best from the sight defence reduces early collapse onto one attractor.",
      "Difference-vector steps scale with the population's spread, so step sizes adapt without schedules."
    ],
    "failureModes": [
      "The chaotic initialisation costs 2N extra evaluations and has little effect at the budgets used here.",
      "PDAP's (P − I·x) term with I = 2 depends on the coordinate origin.",
      "The paper's equations survive only as fragmented MathML in the open HTML; constants were taken from the text."
    ],
    "reportedBenchmarks": "The paper evaluates MSCPO on CEC 2017 at D = 10, 30, 50 and 100 with an ablation of single and paired strategies and a Nemenyi analysis.",
    "reference": {"authors": "Zhaoyong Fan, Xi Li, Zhenhua Xiao, Lianying Zou, Wangming Zhang",
                  "title": "A Multi-Strategy Enhanced Crested Porcupine Optimizer with Targeted Defense Mechanism Improvement for Global Optimization",
                  "journal": "Biomimetics", "year": 2026, "volume": "11", "issue": "9", "pages": "634", "doi": "10.3390/biomimetics11090634", "bibKey": "fan2026mscpo"}
  },
]
