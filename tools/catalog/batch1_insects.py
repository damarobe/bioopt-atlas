"""Batch 1 of the classic insect-inspired algorithms (DOIs verified against Crossref)."""

FAMILY = "Insects & Arachnids"
CX = "O(N · D · T)"

ENTRIES = [
  {
    "id": "acor", "acronym": "ACO_R", "name": "Ant Colony Optimization for Continuous Domains", "year": 2008, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Ant", "species": "Formicidae (foraging worker ants)",
    "habitat": "Forest floor and leaf-litter foraging trails", "simSupported": True, "complexity": "O(k · m · D · T)",
    "tagline": "Pheromone matrix replaced by a ranked solution archive sampled through a Gaussian-kernel mixture.",
    "summary": "ACO_R carries the stigmergic logic of ant colonies to real-valued search: a ranked archive of good solutions plays the role of the pheromone trail, and new ants sample each coordinate from a Gaussian centred on an archive member chosen with rank-based probability.",
    "biologicalInspiration": [
      "Foraging ants lay pheromone on the paths they walk; shorter routes to food are traversed more often per unit time, collect more pheromone and attract still more ants, while evaporation lets poor routes fade. The colony therefore converges on short paths without any ant seeing the whole map.",
      "Discrete Ant Colony Optimization encodes this as a pheromone value on every edge of a graph. Socha and Dorigo kept the incremental, population-wide memory but replaced the discrete pheromone table with a continuous probability density built from a small archive of the best solutions found so far."
    ],
    "bioMapping": [
      {"bio": "Pheromone trail strength", "phase": "Solution archive", "math": "k best solutions ranked by fitness, each with a weight ω_l"},
      {"bio": "Ants preferring strongly marked trails", "phase": "Guide selection", "math": "Archive member l chosen with probability p_l = ω_l / Σω"},
      {"bio": "Spread of ants around a marked trail", "phase": "Gaussian sampling", "math": "Per-coordinate σ from the mean distance of the archive to the guide"},
      {"bio": "Evaporation of weak trails", "phase": "Archive update", "math": "New solutions merged in; the worst are dropped to keep size k"}
    ],
    "algorithmDescription": [
      "The archive holds k solutions sorted from best to worst. Rank l receives weight ω_l from a Gaussian of the rank with width qk, so a small q concentrates sampling on the very best solutions and a large q spreads it more evenly across the archive.",
      "Each of m ants picks one guiding solution by roulette on these weights and samples every coordinate from a normal distribution centred on that guide. The standard deviation is ξ times the average absolute distance between the guide and the other archive members in that coordinate, so the search narrows automatically as the archive converges. The new solutions are added and the archive is truncated back to the k best."
    ],
    "equations": [
      {"label": "Rank weights", "tex": "\\omega_l = \\frac{1}{q k \\sqrt{2\\pi}} \\exp\\!\\left(-\\frac{(l-1)^2}{2 q^2 k^2}\\right), \\qquad p_l = \\frac{\\omega_l}{\\sum_{r=1}^{k} \\omega_r}"},
      {"label": "Kernel width per coordinate", "tex": "\\sigma_l^{i} = \\xi \\sum_{e=1}^{k} \\frac{\\lvert s_e^{i} - s_l^{i} \\rvert}{k-1}"},
      {"label": "Sampling a new solution", "tex": "x^{i} \\sim \\mathcal{N}\\!\\left(s_l^{i}, \\left(\\sigma_l^{i}\\right)^2\\right), \\qquad i = 1, \\dots, D"}
    ],
    "variables": [
      {"sym": "k", "desc": "Archive size (number of stored solutions)"},
      {"sym": "m", "desc": "Number of ants (new solutions) per iteration"},
      {"sym": "q", "desc": "Locality of the search: small q favours the best-ranked solutions"},
      {"sym": "\\xi", "desc": "Convergence speed: scales the sampling width (similar to an evaporation rate)"},
      {"sym": "s_l^{i}", "desc": "Coordinate i of the l-th ranked archive solution"}
    ],
    "pseudocode": [
      "Initialise an archive of k random solutions; sort by fitness",
      "for t = 1 to T do",
      "  Compute weights ω_l and probabilities p_l for l = 1..k",
      "  for each ant a = 1 to m do",
      "    Choose guide s_l by roulette on p_l",
      "    for each coordinate i: σ = ξ · mean |s_e^i − s_l^i|; x^i ~ N(s_l^i, σ²)",
      "    Evaluate x",
      "  Merge the m new solutions into the archive; keep the k best",
      "return best archive solution"
    ],
    "operators": ["Rank-Ordered Neighbors", "Gaussian Perturbation", "Roulette Selection", "Elitist Merge Selection"],
    "strengths": [
      "The sampling width adapts per coordinate from the archive itself, so step sizes need no schedule.",
      "Few parameters (k, m, q, ξ) with interpretable roles; a well-established reference method for continuous ant-based search."
    ],
    "failureModes": [
      "Coordinate-wise sampling ignores correlations between variables, which slows progress on rotated, non-separable problems.",
      "With a small q the archive can lose diversity quickly and stall in the first good basin."
    ],
    "reportedBenchmarks": "The paper compares ACO_R with other ant-based methods for continuous optimization and with a range of other population-based metaheuristics on standard continuous test functions.",
    "reference": {"authors": "Krzysztof Socha, Marco Dorigo", "title": "Ant colony optimization for continuous domains", "journal": "European Journal of Operational Research",
                  "year": 2008, "volume": "185", "issue": "3", "pages": "1155–1173", "doi": "10.1016/j.ejor.2006.06.046", "bibKey": "socha2008acor"}
  },
  {
    "id": "abc", "acronym": "ABC", "name": "Artificial Bee Colony Algorithm", "year": 2007, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Bee", "species": "Apis mellifera (honey bee)",
    "habitat": "Flowering meadows around the hive", "simSupported": True, "complexity": CX,
    "tagline": "Employed, onlooker and scout bees share food-source information through a waggle-dance roulette.",
    "summary": "ABC models how a honey-bee colony divides foraging labour: employed bees refine known food sources, onlookers recruit to the richest ones in proportion to their quality, and scouts abandon exhausted sources to search at random.",
    "biologicalInspiration": [
      "A honey-bee colony exploits many flower patches at once. Bees that have found a patch return to the hive and advertise it with a waggle dance whose vigour reflects the patch's profitability; idle bees watching the dances join the better patches more often.",
      "When a patch is exhausted its foragers abandon it and some become scouts that fly out in random directions. Karaboga and Basturk turned these three roles into a minimal optimizer in which each food source is a candidate solution and its nectar amount is the solution's fitness."
    ],
    "bioMapping": [
      {"bio": "Employed forager working its patch", "phase": "Employed bees", "math": "One-coordinate neighbour move v_ij = x_ij + φ(x_ij − x_kj); greedy keep"},
      {"bio": "Dance-floor recruitment", "phase": "Onlooker bees", "math": "Source i chosen with probability p_i = fit_i / Σ fit"},
      {"bio": "Abandoning an exhausted patch", "phase": "Scout bees", "math": "Source unchanged for more than `limit` trials is re-initialised at random"}
    ],
    "algorithmDescription": [
      "Each food source is a position vector. An employed bee perturbs one randomly chosen coordinate of its source toward or away from the same coordinate of a random other source, scaled by φ in [−1, 1], and keeps the new source only if it is better; otherwise a trial counter grows.",
      "Onlookers then pick sources by fitness-proportional roulette and apply the same neighbour move, so good sources receive more refinement. A source whose trial counter exceeds `limit` is abandoned and replaced by a random position (the scout phase), which is ABC's only explicit diversification mechanism."
    ],
    "equations": [
      {"label": "Neighbour search (employed and onlooker bees)", "tex": "v_{ij} = x_{ij} + \\phi_{ij} \\left(x_{ij} - x_{kj}\\right), \\qquad \\phi_{ij} \\sim U(-1, 1),\\; k \\neq i"},
      {"label": "Onlooker selection", "tex": "p_i = \\frac{\\text{fit}_i}{\\sum_{n=1}^{SN} \\text{fit}_n}, \\qquad \\text{fit}_i = \\begin{cases} \\frac{1}{1 + f_i}, & f_i \\ge 0 \\\\ 1 + \\lvert f_i \\rvert, & f_i < 0 \\end{cases}"},
      {"label": "Scout re-initialisation", "tex": "x_{ij} = x_j^{\\min} + U(0,1) \\left(x_j^{\\max} - x_j^{\\min}\\right) \\quad \\text{if } \\text{trial}_i > \\text{limit}"}
    ],
    "variables": [
      {"sym": "SN", "desc": "Number of food sources (equal to the number of employed bees)"},
      {"sym": "\\phi_{ij}", "desc": "Uniform random factor in [−1, 1]"},
      {"sym": "\\text{limit}", "desc": "Trials without improvement before a source is abandoned"},
      {"sym": "\\text{fit}_i", "desc": "Quality of source i used by the onlooker roulette"}
    ],
    "pseudocode": [
      "Initialise SN food sources at random; set trial_i = 0",
      "for t = 1 to T do",
      "  Employed phase: for each source, change one random coordinate with φ(x_ij − x_kj); greedy keep, update trial_i",
      "  Compute selection probabilities p_i from fitness",
      "  Onlooker phase: SN onlookers pick sources by roulette and apply the same move",
      "  Scout phase: abandon the source with trial_i > limit and re-initialise it",
      "  Memorise the best source",
      "return best source"
    ],
    "operators": ["Differential Vector", "Roulette Selection", "Coordinate Subspace Sampling", "Dormancy Restart", "Greedy Selection"],
    "strengths": [
      "Very few parameters (SN and limit) and a simple, robust update.",
      "Greedy one-coordinate moves make it strong on separable problems."
    ],
    "failureModes": [
      "Changing a single coordinate per move makes progress slow on rotated, non-separable problems.",
      "Exploitation is weak late in the run because the step φ(x_ij − x_kj) shrinks only as the colony converges."
    ],
    "reportedBenchmarks": "The paper compares ABC with a genetic algorithm, particle swarm optimization and a particle-swarm-inspired evolutionary algorithm on high-dimensional numerical benchmark functions.",
    "reference": {"authors": "Dervis Karaboga, Bahriye Basturk", "title": "A powerful and efficient algorithm for numerical function optimization: artificial bee colony (ABC) algorithm",
                  "journal": "Journal of Global Optimization", "year": 2007, "volume": "39", "issue": "3", "pages": "459–471", "doi": "10.1007/s10898-007-9149-x", "bibKey": "karaboga2007abc"}
  },
  {
    "id": "fa", "acronym": "FA", "name": "Firefly Algorithm", "year": 2009, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Firefly", "species": "Lampyridae (fireflies)",
    "habitat": "Humid meadows and forest edges at dusk", "simSupported": True, "complexity": "O(N² · D · T)",
    "tagline": "Every firefly is drawn to every brighter one with an attractiveness that fades with distance.",
    "summary": "FA treats each solution as a firefly whose brightness is its fitness. Dimmer fireflies move toward brighter ones with an attractiveness that decays exponentially with squared distance, plus a shrinking random walk, so the swarm can split into sub-swarms around several optima.",
    "biologicalInspiration": [
      "Fireflies produce rhythmic flashes by bioluminescence to attract mates and prey. Light intensity falls with distance from the source and is further absorbed by the air, so a firefly is attracted mainly to bright partners that are close.",
      "Yang abstracted this into three idealised rules: all fireflies are unisex and attract each other, attractiveness is proportional to brightness and decreases with distance, and brightness is set by the objective function."
    ],
    "bioMapping": [
      {"bio": "Flash brightness", "phase": "Fitness", "math": "Brighter = better objective value"},
      {"bio": "Light absorbed by the air", "phase": "Attractiveness decay", "math": "β = β₀ exp(−γ r²)"},
      {"bio": "Flying toward brighter partners", "phase": "Attraction move", "math": "x_i ← x_i + β(x_j − x_i) for every brighter x_j"},
      {"bio": "Erratic flight", "phase": "Random walk", "math": "α(rand − ½) with α shrinking over time"}
    ],
    "algorithmDescription": [
      "For every pair (i, j) with firefly j brighter than i, firefly i moves toward j by β₀ exp(−γ r_ij²) times their separation and takes a small random step. The absorption coefficient γ sets the scale: when γ → 0 every firefly sees every other and FA behaves like a swarm with one attractor; when γ → ∞ fireflies are blind and the search becomes a random walk.",
      "Because attraction is local, the population naturally divides into groups around different bright regions, which is why FA is often described as suited to multimodal problems. The random-walk amplitude α is reduced geometrically to move from exploration to refinement."
    ],
    "equations": [
      {"label": "Attractiveness", "tex": "\\beta(r) = \\beta_0 \\, e^{-\\gamma r^{2}}"},
      {"label": "Movement toward a brighter firefly", "tex": "x_i^{(t+1)} = x_i^{(t)} + \\beta_0 e^{-\\gamma r_{ij}^{2}} \\left(x_j^{(t)} - x_i^{(t)}\\right) + \\alpha \\left(\\text{rand} - \\tfrac{1}{2}\\right)"},
      {"label": "Random-walk reduction", "tex": "\\alpha^{(t)} = \\alpha_0 \\, \\delta^{t}, \\qquad 0 < \\delta < 1"}
    ],
    "variables": [
      {"sym": "\\beta_0", "desc": "Attractiveness at distance zero"},
      {"sym": "\\gamma", "desc": "Light absorption coefficient (sets the length scale of attraction)"},
      {"sym": "r_{ij}", "desc": "Euclidean distance between fireflies i and j"},
      {"sym": "\\alpha", "desc": "Random-walk amplitude, reduced over iterations"}
    ],
    "pseudocode": [
      "Initialise N fireflies; brightness I_i = f(x_i)",
      "for t = 1 to T do",
      "  for i = 1 to N do",
      "    for j = 1 to N do",
      "      if I_j is brighter than I_i: move x_i toward x_j with β₀exp(−γr²) plus α(rand − ½)",
      "  Evaluate the new positions; rank fireflies; reduce α",
      "return brightest firefly"
    ],
    "operators": ["Elite Attraction", "Fitter-Pool Targeting", "Adaptive Decay Radius"],
    "strengths": [
      "Distance-limited attraction lets the swarm hold several optima at once.",
      "Contains PSO-like and random-walk behaviours as limits of the single parameter γ."
    ],
    "failureModes": [
      "Pairwise interactions cost O(N²) per iteration.",
      "Performance depends strongly on γ relative to the scale of the search space; a poorly scaled γ makes it either a single-attractor swarm or a random walk."
    ],
    "reportedBenchmarks": "The paper compares the firefly algorithm with particle swarm optimization and a genetic algorithm on multimodal test functions.",
    "reference": {"authors": "Xin-She Yang", "title": "Firefly Algorithms for Multimodal Optimization", "journal": "Stochastic Algorithms: Foundations and Applications (SAGA 2009), Lecture Notes in Computer Science 5792",
                  "year": 2009, "volume": "5792", "issue": "", "pages": "169–178", "doi": "10.1007/978-3-642-04944-6_14", "bibKey": "yang2009fa"}
  },
  {
    "id": "mfo", "acronym": "MFO", "name": "Moth-Flame Optimization Algorithm", "year": 2015, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Lepidoptera", "species": "Nocturnal moths (Lepidoptera)",
    "habitat": "Night skies around artificial lights", "simSupported": True, "complexity": CX,
    "tagline": "Moths spiral logarithmically around a shrinking set of flames that store the best positions found.",
    "summary": "MFO is based on transverse orientation, the way moths keep a fixed angle to a distant light. Near an artificial light the same rule produces a spiral, which MFO uses as its search move: each moth spirals around an assigned flame, and the number of flames shrinks so the search contracts onto the best solutions.",
    "biologicalInspiration": [
      "Moths navigate at night by holding a constant angle to the Moon, which is so far away that this produces an almost straight path. An artificial light is close, so holding a constant angle to it bends the path into a spiral that ends at the light.",
      "Mirjalili used this spiral as the movement operator and separated the population into moths (the searching agents) and flames (the best positions found so far, which act as memory)."
    ],
    "bioMapping": [
      {"bio": "Moth in flight", "phase": "Search agent", "math": "Position M_i updated every iteration"},
      {"bio": "Artificial light source", "phase": "Flame", "math": "One of the best N positions found so far"},
      {"bio": "Spiral path around a light", "phase": "Logarithmic spiral", "math": "S(M_i, F_j) = D_i · exp(bt) · cos(2πt) + F_j"},
      {"bio": "Fewer lights to orbit", "phase": "Flame reduction", "math": "Number of flames decreases linearly from N to 1"}
    ],
    "algorithmDescription": [
      "At each iteration the moths and the previous flames are merged and sorted, and the best positions become the new flames. Moth i is assigned flame i (or the last remaining flame once the number of flames has dropped below i) and moves along a logarithmic spiral around it: the distance to the flame is multiplied by e^{bt} cos(2πt), where t is drawn from [r, 1] and r decreases linearly from −1 to −2.",
      "Values of t near 1 send the moth past the flame, values near r bring it close, so each move explores the interval between moth and flame and beyond it. The number of flames decreases linearly over the run, so late in the search all moths orbit only the best solution."
    ],
    "equations": [
      {"label": "Spiral flight", "tex": "M_i^{(t+1)} = D_i \\, e^{b \\tau} \\cos(2\\pi \\tau) + F_j, \\qquad D_i = \\lvert F_j - M_i \\rvert"},
      {"label": "Spiral parameter", "tex": "\\tau \\sim U(r, 1), \\qquad r = -1 - \\frac{t}{T}"},
      {"label": "Flame number", "tex": "n_F = \\operatorname{round}\\!\\left(N - t \\, \\frac{N - 1}{T}\\right)"}
    ],
    "variables": [
      {"sym": "M_i", "desc": "Position of moth i"},
      {"sym": "F_j", "desc": "Flame j (one of the best positions found)"},
      {"sym": "b", "desc": "Constant defining the shape of the logarithmic spiral"},
      {"sym": "\\tau", "desc": "Random spiral coordinate in [r, 1]"},
      {"sym": "n_F", "desc": "Number of flames in iteration t"}
    ],
    "pseudocode": [
      "Initialise N moths; evaluate; flames ← sorted moths",
      "for t = 1 to T do",
      "  n_F ← round(N − t(N − 1)/T); r ← −1 − t/T",
      "  for i = 1 to N do",
      "    j ← min(i, n_F); for each coordinate: τ ~ U(r, 1); M_i ← |F_j − M_i| e^{bτ} cos(2πτ) + F_j",
      "  Evaluate moths; flames ← best N of (flames ∪ moths)",
      "return best flame"
    ],
    "operators": ["Spiral Path", "Elite Attraction", "Elitist Merge Selection", "Population Reduction"],
    "strengths": [
      "Flames give an explicit elitist memory, so the best solutions are never lost.",
      "The spiral covers the space on both sides of each flame and needs only one shape constant b."
    ],
    "failureModes": [
      "Once the flame number reaches one, all moths orbit a single point, so the search can contract prematurely.",
      "Steps are proportional to the moth–flame distance; if every flame shares a coordinate clamped at a bound, that coordinate can no longer move."
    ],
    "reportedBenchmarks": "The paper evaluates MFO on 29 benchmark functions and seven real engineering problems, including marine propeller design, against other well-known nature-inspired algorithms.",
    "reference": {"authors": "Seyedali Mirjalili", "title": "Moth-flame optimization algorithm: A novel nature-inspired heuristic paradigm", "journal": "Knowledge-Based Systems",
                  "year": 2015, "volume": "89", "issue": "", "pages": "228–249", "doi": "10.1016/j.knosys.2015.07.006", "bibKey": "mirjalili2015mfo"}
  },
  {
    "id": "boa", "acronym": "BOA", "name": "Butterfly Optimization Algorithm", "year": 2019, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Lepidoptera", "species": "Vanessa cardui (painted lady) and other butterflies",
    "habitat": "Sunlit flower meadows", "simSupported": True, "complexity": CX,
    "tagline": "Fragrance-driven switching between a global move toward the best butterfly and a local random-pair move.",
    "summary": "BOA lets each butterfly emit a fragrance that grows with its fitness. With switch probability p a butterfly moves toward the best one (global search); otherwise it moves using two random butterflies (local search), with the step scaled by its own fragrance.",
    "biologicalInspiration": [
      "Butterflies locate nectar sources and mates largely by smell, using chemoreceptors on their antennae, legs and palps. A butterfly senses the fragrance of others and moves toward the strongest source it perceives; when it senses nothing in particular it wanders.",
      "Arora and Singh modelled the perceived fragrance as a power law of stimulus intensity, f = c I^a, and used it as the step size of each butterfly, with a fixed probability deciding between a guided global move and a random local move."
    ],
    "bioMapping": [
      {"bio": "Scent emitted by a butterfly", "phase": "Fragrance", "math": "f_i = c · I_iᵃ, with I linked to the objective value"},
      {"bio": "Flying toward the strongest scent", "phase": "Global search (probability p)", "math": "x_i + (r² g* − x_i) f_i"},
      {"bio": "Wandering among nearby flowers", "phase": "Local search (probability 1 − p)", "math": "x_i + (r² x_j − x_k) f_i"}
    ],
    "algorithmDescription": [
      "Each butterfly computes its fragrance from its stimulus intensity with sensory modality c and power exponent a. A uniform draw against the switch probability p (0.8 in the paper) decides the move: the global move steps toward r² times the best butterfly g*, the local move steps toward r² times a random butterfly j minus another random butterfly k.",
      "The sensory modality c is increased slightly every iteration. Because both moves aim at r²·g* or r²·x_j rather than at g* or x_j themselves, the search contracts toward the origin as well as toward good solutions, which matters on problems whose optimum is not at the origin."
    ],
    "equations": [
      {"label": "Fragrance", "tex": "f_i = c \\, I_i^{\\,a}"},
      {"label": "Global search", "tex": "x_i^{(t+1)} = x_i^{(t)} + \\left(r^{2} g^{*} - x_i^{(t)}\\right) f_i"},
      {"label": "Local search", "tex": "x_i^{(t+1)} = x_i^{(t)} + \\left(r^{2} x_j^{(t)} - x_k^{(t)}\\right) f_i"}
    ],
    "variables": [
      {"sym": "c", "desc": "Sensory modality (small constant, increased over iterations)"},
      {"sym": "a", "desc": "Power exponent of the fragrance law"},
      {"sym": "I_i", "desc": "Stimulus intensity of butterfly i (from its objective value)"},
      {"sym": "p", "desc": "Switch probability between global and local search"},
      {"sym": "g^{*}", "desc": "Best butterfly found so far"}
    ],
    "pseudocode": [
      "Initialise N butterflies; set c, a and switch probability p",
      "for t = 1 to T do",
      "  for each butterfly i: f_i ← c I_i^a",
      "  for each butterfly i do",
      "    r ~ U(0, 1)",
      "    if rand < p: x_i ← x_i + (r² g* − x_i) f_i else x_i ← x_i + (r² x_j − x_k) f_i",
      "    Evaluate; keep if better",
      "  Update g*; update c",
      "return g*"
    ],
    "operators": ["Elite Attraction", "Differential Vector", "Risk-Gated Switching", "Greedy Selection"],
    "strengths": [
      "Very simple update with one switch probability.",
      "The fragrance factor gives each butterfly a fitness-dependent step size."
    ],
    "failureModes": [
      "The r² factor pulls moves toward the origin, so performance drops on problems with shifted optima.",
      "Step sizes depend on the absolute objective value through c I^a, so results change when the objective is shifted or rescaled."
    ],
    "reportedBenchmarks": "The paper compares BOA with other metaheuristics on a set of benchmark functions and on classical engineering design problems.",
    "reference": {"authors": "Sankalap Arora, Satvir Singh", "title": "Butterfly optimization algorithm: a novel approach for global optimization", "journal": "Soft Computing",
                  "year": 2019, "volume": "23", "issue": "3", "pages": "715–734", "doi": "10.1007/s00500-018-3102-4", "bibKey": "arora2019boa"}
  },
  {
    "id": "da", "acronym": "DA", "name": "Dragonfly Algorithm", "year": 2016, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Odonata", "species": "Anisoptera (dragonflies)",
    "habitat": "Ponds, reed beds and open air over water", "simSupported": True, "complexity": "O(N² · D · T)",
    "tagline": "Static hunting swarms and migratory swarms blended through separation, alignment, cohesion, food and enemy terms.",
    "summary": "DA adapts Reynolds' flocking rules to optimization. Each dragonfly combines separation, alignment and cohesion with its neighbours, attraction to food (the best solution) and distraction from an enemy (the worst), and flies a Lévy step when it has no neighbours.",
    "biologicalInspiration": [
      "Dragonflies form two kinds of swarms. In static (feeding) swarms small groups fly back and forth over a small area hunting insects, with abrupt changes of direction. In dynamic (migratory) swarms many dragonflies fly together in one direction over long distances.",
      "Mirjalili mapped feeding swarms to exploration and migratory swarms to exploitation, and expressed both with the five classic swarm behaviours, whose weights change over the run so the swarm moves from scattered hunting to aligned travel."
    ],
    "bioMapping": [
      {"bio": "Avoiding collisions", "phase": "Separation S", "math": "−Σ (X − X_j) over neighbours"},
      {"bio": "Matching neighbours' velocity", "phase": "Alignment A", "math": "Mean step vector of neighbours"},
      {"bio": "Moving toward the group centre", "phase": "Cohesion C", "math": "Neighbour centroid − X"},
      {"bio": "Heading for prey", "phase": "Food attraction F", "math": "X⁺ − X (best solution)"},
      {"bio": "Fleeing a predator", "phase": "Enemy distraction E", "math": "X⁻ + X (worst solution)"}
    ],
    "algorithmDescription": [
      "Each dragonfly keeps a step vector ΔX. The new step is the weighted sum sS + aA + cC + fF + eE plus inertia w times the previous step, and the position is updated by adding it. Neighbours are dragonflies within a radius that grows over the run, so the swarm gradually behaves as one group.",
      "The behaviour weights are randomised every iteration and their envelope shrinks over time, shifting the balance from separation and wandering to cohesion and food attraction. A dragonfly with no neighbours performs a Lévy flight instead."
    ],
    "equations": [
      {"label": "Step vector", "tex": "\\Delta X^{(t+1)} = s S_i + a A_i + c C_i + f F_i + e E_i + w \\, \\Delta X^{(t)}"},
      {"label": "Behaviours", "tex": "S_i = -\\sum_{j} (X - X_j), \\quad A_i = \\frac{\\sum_j V_j}{N_n}, \\quad C_i = \\frac{\\sum_j X_j}{N_n} - X, \\quad F_i = X^{+} - X, \\quad E_i = X^{-} + X"},
      {"label": "Position update and isolated dragonflies", "tex": "X^{(t+1)} = \\begin{cases} X^{(t)} + \\Delta X^{(t+1)}, & N_n > 0 \\\\ X^{(t)} + \\text{Lévy}(d) \\times X^{(t)}, & N_n = 0 \\end{cases}"}
    ],
    "variables": [
      {"sym": "s, a, c, f, e", "desc": "Weights of separation, alignment, cohesion, food and enemy terms"},
      {"sym": "w", "desc": "Inertia weight, decreasing from 0.9 to 0.4"},
      {"sym": "N_n", "desc": "Number of neighbours within the current radius"},
      {"sym": "X^{+}, X^{-}", "desc": "Food source (best) and enemy (worst) positions"}
    ],
    "pseudocode": [
      "Initialise N dragonflies and step vectors ΔX",
      "for t = 1 to T do",
      "  Update food X⁺ (best) and enemy X⁻ (worst); update w, s, a, c, f, e and the neighbourhood radius",
      "  for each dragonfly i do",
      "    Compute S, A, C, F, E from neighbours within the radius",
      "    if it has neighbours: ΔX ← sS + aA + cC + fF + eE + wΔX; X ← X + ΔX",
      "    else: X ← X + Lévy(d) × X",
      "  Clamp to bounds; evaluate",
      "return X⁺"
    ],
    "operators": ["Centroid Guidance", "Elite Attraction", "Lévy Flight", "Adaptive Decay Radius"],
    "strengths": [
      "Rich swarm dynamics with explicit attraction to the best and repulsion from the worst solution.",
      "The same framework was given binary and multi-objective versions in the original paper."
    ],
    "failureModes": [
      "Neighbourhood computation costs O(N²) per iteration and many weights must be scheduled.",
      "The Lévy step X + Lévy × X is proportional to the position itself, which biases isolated dragonflies relative to the origin."
    ],
    "reportedBenchmarks": "The paper proposes single-objective, binary and multi-objective versions and tests them on benchmark functions and on a submarine propeller design problem.",
    "reference": {"authors": "Seyedali Mirjalili", "title": "Dragonfly algorithm: a new meta-heuristic optimization technique for solving single-objective, discrete, and multi-objective problems",
                  "journal": "Neural Computing and Applications", "year": 2016, "volume": "27", "issue": "4", "pages": "1053–1073", "doi": "10.1007/s00521-015-1920-1", "bibKey": "mirjalili2016da"}
  },
  {
    "id": "alo", "acronym": "ALO", "name": "Ant Lion Optimizer", "year": 2015, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Odonata", "species": "Myrmeleontidae larvae (antlions)",
    "habitat": "Dry sandy soil with conical pit traps", "simSupported": True, "complexity": "O(N · D · L · T)",
    "tagline": "Ants random-walk inside shrinking traps around a roulette-chosen antlion and the elite antlion.",
    "summary": "ALO models the pit traps of antlion larvae. Ants perform bounded random walks around an antlion chosen by roulette and around the elite antlion, the walks shrink as the trap's walls tighten, and an antlion that catches a fitter ant moves to its position.",
    "biologicalInspiration": [
      "Antlion larvae dig cone-shaped pits in loose sand and wait buried at the bottom. An ant that wanders into the pit slides toward the centre; when it tries to climb out, the larva throws sand at it so that it slides down further, and then catches it.",
      "Mirjalili represented ants as the searching agents and antlions as stored good solutions. Random walks model wandering ants, roulette selection models how larger traps catch more ants, and a shrinking random-walk range models the ant sliding into the pit."
    ],
    "bioMapping": [
      {"bio": "Wandering ant", "phase": "Random walk", "math": "Cumulative sum of ±1 steps, rescaled into the current bounds"},
      {"bio": "Larger pits catch more ants", "phase": "Roulette selection", "math": "Antlion chosen with fitness-proportional probability"},
      {"bio": "Sand thrown at a climbing ant", "phase": "Shrinking boundaries", "math": "Walk bounds divided by I = 10^w t/T"},
      {"bio": "Catching prey and rebuilding the pit", "phase": "Elitism", "math": "Antlion replaced by a fitter ant; best antlion kept as elite"}
    ],
    "algorithmDescription": [
      "Each ant's new position is the average of two random walks: one around an antlion selected by roulette and one around the elite (best) antlion. A walk is the cumulative sum of random ±1 steps, min–max normalised into an interval centred on the antlion whose half-width is the search range divided by a ratio I.",
      "I grows in steps as the run proceeds (I = 10^w t/T with w increasing from 2 to 6 at fixed fractions of the run), so the walks shrink quickly and the ants converge onto the antlions. After evaluation, the ants and antlions are pooled and the best become the new antlions."
    ],
    "equations": [
      {"label": "Random walk", "tex": "X(t) = \\left[0,\\ \\operatorname{cumsum}\\left(2 r(t_1) - 1\\right),\\ \\dots,\\ \\operatorname{cumsum}\\left(2 r(t_n) - 1\\right)\\right]"},
      {"label": "Normalisation into the trap", "tex": "X_i^{t} = \\frac{\\left(X_i^{t} - a_i\\right)\\left(d_i^{t} - c_i^{t}\\right)}{b_i - a_i} + c_i^{t}"},
      {"label": "Shrinking bounds", "tex": "c^{t} = \\frac{c^{t}}{I}, \\qquad d^{t} = \\frac{d^{t}}{I}, \\qquad I = 10^{w} \\frac{t}{T}"},
      {"label": "Ant position", "tex": "\\text{Ant}_i^{t} = \\frac{R_A^{t} + R_E^{t}}{2}"}
    ],
    "variables": [
      {"sym": "a_i, b_i", "desc": "Minimum and maximum of the random walk in coordinate i"},
      {"sym": "c_i^{t}, d_i^{t}", "desc": "Lower and upper bounds of the walk around the selected antlion"},
      {"sym": "I", "desc": "Shrinking ratio; w = 2, 3, 4, 5, 6 at t > 0.1T, 0.5T, 0.75T, 0.9T, 0.95T"},
      {"sym": "R_A, R_E", "desc": "Random walks around the roulette-selected antlion and the elite"}
    ],
    "pseudocode": [
      "Initialise N ants and N antlions; evaluate; elite ← best antlion",
      "for t = 1 to T do",
      "  for each ant i do",
      "    Select an antlion by roulette; update c, d using I",
      "    R_A ← normalised random walk around the selected antlion; R_E ← walk around the elite",
      "    Ant_i ← (R_A + R_E)/2",
      "  Evaluate ants; antlions ← best N of (antlions ∪ ants); update elite",
      "return elite"
    ],
    "operators": ["Brownian Motion", "Roulette Selection", "Elite Attraction", "Shrinking Local Box", "Elitist Merge Selection"],
    "strengths": [
      "Random walks give a smooth, gradually contracting exploration around good solutions.",
      "Elitism keeps the best solution throughout the run."
    ],
    "failureModes": [
      "Generating full random walks for every ant and coordinate is expensive (O(N · D · walk length) per iteration).",
      "The stepwise schedule for I makes convergence speed depend on fixed fractions of the run rather than on progress."
    ],
    "reportedBenchmarks": "The paper evaluates ALO on mathematical benchmark functions, constrained engineering design problems and ship propeller shape optimization.",
    "reference": {"authors": "Seyedali Mirjalili", "title": "The Ant Lion Optimizer", "journal": "Advances in Engineering Software",
                  "year": 2015, "volume": "83", "issue": "", "pages": "80–98", "doi": "10.1016/j.advengsoft.2015.01.010", "bibKey": "mirjalili2015alo"}
  },
  {
    "id": "goa", "acronym": "GOA", "name": "Grasshopper Optimisation Algorithm", "year": 2017, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Orthoptera", "species": "Caelifera (grasshoppers and locusts)",
    "habitat": "Grasslands and crop fields", "simSupported": True, "complexity": "O(N² · D · T)",
    "tagline": "Social repulsion and attraction between grasshoppers, shrunk by a decreasing comfort zone, around the best target.",
    "summary": "GOA models grasshopper swarms through a social force that repels nearby individuals and attracts distant ones. The sum of these forces is scaled by a coefficient c that shrinks over time and added to the best position found, so the swarm settles onto the target.",
    "biologicalInspiration": [
      "Grasshopper nymphs move slowly in small steps, while adults form swarms that travel long distances in abrupt jumps. Within a swarm individuals keep a comfort distance: too close and they repel, farther away they attract each other.",
      "Saremi, Mirjalili and Lewis expressed this as a social force function s(r) and added a decreasing comfort-zone coefficient so that the swarm first spreads and then converges on the target, taken to be the best solution."
    ],
    "bioMapping": [
      {"bio": "Repulsion at close range, attraction farther away", "phase": "Social force", "math": "s(r) = f · exp(−r/l) − exp(−r)"},
      {"bio": "Shrinking comfort zone", "phase": "Coefficient c", "math": "c decreases linearly from c_max to c_min"},
      {"bio": "Swarm heading for food", "phase": "Target attraction", "math": "Position anchored at the best solution T_d"}
    ],
    "algorithmDescription": [
      "For every grasshopper the algorithm sums, over all others, the social force s of their (normalised) distance in the direction of the other grasshopper, scaled by half the search range and by c. The new position is c times this sum plus the best position found so far, so the update is centred on the target.",
      "Because c shrinks both the comfort zone and the overall step, the swarm moves from exploration to exploitation automatically. The update does not use the grasshopper's previous position directly, which distinguishes GOA from most swarm methods."
    ],
    "equations": [
      {"label": "Social force", "tex": "s(r) = f \\, e^{-r/l} - e^{-r}"},
      {"label": "Position update", "tex": "X_i^{d} = c \\left( \\sum_{j \\neq i} c \\, \\frac{ub_d - lb_d}{2} \\, s\\!\\left(\\lvert x_j^{d} - x_i^{d} \\rvert\\right) \\frac{x_j - x_i}{d_{ij}} \\right) + \\hat{T}_d"},
      {"label": "Comfort-zone coefficient", "tex": "c = c_{\\max} - t \\, \\frac{c_{\\max} - c_{\\min}}{T}"}
    ],
    "variables": [
      {"sym": "f, l", "desc": "Attraction intensity and attractive length scale (0.5 and 1.5)"},
      {"sym": "d_{ij}", "desc": "Distance between grasshoppers i and j"},
      {"sym": "c", "desc": "Decreasing coefficient (c_max = 1, c_min = 0.00001)"},
      {"sym": "\\hat{T}_d", "desc": "Coordinate d of the best solution found (the target)"}
    ],
    "pseudocode": [
      "Initialise N grasshoppers; evaluate; target ← best",
      "for t = 1 to T do",
      "  c ← c_max − t (c_max − c_min)/T",
      "  for each grasshopper i do",
      "    Normalise distances between grasshoppers",
      "    X_i ← c · Σ_j c (ub − lb)/2 · s(d_ij) (x_j − x_i)/d_ij + target",
      "  Clamp; evaluate; update target",
      "return target"
    ],
    "operators": ["Elite Attraction", "Centroid Guidance", "Adaptive Decay Radius"],
    "strengths": [
      "All individuals interact, so the swarm explores broadly early and contracts smoothly.",
      "Only c needs a schedule; f and l are fixed."
    ],
    "failureModes": [
      "O(N²) pairwise forces per iteration.",
      "Positions are re-centred on the target every iteration, so the search can collapse onto the current best if it is a local optimum."
    ],
    "reportedBenchmarks": "The paper tests GOA on benchmark functions, including composite CEC functions, and on structural design problems.",
    "reference": {"authors": "Shahrzad Saremi, Seyedali Mirjalili, Andrew Lewis", "title": "Grasshopper Optimisation Algorithm: Theory and application", "journal": "Advances in Engineering Software",
                  "year": 2017, "volume": "105", "issue": "", "pages": "30–47", "doi": "10.1016/j.advengsoft.2017.01.004", "bibKey": "saremi2017goa"}
  }
]
