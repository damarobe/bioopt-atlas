"""Batch 9: six widely used swarm methods, four from the reference lists supplied with batch 8 (GWO, WOA, SSA, SMA) and two
whose authors' code ships in the same repository as SMA (HHO, HGS). Update rules follow the authors' MATLAB code (SMA, HHO,
HGS: github.com/aliasgharheidaricom, A. A. Heidari being a co-author of all three) or EvoloPy (GWO, WOA, SSA; Faris, Aljarah,
Mirjalili, Castillo & Merelo 2016, doi 10.5220/0006048201710177, Mirjalili being the author of the three methods).
DOIs verified against Crossref (none retracted, no notices)."""

AV = "Avian & Aerial Foragers"
MA = "Marine & Aquatic Organisms"
TM = "Terrestrial Mammals"
MI = "Microorganisms & Protists"

ORIGIN = ("On the atlas smoke test it solves unshifted 10-D Rastrigin to 10⁻¹² but not the shifted version; moves that "
          "contract toward the origin inflate results on benchmarks whose optimum is at the origin (Kudela 2022, "
          "doi 10.1038/s42256-022-00579-0). The atlas benchmarks are shifted, which removes that advantage.")

ENTRIES = [
  {
    "id": "gwo", "acronym": "GWO", "name": "Grey Wolf Optimizer", "year": 2014, "status": "Original",
    "predecessorId": None, "family": TM, "group": None, "species": "Canis lupus (grey wolf)",
    "habitat": "Forests, tundra and grasslands of the Northern Hemisphere",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "The three best wolves, alpha, beta and delta, lead; every other wolf moves to the average of three points, one beside each leader.",
    "summary": "GWO keeps the three best positions found so far as the alpha, beta and delta wolves. Each wolf computes, coordinate by coordinate, a point at a random distance from each leader and moves to their mean. The coefficient a falls from 2 to 0, so early steps may overshoot the leaders (|A| > 1, exploration) and late steps fall between the wolf and the leaders (encircling).",
    "biologicalInspiration": [
      "Grey wolves live in packs with a strict social hierarchy: a dominant alpha pair, beta wolves that support them, subordinate deltas, and omegas at the bottom.",
      "A hunt has stages: tracking and approaching the prey, encircling and harassing it until it stops moving, then attacking. GWO maps the hierarchy to the three best solutions and the hunt to a shrinking encircling move."
    ],
    "bioMapping": [
      {"bio": "Alpha, beta, delta wolves", "phase": "Leaders", "math": "three best positions so far"},
      {"bio": "Encircling the prey", "phase": "Move", "math": "X_k = L_k − A·|C·L_k − x|"},
      {"bio": "Attacking vs searching", "phase": "Schedule", "math": "a: 2 → 0, |A| < 1 exploits"}
    ],
    "algorithmDescription": [
      "For every wolf and coordinate j, three points are formed, one per leader L_k: A = 2a·r1 − a, C = 2·r2 (fresh random numbers per leader and coordinate), D = |C·L_k,j − x_j| and X_k = L_k,j − A·D. The wolf moves to (X1 + X2 + X3)/3; the move is accepted unconditionally.",
      "a decreases linearly from 2 to 0 over the run. While a > 1, |A| can exceed 1 and wolves are pushed away from the leaders; afterwards every step lands between the wolf and the leaders.",
      "The atlas follows EvoloPy's GWO.py. The leaders are the three best positions found so far; when a new alpha appears the old alpha becomes beta and the old beta delta. The reference code shifts only the scores in that case, leaving the old positions, which the atlas treats as a bug."
    ],
    "equations": [
      {"label": "Coefficients", "tex": "A = 2a\\,r_1 - a, \\quad C = 2 r_2, \\quad a = 2\\,(1 - t/T)"},
      {"label": "Encircling", "tex": "D_k = |C\\, L_{k} - x|, \\quad X_k = L_k - A\\, D_k, \\quad k \\in \\{\\alpha, \\beta, \\delta\\}"},
      {"label": "Update", "tex": "x(t + 1) = \\tfrac{1}{3}(X_\\alpha + X_\\beta + X_\\delta)"}
    ],
    "variables": [
      {"sym": "L_\\alpha, L_\\beta, L_\\delta", "desc": "The three best positions found so far"},
      {"sym": "a", "desc": "Decreases linearly from 2 to 0"},
      {"sym": "A, C", "desc": "Random coefficients, drawn per leader and coordinate"}
    ],
    "pseudocode": [
      "Initialise N wolves; evaluate; set alpha, beta, delta",
      "for t = 1 … T do",
      "  a ← 2(1 − t/T)",
      "  for each wolf and coordinate: three leader-relative points; move to their mean",
      "  evaluate; update alpha, beta, delta",
      "return alpha"
    ],
    "operators": ["Elite Attraction", "Adaptive Decay Radius", "Dual-Leader Guidance"],
    "strengths": [
      "Only two user settings (population size and iterations) and a very short update.",
      "Three leaders average out the pull of a single best solution, which slows premature collapse a little compared with a one-leader rule."
    ],
    "failureModes": [
      "Moves are unconditional and centred on the leaders, so once the leaders are close the pack collapses and stops exploring.",
      "The term |C·L − x| is a coordinate-wise product, so the step scales with the coordinates' magnitude. " + ORIGIN
    ],
    "reportedBenchmarks": "The paper tests 29 benchmark functions (unimodal, multimodal, fixed-dimension and CEC 2005 composition) and three engineering design problems against PSO, GSA, DE, EP and ES.",
    "reference": {"authors": "Seyedali Mirjalili, Seyed Mohammad Mirjalili, Andrew Lewis",
                  "title": "Grey Wolf Optimizer", "journal": "Advances in Engineering Software", "year": 2014, "volume": "69", "issue": None,
                  "pages": "46--61", "doi": "10.1016/j.advengsoft.2013.12.007", "bibKey": "mirjalili2014gwo"}
  },
  {
    "id": "woa", "acronym": "WOA", "name": "Whale Optimization Algorithm", "year": 2016, "status": "Original",
    "predecessorId": None, "family": MA, "group": None, "species": "Megaptera novaeangliae (humpback whale)",
    "habitat": "Oceans worldwide; feeds in cold polar and temperate waters",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Humpbacks swim up toward their prey in a shrinking spiral of bubbles; half the time a whale follows that spiral, half the time it closes in on the best whale or a random one.",
    "summary": "WOA moves each whale with one of three rules. With probability 0.5 it spirals around the best whale along a logarithmic spiral. Otherwise it encircles a target: the best whale when |A| < 1, a random whale when |A| ≥ 1. A falls from 2 to 0 over the run, so random targets are chosen less and less often.",
    "biologicalInspiration": [
      "Humpback whales hunt schools of krill and small fish by bubble-net feeding: a whale dives, then swims upward in a spiral while releasing bubbles, which form a shrinking net that traps the prey near the surface.",
      "WOA models the spiral swim as a logarithmic spiral around the best solution and the approach to the prey as the encircling move of grey wolf optimization."
    ],
    "bioMapping": [
      {"bio": "Bubble-net spiral", "phase": "Exploitation", "math": "|L − x|·e^{bl}·cos(2πl) + L"},
      {"bio": "Encircling the prey", "phase": "Exploitation", "math": "L − A·|C·L − x| (|A| < 1)"},
      {"bio": "Searching for prey", "phase": "Exploration", "math": "x_rand − A·|C·x_rand − x| (|A| ≥ 1)"}
    ],
    "algorithmDescription": [
      "For each whale, scalars A = 2a·r1 − a, C = 2·r2, l ~ U(a2, 1) and p ~ U(0, 1) are drawn, with a falling from 2 to 0 and a2 from −1 to −2. If p < 0.5 and |A| ≥ 1, every coordinate moves relative to a random whale; if p < 0.5 and |A| < 1, relative to the best whale. If p ≥ 0.5, the whale moves along the spiral |L_j − x_j|·e^{l}·cos(2πl) + L_j (b = 1).",
      "All moves are unconditional. The atlas follows EvoloPy's WOA.py."
    ],
    "equations": [
      {"label": "Encircling / search", "tex": "x' = T - A\\,|C\\,T - x|, \\quad T = \\begin{cases} x^* & |A| < 1 \\\\ x_{\\text{rand}} & |A| \\ge 1 \\end{cases}"},
      {"label": "Spiral", "tex": "x' = |x^* - x|\\; e^{b l} \\cos(2\\pi l) + x^*, \\quad l \\sim \\mathcal{U}(a_2, 1)"},
      {"label": "Coefficients", "tex": "A = 2a\\,r_1 - a, \\quad C = 2 r_2, \\quad a = 2(1 - t/T), \\quad a_2 = -1 - t/T"}
    ],
    "variables": [
      {"sym": "x^*", "desc": "Best whale found so far"},
      {"sym": "p", "desc": "Switch between encircling and the spiral, U(0, 1)"},
      {"sym": "b", "desc": "Spiral shape constant (1)"},
      {"sym": "l", "desc": "Spiral parameter, U(a2, 1)"}
    ],
    "pseudocode": [
      "Initialise N whales; evaluate; x* ← best",
      "for t = 1 … T do",
      "  for each whale: draw A, C, l, p",
      "    if p < 0.5: encircle x* (|A| < 1) or a random whale (|A| ≥ 1)",
      "    else: spiral around x*",
      "  evaluate; update x*",
      "return x*"
    ],
    "operators": ["Spiral Path", "Elite Attraction", "Phase-Free Random Switching", "Adaptive Decay Radius"],
    "strengths": [
      "Very few parameters; the spiral move gives a natural mixture of large and small steps around the best solution.",
      "Strong early exploration through the random-whale target."
    ],
    "failureModes": [
      "Half of all moves are spirals around one best whale and the rest collapse onto it once |A| < 1, so diversity disappears in the second half of the run.",
      "A, C and l are scalars per whale. A whale that lands on the leader L can afterwards only reach points of the form αL + β|L| (encircling gives L − A·|C − 1|·|L|, the spiral L + s·|1 − k|·|L|), so the swarm collapses into a two-dimensional subspace through the origin. On the atlas smoke test it stalls at an error of 5·10² – 10³ on the shifted 10-D sphere after about 300 iterations, while it solves the unshifted sphere to 10⁻¹². " + ORIGIN,
      "Non-greedy moves on rotated, ill-conditioned functions: the atlas smoke test leaves shifted 10-D Rosenbrock at ≈ 10⁵ after 20,000 evaluations."
    ],
    "reportedBenchmarks": "The paper tests 29 benchmark functions and six structural design problems against PSO, GSA, DE, FEP and other methods.",
    "reference": {"authors": "Seyedali Mirjalili, Andrew Lewis",
                  "title": "The Whale Optimization Algorithm", "journal": "Advances in Engineering Software", "year": 2016, "volume": "95", "issue": None,
                  "pages": "51--67", "doi": "10.1016/j.advengsoft.2016.01.008", "bibKey": "mirjalili2016woa"}
  },
  {
    "id": "ssa", "acronym": "SSA", "name": "Salp Swarm Algorithm", "year": 2017, "status": "Original",
    "predecessorId": None, "family": MA, "group": None, "species": "Salpidae (salps, pelagic tunicates)",
    "habitat": "Open ocean, especially the cold waters of the Southern Ocean",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Salps swim in long chains; the leaders search around the food source and every follower moves halfway to the salp in front of it.",
    "summary": "SSA treats the population as a chain. The leaders sample positions around the best solution (the food) in a box whose size c1 shrinks quickly over the run. Each follower moves to the midpoint between itself and its predecessor in the chain, so information flows down the chain gradually.",
    "biologicalInspiration": [
      "Salps are barrel-shaped, jelly-like animals that move by jet propulsion and often join into long chains of individuals, which may improve locomotion and foraging.",
      "The algorithm takes the chain literally: the front of the chain leads toward food and each member follows the one ahead."
    ],
    "bioMapping": [
      {"bio": "Chain leaders", "phase": "Leader move", "math": "F ± c1·((ub − lb)·c2 + lb)"},
      {"bio": "Followers", "phase": "Follow", "math": "(x_i + x_{i−1})/2"},
      {"bio": "Food source", "phase": "Target", "math": "best position found"}
    ],
    "algorithmDescription": [
      "c1 = 2·exp(−(4t/T)²) falls from 2 to nearly 0. For each leader and coordinate, c2 and c3 are drawn from U(0, 1) and the new coordinate is F_j + c1·((ub − lb)·c2 + lb) if c3 < 0.5, or F_j − c1·((ub − lb)·c2 + lb) otherwise, where F is the food source (the best position found).",
      "Each follower moves to the midpoint of its own position and that of the salp before it in the chain (in index order; the chain is never re-sorted). All moves are unconditional.",
      "The atlas follows EvoloPy's SSA.py, which, like Mirjalili's MATLAB code, makes the first half of the chain leaders (the paper describes a single leader). EvoloPy also fixes the population at 50; the atlas uses the chosen population size."
    ],
    "equations": [
      {"label": "Leaders", "tex": "x_j = F_j \\pm c_1\\,\\big((ub_j - lb_j)\\,c_2 + lb_j\\big), \\quad \\pm \\text{ by } c_3 < 0.5"},
      {"label": "Schedule", "tex": "c_1 = 2\\, e^{-(4t/T)^2}"},
      {"label": "Followers", "tex": "x_i \\leftarrow \\tfrac{1}{2}(x_i + x_{i-1}), \\quad i > N/2"}
    ],
    "variables": [
      {"sym": "F", "desc": "Food source: the best position found"},
      {"sym": "c_1", "desc": "Exploration coefficient, 2 → 0"},
      {"sym": "c_2, c_3", "desc": "Random numbers in [0, 1], drawn per coordinate"}
    ],
    "pseudocode": [
      "Initialise N salps; evaluate; F ← best",
      "for t = 1 … T do",
      "  c1 ← 2·exp(−(4t/T)²)",
      "  leaders (first half): sample around F; followers: midpoint with predecessor",
      "  evaluate; update F",
      "return F"
    ],
    "operators": ["Elite Attraction", "Ring Topology", "Adaptive Decay Radius"],
    "strengths": [
      "Simple and parameter-free; the follower chain smooths the population and gives a gradual transfer of information.",
      "Leader sampling around F is independent of the population's spread, so the method keeps exploring in the first quarter of the run."
    ],
    "failureModes": [
      "c1 decays as a Gaussian in t: after about half the run the leader box is tiny, and followers only average positions, so the search cannot escape.",
      "Followers average two neighbours, which contracts the chain toward its own centre whether or not that region is good.",
      "The leader step (ub − lb)·c2 + lb is centred on zero only for symmetric bounds."
    ],
    "reportedBenchmarks": "The paper tests SSA and its multi-objective variant on 19 benchmark functions, CEC composition functions and engineering problems (airfoil and marine propeller design) against PSO, GSA, BA, FPA and SMS.",
    "reference": {"authors": "Seyedali Mirjalili, Amir H. Gandomi, Seyedeh Zahra Mirjalili, Shahrzad Saremi, Hossam Faris, Seyed Mohammad Mirjalili",
                  "title": "Salp Swarm Algorithm: A bio-inspired optimizer for engineering design problems", "journal": "Advances in Engineering Software",
                  "year": 2017, "volume": "114", "issue": None, "pages": "163--191", "doi": "10.1016/j.advengsoft.2017.07.002", "bibKey": "mirjalili2017ssa"}
  },
  {
    "id": "sma", "acronym": "SMA", "name": "Slime Mould Algorithm", "year": 2020, "status": "Original",
    "predecessorId": None, "family": MI, "group": None, "species": "Physarum polycephalum (many-headed slime mould)",
    "habitat": "Decaying wood and leaf litter in shady, moist forests",
    "simSupported": True, "complexity": "O(N · (D + log N) · T)",
    "tagline": "A slime mould thickens the veins that lead to rich food and lets the others wither; good solutions get heavy weights and poor ones light weights.",
    "summary": "SMA ranks the population and gives every agent a weight: above 1 for the better half and below 1 for the worse half, scaled logarithmically by fitness. Each coordinate then either moves around the best position by the weighted difference of two random agents (with probability p that is high for poor agents), or is multiplied by a shrinking random factor. A small share of agents is relocated at random each iteration.",
    "biologicalInspiration": [
      "The plasmodium of Physarum polycephalum spreads as a network of tubes. Cytoplasm flows back and forth in rhythmic waves, and tubes that carry more flow toward food thicken while others shrink, so the network converges on short paths between food sources.",
      "SMA uses the fitness-dependent weights for the positive and negative feedback of this flow, an oscillating factor for the rhythmic contraction, and random relocation for the plasmodium's search for new food."
    ],
    "bioMapping": [
      {"bio": "Vein thickening (positive feedback)", "phase": "Weights", "math": "W = 1 + r·log10(...) for the better half"},
      {"bio": "Vein shrinking (negative feedback)", "phase": "Weights", "math": "W = 1 − r·log10(...) for the worse half"},
      {"bio": "Oscillating cytoplasmic flow", "phase": "Move", "math": "vb ∈ [−a, a], vc ∈ [−b, b]"},
      {"bio": "Searching new food", "phase": "Relocation", "math": "random position with z = 0.03"}
    ],
    "algorithmDescription": [
      "After sorting, the weight of the agent of rank i is W = 1 + r·log10((bF − f_i)/(bF − wF) + 1) for the better half and 1 − r·log10(...) for the worse half, per coordinate, where bF and wF are the best and worst current fitness.",
      "With probability z = 0.03 an agent jumps to a random position. Otherwise p = tanh|f_i − DF| (DF the best fitness so far) and, per coordinate, with probability p the agent moves to X_b + vb·(W·X_A − X_B) with two random agents A, B and vb ~ U(−a, a), a = atanh(1 − t/T); else x_j ← vc·x_j with vc ~ U(−b, b), b = 1 − t/T.",
      "All moves are unconditional. The atlas follows the authors' SMA.m; the fitness values used in an iteration are those of the positions at its start."
    ],
    "equations": [
      {"label": "Weights", "tex": "W_i = 1 \\pm r\\,\\log_{10}\\!\\left(\\frac{bF - f_i}{bF - wF} + 1\\right) \\quad (+ \\text{ better half}, - \\text{ worse half})"},
      {"label": "Approach food", "tex": "x_j' = \\begin{cases} X_{b,j} + v_b\\,(W_{ij} X_{A,j} - X_{B,j}) & r < p \\\\ v_c\\, x_j & r \\ge p \\end{cases}, \\quad p = \\tanh|f_i - DF|"},
      {"label": "Oscillation", "tex": "v_b \\sim \\mathcal{U}(-a, a),\\ a = \\operatorname{artanh}(1 - t/T), \\quad v_c \\sim \\mathcal{U}(-b, b),\\ b = 1 - t/T"}
    ],
    "variables": [
      {"sym": "W", "desc": "Fitness weight of an agent, per coordinate"},
      {"sym": "p", "desc": "Probability of moving around the best; high for poor agents"},
      {"sym": "z", "desc": "Random relocation probability (0.03)"},
      {"sym": "X_b", "desc": "Best position found so far"}
    ],
    "pseudocode": [
      "Initialise N agents; evaluate",
      "for t = 1 … T do",
      "  sort; compute weights W; update X_b",
      "  for each agent: with probability z relocate at random",
      "    else per coordinate: move around X_b by W·X_A − X_B, or scale by vc",
      "  evaluate",
      "return X_b"
    ],
    "operators": ["Rank-Ordered Neighbors", "Differential Vector", "Elite Attraction", "Regeneration Restart", "Adaptive Decay Radius"],
    "strengths": [
      "The fitness weights and p give an adaptive split: poor agents are pulled strongly toward the best, good agents make small moves.",
      "Random relocation keeps a steady trickle of global samples."
    ],
    "failureModes": [
      "The branch x_j ← vc·x_j multiplies a coordinate by a number in (−b, b): it pulls every coordinate toward 0, whatever the landscape. " + ORIGIN,
      "p = tanh|f − DF| depends on the absolute scale of the objective; for small fitness differences almost every move is the origin-directed scaling."
    ],
    "reportedBenchmarks": "The paper tests SMA on 33 benchmark functions (including CEC 2014 composition functions) and four engineering design problems against 14 methods.",
    "reference": {"authors": "Shimin Li, Huiling Chen, Mingjing Wang, Ali Asghar Heidari, Seyedali Mirjalili",
                  "title": "Slime mould algorithm: A new method for stochastic optimization", "journal": "Future Generation Computer Systems",
                  "year": 2020, "volume": "111", "issue": None, "pages": "300--323", "doi": "10.1016/j.future.2020.03.055", "bibKey": "li2020sma"}
  },
  {
    "id": "hho", "acronym": "HHO", "name": "Harris Hawks Optimization", "year": 2019, "status": "Original",
    "predecessorId": None, "family": AV, "group": None, "species": "Parabuteo unicinctus (Harris's hawk)",
    "habitat": "Deserts and scrub from the southwestern USA to Chile and Argentina",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Harris's hawks hunt in teams: they perch and wait, then surround the rabbit, and as it tires they switch from a soft to a hard besiege with rapid dives.",
    "summary": "HHO sets the prey's escaping energy E = 2(1 − t/T)·(2r − 1) for every hawk. With |E| ≥ 1 the hawk explores, perching relative to a random hawk or to the rabbit and the flock's mean. With |E| < 1 it besieges the rabbit: a soft or hard besiege, or a progressive dive that tries a leader-directed step and then a Lévy-perturbed one and keeps the first that improves.",
    "biologicalInspiration": [
      "Harris's hawks are among the few raptors that hunt cooperatively. A group perches, watches, then attacks a rabbit from several directions at once in a 'surprise pounce'; when the rabbit escapes, the hawks change tactics with quick team dives.",
      "The algorithm turns the rabbit's energy into a schedule that moves hawks from exploration (perching) to exploitation (besieging), and the zigzag escape of the rabbit into Lévy-flight dives."
    ],
    "bioMapping": [
      {"bio": "Perching and waiting", "phase": "Exploration (|E| ≥ 1)", "math": "random hawk or rabbit − mean"},
      {"bio": "Soft besiege", "phase": "Exploitation (0.5 ≤ |E| < 1)", "math": "ΔX − E·|J·X_rabbit − x|"},
      {"bio": "Hard besiege", "phase": "Exploitation (|E| < 0.5)", "math": "X_rabbit − E·|ΔX|"},
      {"bio": "Team rapid dives", "phase": "Exploitation (r < 0.5)", "math": "Y, then Z = Y + S·Lévy"}
    ],
    "algorithmDescription": [
      "E = 2(1 − t/T)·(2r − 1). If |E| ≥ 1, with probability 0.5 the hawk moves to x_rand − r1·|x_rand − 2r2·x|, otherwise to (X_rabbit − mean) − r3·(lb + r4·(ub − lb)).",
      "If |E| < 1 and r ≥ 0.5: a hard besiege X_rabbit − E·|X_rabbit − x| (|E| < 0.5) or a soft besiege (X_rabbit − x) − E·|J·X_rabbit − x| with jump strength J = 2(1 − r). These moves are unconditional.",
      "If |E| < 1 and r < 0.5: progressive rapid dives. Y = X_rabbit − E·|J·X_rabbit − x| (with x replaced by the flock mean when |E| < 0.5) is tried; if it is not better, Z = Y + S·Lévy(1.5) is tried; the hawk moves only if one improves.",
      "The atlas follows the authors' HHO.m. The reference code evaluates the current hawk again before each comparison; the atlas uses its stored fitness, so a dive costs one or two evaluations."
    ],
    "equations": [
      {"label": "Escaping energy", "tex": "E = 2E_0\\,(1 - t/T), \\quad E_0 \\sim \\mathcal{U}(-1, 1)"},
      {"label": "Exploration", "tex": "x' = \\begin{cases} x_{\\text{rand}} - r_1 |x_{\\text{rand}} - 2 r_2 x| & q < 0.5 \\\\ (X_{\\text{rabbit}} - X_m) - r_3 (lb + r_4 (ub - lb)) & q \\ge 0.5 \\end{cases}"},
      {"label": "Soft / hard besiege", "tex": "x' = \\Delta X - E\\,|J X_{\\text{rabbit}} - x| \\quad \\text{or} \\quad x' = X_{\\text{rabbit}} - E\\,|\\Delta X|, \\quad \\Delta X = X_{\\text{rabbit}} - x"},
      {"label": "Rapid dives", "tex": "Y = X_{\\text{rabbit}} - E\\,|J X_{\\text{rabbit}} - x|, \\quad Z = Y + S \\cdot \\mathrm{Levy}(1.5)"}
    ],
    "variables": [
      {"sym": "E", "desc": "Escaping energy of the rabbit"},
      {"sym": "J", "desc": "Random jump strength of the rabbit, 2(1 − r)"},
      {"sym": "X_m", "desc": "Mean position of the flock"},
      {"sym": "S", "desc": "Random vector in [0, 1]^D scaling the Lévy step"}
    ],
    "pseudocode": [
      "Initialise N hawks; evaluate; X_rabbit ← best",
      "for t = 1 … T do",
      "  for each hawk: draw E",
      "    |E| ≥ 1: perch (random hawk, or rabbit minus flock mean)",
      "    |E| < 1, r ≥ 0.5: soft or hard besiege",
      "    |E| < 1, r < 0.5: rapid dives Y, then Z; keep the first improvement",
      "  update X_rabbit",
      "return X_rabbit"
    ],
    "operators": ["Energy-Factor Switching", "Lévy Flight", "Elite Attraction", "Centroid Guidance", "Greedy Selection"],
    "strengths": [
      "Four clearly separated moves, selected by the energy schedule, give a well-defined transition from exploration to exploitation.",
      "The greedy rapid-dive moves add a local search that the pure leader-following methods of its generation lack."
    ],
    "failureModes": [
      "The hard-besiege and dive moves are centred on the rabbit; late in the run almost every hawk ends near it.",
      "The exploration move (X_rabbit − X_m) − r·(lb + r·(ub − lb)) is not centred on the search area for non-symmetric bounds. " + ORIGIN
    ],
    "reportedBenchmarks": "The paper tests HHO on 29 benchmark functions (up to D = 1000 for the scalable ones) and six engineering problems against GA, PSO, BBO, FPA, GWO, BAT, FA, CS, MFO, TLBO and DE.",
    "reference": {"authors": "Ali Asghar Heidari, Seyedali Mirjalili, Hossam Faris, Ibrahim Aljarah, Majdi Mafarja, Huiling Chen",
                  "title": "Harris hawks optimization: Algorithm and applications", "journal": "Future Generation Computer Systems",
                  "year": 2019, "volume": "97", "issue": None, "pages": "849--872", "doi": "10.1016/j.future.2019.02.028", "bibKey": "heidari2019hho"}
  },
  {
    "id": "hgs", "acronym": "HGS", "name": "Hunger Games Search", "year": 2021, "status": "Original",
    "predecessorId": None, "family": TM, "group": None, "species": "Social animals in general (hunger-driven foraging)",
    "habitat": "Any habitat where animals compete for food",
    "simSupported": True, "complexity": "O(N · (D + log N) · T)",
    "tagline": "Hunger drives risk: the hungrier an animal, the more its moves are weighted toward the best food found, and starving ones take larger gambles.",
    "summary": "HGS gives every agent a hunger value that grows each iteration with how far its fitness lies from the best, and resets to zero when it reaches the best. Two hunger-based weights scale a move toward a best position, with a random sign and a step that shrinks over the run. A few agents are instead scaled by a random factor.",
    "biologicalInspiration": [
      "Hunger is a homeostatic drive that makes animals forage, take risks and compete; hungrier animals search harder and accept more danger to get food.",
      "HGS makes hunger a per-agent state that rises with poor fitness and turns it into weights on the move toward the best food."
    ],
    "bioMapping": [
      {"bio": "Hunger", "phase": "State", "math": "H_i += max(100(1 + r), scaled fitness gap); 0 at the best"},
      {"bio": "Hunger-driven effort", "phase": "Weights", "math": "W1, W2 from H_i / ΣH"},
      {"bio": "Approach or range", "phase": "Move", "math": "W1·X_b ± R·W2·|X_b − x|"}
    ],
    "algorithmDescription": [
      "Each iteration every agent not at the best fitness BF adds max(100·(1 + r), (f − BF)/(WF − BF)·r·2·(ub − lb)) to its hunger (WF is the worst fitness seen); agents at BF reset to 0. ΣH is the total hunger.",
      "Weights per coordinate: W1 = H·N/ΣH·r with probability 0.03 (else 1) and W2 = 2r·(1 − exp(−|H − ΣH|)). E = sech|f − BF|. Each coordinate becomes W1·X_b + R·W2·|X_b − x| if r > E, else W1·X_b − R·W2·|X_b − x|, with R ~ U(−shrink, shrink), shrink = 2(1 − t/T). With probability 0.03 the agent is instead multiplied by 1 + N(0, 1).",
      "X_b is drawn from the positions that reached the best fitness since it last improved. All moves are unconditional.",
      "The atlas follows the authors' HGS.m with two corrections: the 0.03 scaling uses the whole position vector (HGS.m multiplies by the last coordinate X(i,j), a stale loop index), and the weights cover every coordinate (HGS.m starts its loop at the second one)."
    ],
    "equations": [
      {"label": "Hunger", "tex": "H_i \\leftarrow \\begin{cases} 0 & f_i = BF \\\\ H_i + \\max\\!\\big(100(1 + r),\\ \\tfrac{f_i - BF}{WF - BF}\\, 2r\\,(ub - lb)\\big) & \\text{otherwise} \\end{cases}"},
      {"label": "Weights", "tex": "W_1 = \\begin{cases} \\tfrac{H_i N}{\\Sigma H} r_4 & r_3 < l \\\\ 1 & \\text{else} \\end{cases}, \\quad W_2 = 2 r_5\\,(1 - e^{-|H_i - \\Sigma H|})"},
      {"label": "Move", "tex": "x_j' = W_1 X_{b,j} \\pm R\\, W_2\\, |X_{b,j} - x_j|, \\quad R \\sim \\mathcal{U}(-s, s),\\ s = 2(1 - t/T), \\quad + \\text{ if } r > \\operatorname{sech}|f_i - BF|"}
    ],
    "variables": [
      {"sym": "H_i", "desc": "Hunger of agent i"},
      {"sym": "l", "desc": "Probability of the hunger-scaled W1 and of the random scaling (0.03)"},
      {"sym": "s", "desc": "Shrink factor, 2 → 0"},
      {"sym": "X_b", "desc": "A position that reached the best fitness"}
    ],
    "pseudocode": [
      "Initialise N agents; evaluate",
      "for t = 1 … T do",
      "  update BF, WF and the pool of best positions; update hunger H and ΣH",
      "  for each agent: with probability 0.03 scale by 1 + N(0, 1)",
      "    else per coordinate: W1·X_b ± R·W2·|X_b − x|",
      "  evaluate",
      "return the best"
    ],
    "operators": ["Elite Attraction", "Adaptive Decay Radius", "Gaussian Perturbation", "Risk-Gated Switching"],
    "strengths": [
      "Hunger gives each agent a memory of how long it has been unsuccessful, which modulates its step without extra parameters.",
      "Very fast convergence on unimodal functions."
    ],
    "failureModes": [
      "The hunger increment has a floor of 100·(1 + r) whatever the problem scale, so the weights depend on the units of the objective.",
      "W1 multiplies the best position by a random factor and the 0.03 rule multiplies a whole agent by 1 + N(0, 1); both are moves relative to the origin. " + ORIGIN
    ],
    "reportedBenchmarks": "The paper tests HGS on 23 classical benchmark functions, IEEE CEC 2014 functions and four engineering problems against a range of classical and advanced methods.",
    "reference": {"authors": "Yutao Yang, Huiling Chen, Ali Asghar Heidari, Amir H. Gandomi",
                  "title": "Hunger games search: Visions, conception, implementation, deep analysis, perspectives, and towards performance shifts",
                  "journal": "Expert Systems with Applications", "year": 2021, "volume": "177", "issue": None, "pages": "114864",
                  "doi": "10.1016/j.eswa.2021.114864", "bibKey": "yang2021hgs"}
  }
]
