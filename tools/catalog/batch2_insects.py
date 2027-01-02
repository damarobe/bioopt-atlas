"""Batch 2 of the classic insect-inspired algorithms (DOIs verified against Crossref; BAS against arXiv)."""

FAMILY = "Insects & Arachnids"
CX = "O(N · D · T)"

ENTRIES = [
  {
    "id": "sso", "acronym": "SSO", "name": "Social Spider Optimization", "year": 2013, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Spider", "species": "Anelosimus eximius and other colonial spiders",
    "habitat": "Communal webs in tropical forest understorey", "simSupported": True, "complexity": "O(N² · D · T)",
    "tagline": "Female and male spiders exchange information through web vibrations that fade with distance, and dominant males mate.",
    "summary": "SSO splits the population into females and males that follow different rules. Every spider feels vibrations from others whose strength grows with their weight (fitness) and fades with distance; females are attracted to or repelled from the nearest heavier spider and the best one, dominant males seek the nearest female, weaker males move to the weighted male centre, and mating produces offspring that can replace the worst spider.",
    "biologicalInspiration": [
      "A few spider species live in colonies of many individuals that share one large web. The colony is strongly female-biased, and individuals communicate through vibrations transmitted along the silk: a vibration's strength depends on the size of the spider that produced it and how far it travelled.",
      "Cuevas and co-authors turned these features into an optimizer with explicit sexes. Females make up most of the colony and move by attraction or repulsion; males are divided into dominant and non-dominant ones, and only dominant males mate, inside a fixed mating radius."
    ],
    "bioMapping": [
      {"bio": "Spider size", "phase": "Weight", "math": "w_i = (f_worst − f_i)/(f_worst − f_best)"},
      {"bio": "Vibrations through the web", "phase": "Information exchange", "math": "Vib_ij = w_j exp(−d_ij²)"},
      {"bio": "Female-biased colony", "phase": "Population split", "math": "N_f = ⌊(0.9 − 0.25 rand) N⌋ females"},
      {"bio": "Female cooperation", "phase": "Female move", "math": "± α Vibc (s_c − f_i) ± β Vibb (s_b − f_i) + δ(rand − ½)"},
      {"bio": "Dominant and weak males", "phase": "Male move", "math": "Dominant: toward nearest female; others: toward weighted male mean"},
      {"bio": "Mating", "phase": "Offspring", "math": "Roulette recombination inside radius r = Σ(ub − lb)/(2D)"}
    ],
    "algorithmDescription": [
      "Each spider's weight is its normalised fitness. Female i moves using two vibrations, from the nearest spider heavier than itself (s_c) and from the best spider (s_b); with probability PF the move is an attraction and otherwise a repulsion, plus a small random term.",
      "Males above the median male weight are dominant: they move toward the nearest female, weighted by her vibration. The others move toward the weighted mean of the males. Every dominant male then mates with the females inside the mating radius; each offspring coordinate is copied from one member of that group by weight roulette, and the offspring replaces the worst spider if it is better.",
      "In the atlas engine, squared distances in the vibration formula are divided by the squared box diagonal and multiplied by 25, so vibrations stay informative across dimensions and search ranges; the original exp(−d²) is written for raw distances."
    ],
    "equations": [
      {"label": "Weight", "tex": "w_i = \\frac{f_{\\text{worst}} - f(s_i)}{f_{\\text{worst}} - f_{\\text{best}}}"},
      {"label": "Vibration", "tex": "\\text{Vib}_{i,j} = w_j \\, e^{-d_{i,j}^{2}}"},
      {"label": "Female move", "tex": "f_i^{k+1} = f_i^{k} \\pm \\alpha \\, \\text{Vib}c_i \\,(s_c - f_i^{k}) \\pm \\beta \\, \\text{Vib}b_i \\,(s_b - f_i^{k}) + \\delta\\left(\\text{rand} - \\tfrac12\\right)"},
      {"label": "Male move", "tex": "m_i^{k+1} = \\begin{cases} m_i^{k} + \\alpha \\, \\text{Vib}f_i \\,(s_f - m_i^{k}) + \\delta(\\text{rand} - \\tfrac12), & w_{N_f+i} > w_{\\text{median}} \\\\ m_i^{k} + \\alpha\\left(\\frac{\\sum_h m_h w_{N_f+h}}{\\sum_h w_{N_f+h}} - m_i^{k}\\right), & \\text{otherwise} \\end{cases}"}
    ],
    "variables": [
      {"sym": "N_f, N_m", "desc": "Numbers of females and males"},
      {"sym": "s_c, s_b, s_f", "desc": "Nearest heavier spider, best spider, nearest female"},
      {"sym": "\\alpha, \\beta, \\delta", "desc": "Uniform random numbers in [0, 1]"},
      {"sym": "PF", "desc": "Probability that a female move is an attraction (0.7)"},
      {"sym": "r", "desc": "Mating radius Σ(ub − lb)/(2D)"}
    ],
    "pseudocode": [
      "Initialise N_f females and N_m males; evaluate; compute weights",
      "for t = 1 to T do",
      "  for each female: attraction (prob. PF) or repulsion using Vibc and Vibb",
      "  for each male: dominant → toward nearest female; else → toward weighted male mean",
      "  for each dominant male: mate with females within r; offspring by weight roulette",
      "    replace the worst spider if the offspring is better",
      "  recompute weights",
      "return best spider"
    ],
    "operators": ["Multi-Population", "Elite Attraction", "Centroid Guidance", "Roulette Selection", "Binomial Crossover Mask"],
    "strengths": [
      "Separate female and male rules give two different search behaviours in one population.",
      "Mating adds recombination, and the female repulsion branch adds diversity."
    ],
    "failureModes": [
      "Vibrations decay as exp(−d²) with raw distances, so for wide search ranges they are almost zero unless distances are rescaled.",
      "Nearest-neighbour and mating searches cost O(N²) per iteration."
    ],
    "reportedBenchmarks": "The paper compares SSO with particle swarm optimization and artificial bee colony on a set of benchmark functions.",
    "reference": {"authors": "Erik Cuevas, Miguel Cienfuegos, Daniel Zaldívar, Marco Pérez-Cisneros", "title": "A swarm optimization algorithm inspired in the behavior of the social-spider",
                  "journal": "Expert Systems with Applications", "year": 2013, "volume": "40", "issue": "16", "pages": "6374–6384", "doi": "10.1016/j.eswa.2013.05.041", "bibKey": "cuevas2013sso"}
  },
  {
    "id": "bwo", "acronym": "BWO", "name": "Black Widow Optimization Algorithm", "year": 2020, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Spider", "species": "Latrodectus (black widow spiders)",
    "habitat": "Sheltered irregular cobwebs in dry crevices and wood piles", "simSupported": True, "complexity": "O(N · D² · T)",
    "tagline": "Pairs procreate a brood, the father and the weaker siblings are cannibalised, and a few widows mutate.",
    "summary": "BWO is an evolutionary algorithm built on the mating behaviour of black widow spiders. The best part of the population is paired; each pair produces many offspring by arithmetic crossover; sexual and sibling cannibalism keep only the fittest of each brood; and swap mutation adds a few variants before the next generation is selected.",
    "biologicalInspiration": [
      "Black widow females are known for sometimes eating the male during or after mating. Their egg sacs hatch many spiderlings, which can eat their siblings while still on the mother's web, so only the strongest survive.",
      "Hayyolalam and Pourhaji Kazem used these two forms of cannibalism as selection steps in a genetic-algorithm-like loop, which they argue speeds convergence by discarding weak solutions early."
    ],
    "bioMapping": [
      {"bio": "Mating pair", "phase": "Procreation", "math": "Pairs from the best PP·N widows; D/2 crossover pairs each"},
      {"bio": "Female eats the male", "phase": "Sexual cannibalism", "math": "The weaker parent is discarded"},
      {"bio": "Spiderlings eat siblings", "phase": "Sibling cannibalism", "math": "Keep the best (1 − CR) fraction of the brood"},
      {"bio": "Genetic variation", "phase": "Mutation", "math": "PM·N widows with two coordinates swapped"}
    ],
    "algorithmDescription": [
      "The population is sorted and the best fraction PP is paired at random. For each pair, D/2 offspring pairs are created with y1 = αx1 + (1 − α)x2 and y2 = αx2 + (1 − α)x1, where α is a random vector. The father is removed, and the brood plus mother is sorted so that only the best fraction (1 − CR) survives.",
      "Separately, PM·N widows are mutated by exchanging two randomly chosen coordinates. The survivors and the mutants form the new population, from which the best N continue. The atlas uses the paper's PP = 0.6, CR = 0.44 and PM = 0.4."
    ],
    "equations": [
      {"label": "Procreation", "tex": "y_1 = \\alpha \\odot x_1 + (1 - \\alpha) \\odot x_2, \\qquad y_2 = \\alpha \\odot x_2 + (1 - \\alpha) \\odot x_1, \\qquad \\alpha \\sim U(0,1)^D"},
      {"label": "Survivors", "tex": "n_{\\text{keep}} = \\left\\lceil (1 - CR) \\, n_{\\text{brood}} \\right\\rceil, \\qquad n_r = PP \\cdot N, \\quad n_m = PM \\cdot N"},
      {"label": "Mutation", "tex": "x' = x \\text{ with } x_a \\leftrightarrow x_b, \\quad a \\neq b \\text{ random}"}
    ],
    "variables": [
      {"sym": "PP", "desc": "Procreating rate (0.6)"},
      {"sym": "CR", "desc": "Cannibalism rate (0.44)"},
      {"sym": "PM", "desc": "Mutation rate (0.4)"},
      {"sym": "\\alpha", "desc": "Random crossover vector"}
    ],
    "pseudocode": [
      "Initialise N widows; evaluate",
      "for t = 1 to T do",
      "  Select the best n_r = PP·N widows; pair them at random",
      "  for each pair: create D/2 pairs of children by arithmetic crossover",
      "    discard the father; keep the best (1 − CR) of brood ∪ mother",
      "  Mutate n_m widows by swapping two coordinates",
      "  New population ← best N of survivors ∪ mutants",
      "return best widow"
    ],
    "operators": ["Arithmetic Crossover", "Population Reduction", "Elitist Merge Selection", "Swap Mutation"],
    "strengths": [
      "Strong selection pressure from the two cannibalism steps gives fast early convergence.",
      "Few, interpretable parameters."
    ],
    "failureModes": [
      "Arithmetic crossover only produces points between parents and swapping only reorders values, so the population cannot leave the region spanned by its members once diversity is lost.",
      "The brood size grows with D, so each generation costs O(N·D) evaluations."
    ],
    "reportedBenchmarks": "The paper tests BWO on 51 benchmark functions and on three engineering design problems against several well-known metaheuristics.",
    "reference": {"authors": "Vahideh Hayyolalam, Ali Asghar Pourhaji Kazem", "title": "Black Widow Optimization Algorithm: A novel meta-heuristic approach for solving engineering optimization problems",
                  "journal": "Engineering Applications of Artificial Intelligence", "year": 2020, "volume": "87", "issue": "", "pages": "103249", "doi": "10.1016/j.engappai.2019.103249", "bibKey": "hayyolalam2020bwo"}
  },
  {
    "id": "foa", "acronym": "FOA", "name": "Fruit Fly Optimization Algorithm", "year": 2012, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Fly", "species": "Drosophila (fruit flies)",
    "habitat": "Orchards and ripening fruit", "simSupported": True, "complexity": CX,
    "tagline": "Flies scatter around the swarm by smell, then the whole swarm flies to the best-smelling position by sight.",
    "summary": "FOA keeps one swarm location. Each iteration every fly takes a random flight around it (osphresis, the sense of smell); if the best fly smells better than the swarm's record, the swarm flies to that fly's position (vision).",
    "biologicalInspiration": [
      "Fruit flies find food mainly by smell, which works over long distances, and then by sight once close. A swarm spreads out around its current location, sniffs, and then converges on the most promising scent.",
      "Pan formulated this as a two-phase loop with one swarm position: a random smell-based search by each fly and a vision-based move of the whole swarm to the best result."
    ],
    "bioMapping": [
      {"bio": "Swarm location", "phase": "Centre of search", "math": "(X_axis, Y_axis)"},
      {"bio": "Smell-based scattering", "phase": "Osphresis search", "math": "X_i = X_axis + RandomValue"},
      {"bio": "Flying to the food by sight", "phase": "Vision update", "math": "Swarm moves to the best fly if it improved"}
    ],
    "algorithmDescription": [
      "In the original formulation each fly's position is converted to a distance from the origin, Dist = √(X² + Y²), and the decision variable is the smell concentration judgement S = 1/Dist. The best smell (objective) among the flies is compared with the swarm's record and, if better, the swarm moves to that fly.",
      "The atlas follows the widely used direct-coordinate form for multi-dimensional problems: each fly samples x_i = swarm + L(2·rand − 1) in every coordinate with a fixed flight range L (5 % of the search span here), and the decision variables are the coordinates themselves."
    ],
    "equations": [
      {"label": "Osphresis (smell) search", "tex": "X_i = X_{\\text{axis}} + \\text{RandomValue}, \\qquad Y_i = Y_{\\text{axis}} + \\text{RandomValue}"},
      {"label": "Smell concentration judgement (original)", "tex": "\\text{Dist}_i = \\sqrt{X_i^{2} + Y_i^{2}}, \\qquad S_i = \\frac{1}{\\text{Dist}_i}, \\qquad \\text{Smell}_i = f(S_i)"},
      {"label": "Vision", "tex": "\\text{if } \\min_i \\text{Smell}_i < \\text{Smellbest}: \\; (X_{\\text{axis}}, Y_{\\text{axis}}) \\leftarrow (X_{i^*}, Y_{i^*})"}
    ],
    "variables": [
      {"sym": "X_{axis}, Y_{axis}", "desc": "Swarm location"},
      {"sym": "\\text{RandomValue}", "desc": "Random flight within a fixed range"},
      {"sym": "S_i", "desc": "Smell concentration judgement value (original 1/Dist form)"}
    ],
    "pseudocode": [
      "Initialise the swarm location at random",
      "for t = 1 to T do",
      "  for each fly i: random flight around the swarm location",
      "  evaluate the smell of every fly",
      "  if the best fly beats the record: move the swarm there",
      "return the swarm location"
    ],
    "operators": ["Shrinking Local Box", "Elite Attraction", "Greedy Selection"],
    "strengths": [
      "Very simple, with essentially one parameter (the flight range).",
      "Low cost per iteration."
    ],
    "failureModes": [
      "With S = 1/Dist the original decision variable cannot be zero or negative, which restricts the problems it can represent.",
      "A fixed flight range limits final precision and slows escape from wide basins."
    ],
    "reportedBenchmarks": "The paper applies FOA to tuning a general regression neural network for a financial distress model, as a worked example.",
    "reference": {"authors": "Wen-Tsao Pan", "title": "A new Fruit Fly Optimization Algorithm: Taking the financial distress model as an example", "journal": "Knowledge-Based Systems",
                  "year": 2012, "volume": "26", "issue": "", "pages": "69–74", "doi": "10.1016/j.knosys.2011.07.001", "bibKey": "pan2012foa"}
  },
  {
    "id": "dfo", "acronym": "DFO", "name": "Dispersive Flies Optimisation", "year": 2014, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Fly", "species": "Swarming flies (Diptera)",
    "habitat": "Swarms hovering over food and water", "simSupported": True, "complexity": CX,
    "tagline": "Each fly moves around its best ring neighbour toward the swarm best, and rare disturbances scatter it.",
    "summary": "DFO is a minimalist swarm. Each fly updates each coordinate from its better ring neighbour plus a random fraction of the vector from itself to the swarm's best fly; with a small probability Δ a coordinate is reset at random, mimicking a swarm dispersing when disturbed.",
    "biologicalInspiration": [
      "Flies swarm over food sources and disperse when a threat appears, then re-form. The swarm's position is held by the attraction of individuals to each other and to the food, and the occasional disturbance prevents the swarm from settling permanently.",
      "Al-Rifaie modelled this with a ring topology, a single attraction term and one disturbance threshold, aiming for a swarm with as few parameters as possible."
    ],
    "bioMapping": [
      {"bio": "Neighbouring flies", "phase": "Ring topology", "math": "Best of the left and right neighbours, x_n"},
      {"bio": "Food source", "phase": "Swarm best", "math": "x_s"},
      {"bio": "Disturbance", "phase": "Dispersal", "math": "With probability Δ, x_id ← U(lb_d, ub_d)"}
    ],
    "algorithmDescription": [
      "Flies are arranged on a ring. For fly i, the better of its two ring neighbours is x_n; each coordinate becomes x_nd + U(0,1)(x_sd − x_id), where x_s is the best fly in the swarm. The best fly itself is not updated (elitism).",
      "Each coordinate is reset uniformly in the search range with probability Δ = 0.001. Moves are unconditional, so diversity comes from the ring and the disturbance."
    ],
    "equations": [
      {"label": "Update", "tex": "x_{id}^{t+1} = x_{i_n d}^{t} + U(0,1)\\left(x_{sd}^{t} - x_{id}^{t}\\right)"},
      {"label": "Disturbance", "tex": "\\text{if } U(0,1) < \\Delta: \\; x_{id}^{t+1} \\sim U(lb_d, ub_d), \\qquad \\Delta = 0.001"}
    ],
    "variables": [
      {"sym": "x_{i_n}", "desc": "Best of fly i's left and right ring neighbours"},
      {"sym": "x_s", "desc": "Best fly in the swarm"},
      {"sym": "\\Delta", "desc": "Disturbance threshold"}
    ],
    "pseudocode": [
      "Initialise N flies; evaluate",
      "for t = 1 to T do",
      "  find the swarm best x_s",
      "  for each fly i ≠ s:",
      "    x_n ← better ring neighbour of i",
      "    for each coordinate: reset with probability Δ, else x_nd + U(0,1)(x_sd − x_id)",
      "  evaluate",
      "return x_s"
    ],
    "operators": ["Ring Topology", "Elite Attraction", "Dormancy Restart"],
    "strengths": [
      "Only one parameter besides the population size.",
      "Ring neighbourhoods slow down the spread of information and help keep diversity."
    ],
    "failureModes": [
      "The disturbance acts per coordinate and is rare, so escape from a deep local basin is slow.",
      "Unconditional moves can lose good positions of individual flies (only the swarm best is protected)."
    ],
    "reportedBenchmarks": "The paper compares DFO with standard particle swarm optimization and differential evolution on a set of benchmark functions.",
    "reference": {"authors": "Mohammad Majid al-Rifaie", "title": "Dispersive Flies Optimisation", "journal": "Annals of Computer Science and Information Systems (Proceedings of FedCSIS 2014)",
                  "year": 2014, "volume": "2", "issue": "", "pages": "529–538", "doi": "10.15439/2014F142", "bibKey": "alrifaie2014dfo"}
  },
  {
    "id": "mbo", "acronym": "MBO", "name": "Monarch Butterfly Optimization", "year": 2019, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Lepidoptera", "species": "Danaus plexippus (monarch butterfly)",
    "habitat": "Migration between North American breeding grounds and Mexican overwintering forests", "simSupported": True, "complexity": CX,
    "tagline": "Two lands exchange coordinates by migration, and adjusting butterflies copy the best or take a shrinking Lévy step.",
    "summary": "MBO divides the population into Land 1 and Land 2. The migration operator builds each Land-1 butterfly coordinate by coordinate from random butterflies of either land; the butterfly adjusting operator moves each Land-2 butterfly toward the best or a random Land-2 butterfly, with a Lévy step whose weight shrinks as 1/t². Elitism keeps the best butterflies.",
    "biologicalInspiration": [
      "Eastern North American monarch butterflies migrate thousands of kilometres each year between breeding areas and overwintering sites in Mexico, over several generations. Individuals in each region produce offspring that may continue the migration.",
      "Wang, Deb and Cui idealised this as two lands whose sizes follow the share of the year the butterflies spend in each place; offspring are created by migration between the lands and by an adjusting flight."
    ],
    "bioMapping": [
      {"bio": "Breeding grounds and overwintering sites", "phase": "Land 1 and Land 2", "math": "Shares p = 5/12 and 1 − p of the sorted population"},
      {"bio": "Migration over generations", "phase": "Migration operator", "math": "Coordinate from a Land-1 butterfly if r ≤ p, else from Land 2"},
      {"bio": "Local flight", "phase": "Butterfly adjusting operator", "math": "Copy the best (prob. p), else a random Land-2 butterfly plus α(dx − 0.5)"}
    ],
    "algorithmDescription": [
      "For each coordinate of a Land-1 butterfly, r = rand × peri with peri = 1.2; if r ≤ p the coordinate is copied from a random Land-1 butterfly, otherwise from a random Land-2 butterfly.",
      "For each coordinate of a Land-2 butterfly, with probability p it is copied from the best butterfly; otherwise from a random Land-2 butterfly, and if a further random number exceeds the adjusting rate BAR it receives α(dx − 0.5), where dx is a Lévy step and α = S_max/t². The best butterflies of the previous generation replace the worst of the new one."
    ],
    "equations": [
      {"label": "Migration operator", "tex": "x_{i,k}^{t+1} = \\begin{cases} x_{r_1,k}^{t}, & r = \\text{rand} \\cdot peri \\le p \\\\ x_{r_2,k}^{t}, & \\text{otherwise} \\end{cases}"},
      {"label": "Butterfly adjusting operator", "tex": "x_{j,k}^{t+1} = \\begin{cases} x_{\\text{best},k}^{t}, & \\text{rand} \\le p \\\\ x_{r_3,k}^{t} \\; [+\\, \\alpha (dx_k - 0.5) \\text{ if rand} > BAR], & \\text{otherwise} \\end{cases}"},
      {"label": "Step weight", "tex": "\\alpha = \\frac{S_{\\max}}{t^{2}}, \\qquad dx = \\text{Lévy}(x_j^{t})"}
    ],
    "variables": [
      {"sym": "p", "desc": "Share of Land 1 and migration ratio (5/12)"},
      {"sym": "peri", "desc": "Migration period (1.2)"},
      {"sym": "BAR", "desc": "Butterfly adjusting rate (5/12)"},
      {"sym": "S_{\\max}", "desc": "Maximum walk step (1.0)"}
    ],
    "pseudocode": [
      "Initialise N butterflies; evaluate",
      "for t = 1 to T do",
      "  sort; split into Land 1 (⌈pN⌉ best) and Land 2",
      "  Land 1: migration operator, coordinate by coordinate",
      "  Land 2: butterfly adjusting operator with Lévy step weight S_max/t²",
      "  evaluate; replace the worst with the elite of the previous generation",
      "return best butterfly"
    ],
    "operators": ["Multi-Population", "Coordinate Subspace Sampling", "Elite Attraction", "Lévy Flight"],
    "strengths": [
      "Simple operators and fixed parameters; cheap per iteration.",
      "Copying coordinates from the best butterfly gives fast early progress."
    ],
    "failureModes": [
      "Once α = S_max/t² has decayed, both operators only copy existing coordinate values, so the population cannot create values it does not already hold; this is especially limiting when the optimum is shifted.",
      "There is no greedy acceptance apart from the small elite set."
    ],
    "reportedBenchmarks": "The paper compares MBO with five other metaheuristics on thirty-eight benchmark functions.",
    "reference": {"authors": "Gai-Ge Wang, Suash Deb, Zhihua Cui", "title": "Monarch butterfly optimization", "journal": "Neural Computing and Applications",
                  "year": 2019, "volume": "31", "issue": "7", "pages": "1995–2014", "doi": "10.1007/s00521-015-1923-y", "bibKey": "wang2019mbo"}
  },
  {
    "id": "bas", "acronym": "BAS", "name": "Beetle Antennae Search Algorithm", "year": 2017, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Beetle", "species": "Longhorn beetles (Cerambycidae)",
    "habitat": "Woodland, foraging by scent", "simSupported": True, "complexity": "O(D · T) per beetle",
    "tagline": "A single beetle compares the smell at its two antennae and steps toward the stronger side.",
    "summary": "BAS is a single-agent method. At each step the beetle picks a random direction, evaluates the objective at its right and left antenna tips, and moves a step in the direction of the better antenna; antenna length and step size both shrink geometrically.",
    "biologicalInspiration": [
      "Longhorn beetles have long antennae that carry odour receptors. A beetle searching for food or a mate compares the odour strength sensed by the two antennae and turns toward the side where it is stronger.",
      "Jiang and Li turned this into a gradient-free search that needs only two objective evaluations to estimate a descent direction, similar to a randomized finite-difference method."
    ],
    "bioMapping": [
      {"bio": "Random body orientation", "phase": "Direction", "math": "b = rnd(D, 1)/‖rnd(D, 1)‖"},
      {"bio": "Two antennae", "phase": "Probes", "math": "x_r = x + d b, x_l = x − d b"},
      {"bio": "Turning toward the stronger odour", "phase": "Step", "math": "x ← x − δ b sign(f(x_r) − f(x_l))"}
    ],
    "algorithmDescription": [
      "The beetle draws a random unit direction b, evaluates the objective at the two antenna tips x ± d·b, and moves a step δ along +b or −b, whichever antenna sensed the lower objective (for minimisation). The antenna length is updated as d ← 0.95d + 0.01 and the step as δ ← 0.95δ.",
      "BAS uses one beetle. To fit the population lab, the atlas runs N independent beetles in parallel with shared schedules, so each iteration costs three evaluations per beetle; the constant 0.01 in the antenna update is expressed as 0.2 % of the search span."
    ],
    "equations": [
      {"label": "Direction and antennae", "tex": "\\vec b = \\frac{\\text{rnd}(D, 1)}{\\lVert \\text{rnd}(D, 1) \\rVert}, \\qquad x_r = x^{t} + d^{t} \\vec b, \\qquad x_l = x^{t} - d^{t} \\vec b"},
      {"label": "Move", "tex": "x^{t+1} = x^{t} - \\delta^{t} \\, \\vec b \\, \\operatorname{sign}\\left(f(x_r) - f(x_l)\\right)"},
      {"label": "Schedules", "tex": "d^{t} = 0.95\\, d^{t-1} + 0.01, \\qquad \\delta^{t} = 0.95\\, \\delta^{t-1}"}
    ],
    "variables": [
      {"sym": "\\vec b", "desc": "Random unit direction"},
      {"sym": "d", "desc": "Antenna length (sensing distance)"},
      {"sym": "\\delta", "desc": "Step size"}
    ],
    "pseudocode": [
      "Initialise x, d, δ",
      "for t = 1 to T do",
      "  draw a random unit direction b",
      "  evaluate f at x + d b and x − d b",
      "  x ← x − δ b sign(f(x_r) − f(x_l)); keep the best x seen",
      "  d ← 0.95 d + 0.01;  δ ← 0.95 δ",
      "return best x"
    ],
    "operators": ["Gradient Estimation", "Adaptive Decay Radius"],
    "strengths": [
      "Only two evaluations per step for a descent direction; tiny memory.",
      "Simple to implement and to embed in other methods."
    ],
    "failureModes": [
      "The step size decays geometrically regardless of progress, so the search can freeze before reaching the optimum on high-dimensional problems.",
      "One random direction per step gives a poor gradient estimate as D grows."
    ],
    "reportedBenchmarks": "The preprint demonstrates BAS on two classical test functions (Michalewicz and Goldstein–Price).",
    "reference": {"authors": "Xiangyuan Jiang, Shuai Li", "title": "BAS: Beetle Antennae Search Algorithm for Optimization Problems", "journal": "arXiv preprint arXiv:1710.10724",
                  "year": 2017, "volume": "", "issue": "", "pages": "", "doi": "10.48550/arXiv.1710.10724", "bibKey": "jiang2017bas"}
  },
  {
    "id": "glowworm", "acronym": "GSO-G", "name": "Glowworm Swarm Optimization", "year": 2009, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Firefly", "species": "Glowworms (bioluminescent Lampyridae)",
    "habitat": "Damp grassland and hedgerows at night", "simSupported": True, "complexity": "O(N² · D · T)",
    "tagline": "Glowworms move toward brighter neighbours within an adaptive range, so the swarm splits around several optima.",
    "summary": "GSO aims to find many optima at once. Each glowworm carries a luciferin level that rises with the objective and decays over time; it moves a fixed step toward a brighter neighbour chosen with probability proportional to the brightness difference, and its decision range shrinks or grows to keep about n_t neighbours. (Listed as GSO-G to avoid confusion with the Glider Snake Optimizer.)",
    "biologicalInspiration": [
      "Glowworms emit light whose intensity reflects how much luciferin they carry, and they are attracted to brighter individuals nearby. Because each one only sees neighbours within a limited range, groups form around different bright spots.",
      "Krishnanand and Ghose designed GSO for multimodal functions: the local, range-limited attraction lets the swarm split into subgroups that converge on several peaks simultaneously."
    ],
    "bioMapping": [
      {"bio": "Glow intensity", "phase": "Luciferin update", "math": "ℓ_i ← (1 − ρ)ℓ_i + γ J(x_i)"},
      {"bio": "Attraction to brighter neighbours", "phase": "Neighbour choice", "math": "p_ij ∝ ℓ_j − ℓ_i over brighter neighbours within r_d^i"},
      {"bio": "Limited vision", "phase": "Adaptive decision range", "math": "r_d^i ← min(r_s, max(0, r_d^i + β(n_t − |N_i|)))"}
    ],
    "algorithmDescription": [
      "Each iteration starts with a luciferin update: a fraction ρ decays and γ times the objective J(x_i) is added (J = −f for minimisation in the atlas). Glowworm i then looks at neighbours within its decision range r_d^i that carry more luciferin, picks one by roulette on the luciferin difference, and moves a step s toward it.",
      "The decision range grows when there are fewer than n_t neighbours and shrinks when there are more, bounded by the sensor range r_s. The best glowworm has no brighter neighbour and does not move, so there is no explicit global search."
    ],
    "equations": [
      {"label": "Luciferin", "tex": "\\ell_i(t+1) = (1 - \\rho)\\, \\ell_i(t) + \\gamma \\, J(x_i(t+1))"},
      {"label": "Neighbour probability", "tex": "p_{ij} = \\frac{\\ell_j - \\ell_i}{\\sum_{k \\in N_i} (\\ell_k - \\ell_i)}, \\qquad N_i = \\{ j : d_{ij} < r_d^{i},\\; \\ell_i < \\ell_j \\}"},
      {"label": "Movement and range", "tex": "x_i \\leftarrow x_i + s \\, \\frac{x_j - x_i}{\\lVert x_j - x_i \\rVert}, \\qquad r_d^{i} \\leftarrow \\min\\{ r_s, \\max\\{0, r_d^{i} + \\beta (n_t - |N_i|) \\} \\}"}
    ],
    "variables": [
      {"sym": "\\rho, \\gamma", "desc": "Luciferin decay (0.4) and enhancement (0.6)"},
      {"sym": "s", "desc": "Step size (fixed)"},
      {"sym": "r_d^i, r_s", "desc": "Decision range and sensor range"},
      {"sym": "\\beta, n_t", "desc": "Range-update rate (0.08) and desired number of neighbours (5)"}
    ],
    "pseudocode": [
      "Initialise N glowworms with equal luciferin ℓ_0 and range r_s",
      "for t = 1 to T do",
      "  update luciferin for every glowworm",
      "  for each glowworm i:",
      "    N_i ← brighter neighbours within r_d^i",
      "    pick j by roulette on ℓ_j − ℓ_i; step s toward x_j",
      "    update r_d^i",
      "return the best positions found (one per subgroup)"
    ],
    "operators": ["Roulette Selection", "Adaptive Decay Radius", "Multi-Population"],
    "strengths": [
      "Locates several optima of a multimodal function in one run.",
      "The adaptive range keeps neighbourhoods at a useful size automatically."
    ],
    "failureModes": [
      "The fixed step and the absence of global moves make it slow and imprecise as a single-optimum optimizer.",
      "Pairwise neighbour checks cost O(N²) per iteration."
    ],
    "reportedBenchmarks": "The paper studies GSO's ability to capture multiple peaks of multimodal test functions and analyses its convergence and parameter settings.",
    "reference": {"authors": "K. N. Krishnanand, D. Ghose", "title": "Glowworm swarm optimization for simultaneous capture of multiple local optima of multimodal functions", "journal": "Swarm Intelligence",
                  "year": 2009, "volume": "3", "issue": "2", "pages": "87–124", "doi": "10.1007/s11721-008-0021-5", "bibKey": "krishnanand2009gso"}
  },
  {
    "id": "fdo", "acronym": "FDO", "name": "Fitness Dependent Optimizer", "year": 2019, "status": "Original",
    "predecessorId": None, "family": FAMILY, "group": "Bee", "species": "Apis mellifera (swarming honey bees)",
    "habitat": "A swarm cluster searching for a new nest site", "simSupported": True, "complexity": CX,
    "tagline": "Scout bees move with a pace weighted by how their fitness compares with the best, retrying the last good pace.",
    "summary": "FDO models scout bees of a reproductive swarm searching for nest sites. Each scout's pace depends on a fitness weight, the ratio of the best fitness to its own; the pace points toward or away from the best scout depending on the sign of a Lévy-distributed random number, and a scout that fails retries its previous successful pace.",
    "biologicalInspiration": [
      "When a honey-bee colony reproduces, part of it leaves with the old queen and hangs as a cluster while scout bees search for a new nest site. Scouts that find good sites return and recruit others; the swarm eventually chooses one site.",
      "Abdullah and Ahmed treat each scout as a candidate solution and let the quality of its current site, relative to the best one found, decide how far and in which direction it moves next."
    ],
    "bioMapping": [
      {"bio": "Scout bee searching", "phase": "Agent", "math": "x_i(t+1) = x_i(t) + pace"},
      {"bio": "Quality of a site", "phase": "Fitness weight", "math": "fw = |f(x*)/f(x_i)| − wf"},
      {"bio": "Returning to the last good direction", "phase": "Pace memory", "math": "Retry the previous successful pace if the new one fails"}
    ],
    "algorithmDescription": [
      "For minimisation the fitness weight is fw = |f(x*)/f(x_i)| − wf, with wf = 0 or 1 (0 in most of the paper's tests). If fw is 0 or 1, or the fitness is zero, the pace is x_i·r. Otherwise the pace is (x_i − x*)·fw, multiplied by −1 when r < 0, so half the moves go toward the best scout and half away from it. r is a Lévy-distributed number in [−1, 1].",
      "A move is accepted only if it improves the scout; otherwise the scout retries its previous successful pace, and if that fails too it stays where it is. The atlas uses wf = 0 and clips a Mantegna Lévy draw to [−1, 1]."
    ],
    "equations": [
      {"label": "Position update", "tex": "x_{i,t+1} = x_{i,t} + \\text{pace}"},
      {"label": "Fitness weight (minimisation)", "tex": "fw = \\left| \\frac{f(x^{*}_{t})}{f(x_{i,t})} \\right| - wf, \\qquad wf \\in \\{0, 1\\}"},
      {"label": "Pace", "tex": "\\text{pace} = \\begin{cases} x_{i,t} \\, r, & fw = 1 \\text{ or } fw = 0 \\\\ (x_{i,t} - x^{*}_{t}) \\, fw \\, (-1), & 0 < fw < 1,\\; r < 0 \\\\ (x_{i,t} - x^{*}_{t}) \\, fw, & 0 < fw < 1,\\; r \\ge 0 \\end{cases}, \\qquad r \\in [-1, 1] \\text{ (Lévy)}"}
    ],
    "variables": [
      {"sym": "x^{*}", "desc": "Best scout found so far"},
      {"sym": "fw", "desc": "Fitness weight"},
      {"sym": "wf", "desc": "Weight factor (0 or 1)"},
      {"sym": "r", "desc": "Lévy-distributed random number in [−1, 1]"}
    ],
    "pseudocode": [
      "Initialise N scouts; evaluate",
      "for t = 1 to T do",
      "  for each scout i:",
      "    compute fw and draw r",
      "    compute pace; candidate x_i + pace",
      "    if better: accept and store pace",
      "    else: try x_i + previous pace; accept only if better",
      "return x*"
    ],
    "operators": ["Lévy Flight", "Elite Attraction", "Greedy Selection"],
    "strengths": [
      "The pace adapts to how far a scout is behind the best, with no schedule to tune.",
      "Memory of the last successful pace acts like momentum."
    ],
    "failureModes": [
      "fw uses the raw objective ratio, so it depends on the objective's offset and sign; it is meaningless when f(x*) and f(x_i) have different signs.",
      "The x·r pace scales with the position itself, which biases moves relative to the origin."
    ],
    "reportedBenchmarks": "The paper evaluates FDO on classical benchmark functions and the CEC-C06 2019 suite against particle swarm optimization, a genetic algorithm and the dragonfly algorithm, and applies it to two real-world problems.",
    "reference": {"authors": "Jaza Mahmood Abdullah, Tarik Ahmed", "title": "Fitness Dependent Optimizer: Inspired by the Bee Swarming Reproductive Process", "journal": "IEEE Access",
                  "year": 2019, "volume": "7", "issue": "", "pages": "43473–43486", "doi": "10.1109/ACCESS.2019.2907012", "bibKey": "abdullah2019fdo"}
  }
]
