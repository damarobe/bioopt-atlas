"""Batch 10: five algorithms chosen from the user's Scopus export of 557 metaheuristic papers (2 January 2027), limited to
open-access originals not yet in the atlas for which the authors' code or the full text could be read. MPA, AVOA and GTO
follow the authors' MATLAB code (github.com/afshinfaramarzi, github.com/Benyamin-abdollahzadeh); POA and TSO follow the
open-access papers. DOIs verified against Crossref (none retracted, no notices)."""

AV = "Avian & Aerial Foragers"
MA = "Marine & Aquatic Organisms"
TM = "Terrestrial Mammals"

ORIGIN = ("On the atlas smoke test it solves unshifted 10-D Rastrigin and Rosenbrock to 10⁻¹² but not the shifted versions; "
          "moves that multiply a position or the best position by a random factor pull toward the origin and inflate results "
          "on benchmarks whose optimum is there (Kudela 2022, doi 10.1038/s42256-022-00579-0).")

ENTRIES = [
  {
    "id": "mpa", "acronym": "MPA", "name": "Marine Predators Algorithm", "year": 2020, "status": "Original",
    "predecessorId": None, "family": MA, "group": None, "species": "Ocean predators: sharks, tunas, marlins, sunfish",
    "habitat": "Open ocean",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Predators switch from Brownian to Lévy movement as prey get scarce; the run moves through three stages of predator–prey speed ratios.",
    "summary": "MPA splits the run into three equal stages. In the first, every prey explores with Brownian steps. In the second, half the population switches to Lévy steps and the other half moves around the elite with Brownian steps. In the third, all move around the elite with Lévy steps. A marine-memory rule keeps the better of the old and new positions, and fish aggregating devices (FADs) add occasional long jumps.",
    "biologicalInspiration": [
      "Tracking studies of sharks, tunas and other marine predators show that they use Lévy flights where prey is sparse and Brownian motion where prey is abundant, and switch between the two as conditions change.",
      "Fish aggregating devices, floating objects where fish gather, and eddies change the predators' behaviour and make them take long jumps to other areas; MPA models these as a perturbation that keeps the search from stagnating."
    ],
    "bioMapping": [
      {"bio": "Brownian search when prey is dense", "phase": "Stage 1 and half of stage 2", "math": "R_B ~ N(0, 1) steps"},
      {"bio": "Lévy search when prey is sparse", "phase": "Half of stage 2 and stage 3", "math": "R_L = 0.05·Lévy(1.5)"},
      {"bio": "Marine memory", "phase": "Selection", "math": "keep the better of old and new"},
      {"bio": "FADs and eddies", "phase": "Perturbation", "math": "random jumps with probability 0.2"}
    ],
    "algorithmDescription": [
      "The elite is the best position found. Per coordinate with R ~ U(0, 1), R_B ~ N(0, 1) and R_L = 0.05·Lévy(1.5): stage 1 (t < T/3) x + P·R·R_B·(Elite − R_B·x); stage 2 (T/3 ≤ t < 2T/3) the first half x + P·R·R_L·(Elite − R_L·x), the second half Elite + P·CF·R_B·(R_B·Elite − x); stage 3 Elite + P·CF·R_L·(R_L·Elite − x). P = 0.5, CF = (1 − t/T)^(2t/T).",
      "After each move the marine memory keeps the old position if it was better. Then FADs: with probability 0.2 each coordinate with r < 0.2 gets CF·(lb + r·(ub − lb)) added; otherwise every prey adds (0.2(1 − r) + r)·(x_a − x_b) for two randomly permuted prey. This move is also kept only if it improves (the memory step at the start of the next iteration in MPA.m).",
      "The atlas follows the authors' MPA.m. An iteration costs 2N evaluations."
    ],
    "equations": [
      {"label": "Stage 1", "tex": "x' = x + P\\,R \\otimes R_B \\otimes (\\mathit{Elite} - R_B \\otimes x)"},
      {"label": "Stage 3", "tex": "x' = \\mathit{Elite} + P\\,CF\\, R_L \\otimes (R_L \\otimes \\mathit{Elite} - x), \\quad CF = (1 - t/T)^{2t/T}"},
      {"label": "FADs", "tex": "x' = \\begin{cases} x + CF\\,[lb + R\\,(ub - lb)] \\otimes U & r \\le 0.2 \\\\ x + [0.2(1 - r) + r]\\,(x_{r1} - x_{r2}) & r > 0.2 \\end{cases}"}
    ],
    "variables": [
      {"sym": "R_B", "desc": "Normally distributed Brownian step"},
      {"sym": "R_L", "desc": "Lévy step (β = 1.5), scaled by 0.05"},
      {"sym": "CF", "desc": "Step-size control, 1 → 0"},
      {"sym": "U", "desc": "Binary mask, 1 where r < 0.2"}
    ],
    "pseudocode": [
      "Initialise N prey; evaluate; Elite ← best",
      "for t = 1 … T do",
      "  stage 1, 2 or 3 move by t/T; keep the better of old and new (marine memory)",
      "  FADs perturbation; keep the better of old and new",
      "  update Elite",
      "return Elite"
    ],
    "operators": ["Brownian Motion", "Lévy Flight", "Elite Attraction", "Greedy Selection", "Differential Vector"],
    "strengths": [
      "Memory and greedy selection protect good positions, while the FAD step adds DE-like difference moves that scale with the population's spread.",
      "The fixed three-stage schedule gives predictable exploration early and exploitation late."
    ],
    "failureModes": [
      "The steps R_B·(Elite − R_B·x) and R_L·(R_L·Elite − x) multiply the position or the elite by a random factor, a pull toward the origin. " + ORIGIN,
      "The stage boundaries are fixed fractions of the budget, so the behaviour does not react to stagnation."
    ],
    "reportedBenchmarks": "The paper tests MPA on 29 test functions, the CEC-BC-2017 suite, randomly generated landscapes, three engineering problems and two real-world applications against GA, PSO, GSA, CS, SSA and CMA-ES.",
    "reference": {"authors": "Afshin Faramarzi, Mohammad Heidarinejad, Seyedali Mirjalili, Amir H. Gandomi",
                  "title": "Marine Predators Algorithm: A nature-inspired metaheuristic", "journal": "Expert Systems with Applications",
                  "year": 2020, "volume": "152", "issue": None, "pages": "113377", "doi": "10.1016/j.eswa.2020.113377", "bibKey": "faramarzi2020mpa"}
  },
  {
    "id": "avoa", "acronym": "AVOA", "name": "African Vultures Optimization Algorithm", "year": 2021, "status": "Original",
    "predecessorId": None, "family": AV, "group": None, "species": "African vultures (Gyps and related genera)",
    "habitat": "Savannas and open plains of Africa",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Vultures follow the two strongest birds to food; hungry birds roam widely, sated ones circle and compete at the carcass.",
    "summary": "AVOA steers each vulture by a 'satiation' rate F that shrinks over the run with a sinusoidal disturbance. With |F| ≥ 1 the vulture searches relative to one of the two best vultures. With 0.5 ≤ |F| < 1 it circles or spirals around it (rotating flight), and with |F| < 0.5 the vultures compete at the food: they average moves toward both best vultures, or take a Lévy flight.",
    "biologicalInspiration": [
      "African vultures feed on carcasses found by searching large areas from the air. Stronger birds dominate at a food source, while weaker and hungrier birds search further or try to take food from others.",
      "AVOA divides the population by quality (the two best vultures lead) and uses the bird's energy, high when it has eaten, to decide whether it searches, circles or competes."
    ],
    "bioMapping": [
      {"bio": "Strongest vultures", "phase": "Leaders", "math": "BV1 (p = 0.8) or BV2 (p = 0.2)"},
      {"bio": "Satiation / hunger", "phase": "Schedule", "math": "F = P1·(2r − 1), P1 = (2r + 1)(1 − t/T) + a"},
      {"bio": "Rotating flight", "phase": "Exploitation 1", "math": "spiral s1 + s2 with cos x, sin x"},
      {"bio": "Competition at food", "phase": "Exploitation 2", "math": "average of both leaders or Lévy"}
    ],
    "algorithmDescription": [
      "R is the best vulture with probability 0.8 and the second best with probability 0.2. a = U(−2, 2)·(sin^γ(πt/2T) + cos(πt/2T) − 1) with γ = 2.5 and P1 = (2r + 1)(1 − t/T) + a; each vulture draws F = P1·(2r − 1).",
      "|F| ≥ 1: with p1 = 0.6, R − |2r·R − x|·F; otherwise R − F + r·(lb + r·(ub − lb)). 0.5 ≤ |F| < 1: with p3 = 0.6, |2r·R − x|·(F + r) − (R − x); otherwise R − (s1 + s2) with s1 = R·(r·x/2π)·cos x and s2 = R·(r·x/2π)·sin x. |F| < 0.5: with p2 = 0.4, the mean of BV_k − (BV_k·x)/(BV_k − x²)·F for k = 1, 2; otherwise R − |R − x|·F·Lévy.",
      "All moves are unconditional. The atlas follows the authors' AVOA.m, including its bookkeeping of the second-best vulture: BV2 is replaced only by a vulture that is better than BV2 and worse than BV1, and it is not demoted when a new best appears."
    ],
    "equations": [
      {"label": "Satiation", "tex": "F = P_1 (2r - 1), \\quad P_1 = (2r + 1)(1 - t/T) + a, \\quad a = h\\left(\\sin^{\\gamma}\\tfrac{\\pi t}{2T} + \\cos\\tfrac{\\pi t}{2T} - 1\\right)"},
      {"label": "Exploration", "tex": "x' = \\begin{cases} R - |2r R - x|\\,F & r < p_1 \\\\ R - F + r\\,(lb + r(ub - lb)) & \\text{otherwise} \\end{cases}"},
      {"label": "Competition", "tex": "A_k = BV_k - \\frac{BV_k \\odot x}{BV_k - x^2} F, \\quad x' = \\tfrac{1}{2}(A_1 + A_2)"}
    ],
    "variables": [
      {"sym": "BV_1, BV_2", "desc": "Best and second-best vultures"},
      {"sym": "R", "desc": "Leader of this move, BV1 with probability 0.8"},
      {"sym": "F", "desc": "Satiation rate of the vulture"},
      {"sym": "h", "desc": "Uniform random number in [−2, 2]"}
    ],
    "pseudocode": [
      "Initialise N vultures; evaluate; set BV1 and BV2",
      "for t = 1 … T do",
      "  compute a and P1",
      "  for each vulture: choose R; draw F",
      "    |F| ≥ 1: exploration; 0.5 ≤ |F| < 1: rotating flight; |F| < 0.5: competition",
      "  evaluate; update BV1, BV2",
      "return BV1"
    ],
    "operators": ["Dual-Leader Guidance", "Energy-Factor Switching", "Lévy Flight", "Spiral Path", "Roulette Selection"],
    "strengths": [
      "Four distinct move types, selected by F, give a long exploratory phase with a sinusoidal disturbance that re-opens exploration now and then.",
      "On the atlas smoke test it solves the shifted 10-D sphere and Schwefel 2.26 to 10⁻¹¹."
    ],
    "failureModes": [
      "The competition move divides by BV_k − x² and the rotating flight uses cos x and sin x of the raw coordinates, so its steps depend on the coordinate system and the units.",
      "The second-best vulture is never demoted, so after a few improvements BV2 can be far worse than the second-best vulture of the population."
    ],
    "reportedBenchmarks": "The paper tests AVOA on 36 standard benchmark functions and 11 engineering design problems against eight metaheuristics.",
    "reference": {"authors": "Benyamin Abdollahzadeh, Farhad Soleimanian Gharehchopogh, Seyedali Mirjalili",
                  "title": "African vultures optimization algorithm: A new nature-inspired metaheuristic algorithm for global optimization problems",
                  "journal": "Computers & Industrial Engineering", "year": 2021, "volume": "158", "issue": None, "pages": "107408",
                  "doi": "10.1016/j.cie.2021.107408", "bibKey": "abdollahzadeh2021avoa"}
  },
  {
    "id": "gto", "acronym": "GTO", "name": "Artificial Gorilla Troops Optimizer", "year": 2021, "status": "Original",
    "predecessorId": None, "family": TM, "group": None, "species": "Gorilla gorilla, Gorilla beringei (gorillas)",
    "habitat": "Tropical forests of equatorial Africa",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Gorillas live in troops led by a silverback; they migrate, follow the leader, or young males fight for the females.",
    "summary": "GTO runs two greedy phases each iteration. In exploration, a gorilla migrates to a random place, moves toward another gorilla, or moves relative to the troop's candidate positions. In exploitation, it either follows the silverback (while the control value a is still large) or competes for adult females with a Gaussian move around the silverback.",
    "biologicalInspiration": [
      "Gorillas live in troops of one adult male silverback, several females and their young. The silverback leads the troop to food, settles disputes and protects it; young males eventually leave, and males compete, sometimes violently, for adult females.",
      "GTO maps migration to exploration, following the silverback to exploitation with a large step, and competition for females to exploitation with a small Gaussian step."
    ],
    "bioMapping": [
      {"bio": "Migration to unknown places", "phase": "Exploration", "math": "random position with p = 0.03"},
      {"bio": "Moving toward other gorillas", "phase": "Exploration", "math": "(r − a)·X_r + C·Z·x"},
      {"bio": "Following the silverback", "phase": "Exploitation (a ≥ 0.8)", "math": "C·|mean GX|·(x − X_sb) + x"},
      {"bio": "Competition for females", "phase": "Exploitation (a < 0.8)", "math": "X_sb − (2r − 1)(X_sb − x)·3h"}
    ],
    "algorithmDescription": [
      "a = (cos 2r + 1)(1 − t/T) and C = a(2r − 1). Exploration: with p = 0.03 the candidate is a random point; otherwise with probability 0.5 (r − a)·X_r + C·Z⊙x with Z ~ U(−a, a)^D, or x − C·(C·(x − GX_r) + r·(x − GX_s)), where GX are the troop's candidate positions from the previous phase. Candidates replace gorillas only if better.",
      "Exploitation: if a ≥ W = 0.8, x + C·|mean(GX)|⊙(x − X_sb) (GTO.m computes (|mean|^g)^(1/g) with g = 2^C, which equals |mean|); otherwise X_sb − (X_sb(2r − 1) − x(2r − 1))·β·h with β = 3 and h ~ N(0, 1), a vector or one number with probability 0.5 each. Again greedy.",
      "The atlas follows the authors' GTO.m. An iteration costs 2N evaluations."
    ],
    "equations": [
      {"label": "Control", "tex": "a = (\\cos 2r_1 + 1)(1 - t/T), \\quad C = a(2r_2 - 1)"},
      {"label": "Exploration", "tex": "GX = \\begin{cases} lb + r(ub - lb) & r < p \\\\ (r - a) X_r + C \\cdot Z \\odot x & r \\ge 0.5 \\\\ x - C\\,(C(x - GX_r) + r(x - GX_s)) & r < 0.5 \\end{cases}"},
      {"label": "Exploitation", "tex": "GX = \\begin{cases} C\\,|\\overline{GX}| \\odot (x - X_{sb}) + x & a \\ge W \\\\ X_{sb} - (2r - 1)(X_{sb} - x)\\,\\beta h & a < W \\end{cases}"}
    ],
    "variables": [
      {"sym": "X_{sb}", "desc": "Silverback: the best position found"},
      {"sym": "GX", "desc": "Candidate positions of the troop"},
      {"sym": "W", "desc": "Switch between following and competing (0.8)"},
      {"sym": "\\beta", "desc": "Competition step (3)"}
    ],
    "pseudocode": [
      "Initialise N gorillas; evaluate; silverback ← best",
      "for t = 1 … T do",
      "  compute a, C",
      "  exploration candidates GX; replace gorillas that improve",
      "  exploitation candidates (follow or compete); replace gorillas that improve",
      "return the silverback"
    ],
    "operators": ["Elite Attraction", "Differential Vector", "Gaussian Perturbation", "Greedy Selection", "Regeneration Restart"],
    "strengths": [
      "Two greedy phases with different step types: large leader-relative moves and fine Gaussian moves around the best.",
      "On the atlas smoke test it solves the shifted 10-D sphere to 10⁻¹²."
    ],
    "failureModes": [
      "The move (r − a)·X_r + C·Z⊙x scales positions by random factors, a contraction toward the origin. " + ORIGIN,
      "Because a = (cos 2r + 1)(1 − t/T) is random, the switch between following and competing is noisy rather than a clean schedule."
    ],
    "reportedBenchmarks": "The paper tests GTO on 52 benchmark functions (classical, CEC 2017) and seven engineering problems against ten metaheuristics.",
    "reference": {"authors": "Benyamin Abdollahzadeh, Farhad Soleimanian Gharehchopogh, Seyedali Mirjalili",
                  "title": "Artificial gorilla troops optimizer: A new nature-inspired metaheuristic algorithm for global optimization problems",
                  "journal": "International Journal of Intelligent Systems", "year": 2021, "volume": "36", "issue": "10", "pages": "5887--5958",
                  "doi": "10.1002/int.22535", "bibKey": "abdollahzadeh2021gto"}
  },
  {
    "id": "poa", "acronym": "POA", "name": "Pelican Optimization Algorithm", "year": 2022, "status": "Original",
    "predecessorId": None, "family": AV, "group": None, "species": "Pelecanus spp. (pelicans)",
    "habitat": "Coasts, lakes and rivers worldwide",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Pelicans dive toward a school of fish, then beat their wings on the water to drive the fish up and scoop them.",
    "summary": "POA draws a random prey position each iteration. Each pelican moves toward the prey if the prey is better, or away from it if not (phase 1), then makes a small local move that shrinks over the run (phase 2). Both moves are accepted only if they improve.",
    "biologicalInspiration": [
      "Pelicans hunt cooperatively: once a school is found they dive on it from a height, then spread their wings on the water surface to herd the fish upward into shallow water before scooping them into the throat pouch.",
      "The dive becomes a move toward a randomly generated prey position, and the wing beating a local search whose radius shrinks over the run."
    ],
    "bioMapping": [
      {"bio": "Identifying prey", "phase": "Prey", "math": "random position each iteration"},
      {"bio": "Diving toward the prey", "phase": "Phase 1", "math": "x + r·(p − I·x) or x + r·(x − p)"},
      {"bio": "Winging on the water surface", "phase": "Phase 2", "math": "x + R(1 − t/T)(2r − 1)·x"}
    ],
    "algorithmDescription": [
      "A prey position p is drawn uniformly at random every iteration and evaluated. Phase 1: if F_p < F_i, x + r·(p − I·x) with I = 1 or 2 drawn for each pelican; otherwise x + r·(x − p). The move is kept only if it improves.",
      "Phase 2: x + R·(1 − t/T)·(2r − 1)·x with R = 0.2, per coordinate; also kept only if it improves. An iteration costs 2N + 1 evaluations, the one being the prey.",
      "The atlas follows the open-access paper (Sensors 22, 855): Eqs. 4–7 and Algorithm 1."
    ],
    "equations": [
      {"label": "Phase 1", "tex": "x_{ij}^{P1} = \\begin{cases} x_{ij} + r\\,(p_j - I\\, x_{ij}) & F_p < F_i \\\\ x_{ij} + r\\,(x_{ij} - p_j) & \\text{otherwise} \\end{cases}, \\quad I \\in \\{1, 2\\}"},
      {"label": "Phase 2", "tex": "x_{ij}^{P2} = x_{ij} + R\\,(1 - t/T)\\,(2r - 1)\\, x_{ij}, \\quad R = 0.2"},
      {"label": "Update", "tex": "X_i \\leftarrow X_i^{P} \\text{ if } F_i^{P} < F_i"}
    ],
    "variables": [
      {"sym": "p", "desc": "Prey: a random position, redrawn each iteration"},
      {"sym": "I", "desc": "Random integer, 1 or 2"},
      {"sym": "R", "desc": "Local search radius constant (0.2)"}
    ],
    "pseudocode": [
      "Initialise N pelicans; evaluate",
      "for t = 1 … T do",
      "  draw and evaluate a random prey position",
      "  for each pelican: phase 1 toward or away from the prey; keep if better",
      "    phase 2 local move; keep if better",
      "return the best pelican"
    ],
    "operators": ["Greedy Selection", "Adaptive Decay Radius"],
    "strengths": [
      "Very simple, with one constant; greedy acceptance means a pelican never gets worse.",
      "Phase 1 keeps sampling the whole domain through the random prey."
    ],
    "failureModes": [
      "The phase 2 step is proportional to |x|: around the origin it vanishes and far from it it is large, so the local search depends on where the optimum lies. " + ORIGIN,
      "Phase 1 uses a random point, not a good solution, so it carries no information from the population; on the atlas smoke test POA stays at error ≈ 5 on the shifted 10-D sphere and ≈ 14 on the unshifted one after 20,000 evaluations."
    ],
    "reportedBenchmarks": "The paper tests POA on 23 benchmark functions, CEC 2017 and four engineering design problems against eight algorithms.",
    "reference": {"authors": "Pavel Trojovský, Mohammad Dehghani",
                  "title": "Pelican Optimization Algorithm: A Novel Nature-Inspired Algorithm for Engineering Applications", "journal": "Sensors",
                  "year": 2022, "volume": "22", "issue": "3", "pages": "855", "doi": "10.3390/s22030855", "bibKey": "trojovsky2022poa"}
  },
  {
    "id": "tso", "acronym": "TSO", "name": "Tuna Swarm Optimization", "year": 2021, "status": "Original",
    "predecessorId": None, "family": MA, "group": None, "species": "Thunnus spp. (tunas)",
    "habitat": "Open ocean, tropical to temperate waters",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Tunas hunt in schools, swirling in a spiral to herd the prey or closing in along a parabola behind a leader.",
    "summary": "TSO moves each tuna by one of two cooperative foraging patterns. In spiral foraging, it follows a reference point (random early, the best later) and the tuna in front of it, with a spiral factor. In parabolic foraging, it moves relative to the best along a parabola, or scales its own position. A small share of tunas is regenerated at random.",
    "biologicalInspiration": [
      "Tunas are fast, continuous swimmers that hunt schooling fish in groups. Observed group tactics include swimming in a spiral to drive prey into shallow water, and chasing in a parabolic formation with the prey as the focus.",
      "TSO turns each tactic into an update rule, with the chain of tunas following one another as in a school."
    ],
    "bioMapping": [
      {"bio": "Spiral foraging", "phase": "Spiral", "math": "α1·R + β·(R − x) + α2·x_prev"},
      {"bio": "Parabolic foraging", "phase": "Parabola", "math": "X_b + r(X_b − x) + TF·p²·(X_b − x)"},
      {"bio": "Following the school", "phase": "Chain", "math": "α2 weight on the tuna in front"}
    ],
    "algorithmDescription": [
      "With z = 0.05 a tuna is regenerated at a random position. Otherwise, with probability 0.5, spiral foraging: x' = α1·R + β·(R − x) + α2·x_prev, where R is a random point when t/T < rand (early in the run) and the best position otherwise, x_prev is the tuna in front in the school (the tuna itself for the first), α1 = a + (1 − a)t/T, α2 = (1 − a) − (1 − a)t/T with a = 0.7, β = e^{bl}·cos(2πb), b ~ U(0, 1) and l = e^{3cos(((T + 1/t) − 1)π)}.",
      "Otherwise, parabolic foraging with TF = ±1 and p = (1 − t/T)^{t/T}: with probability 0.5, X_b + r·(X_b − x) + TF·p²·(X_b − x); else TF·p²·x. All moves are unconditional.",
      "The atlas follows the open-access paper. Its Eq. 8 and Algorithm 1 give opposite tests for using the random reference point; the atlas follows Algorithm 1 (random reference while t/T < rand), which matches the text's account of a shift from exploration to exploitation. The extracted Eq. 6 for l is garbled in the paper's published HTML and PDF text layers; the atlas uses the reading above."
    ],
    "equations": [
      {"label": "Spiral", "tex": "x' = \\alpha_1 R + \\beta\\,(R - x) + \\alpha_2\\, x_{\\text{prev}}, \\quad R = \\begin{cases} x_{\\text{rand}} & t/T < r \\\\ x^* & \\text{otherwise} \\end{cases}"},
      {"label": "Coefficients", "tex": "\\alpha_1 = a + (1 - a)\\tfrac{t}{T}, \\ \\alpha_2 = (1 - a) - (1 - a)\\tfrac{t}{T}, \\ \\beta = e^{bl}\\cos 2\\pi b, \\ l = e^{3\\cos(((T + 1/t) - 1)\\pi)}"},
      {"label": "Parabola", "tex": "x' = \\begin{cases} x^* + r(x^* - x) + TF\\,p^2 (x^* - x) & r < 0.5 \\\\ TF\\, p^2\\, x & \\text{otherwise} \\end{cases}, \\quad p = (1 - t/T)^{t/T}"}
    ],
    "variables": [
      {"sym": "a", "desc": "Weight constant (0.7)"},
      {"sym": "z", "desc": "Random regeneration probability (0.05)"},
      {"sym": "TF", "desc": "Random sign, ±1"},
      {"sym": "x_{\\text{prev}}", "desc": "The tuna in front in the school"}
    ],
    "pseudocode": [
      "Initialise N tunas; evaluate",
      "for t = 1 … T do",
      "  for each tuna: with probability z regenerate",
      "    else with probability 0.5 spiral foraging (random or best reference)",
      "    else parabolic foraging",
      "  evaluate; update the best",
      "return the best"
    ],
    "operators": ["Spiral Path", "Elite Attraction", "Ring Topology", "Regeneration Restart", "Phase-Free Random Switching"],
    "strengths": [
      "The random reference point keeps the spiral move exploratory early in the run without a separate phase.",
      "Chaining to the tuna in front spreads information gradually through the school."
    ],
    "failureModes": [
      "The parabolic branch TF·p²·x multiplies the position by ±p² < 1, a direct jump toward the origin. " + ORIGIN,
      "Moves are unconditional and the random reference point is a uniform sample, so early spiral moves discard good positions."
    ],
    "reportedBenchmarks": "The paper tests TSO on 23 benchmark functions, CEC 2017 and three engineering problems against nine algorithms.",
    "reference": {"authors": "Lei Xie, Tong Han, Huan Zhou, Zhuo-Ran Zhang, Bo Han, Andi Tang",
                  "title": "Tuna Swarm Optimization: A Novel Swarm-Based Metaheuristic Algorithm for Global Optimization",
                  "journal": "Computational Intelligence and Neuroscience", "year": 2021, "volume": "2021", "issue": None, "pages": "9210050",
                  "doi": "10.1155/2021/9210050", "bibKey": "xie2021tso"}
  }
]
