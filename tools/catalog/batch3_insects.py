"""Batch 3 of the classic insect-inspired algorithms (SLO DOI verified against Crossref; BSO against arXiv).
Both full texts were read; values the papers leave unspecified are named in each entry."""

FAMILY = "Insects & Arachnids"

ENTRIES = [
  {
    "id": "slo", "acronym": "SLO", "name": "Seven-spot Ladybird Optimization", "year": 2013, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Beetle", "species": "Coccinella septempunctata (seven-spot ladybird)",
    "habitat": "Aphid-infested patches of herbs, crops and shrubs", "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Ladybirds search inside resource patches, are drawn to their own and their patch's best spots, and disperse when a spot stops paying off.",
    "summary": "SLO models how seven-spot ladybirds forage for aphids: the search space is divided into patches, each ladybird alternates between a wide (extensive) search guided by its own best position and a narrow (intensive) search guided by the best position found in its patch, and a ladybird that has not improved for a set number of cycles disperses to a point near the global best.",
    "biologicalInspiration": [
      "Seven-spot ladybirds feed on aphids, which are distributed in patches. When prey is scarce, a ladybird moves quickly with few turns (extensive search); after catching prey it slows and turns often, searching intensively near the catch. When a patch is exhausted the ladybirds leave it.",
      "Wang, Zhu and Huang divided the search space into patches, kept per-ladybird, per-patch and global best positions, and turned the two search modes and the abandonment of poor patches into the algorithm's three operators."
    ],
    "bioMapping": [
      {"bio": "Aphid patches", "phase": "Space division", "math": "Each dimension split into n_i parts → n = Π n_i patches (n_i = 2 in the paper)"},
      {"bio": "Fast, straight foraging when prey is scarce", "phase": "Extensive search", "math": "V = c·r1·(S_i − X_i) + ε1"},
      {"bio": "Slow, tortuous search after a catch", "phase": "Intensive search", "math": "V = c·r2·(L_i − X_i) + ε2"},
      {"bio": "Leaving an exhausted patch", "phase": "Dispersal", "math": "After `limit` failures: x_j = gbest_j + φ·w, φ ~ U(−1, 1)"}
    ],
    "algorithmDescription": [
      "The paper splits every dimension into two halves (2^D patches) and places m = 20 ladybirds in each patch. Each ladybird remembers its own best position S_i (sbest); each patch remembers its best position L_i (lbest); gbest is the best overall. These memories are updated only when a better fitness is found.",
      "A ladybird moves by X ← X + V with V = c·r·(target − X) + ε, clamped to 0.2·(ub − lb). In extensive search the target is S_i and ε is of order 10⁻⁴; in intensive search the target is L_i and ε is of order 10⁻⁸. The step coefficient c decreases linearly from 10 to 2. A ladybird that fails to improve for limit = 100 cycles is moved to gbest + φ·w with w = 1.",
      "Two details are not specified in the paper and are chosen in the atlas: the rule for switching between the two modes (a 50/50 random choice each move here), and how patches are handled when 2^D patches of 20 ladybirds would not fit a fixed population (here only the first b coordinates are split, with b chosen so that a patch holds about five ladybirds, and the noise terms and w are scaled to the search range)."
    ],
    "equations": [
      {"label": "Extensive search", "tex": "V_i(t) = c\\, r_1 \\left(S_i(t) - X_i(t)\\right) + \\varepsilon_1, \\qquad X_i(t+1) = X_i(t) + V_i(t)"},
      {"label": "Intensive search", "tex": "V_i(t) = c\\, r_2 \\left(L_i(t) - X_i(t)\\right) + \\varepsilon_2, \\qquad \\lvert V_i \\rvert \\le 0.2\\,(ub - lb)"},
      {"label": "Step coefficient and dispersal", "tex": "c = 10 - 8\\,\\frac{t}{T}, \\qquad x'_{i,j} = x_{\\text{gbest},j} + \\varphi\\, w, \\quad \\varphi \\sim U(-1, 1)"}
    ],
    "variables": [
      {"sym": "S_i, L_i", "desc": "Best position of ladybird i and best position of its patch"},
      {"sym": "c", "desc": "Step coefficient, 10 → 2 over the run"},
      {"sym": "\\varepsilon_1, \\varepsilon_2", "desc": "Small 'sideward vibration' terms (≈10⁻⁴ and 10⁻⁸ in the paper)"},
      {"sym": "limit, w", "desc": "Failures before dispersal (100) and dispersal neighbourhood size (1)"},
      {"sym": "m, n", "desc": "Ladybirds per patch (20) and number of patches (2^D)"}
    ],
    "pseudocode": [
      "Split the space into patches; place m ladybirds in each patch",
      "for t = 1 to T do",
      "  evaluate; update sbest, lbest and gbest when improved",
      "  for each ladybird i:",
      "    if no improvement for `limit` cycles: disperse to gbest + φ·w",
      "    else: extensive (toward sbest) or intensive (toward lbest) move with c = 10 − 8t/T, clamp V",
      "return gbest"
    ],
    "operators": ["Multi-Population", "Elite Attraction", "Dormancy Restart", "Adaptive Decay Radius"],
    "strengths": [
      "Patch memories keep several promising regions in play at once.",
      "Dispersal gives a simple escape from stagnation."
    ],
    "failureModes": [
      "With every dimension split, the number of patches and the population grow as 2^D, which is impractical beyond a few dimensions.",
      "The large step coefficient (up to 10) relies on the velocity clamp to stay stable, and the switching rule between modes is left open."
    ],
    "reportedBenchmarks": "The paper compares SLO with a genetic algorithm, particle swarm optimization and artificial bee colony on five benchmark functions (Griewank, Rastrigin, Rosenbrock, Ackley, Schwefel) at D = 5, 10 and 30.",
    "reference": {"authors": "Peng Wang, Zhouquan Zhu, Shuai Huang", "title": "Seven-Spot Ladybird Optimization: A Novel and Efficient Metaheuristic Algorithm for Numerical Optimization",
                  "journal": "The Scientific World Journal", "year": 2013, "volume": "2013", "issue": "", "pages": "378515", "doi": "10.1155/2013/378515", "bibKey": "wang2013slo"}
  },
  {
    "id": "bso", "acronym": "BSO", "name": "Beetle Swarm Optimization Algorithm", "year": 2018, "status": "Enhanced Variant",
    "predecessorId": "bas", "family": FAMILY, "group": "Beetle", "species": "Longhorn beetles (Cerambycidae)",
    "habitat": "Woodland, foraging by scent", "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "A swarm of antennae-sensing beetles whose PSO-style velocity also sets where each beetle's antennae point.",
    "summary": "BSO extends Beetle Antennae Search to a population. Each beetle has a velocity updated as in particle swarm optimization; its two antennae are placed along that velocity, and the position moves by a blend of the velocity and an antennae increment that points toward the better-smelling side.",
    "biologicalInspiration": [
      "A single longhorn beetle compares the odour at its two antenna tips and turns toward the stronger side (see BAS). Wang and Yang added the information sharing of a swarm: each beetle also remembers its own best position and is drawn toward the best position of the group.",
      "The result is a hybrid of BAS and particle swarm optimization in which the swarm supplies the direction of motion and the antennae refine the step along it."
    ],
    "bioMapping": [
      {"bio": "Swarm memory", "phase": "Velocity (PSO)", "math": "V ← ωV + c1 r1 (P_i − X) + c2 r2 (P_g − X)"},
      {"bio": "Two antennae", "phase": "Antenna probes", "math": "X_r = X + V·d/2, X_l = X − V·d/2"},
      {"bio": "Turning toward the stronger odour", "phase": "Increment ξ", "math": "ξ = δ·V·sign(f(X_r) − f(X_l))"},
      {"bio": "Blended motion", "phase": "Position update", "math": "X ← X + λV + (1 − λ)ξ"}
    ],
    "algorithmDescription": [
      "Every iteration each beetle evaluates the objective at its two antenna positions, which lie on either side of it along its velocity vector at a distance proportional to d. The increment ξ is δ times the velocity, signed by which antenna sensed the better value. The position is updated by λ times the velocity plus (1 − λ) times the increment, and then the velocity is updated as in PSO with an inertia weight decreasing linearly from 0.9 to 0.4. The step δ shrinks by η = 0.95 per iteration and d is δ divided by a constant.",
      "The preprint leaves λ, c1, c2, the initial δ, the d/δ ratio and the velocity limits unspecified, and its printed increment formula compares the same antenna with itself. The atlas uses λ = 0.4, c1 = c2 = 2, δ0 = 1 (δ scales V), d = δ/2 and |V| ≤ 0.2·span, and signs the increment so that it moves toward the better antenna for minimisation."
    ],
    "equations": [
      {"label": "Position", "tex": "X_{is}^{k+1} = X_{is}^{k} + \\lambda V_{is}^{k} + (1 - \\lambda)\\, \\xi_{is}^{k}"},
      {"label": "Velocity and inertia", "tex": "V_{is}^{k+1} = \\omega V_{is}^{k} + c_1 r_1 \\left(P_{is}^{k} - X_{is}^{k}\\right) + c_2 r_2 \\left(P_{gs}^{k} - X_{is}^{k}\\right), \\qquad \\omega = \\omega_{\\max} - \\frac{\\omega_{\\max} - \\omega_{\\min}}{K} k"},
      {"label": "Antennae increment", "tex": "\\xi_{is}^{k} = \\delta^{k}\\, V_{is}^{k}\\, \\operatorname{sign}\\!\\left(f(X_{r}^{k}) - f(X_{l}^{k})\\right), \\qquad X_{r,l}^{k} = X^{k} \\pm V^{k} \\frac{d}{2}"},
      {"label": "Step schedule", "tex": "\\delta^{k} = \\eta\\, \\delta^{k-1}, \\quad \\eta = 0.95, \\qquad d^{k} = \\delta^{k} / c"}
    ],
    "variables": [
      {"sym": "\\lambda", "desc": "Blend between velocity and antennae increment (unspecified; 0.4 in the atlas)"},
      {"sym": "\\omega", "desc": "Inertia weight, 0.9 → 0.4"},
      {"sym": "c_1, c_2", "desc": "Acceleration constants (unspecified; 2 in the atlas)"},
      {"sym": "\\delta, d", "desc": "Step size and antenna length"}
    ],
    "pseudocode": [
      "Initialise positions, velocities, δ; evaluate; set personal and global bests",
      "for k = 1 to K do",
      "  ω ← ω_max − (ω_max − ω_min)k/K; d ← δ/c",
      "  for each beetle: evaluate f at X ± V·d/2",
      "    ξ ← δ·V·sign of the antenna comparison",
      "    X ← X + λV + (1 − λ)ξ; evaluate; update personal and global bests",
      "    update V with the PSO rule",
      "  δ ← η·δ",
      "return global best"
    ],
    "operators": ["Elite Attraction", "Gradient Estimation", "Adaptive Decay Radius"],
    "strengths": [
      "Adds a cheap two-probe line search along each particle's direction to PSO.",
      "Reduces to a λ-scaled PSO as δ decays, so it degrades gracefully."
    ],
    "failureModes": [
      "Three evaluations per beetle per iteration (two antennae plus the move).",
      "Several constants are unspecified in the preprint, so reported results are hard to reproduce exactly."
    ],
    "reportedBenchmarks": "The preprint compares BSO with particle swarm optimization, a genetic algorithm and the grasshopper optimisation algorithm on 23 benchmark functions and two constrained engineering problems.",
    "reference": {"authors": "Tiantian Wang, Long Yang", "title": "Beetle Swarm Optimization Algorithm: Theory and Application", "journal": "arXiv preprint arXiv:1808.00206",
                  "year": 2018, "volume": "", "issue": "", "pages": "", "doi": "10.48550/arXiv.1808.00206", "bibKey": "wang2018bso"}
  }
]
