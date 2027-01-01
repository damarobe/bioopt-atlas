"""Batch 8: seven population methods from Andrey Dik's MQL5 article series on optimization algorithms. The atlas engine
follows the rules of Dik's ports (converted from maximisation to minimisation), not the original papers' pseudocode where
the two differ; each entry says how. DOIs verified against Crossref (none retracted, no notices)."""

AV = "Avian & Aerial Foragers"
MA = "Marine & Aquatic Organisms"
TM = "Terrestrial Mammals"
MI = "Microorganisms & Protists"
PH = "Physics-Inspired (Reference)"

ENTRIES = [
  {
    "id": "bea", "acronym": "BEA", "name": "Bacterial Evolutionary Algorithm", "year": 1999, "status": "Original",
    "predecessorId": None, "family": MI, "group": None, "species": "Bacteria (mutation and horizontal gene transfer)",
    "habitat": "Bacterial populations exchanging plasmids and transposons",
    "simSupported": True, "complexity": "O(N · D · (N_c · N_seg + T_n))",
    "tagline": "Each bacterium clones itself and mutates one stretch of its genome at a time; good stretches are then copied into the weaker half by gene transfer.",
    "summary": "BEA replaces crossover with the two genetic mechanisms of bacteria. Bacterial mutation clones each individual, redraws one segment of the genome in the clones and keeps the best clone, segment by segment. Gene transfer copies a block of coordinates from a member of the better half of the population into a member of the worse half, which spreads good building blocks horizontally.",
    "biologicalInspiration": [
      "Bacteria reproduce clonally, so variation comes from mutation and from horizontal gene transfer: plasmids and other mobile elements move short stretches of DNA from one cell to another, even across lineages.",
      "Nawa and Furuhashi used these two mechanisms to tune the rule base and membership functions of fuzzy systems, where a 'segment' was the part of the chromosome that encodes one rule."
    ],
    "bioMapping": [
      {"bio": "Clonal reproduction", "phase": "Bacterial mutation", "math": "N_c clones, one segment redrawn per clone"},
      {"bio": "Selection of the fittest clone", "phase": "Bacterial mutation", "math": "best clone replaces the bacterium if strictly better"},
      {"bio": "Plasmid transfer from fitter cells", "phase": "Gene transfer", "math": "block of 0.2·D coordinates copied from the better half to the worse half"}
    ],
    "algorithmDescription": [
      "The genome is cut into N_seg = min(10, D) consecutive segments. For each segment in turn, every bacterium makes N_c = 2 clones in which that segment is redrawn uniformly within the bounds; if the best clone is strictly better than the bacterium, it replaces it.",
      "Gene transfer then runs twice per epoch. The population is sorted; every member of the worse half receives a block of round(0.2·D) consecutive coordinates, starting at a random position, from a random member of the better half, and the result is accepted without comparison.",
      "The atlas follows Dik's MQL5 port. The original paper keeps one unchanged clone among the N_c and repeats gene transfer N_inf times on random pairs; the port has no reference clone, fixes the number of transfers and always takes the receiver from the worse half and the donor from the better half."
    ],
    "equations": [
      {"label": "Segment mutation", "tex": "x^{(c)}_{j} \\sim \\mathcal{U}(lb, ub) \\text{ for } j \\in S_s, \\quad x^{(c)}_{j} = x_j \\text{ otherwise}, \\quad c = 1 \\dots N_c"},
      {"label": "Clone selection", "tex": "x \\leftarrow \\arg\\min_c f(x^{(c)}) \\;\\text{ if } \\min_c f(x^{(c)}) < f(x)"},
      {"label": "Gene transfer", "tex": "x_{\\text{rec}, j} \\leftarrow x_{\\text{src}, j}, \\quad j = s_0 \\dots s_0 + \\lfloor 0.2D \\rceil - 1, \\quad \\text{rec} \\in \\text{worse half}, \\ \\text{src} \\in \\text{better half}"}
    ],
    "variables": [
      {"sym": "N_c", "desc": "Clones per bacterium per segment (2)"},
      {"sym": "N_{seg}", "desc": "Number of genome segments, min(10, D)"},
      {"sym": "S_s", "desc": "Coordinates of segment s"},
      {"sym": "T_n", "desc": "Gene-transfer rounds per epoch (2)"}
    ],
    "pseudocode": [
      "Initialise N bacteria uniformly; evaluate",
      "repeat until the budget is spent",
      "  for each segment s: for each bacterium, make N_c clones with segment s redrawn; keep the best clone if strictly better",
      "  repeat T_n times: sort; each worse-half bacterium receives a block of coordinates from a random better-half bacterium",
      "return the best bacterium"
    ],
    "operators": ["Coordinate Subspace Sampling", "Greedy Selection", "Family Recombination", "Fitter-Pool Targeting"],
    "strengths": [
      "Segment-wise mutation tests one block of variables at a time, which suits separable or block-separable problems.",
      "Gene transfer spreads good blocks quickly without a crossover operator."
    ],
    "failureModes": [
      "Segments are redrawn uniformly over the whole domain, so late in a run nearly all clones are rejected and fine convergence is slow.",
      "Unconditional gene transfer can overwrite a good bacterium in the worse half with a block that does not fit its other coordinates.",
      "One epoch costs N·N_c·N_seg + 2·⌊N/2⌋ evaluations, so few epochs fit a small budget."
    ],
    "reportedBenchmarks": "The original paper tuned fuzzy rule bases for function approximation and compared BEA with a pseudo-bacterial genetic algorithm. Dik's article tests the port on his Hilly, Forest and Megacity functions.",
    "reference": {"authors": "Norberto Eiji Nawa, Takeshi Furuhashi",
                  "title": "Fuzzy system parameters discovery by bacterial evolutionary algorithm",
                  "journal": "IEEE Transactions on Fuzzy Systems", "year": 1999, "volume": "7", "issue": "5", "pages": "608--616",
                  "doi": "10.1109/91.797983", "bibKey": "nawa1999bea"}
  },
  {
    "id": "choa", "acronym": "ChOA", "name": "Chimp Optimization Algorithm", "year": 2020, "status": "Original",
    "predecessorId": None, "family": TM, "group": None, "species": "Pan troglodytes (common chimpanzee)",
    "habitat": "Tropical forests of West and Central Africa",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Four hunting roles, attacker, barrier, chaser and driver, each pull the group with its own schedule; the chimps go where the four pulls average out.",
    "summary": "ChOA extends the leader-following scheme of grey wolf optimization with four leaders and four groups of coefficients that change at different rates, so the pull of each leader is strong or weak at different stages. Every chimp moves to the average of four points, one near each leader, and a chaotic multiplier perturbs its distance to them.",
    "biologicalInspiration": [
      "Chimpanzees hunting monkeys in the canopy take distinct roles: a driver pushes the prey, barriers block escape routes, chasers pursue and an attacker makes the capture.",
      "The paper adds that chimps become less cohesive late in a hunt, when individuals abandon their roles to get a share of the meat; the original algorithm models that as a chaotic phase."
    ],
    "bioMapping": [
      {"bio": "Attacker, barrier, chaser, driver", "phase": "Leaders", "math": "four best positions found so far"},
      {"bio": "Role-specific tactics", "phase": "Coefficients", "math": "C1, C2 with cube-root and cubic schedules"},
      {"bio": "Encircling the prey", "phase": "Move", "math": "x ← mean_k(L_k − A_k·|C_k·L_k − m·x|)"}
    ],
    "algorithmDescription": [
      "The four best-ever distinct positions are the attacker, barrier, chaser and driver. For each chimp and coordinate, four candidate points are computed, one from each leader, and the chimp moves to their mean; the move is unconditional.",
      "Each leader has its own coefficients. With u = t^{1/3} and w = t^3, C1 = [1.95 − 2u, 1.95 − 2u, 2.5 − 2w, 2.5 − 2w] scales the step and C2 = [2u + 0.5, 2w + 0.5, 2u + 0.5, 2w + 0.5] scales the leader; f = 2 − 2t shrinks everything. Each chimp has a fixed chaotic multiplier m from a piecewise map.",
      "The atlas follows Dik's BChimp port. Dik made A = f·C1·(2r − 1), which is zero-mean, because the published form A = 2f·C1·r − f is biased for C1 ≠ 1; he removed the late chaotic replacement phase, and he keeps the leaders as the four best positions ever found rather than the four best of the current population."
    ],
    "equations": [
      {"label": "Coefficients", "tex": "A_k = f\\,C1_k\\,(2r_1 - 1), \\quad C_k = C2_k\\, r_2, \\quad f = 2(1 - t/T)"},
      {"label": "Distance to a leader", "tex": "d_k = |C_k\\, L_k - m_i\\, x_i|"},
      {"label": "Move", "tex": "x_i \\leftarrow \\tfrac{1}{4}\\textstyle\\sum_{k=1}^{4} \\left(L_k - A_k\\, d_k\\right)"},
      {"label": "Schedules", "tex": "C1 = (1.95 - 2t^{1/3},\\ 1.95 - 2t^{1/3},\\ 2.5 - 2t^3,\\ 2.5 - 2t^3)"}
    ],
    "variables": [
      {"sym": "L_k", "desc": "Attacker, barrier, chaser, driver: the four best positions so far"},
      {"sym": "m_i", "desc": "Chaotic multiplier of chimp i (piecewise map, P = 0.4)"},
      {"sym": "f", "desc": "Global decay factor, 2 → 0"},
      {"sym": "C1_k, C2_k", "desc": "Step and leader scale of role k"}
    ],
    "pseudocode": [
      "Initialise N chimps; compute chaotic multipliers m_i",
      "for t = 1 … T do",
      "  update the four best-ever leaders",
      "  compute f, C1, C2",
      "  for each chimp and coordinate: four leader-relative points; move to their mean",
      "return the attacker"
    ],
    "operators": ["Elite Attraction", "Chaotic Map", "Adaptive Decay Radius", "Dual-Leader Guidance"],
    "strengths": [
      "Different schedules per role keep some leaders pulling hard while others pull softly, which slows the collapse seen in GWO.",
      "With the zero-mean A of the port, the search is no longer biased toward the origin."
    ],
    "failureModes": [
      "Moves are unconditional and centred on the leaders, so once the four leaders are close the population collapses onto them.",
      "Coefficients are drawn per coordinate, which adds noise but no information about the landscape.",
      "The original's bias toward the origin inflates results on benchmarks whose optimum is at the origin; the port fixes the bias but not old comparisons."
    ],
    "reportedBenchmarks": "The original paper tests 30 benchmark functions and engineering design problems against GWO, PSO and other methods. Dik's article compares ChOA with BChimp on his three test functions.",
    "reference": {"authors": "M. Khishe, M. R. Mosavi",
                  "title": "Chimp optimization algorithm",
                  "journal": "Expert Systems with Applications", "year": 2020, "volume": "149", "issue": None, "pages": "113338",
                  "doi": "10.1016/j.eswa.2020.113338", "bibKey": "khishe2020choa"}
  },
  {
    "id": "coyote", "acronym": "COA", "name": "Coyote Optimization Algorithm", "year": 2018, "status": "Original",
    "predecessorId": None, "family": TM, "group": None, "species": "Canis latrans (coyote)",
    "habitat": "North and Central American prairies, deserts, forests and cities",
    "simSupported": True, "complexity": "O(N · D · log N_c · T)",
    "tagline": "Coyotes live in packs; each learns from its alpha and from the pack's shared culture, pups are born from two parents, and coyotes sometimes change packs.",
    "summary": "COA divides the population into packs. Within a pack, each coyote moves by the sum of two random-weighted differences: toward the alpha (the pack's best) and toward the cultural tendency (the coordinate-wise median of the pack). Each pack produces one pup from two parents and a little random mutation, which replaces the worst coyote if it is better. Coyotes occasionally swap packs.",
    "biologicalInspiration": [
      "Coyotes live in small packs led by an alpha pair, share hunting and territorial behaviour within the pack, and young adults leave to join other packs.",
      "Pierezan and Coelho map these to a social update driven by the alpha and the pack's 'culture', to birth and death that renew each pack, and to transitions between packs that mix information."
    ],
    "bioMapping": [
      {"bio": "Alpha of the pack", "phase": "Social", "math": "best coyote in the pack"},
      {"bio": "Pack culture", "phase": "Social", "math": "coordinate-wise median of the pack"},
      {"bio": "Birth of a pup", "phase": "Renewal", "math": "two forced genes, others from parents or random with P_s = 1/D"},
      {"bio": "Leaving the pack", "phase": "Migration", "math": "swap with probability 0.005·N_c²"}
    ],
    "algorithmDescription": [
      "Coyotes are split into packs of N_c = 5. For each pack the alpha and the cultural tendency (median of each coordinate) are computed from the positions at the start of the iteration. Every coyote proposes x + r1·(alpha − x_rc1) + r2·(tend − x_rc2) with two random pack mates rc1, rc2 and keeps it only if strictly better.",
      "One pup per pack is created: two random coordinates are taken one from each parent, every other coordinate comes from parent 1 or parent 2 with probability (1 − P_s)/2 each or is random with P_s = 1/D. The pup replaces the worst coyote (the oldest on ties) if it is strictly better; ages are tracked for that tie-break.",
      "With probability 0.005·N_c² two coyotes from different packs swap packs. The atlas follows Dik's port, which uses packs of 5 like the paper; with the atlas population of 30 there are 6 packs instead of the paper's 20 (100 coyotes)."
    ],
    "equations": [
      {"label": "Cultural tendency", "tex": "\\text{cult}_{p,j} = \\operatorname{median}\\{x_{c,j} : c \\in p\\}"},
      {"label": "Social update", "tex": "x_c' = x_c + r_1 (\\alpha_p - x_{rc_1}) + r_2 (\\text{cult}_p - x_{rc_2})"},
      {"label": "Pup", "tex": "\\text{pup}_j = \\begin{cases} x_{r_1, j} & j = j_1 \\text{ or } r < (1 - P_s)/2 \\\\ x_{r_2, j} & j = j_2 \\text{ or } r < 1 - P_s \\\\ \\mathcal{U}(lb, ub) & \\text{otherwise} \\end{cases}"},
      {"label": "Pack exchange", "tex": "P_e = 0.005\\, N_c^2"}
    ],
    "variables": [
      {"sym": "N_c", "desc": "Coyotes per pack (5)"},
      {"sym": "\\alpha_p", "desc": "Best coyote of pack p"},
      {"sym": "P_s", "desc": "Scatter probability, 1/D"},
      {"sym": "P_e", "desc": "Probability of a pack exchange per iteration"}
    ],
    "pseudocode": [
      "Initialise coyotes and split them into packs of N_c",
      "for t = 1 … T do",
      "  with probability P_e swap two coyotes between packs",
      "  for each pack: compute alpha and median tendency; social update with greedy acceptance",
      "  each pack: create a pup; replace the worst (oldest) if the pup is better; age all coyotes",
      "return the best coyote"
    ],
    "operators": ["Multi-Population", "Differential Vector", "Centroid Guidance", "Family Recombination", "Greedy Selection"],
    "strengths": [
      "The median tendency is robust to outliers in the pack, and differences between random mates give DE-like self-scaling steps.",
      "Small packs keep several independent search threads, which suits multimodal landscapes."
    ],
    "failureModes": [
      "The update has no explicit step-size control; once a pack has converged its differences vanish and only pups and exchanges add variation.",
      "With few, small packs, exchanges are rare (P_e = 0.125 per iteration) and packs can converge to different local optima without sharing information."
    ],
    "reportedBenchmarks": "The original paper tests COA on 40 benchmark functions at D = 10 against PSO, GWO, ABC, FFA, CS and others.",
    "reference": {"authors": "Juliano Pierezan, Leandro dos Santos Coelho",
                  "title": "Coyote Optimization Algorithm: A New Metaheuristic for Global Optimization Problems",
                  "journal": "2018 IEEE Congress on Evolutionary Computation (CEC)", "year": 2018, "volume": None, "issue": None, "pages": "1--8",
                  "doi": "10.1109/CEC.2018.8477769", "bibKey": "pierezan2018coa"}
  },
  {
    "id": "cvo", "acronym": "CVO", "name": "Corona Virus Optimization", "year": 2022, "status": "Original",
    "predecessorId": None, "family": MI, "group": None, "species": "SARS-CoV-2 (an epidemic model, not an organism's behaviour)",
    "habitat": "Human populations during the COVID-19 pandemic",
    "simSupported": True, "complexity": "O(N · (D + log P) · T)",
    "tagline": "Carriers infect R0 new hosts each; only infections no worse than their carrier spread further, and the infected pool narrows as it grows.",
    "summary": "CVO keeps a pool of infected solutions. In each epoch every carrier in turn infects R0 new candidates by Gaussian perturbation; a candidate that is no worse than its carrier becomes infected. If the epoch improved the global best, the new infections replace the pool; otherwise they are added to it, and the pool is sorted and truncated.",
    "biologicalInspiration": [
      "An epidemic spreads from carriers to contacts at an average rate R0, and the number of infected people grows until immunity or measures stop it.",
      "The algorithm turns this into an elitist sampling scheme: the 'virus' is the search pattern, good solutions are carriers, and the pool of infected solutions is the population that drives the search."
    ],
    "bioMapping": [
      {"bio": "Carrier", "phase": "Pool", "math": "one of the best solutions found"},
      {"bio": "Basic reproduction number", "phase": "Spread", "math": "R0 = 5 candidates per carrier"},
      {"bio": "Successful infection", "phase": "Selection", "math": "candidate no worse than its carrier"},
      {"bio": "New wave", "phase": "Pool reset", "math": "pool replaced when the global best improves"}
    ],
    "algorithmDescription": [
      "The pool starts with the five best initial solutions and has a capacity of P = 4N. In each epoch the k-th of N candidates is spread from carrier ⌊k/R0⌋ of the sorted pool, with each coordinate perturbed by λ·N(0, 1), λ = ρ·(I/P)·(ub − lb), ρ = 0.1 and I the current pool size.",
      "A candidate no worse than its carrier joins the epoch's new infections. If the best candidate beats the global best, the pool is replaced by the new infections; otherwise they are appended. The pool is then sorted and cut to P.",
      "The atlas follows Dik's port (article 22887), which models the spread and the pool only. The paper's super-spreaders, virus variants, deaths and social-distancing measures are not in the port, and the step is scaled by the search range instead of being absolute. The step grows as the pool fills, so a larger pool means wider spreading."
    ],
    "equations": [
      {"label": "Spread", "tex": "v_j = c_j + \\lambda\\, \\mathcal{N}(0, 1), \\quad \\lambda = \\rho\\, \\frac{I}{P}\\,(ub - lb)"},
      {"label": "Infection", "tex": "v \\in \\mathcal{I}_{\\text{new}} \\iff f(v) \\le f(c)"},
      {"label": "Pool update", "tex": "\\mathcal{P} \\leftarrow \\begin{cases} \\mathcal{I}_{\\text{new}} & \\min f(\\mathcal{I}_{\\text{new}}) < f^* \\\\ \\mathcal{P} \\cup \\mathcal{I}_{\\text{new}} & \\text{otherwise} \\end{cases}"}
    ],
    "variables": [
      {"sym": "R_0", "desc": "Candidates spread by each carrier (5)"},
      {"sym": "\\rho", "desc": "Spread coefficient (0.1)"},
      {"sym": "I, P", "desc": "Current pool size and capacity (4N)"},
      {"sym": "c", "desc": "Carrier: a member of the sorted pool"}
    ],
    "pseudocode": [
      "Initialise N solutions; seed the pool with the best 5",
      "for t = 1 … T do",
      "  for k = 1 … N: spread a candidate from carrier ⌊k/R0⌋; keep it as an infection if no worse than the carrier",
      "  if the epoch improved the global best: pool ← new infections; else pool ← pool ∪ new infections",
      "  sort and truncate the pool to P",
      "return the best solution"
    ],
    "operators": ["Gaussian Perturbation", "Elitist Merge Selection", "Fitter-Pool Targeting", "Adaptive Decay Radius"],
    "strengths": [
      "Strongly elitist: only the best few carriers spread, so it refines a good region quickly.",
      "Resetting the pool on improvement keeps the search centred on the newest best region."
    ],
    "failureModes": [
      "Only the first ⌈N/R0⌉ carriers spread in an epoch, so the population is concentrated on a handful of points and multimodal functions are often missed.",
      "The step does not shrink with progress; it is set by the pool size, which only grows between improvements, so precision is limited.",
      "The candidate generation is isotropic Gaussian sampling, so rotated ill-conditioned functions converge slowly."
    ],
    "reportedBenchmarks": "The paper tests CVO on benchmark functions and engineering problems against GA, PSO and other methods. Dik's article tests the port on his three test functions.",
    "reference": {"authors": "Alireza Salehan, Arash Deldari",
                  "title": "Corona virus optimization (CVO): a novel optimization algorithm inspired from the Corona virus pandemic",
                  "journal": "The Journal of Supercomputing", "year": 2022, "volume": "78", "issue": "4", "pages": "5712--5743",
                  "doi": "10.1007/s11227-021-04100-z", "bibKey": "salehan2022cvo"}
  },
  {
    "id": "beluga", "acronym": "BWO", "name": "Beluga Whale Optimization", "year": 2022, "status": "Original",
    "predecessorId": None, "family": MA, "group": None, "species": "Delphinapterus leucas (beluga whale)",
    "habitat": "Arctic and sub-Arctic coastal waters",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Belugas swim in pairs, hunt with Lévy-like moves and sometimes die and sink, and the balance among the three shifts over the run.",
    "summary": "BWO lets each whale choose one of three moves by a balance factor that shrinks over the run: paired swimming with sine and cosine terms (exploration), a Lévy-flight move toward the best whale (exploitation), or a whale fall that drops the whale to a new position near another (escape).",
    "biologicalInspiration": [
      "Belugas often swim in synchronised pairs, hunt cooperatively and share information about prey. Whales that die sink to the sea floor, and the whale fall feeds a whole community.",
      "The algorithm turns the paired swimming into an exploration move, the hunt into a Lévy-flight exploitation move and the whale fall into a small chance of relocation, which falls over the run."
    ],
    "bioMapping": [
      {"bio": "Paired swimming", "phase": "Exploration", "math": "x_pj + (x_r,p1 − x_pj)(1 + r1)·sin/cos(2πr2)"},
      {"bio": "Cooperative hunting", "phase": "Exploitation", "math": "r3·best − r4·x + C1·L_F·(x_r − x)"},
      {"bio": "Whale fall", "phase": "Escape", "math": "r5·x − r6·x_r + r7·X_step"}
    ],
    "algorithmDescription": [
      "Each whale draws a balance factor B_f = B0·(1 − t/2), B0 ~ U(0, 1). If B_f ≤ W_f = 0.1 − 0.05t, it falls: the new position is r5·x − r6·x_r + r7·X_step with X_step = (ub − lb)·exp(−C2·t), C2 = 2·W_f·N.",
      "If B_f > 0.5 it explores: each coordinate copies a random coordinate p_j of itself and moves it toward coordinate p1 of a random whale, with a sine term on even and a cosine term on odd coordinates. Otherwise it exploits: r3·best − r4·x + C1·L_F·(x_r − x), with C1 = 2r4(1 − t) and L_F a Lévy step (β = 1.5, scale 0.05).",
      "The atlas follows Dik's port of the original, which evaluates each whale once per iteration with the fall as one of three branches; the paper applies the fall as a separate step after exploration and exploitation. Selection is greedy."
    ],
    "equations": [
      {"label": "Balance factor", "tex": "B_f = B_0\\,(1 - t/2T), \\quad W_f = 0.1 - 0.05\\,t/T"},
      {"label": "Exploration", "tex": "x_{i,j}' = x_{i,p_j} + (x_{r,p_1} - x_{i,p_j})(1 + r_1)\\,\\{\\sin, \\cos\\}(2\\pi r_2)"},
      {"label": "Exploitation", "tex": "x_i' = r_3\\, x^* - r_4\\, x_i + C_1\\, L_F\\, (x_r - x_i), \\quad C_1 = 2 r_4 (1 - t/T)"},
      {"label": "Whale fall", "tex": "x_i' = r_5\\, x_i - r_6\\, x_r + r_7\\, X_{\\text{step}}, \\quad X_{\\text{step}} = (ub - lb)\\, e^{-C_2 t/T}"}
    ],
    "variables": [
      {"sym": "B_f", "desc": "Balance factor; > 0.5 explores, ≤ 0.5 exploits"},
      {"sym": "W_f", "desc": "Whale-fall probability threshold, 0.1 → 0.05"},
      {"sym": "L_F", "desc": "Lévy step, β = 1.5, scaled by 0.05"},
      {"sym": "x_r", "desc": "A random other whale"}
    ],
    "pseudocode": [
      "Initialise N whales; evaluate",
      "for t = 1 … T do",
      "  for each whale: draw B_f",
      "    if B_f ≤ W_f: whale fall; elif B_f > 0.5: paired swimming; else: Lévy hunting toward the best",
      "    evaluate; keep the move if it is better",
      "return the best whale"
    ],
    "operators": ["Trigonometric Wave", "Lévy Flight", "Elite Attraction", "Regeneration Restart", "Greedy Selection"],
    "strengths": [
      "The three moves are cheap and the balance between them is automatic, with no parameters to tune.",
      "Whale falls give a small, steady rate of relocation that helps on deceptive functions such as Schwefel's."
    ],
    "failureModes": [
      "The exploitation and fall moves are scalar combinations such as r3·best − r4·x, which contract toward the origin when the population is near it. The atlas smoke test finds BWO very strong on unshifted functions and very weak on shifted ones (shifted 10-D sphere: error ≈ 7·10³ after 20,000 evaluations).",
      "The exploration move copies coordinates across dimensions (p_j, p1), which mixes coordinates of different meaning and breaks on non-symmetric bounds."
    ],
    "reportedBenchmarks": "The original paper tests BWO on 30 benchmark functions (unimodal, multimodal, composition) and four engineering problems, mostly with the optimum at the origin, against 15 metaheuristics.",
    "reference": {"authors": "Changting Zhong, Gang Li, Zeng Meng",
                  "title": "Beluga whale optimization: A novel nature-inspired metaheuristic algorithm",
                  "journal": "Knowledge-Based Systems", "year": 2022, "volume": "251", "issue": None, "pages": "109215",
                  "doi": "10.1016/j.knosys.2022.109215", "bibKey": "zhong2022bwo"}
  },
  {
    "id": "aoa_arch", "acronym": "AOA", "name": "Archimedes Optimization Algorithm", "year": 2021, "status": "Original",
    "predecessorId": None, "family": PH, "group": None, "species": "None: immersed objects and Archimedes' principle (physics)",
    "habitat": "A fluid in which objects of different density and volume settle",
    "simSupported": True, "complexity": "O(N · D · T)",
    "tagline": "Objects in a fluid collide, settle and drift toward the object in equilibrium; their accelerations decide how far each one moves.",
    "summary": "AOA gives each solution a density, a volume and an acceleration per coordinate. Densities and volumes drift toward those of the best object. Early on, objects 'collide' and take their acceleration from a random object, and move relative to random objects (exploration); later they take it from the best object and move around it (exploitation). The normalised acceleration is the step size.",
    "biologicalInspiration": [
      "Archimedes' principle: an immersed object feels a buoyant force equal to the weight of the displaced fluid, so objects of different density and volume accelerate until they settle at equilibrium.",
      "AOA is a physics-inspired, not a bio-inspired method. It is included as a reference point because it appears in the user-supplied MQL5 series and in comparison tables of many bio-inspired papers."
    ],
    "bioMapping": [
      {"bio": "Density and volume of an object", "phase": "Attributes", "math": "den, vol ∈ (0, 1)^D drift toward the best's"},
      {"bio": "Collision between objects", "phase": "Exploration", "math": "acceleration from a random object (TF ≤ 0.45)"},
      {"bio": "Equilibrium", "phase": "Exploitation", "math": "acceleration from the best object; move around x_best"}
    ],
    "algorithmDescription": [
      "With TF = exp(t − 1) (t the run fraction) and d = exp(1 − t) − t, densities and volumes move a random fraction toward the best object's. The acceleration of each coordinate is (den_m + vol_m·acc_m)/(den·vol·r) with m a random object while TF < 0.45 and the best object afterwards, and is normalised over all objects and coordinates to [0.1, 0.9].",
      "While TF < 0.4, objects move by x + 2·r·acc·(x_rand − x)·d. Afterwards, x_best ± 6·r·acc·(T·x_best − x)·d with T = min(2·TF, 1) and the sign set by p = 2r − 0.5. New positions are kept only if better.",
      "The atlas follows Dik's port, whose switch thresholds are 0.45 and 0.4 rather than the paper's 0.5. The code attached to his article fixes the time variable at 1, so TF and d do not change; the atlas uses the schedule the article describes. The paper also uses C1 = 2, C2 = 6, C3 = 2 and C4 = 0.5 constants; these appear above as 2, 6, the factor in T and the 0.5 in p."
    ],
    "equations": [
      {"label": "Transfer and density factors", "tex": "TF = \\exp\\!\\left(\\tfrac{t - T}{T}\\right), \\quad d = \\exp\\!\\left(\\tfrac{T - t}{T}\\right) - \\tfrac{t}{T}"},
      {"label": "Attributes", "tex": "\\rho_i \\leftarrow \\rho_i + r(\\rho_{\\text{best}} - \\rho_i), \\quad V_i \\leftarrow V_i + r(V_{\\text{best}} - V_i)"},
      {"label": "Acceleration", "tex": "a_i = \\frac{\\rho_m + V_m a_m}{r\\,\\rho_i V_i}, \\quad a_i \\leftarrow 0.9\\, \\frac{a_i - \\min a}{\\max a - \\min a} + 0.1"},
      {"label": "Moves", "tex": "x_i' = \\begin{cases} x_i + 2 r\\, a_i (x_{\\text{rand}} - x_i)\\, d & TF < 0.4 \\\\ x_{\\text{best}} \\pm 6 r\\, a_i (\\min(2TF, 1)\\, x_{\\text{best}} - x_i)\\, d & \\text{otherwise} \\end{cases}"}
    ],
    "variables": [
      {"sym": "\\rho_i, V_i", "desc": "Density and volume of object i (per coordinate)"},
      {"sym": "a_i", "desc": "Normalised acceleration: the step scale"},
      {"sym": "TF", "desc": "Transfer factor, exp(t − 1): exploration → exploitation"},
      {"sym": "d", "desc": "Density decreasing factor"}
    ],
    "pseudocode": [
      "Initialise positions, densities, volumes and accelerations",
      "for t = 1 … T do",
      "  compute TF and d; move densities and volumes toward the best object's",
      "  acceleration from a random object (collision) or the best; normalise to [0.1, 0.9]",
      "  explore around random objects or exploit around the best; greedy acceptance",
      "return the best object"
    ],
    "operators": ["Elite Attraction", "Adaptive Decay Radius", "Phase-Free Random Switching", "Greedy Selection"],
    "strengths": [
      "The normalised acceleration adapts the step per coordinate without a user-set step size.",
      "A clear switch from exploration to exploitation, set by TF."
    ],
    "failureModes": [
      "The exploitation move scales x_best by min(2·TF, 1) < 1 early in that phase, which pulls toward the origin and inflates results when the optimum is at the origin.",
      "Densities and volumes converge to the best object's, after which the acceleration normalisation is driven by the random factor r alone.",
      "It is a physics metaphor, so the atlas lists it under a separate reference family."
    ],
    "reportedBenchmarks": "The paper tests AOA on CEC 2017 and four engineering design problems against GA, PSO, L-SHADE, EPSDE and other methods.",
    "reference": {"authors": "Fatma A. Hashim, Kashif Hussain, Essam H. Houssein, Mai S. Mabrouk, Walid Al-Atabany",
                  "title": "Archimedes optimization algorithm: a new metaheuristic algorithm for solving optimization problems",
                  "journal": "Applied Intelligence", "year": 2021, "volume": "51", "issue": "3", "pages": "1531--1551",
                  "doi": "10.1007/s10489-020-01893-z", "bibKey": "hashim2021aoa"}
  },
  {
    "id": "aca", "acronym": "ACA", "name": "Andean Condor Algorithm", "year": 2019, "status": "Original",
    "predecessorId": None, "family": AV, "group": None, "species": "Vultur gryphus (Andean condor)",
    "habitat": "High Andes, from Venezuela to Tierra del Fuego",
    "simSupported": True, "complexity": "O(N · (D + log N) · T)",
    "tagline": "The better condors circle their patch closely; the rest fly off to search new ground, and some swap roles each day.",
    "summary": "ACA splits the population by rank. Condors in the better part intensify: they change one coordinate by a small increment of one of four sizes. The rest explore: they redraw half of their coordinates at random. A fixed share of condors swaps roles each iteration, and moves that are no worse are kept.",
    "biologicalInspiration": [
      "Andean condors soar for hours over large areas looking for carrion and, once food is found, circle and descend around it; older, dominant birds feed first.",
      "Almonacid and Soto designed ACA for the manufacturing cell-formation problem: a binary assignment of machines to cells. The continuous form used here is Dik's adaptation."
    ],
    "bioMapping": [
      {"bio": "Dominant birds circling food", "phase": "Intensification", "math": "one coordinate changed by a small increment"},
      {"bio": "Soaring search", "phase": "Exploration", "math": "⌊D/2⌋ coordinates redrawn uniformly"},
      {"bio": "Changing behaviour", "phase": "Role swap", "math": "role flipped with PC = 0.2"}
    ],
    "algorithmDescription": [
      "Condors are ranked by fitness. Those with rank/N < DP = 0.5 intensify and the others explore; each condor's role is then flipped with probability PC = 0.2.",
      "Intensification adds one increment to one random coordinate, chosen from four kinds: U(0.3·lb, 0.3·ub), U(0.1·lb, 0.1·ub), U(−1, 1) or U(−0.05, 0.05). Exploration redraws ⌊D/2⌋ random coordinates uniformly in the bounds. A move is kept if it is not worse.",
      "The original paper is a binary method for cell formation (published in Natural Computing, online 2018, in print 2019); the continuous rules follow Dik's port (article 22525), whose rule for balancing the two roles had to be reconstructed in the atlas from his description."
    ],
    "equations": [
      {"label": "Role", "tex": "\\text{intensify}_i = \\left[\\tfrac{\\text{rank}_i}{N} < DP\\right] \\oplus [r < PC]"},
      {"label": "Intensification", "tex": "x_{i,j} \\leftarrow x_{i,j} + \\delta, \\quad \\delta \\in \\{\\mathcal{U}(0.3\\,lb, 0.3\\,ub),\\ \\mathcal{U}(0.1\\,lb, 0.1\\,ub),\\ \\mathcal{U}(-1, 1),\\ \\mathcal{U}(-0.05, 0.05)\\}"},
      {"label": "Exploration", "tex": "x_{i,j} \\sim \\mathcal{U}(lb, ub) \\text{ for } \\lfloor D/2 \\rfloor \\text{ random } j"}
    ],
    "variables": [
      {"sym": "DP", "desc": "Share of the population that intensifies (0.5)"},
      {"sym": "PC", "desc": "Role-flip probability (0.2)"},
      {"sym": "\\delta", "desc": "Intensification increment, one of four sizes"}
    ],
    "pseudocode": [
      "Initialise N condors; evaluate",
      "for t = 1 … T do",
      "  rank the condors; assign roles by DP and flip each with probability PC",
      "  intensifiers: change one coordinate by a small increment; explorers: redraw half the coordinates",
      "  evaluate; keep the move if it is not worse",
      "return the best condor"
    ],
    "operators": ["Coordinate Subspace Sampling", "Rank-Ordered Neighbors", "Hyper-Heuristic Switching", "Greedy Selection"],
    "strengths": [
      "Very simple and parameter-light; one-coordinate moves work well on separable functions.",
      "The four increment sizes give a crude multi-scale local search."
    ],
    "failureModes": [
      "Intensification changes one coordinate at a time, so in D dimensions improvement on non-separable or rotated functions needs about D times more evaluations.",
      "The increments do not shrink, so the final precision is limited by the smallest increment (±0.05).",
      "Exploration redraws half the coordinates uniformly, which almost always makes a good solution worse late in the run."
    ],
    "reportedBenchmarks": "The original paper solves 90 cell-formation instances. Dik's article tests the continuous port on his three test functions.",
    "reference": {"authors": "Boris Almonacid, Ricardo Soto",
                  "title": "Andean Condor Algorithm for cell formation problems",
                  "journal": "Natural Computing", "year": 2019, "volume": "18", "issue": "2", "pages": "351--381",
                  "doi": "10.1007/s11047-018-9675-0", "bibKey": "almonacid2019aca"}
  }
]
