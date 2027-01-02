// BioOpt Atlas — Verified Algorithm Catalog
window.BIOOPT_DATA = {
  "atlas": "BioOpt Atlas",
  "version": "3.0.0",
  "yearRange": "1999-2026",
  "count": 78,
  "algorithms": [
    {
      "id": "aao",
      "acronym": "AAO",
      "name": "Aye-Aye Optimizer",
      "year": 2026,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "species": "Daubentonia madagascariensis",
      "habitat": "Madagascar nocturnal rainforest canopy",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Three-stage percussive foraging with decaying acoustic localization radius and boundary repair.",
      "summary": "Models the nocturnal percussive foraging of the Madagascar aye-aye through sequential exploratory tapping, exponentially contracting acoustic localization, and fine-grained extraction around elite candidates.",
      "biologicalInspiration": [
        "The aye-aye (Daubentonia madagascariensis) is the world's largest nocturnal primate and the only primate known to hunt via percussive foraging—a specialized form of echolocation through solid wood. Moving along decaying branches in complete darkness, it rapidly taps tree bark up to eight times per second using an extraordinarily thin, ball-and-socket-jointed third digit.",
        "As the finger strikes wood, the aye-aye angles its oversized, parabolic ears forward to listen for subtle acoustic resonance changes that betray hollow insect-larvae galleries hidden centimeters beneath the surface. Once a resonant cavity is detected, the primate narrows its tapping grid to pinpoint the exact tunnel geometry before gnawing through the bark with continuously growing incisors and hooking the larva out with its elongated digit.",
        "In optimization terms, this natural sequence maps directly onto a continuous transition from wide-area acoustic probing (global exploration), through a shrinking sensory radius around resonant basins (focused localization), to high-precision extraction (local exploitation) regulated by both iteration progress and spatial proximity to the best-known solution."
      ],
      "bioMapping": [
        {
          "bio": "Rhythmic bark tapping across branches",
          "phase": "Exploratory Percussion",
          "math": "Broad stochastic perturbation across bounds to probe undiscovered basins"
        },
        {
          "bio": "Listening for hollow acoustic resonance",
          "phase": "Focused Localization",
          "math": "Iteration-decaying search radius R(t) contracting around promising regions"
        },
        {
          "bio": "Inserting elongated third digit into cavity",
          "phase": "Local Extraction",
          "math": "Distance-weighted local intensification toward global best X*"
        },
        {
          "bio": "Redirecting off-branch slips back to trunk",
          "phase": "Boundary Repair",
          "math": "Exponentially weighted pull of out-of-bounds variables toward a reference agent"
        }
      ],
      "algorithmDescription": [
        "Unlike velocity-based swarms such as PSO, AAO uses a unified position-update framework driven by iteration-aware and distance-aware adaptive factors. Each candidate solution represents a 'tap location' in the D-dimensional search space.",
        "During early iterations, a large tapping radius R(t) encourages broad exploratory percussion across the domain. As iterations advance, R(t) decays smoothly, shifting agents into focused localization where candidate trajectories contract around the leading resonant position X*. In the final extraction phase, fine stochastic perturbations refine local precision while a soft boundary-repair operator pulls out-of-bounds taps back toward feasible reference points rather than hard-clamping them on the boundary."
      ],
      "equations": [
        {
          "label": "Initialization",
          "tex": "X_i^{(0)} = L_b + \\mathbf{r} \\odot (U_b - L_b), \\quad \\mathbf{r} \\sim \\mathcal{U}(0,1)^D"
        },
        {
          "label": "Adaptive Tapping Radius",
          "tex": "R(t) = R_0 \\cdot \\exp\\!\\left(-\\alpha \\frac{t}{T}\\right)"
        },
        {
          "label": "Exploratory Percussion & Localization",
          "tex": "X_i^{(t+1)} = X_i^{(t)} + R(t) \\cdot \\left(X_{\\text{best}}^{(t)} - X_i^{(t)}\\right) + \\beta(t) \\cdot \\mathbf{n}_i \\odot (X_{r_1}^{(t)} - X_{r_2}^{(t)})"
        },
        {
          "label": "Local Extraction Refinement",
          "tex": "X_i^{(t+1)} = X_{\\text{best}}^{(t)} + \\gamma \\cdot R(t) \\cdot (2\\mathbf{u} - 1) \\odot \\left|X_{\\text{best}}^{(t)} - X_i^{(t)}\\right|"
        }
      ],
      "variables": [
        {
          "sym": "X_i^{(t)}",
          "desc": "Position vector of the i-th tap candidate at iteration t"
        },
        {
          "sym": "X_{\\text{best}}^{(t)}",
          "desc": "Best resonant solution discovered up to iteration t"
        },
        {
          "sym": "R(t)",
          "desc": "Exponentially decaying acoustic tapping radius"
        },
        {
          "sym": "\\mathbf{n}_i, \\mathbf{u}",
          "desc": "Standard normal and uniform random vectors"
        },
        {
          "sym": "T",
          "desc": "Maximum number of optimization iterations"
        }
      ],
      "pseudocode": [
        "Initialize N tap positions X_i uniformly in [Lb, Ub]",
        "Evaluate fitness f(X_i) and identify global best X_best",
        "for t = 1 to T do",
        "  Compute decaying tapping radius R(t) = exp(-alpha * t / T)",
        "  for each agent i = 1 to N do",
        "    if t < T/3 then  // Phase 1: Exploratory Percussion",
        "      Update X_i via broad differential tapping perturbation",
        "    else if t < 2T/3 then  // Phase 2: Focused Localization",
        "      Contract X_i toward X_best scaled by R(t) and acoustic noise",
        "    else  // Phase 3: Local Extraction",
        "      Fine-tune X_i inside narrow cavity around X_best",
        "    Apply soft exponential boundary repair if outside [Lb, Ub]",
        "    Accept new position if fitness improves (greedy selection)",
        "return X_best"
      ],
      "operators": [
        "Adaptive Decay Radius",
        "Elite Attraction",
        "Differential Vector",
        "Soft Boundary Repair",
        "Greedy Selection"
      ],
      "strengths": [
        "Smooth exponential schedule avoids abrupt exploration-to-exploitation cliff.",
        "Soft boundary repair prevents artificial particle clustering along box constraints.",
        "Low per-iteration overhead with minimal hyperparameter burden."
      ],
      "failureModes": [
        "Strong attraction to a single X_best during Phase 2 can cause premature convergence on deceptive multimodal functions such as Schwefel.",
        "Exponential decay rate alpha requires tuning when total evaluation budgets are very short or very long."
      ],
      "reportedBenchmarks": "Authors report competitive rankings on classical functions, CEC2022 benchmarks, and constrained engineering design tasks relative to PSO, GWO, and recent swarm optimizers.",
      "reference": {
        "authors": "Sobhan Hajmohammadi, Mohammad Javad Mahmoodabadi, Shahrzad Saremi, Rania Shibl, Mingzhong Wang, Mansooreh Mirzaei",
        "title": "Aye-Aye Optimizer (AAO): A Bio-Inspired Metaheuristic Algorithm Based on the Percussive Foraging Strategy",
        "journal": "International Journal of Computational Intelligence Systems",
        "year": 2026,
        "volume": "",
        "issue": "",
        "pages": "Article in Press",
        "doi": "10.1007/s44196-026-01608-1",
        "bibKey": "hajmohammadi2026aao"
      },
      "group": null
    },
    {
      "id": "gso",
      "acronym": "GSO",
      "name": "Glider Snake Optimizer",
      "year": 2026,
      "status": "Original",
      "predecessorId": null,
      "family": "Reptiles & Gliders",
      "species": "Chrysopelea paradisi",
      "habitat": "Southeast Asian tropical rainforest canopy",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Aerodynamic canopy gliding using sinusoidal lateral undulation and lift-to-drag descent vectors.",
      "summary": "Translates the mid-air gliding biomechanics of flying snakes (Chrysopelea) into undulating trajectories that sweep broad aerial corridors before landing on high-fitness optima.",
      "biologicalInspiration": [
        "Paradise tree snakes (Chrysopelea paradisi) of Southeast Asia launch themselves from high rainforest branches and glide horizontally over 20 meters without wings. Mid-leap, the snake splays its ribs outward to flatten its cylindrical body into a concave C-shaped cross-section—effectively transforming its entire torso into an aerodynamic airfoil.",
        "Crucially, gliding snakes do not fall rigidly: they execute continuous sinusoidal lateral undulations in mid-air. Biomechanical studies show this S-wave oscillation stabilizes pitch and roll while generating positive lift vortices that extend glide distance and allow deliberate steering around branches toward a target tree.",
        "GSO abstracts this flight dynamic into search trajectories governed by two coupled forces: a directed glide vector toward superior canopy perches (elite solutions) and a decaying sinusoidal lateral wave that sweeps across neighboring basins during transit."
      ],
      "bioMapping": [
        {
          "bio": "Launching from high canopy into open air",
          "phase": "Canopy Launch (Exploration)",
          "math": "Long-range directional jumps perturbed by randomized glide angles"
        },
        {
          "bio": "Mid-air S-wave lateral undulation",
          "phase": "Aerodynamic Glide Oscillation",
          "math": "Sinusoidal/cosine wave modulation perpendicular to the elite vector"
        },
        {
          "bio": "Adjusting lift-to-drag ratio before touchdown",
          "phase": "Targeted Landing (Exploitation)",
          "math": "Damped trajectory convergence toward the best perch X*"
        },
        {
          "bio": "Mid-flight banking to avoid obstacles",
          "phase": "Adaptive Perturbation",
          "math": "Stochastic re-orientation using random peer differences"
        }
      ],
      "algorithmDescription": [
        "GSO represents each search agent as a gliding snake moving through a continuous D-dimensional canopy. A time-varying glide ratio controls the trade-off between long horizontal sweeps (exploration) and steep, precise descents (exploitation).",
        "In the gliding exploration regime, agents combine attraction toward promising perches with oscillatory sinusoidal displacements proportional to their distance from elites, allowing trajectories to curve over ridges rather than traveling along rigid straight lines. As the iteration index nears T, aerodynamic damping shrinks the undulation amplitude so snakes settle precisely onto the global optimum."
      ],
      "equations": [
        {
          "label": "Lift-to-Drag Decay Factor",
          "tex": "L(t) = \\left(1 - \\frac{t}{T}\\right)^2 \\cdot \\cos\\!\\left(\\frac{\\pi t}{2T}\\right)"
        },
        {
          "label": "Undulating Aerial Glide (Exploration)",
          "tex": "X_i^{(t+1)} = X_i^{(t)} + L(t) \\cdot \\sin(2\\pi r_1) \\cdot \\left(X_{\\text{best}}^{(t)} - X_i^{(t)}\\right) + r_2 \\cdot (X_{r_1}^{(t)} - X_{r_2}^{(t)})"
        },
        {
          "label": "Controlled Canopy Landing (Exploitation)",
          "tex": "X_i^{(t+1)} = X_{\\text{best}}^{(t)} + L(t) \\cdot \\cos(2\\pi r_3) \\cdot \\left|X_{\\text{best}}^{(t)} - X_i^{(t)}\\right|"
        }
      ],
      "variables": [
        {
          "sym": "L(t)",
          "desc": "Aerodynamic lift-to-drag damping coefficient decreasing from 1 to 0"
        },
        {
          "sym": "r_1, r_2, r_3",
          "desc": "Uniform random scalars in [0, 1] controlling wave phase and amplitude"
        },
        {
          "sym": "X_{\\text{best}}^{(t)}",
          "desc": "Highest-fitness canopy perch (global best candidate)"
        },
        {
          "sym": "X_{r_1}, X_{r_2}",
          "desc": "Two distinct randomly sampled peer agents"
        }
      ],
      "pseudocode": [
        "Initialize N snake positions within [Lb, Ub] and evaluate fitness",
        "Identify leading canopy perch X_best",
        "for t = 1 to T do",
        "  Compute lift-to-drag factor L(t)",
        "  for each snake i = 1 to N do",
        "    if rand < 0.5 * (1 - t/T) + 0.2 then  // Aerial Glide",
        "      Apply sinusoidal lateral undulation + peer differential glide",
        "    else  // Targeted Landing",
        "      Execute damped cosine descent toward X_best",
        "    Clamp to [Lb, Ub] and retain improved solution",
        "  Update X_best",
        "return X_best"
      ],
      "operators": [
        "Trigonometric Wave",
        "Elite Attraction",
        "Differential Vector",
        "Adaptive Decay Radius"
      ],
      "strengths": [
        "Oscillatory glide paths traverse curved valleys (e.g., Rosenbrock) more gracefully than purely radial steps.",
        "Lower trial-to-trial variance reported across smooth and multimodal engineering benchmarks."
      ],
      "failureModes": [
        "Reliance on trigonometric scaling toward X_best shares structural similarity with Sine-Cosine Algorithm (SCA) and Whale Optimization (WOA).",
        "Can lose directional momentum on flat plateaus where gradients and peer dispersion shrink early."
      ],
      "reportedBenchmarks": "Authors report strong convergence speed and low variance across global benchmark suites and constrained engineering design tasks.",
      "reference": {
        "authors": "El-Sayed M. El-kenawy, Nima Khodadadi, Seyedali Mirjalili, Ahmed M. Zaki, Abdelhameed Ibrahim, Amel Ali Alhussan, Doaa Sami Khafaga, Marwa M. Eid",
        "title": "Glider snake optimizer (GSO): a nature-inspired metaheuristic algorithm for global and engineering optimization problems",
        "journal": "Artificial Intelligence Review",
        "year": 2026,
        "volume": "59",
        "issue": "3",
        "pages": "",
        "doi": "10.1007/s10462-026-11504-x",
        "bibKey": "elkenawy2026gso"
      },
      "group": null
    },
    {
      "id": "isfoa",
      "acronym": "ISFOA",
      "name": "Improved Superb Fairy-wren Optimization",
      "year": 2026,
      "status": "Enhanced Variant",
      "predecessorId": "sfwoa",
      "family": "Avian & Aerial Foragers",
      "species": "Malurus cyaneus (Enhanced Variant)",
      "habitat": "Southeastern Australian scrubland & woodland",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Multi-strategy upgrade of Superb Fairy-wren OA adding Chebyshev chaos, Cauchy-Gaussian mutation, and t-distribution perturbation.",
      "summary": "Addresses local-optima trapping and late-stage precision loss in the 2025 Superb Fairy-wren Optimization Algorithm via four targeted mathematical operators verified through ablation analysis.",
      "biologicalInspiration": [
        "ISFOA retains the biological foundation of the 2025 Superb Fairy-wren Optimization Algorithm (Malurus cyaneus)—specifically juvenile growth, cooperative breeding/feeding, and alarm-triggered predator evasion—but explicitly acknowledges that raw biological analogies often suffer from uneven initial coverage and premature convergence.",
        "Rather than inventing a new animal metaphor, ISFOA introduces four mathematically motivated enhancements: Chebyshev chaotic mapping for well-dispersed initial territories, an adaptive nonlinear inertia weight to smooth the shift from foraging to fine nesting, a hybrid Cauchy-Gaussian mutation to escape local traps, and iteration-scaled Student's t-distribution perturbation."
      ],
      "bioMapping": [
        {
          "bio": "Initial territory dispersal across scrubland",
          "phase": "Chebyshev Chaotic Init",
          "math": "Deterministic chaotic map x_{k+1} = cos(k · arccos(x_k))"
        },
        {
          "bio": "Adaptive adult foraging radius over season",
          "phase": "Adaptive Weighting",
          "math": "Nonlinear decay weight modulating step size between global & local search"
        },
        {
          "bio": "Sudden evasive bursts vs. careful foraging",
          "phase": "Cauchy-Gaussian Mutation",
          "math": "Heavy-tailed Cauchy jumps blended with fine Gaussian refinement"
        },
        {
          "bio": "Age-dependent flight exploration",
          "phase": "t-Distribution Perturbation",
          "math": "Degrees of freedom df = t transitions from Cauchy-like to Gaussian-like"
        }
      ],
      "algorithmDescription": [
        "ISFOA is a textbook example of an explicitly linked variant in modern metaheuristic literature. Instead of uniform pseudo-random initialization, it seeds the population with a Chebyshev chaotic sequence to reduce empty voids in high-dimensional boxes.",
        "During search updates, an adaptive weighting coefficient scales the influence of the breeding leader, while a hybrid Cauchy–Gaussian mutation and iteration-indexed Student's t-distribution perturbation act on elite and stagnating agents—behaving like wide Cauchy jumps early in the run (low degrees of freedom) and tightening into Gaussian micro-steps late in the run (high degrees of freedom)."
      ],
      "equations": [
        {
          "label": "Chebyshev Chaotic Initialization",
          "tex": "z_{k+1} = \\cos\\!\\left(k \\cdot \\arccos(z_k)\\right), \\quad z_k \\in [-1, 1]"
        },
        {
          "label": "t-Distribution Elite Perturbation",
          "tex": "X_{\\text{new}} = X_{\\text{best}} + X_{\\text{best}} \\cdot t(\\text{df} = \\text{iter})"
        },
        {
          "label": "Cauchy-Gaussian Hybrid Mutation",
          "tex": "X_{\\text{mut}} = X_{\\text{best}} \\cdot \\left(1 + \\lambda_1 \\cdot \\text{Cauchy}(0,1) + \\lambda_2 \\cdot \\mathcal{N}(0,1)\\right)"
        }
      ],
      "variables": [
        {
          "sym": "z_k",
          "desc": "Chebyshev chaotic sequence state mapped into [Lb, Ub]"
        },
        {
          "sym": "t(\\text{df})",
          "desc": "Student's t-distributed random variate with degrees of freedom equal to current iteration"
        },
        {
          "sym": "\\lambda_1, \\lambda_2",
          "desc": "Adaptive mixing weights balancing Cauchy exploration and Gaussian exploitation"
        }
      ],
      "pseudocode": [
        "Initialize N fairy-wren agents via Chebyshev chaotic mapping",
        "Evaluate fitness and locate global best X_best",
        "for t = 1 to T do",
        "  Update adaptive weight w(t) and risk factor s",
        "  for each agent i = 1 to N do",
        "    Execute base SFWOA phase (growth, breeding/feeding, or predator evasion) scaled by w(t)",
        "  Apply hybrid Cauchy-Gaussian mutation to top candidates",
        "  Apply Student t(df=t) perturbation around X_best and keep if improved",
        "return X_best"
      ],
      "operators": [
        "Chaotic Map",
        "Cauchy Mutation",
        "Gaussian Perturbation",
        "t-Distribution",
        "Elite Attraction",
        "Greedy Selection"
      ],
      "strengths": [
        "Includes an explicit ablation study on CEC2021 quantifying each individual operator's contribution.",
        "Student's t-distribution smoothly interpolates between heavy-tailed exploration and Gaussian local refinement."
      ],
      "failureModes": [
        "Multiplicative perturbation X_best * (1 + t(df)) exhibits strong zero-origin bias when the true optimum lies near zero versus shifted far away.",
        "Higher per-iteration function evaluation count due to extra mutation checks if not strictly budgeted by total FEs."
      ],
      "reportedBenchmarks": "Authors report ablation-verified gains over baseline SFWOA and 8 metaheuristics on CEC2005, CEC2021, and 7 engineering design problems.",
      "reference": {
        "authors": "Yachao Cao, Hexuan Lv, Yanping Cui, Zhe Wu, Qiang Zhang",
        "title": "Improved Superb Fairy-Wren Optimization Algorithm and Its Application",
        "journal": "Biomimetics",
        "year": 2026,
        "volume": "11",
        "issue": "2",
        "pages": "93",
        "doi": "10.3390/biomimetics11020093",
        "bibKey": "cao2026isfoa"
      },
      "group": null
    },
    {
      "id": "sfoa",
      "acronym": "SFOA",
      "name": "Starfish Optimization Algorithm",
      "year": 2025,
      "status": "Original",
      "predecessorId": null,
      "family": "Marine & Aquatic Organisms",
      "species": "Asteroidea (Sea Stars)",
      "habitat": "Benthic coastal reefs & ocean floor",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Hybrid 5D/1D radial-arm exploration, two-directional cardiac-stomach preying, and limb-regeneration escapes.",
      "summary": "Inspired by five-armed starfish locomotion, eversible-stomach preying, and limb regeneration, SFOA adapts its exploration geometry to problem dimensionality and was benchmarked against 100 optimizers.",
      "biologicalInspiration": [
        "Sea stars (class Asteroidea) possess radial pentamerous symmetry—typically five arms lined with hydraulic tube feet and light-sensitive eyespots at each tip. When foraging across rocky seabeds, each arm samples its surrounding microenvironment independently while coordinating toward chemical cues from bivalve prey.",
        "Upon locating prey such as mussels, a starfish wraps its arms around the shell, exerts steady hydraulic force from opposing directions, and everts its cardiac stomach to digest the target in place. Even more remarkably, if a predator severs an arm or traps a sea star, it can undergo autotomy—shedding the trapped limb and regenerating an entire functional arm over time.",
        "SFOA translates these three biological traits directly: five-armed coordinate sampling for high-dimensional exploration (D > 5) paired with unidimensional probing for low-dimensional problems (D <= 5), parallel two-directional convergence for preying, and a regeneration restart operator that pulls the worst/trapped agent out of stagnation."
      ],
      "bioMapping": [
        {
          "bio": "Five arms probing benthic seabed simultaneously",
          "phase": "Hybrid 5D/1D Exploration",
          "math": "Updates 5 random dimensions when D>5 or 1D sinusoidal probe when D<=5"
        },
        {
          "bio": "Hydraulic arms pulling prey from two sides",
          "phase": "Two-Directional Preying",
          "math": "Parallel updates combining two distinct peer-to-best distance vectors"
        },
        {
          "bio": "Autotomy and arm regeneration after threat",
          "phase": "Regeneration Strategy",
          "math": "Exponentially damped re-positioning of the trailing agent to escape traps"
        }
      ],
      "algorithmDescription": [
        "At each iteration, a probability parameter G_p (default 0.5) partitions execution into Exploration or Exploitation. In Exploration, SFOA uses a dimensionality-aware hybrid operator: for high-dimensional tasks (D > 5), it selects 5 random dimensions mimicking the five arms and applies cosine/sine angular updates toward X_best; for low-dimensional problems (D <= 5), it updates coordinates using weighted differences between random peers and an energy factor E_t.",
        "In Exploitation, SFOA computes distances from five randomly selected agents to the global best and drives each starfish via a parallel two-directional combination of two randomly drawn distance vectors (preying). Simultaneously, the last/worst-indexed starfish undergoes a regeneration update X_N <- exp(-t*N/T) * X_N to inject diversity and prevent stagnation."
      ],
      "equations": [
        {
          "label": "Energy & Angular Factors",
          "tex": "a_1 = (2r - 1)\\pi, \\quad \\theta = \\frac{\\pi}{2} \\cdot \\frac{t}{T}, \\quad E_t = \\frac{T - t}{T}\\cos\\theta"
        },
        {
          "label": "Exploration (D > 5: 5-Arm Radial Update)",
          "tex": "Y_{i,p} = X_{i,p} + a_1 (X_{\\text{best},p} - X_{i,p}) \\cos\\theta \\quad (p \\in \\text{5 random dims})"
        },
        {
          "label": "Exploration (D <= 5: Benthic Drift)",
          "tex": "Y_{i,q} = E_t X_{i,p} + A_1(X_{k_1,p} - X_{i,p}) + A_2(X_{k_2,p} - X_{i,p})"
        },
        {
          "label": "Exploitation (Two-Directional Preying)",
          "tex": "Y_i = X_i + r_1 d_{m_1} + r_2 d_{m_2}, \\quad d_m = X_{\\text{best}} - X_{m_p}"
        },
        {
          "label": "Regeneration (Worst Agent Autotomy)",
          "tex": "Y_N = \\exp\\!\\left(-\\frac{t \\cdot N}{T}\\right) X_N"
        }
      ],
      "variables": [
        {
          "sym": "G_p",
          "desc": "Mode switch threshold (default 0.5) balancing exploration vs. exploitation"
        },
        {
          "sym": "d_{m_1}, d_{m_2}",
          "desc": "Two randomly selected distance vectors from a 5-agent sample toward X_best"
        },
        {
          "sym": "E_t",
          "desc": "Decaying energy coefficient governing low-dimensional drift"
        },
        {
          "sym": "Y_N",
          "desc": "Regenerated candidate replacing the trailing population member"
        }
      ],
      "pseudocode": [
        "Initialize N starfish in [Lb, Ub], set G_p = 0.5, find X_best",
        "for t = 1 to T do",
        "  if rand > G_p then  // Exploration Phase",
        "    Compute theta = (pi/2)*(t/T) and E_t = ((T-t)/T)*cos(theta)",
        "    for each starfish i = 1 to N do",
        "      if D > 5 then update 5 random arms via cos/sin radial step toward X_best",
        "      else update 1D coordinate via E_t and two random peers",
        "  else  // Exploitation Phase",
        "    Sample 5 distance vectors d_m = X_best - X_{r_m}",
        "    for i = 1 to N-1 do  // Preying",
        "      Y_i = X_i + r1 * d_{m1} + r2 * d_{m2}",
        "    Apply Regeneration update to agent N: Y_N = exp(-t*N/T) * X_N",
        "  Clamp bounds, evaluate fitness, greedily update X_i and X_best",
        "return X_best"
      ],
      "operators": [
        "Coordinate Subspace Sampling",
        "Two-Directional Preying",
        "Trigonometric Wave",
        "Differential Vector",
        "Regeneration Restart"
      ],
      "strengths": [
        "Updating only 5 dimensions per exploratory step dramatically lowers arithmetic cost in high-dimensional problems (D >= 30).",
        "Unusually extensive empirical evaluation against 100 optimizers in the original paper."
      ],
      "failureModes": [
        "The regeneration formula exp(-t*N/T) * X_N pulls agent N toward the coordinate origin (0,...,0), creating center bias on unshifted benchmarks.",
        "Coordinate-wise exploration can struggle on heavily non-separable rotated functions."
      ],
      "reportedBenchmarks": "Authors compared SFOA against 100 metaheuristics across CEC benchmarks and 10 engineering problems, reporting superior accuracy over 95 algorithms and faster runtime over 97.",
      "reference": {
        "authors": "Changting Zhong, Gang Li, Zeng Meng, Haijiang Li, Ali Riza Yildiz, Seyedali Mirjalili",
        "title": "Starfish optimization algorithm (SFOA): a bio-inspired metaheuristic algorithm for global optimization compared with 100 optimizers",
        "journal": "Neural Computing and Applications",
        "year": 2025,
        "volume": "37",
        "issue": "5",
        "pages": "3641-3683",
        "doi": "10.1007/s00521-024-10694-1",
        "bibKey": "zhong2025sfoa"
      },
      "group": null
    },
    {
      "id": "rco",
      "acronym": "RCO",
      "name": "Red-Crowned Crane Optimization",
      "year": 2025,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "species": "Grus japonensis",
      "habitat": "East Asian coastal marshes & reed wetlands",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Four-behavior wetland swarm modeling foraging dispersal, communal roosting, courtship dancing, and predator escape.",
      "summary": "Models the rich social ethology of red-crowned cranes (Grus japonensis) across four complementary search behaviors that balance wide marshland foraging with spiral-like dance refinement and alarm escapes.",
      "biologicalInspiration": [
        "The red-crowned crane (Grus japonensis) is one of the largest and rarest cranes on Earth, famed in East Asian wetlands for its disciplined seasonal and daily behavioral rhythms. During daytime foraging, flocks disperse widely across shallow marshes to probe mudflats for fish, amphibians, and reed shoots.",
        "At dusk, scattered individuals converge tightly toward safe communal roosting sites near dominant sentinel birds. Between foraging and roosting, cranes perform intricate synchronized courtship dances—leaping, bowing, and circling in rhythmic arcs—and exhibit instantaneous flock-wide scatter escapes whenever a sentinel detects predators.",
        "RCO maps these four distinct behavioral modes into a single swarm: dispersing foraging drives global coverage, communal roosting intensifies around the global leader, dancing injects oscillatory local-global balance, and escaping provides sudden jumps out of local optima."
      ],
      "bioMapping": [
        {
          "bio": "Dispersing across wetland mudflats to forage",
          "phase": "Foraging Dispersal",
          "math": "Wide stochastic exploration guided by peer differentials"
        },
        {
          "bio": "Gathering tightly at evening roosts",
          "phase": "Communal Roosting",
          "math": "Convergent attraction toward elite sentinel and flock centroid"
        },
        {
          "bio": "Synchronized leaping & bowing crane dance",
          "phase": "Crane Dancing",
          "math": "Oscillatory spiral/trigonometric refinement around promising zones"
        },
        {
          "bio": "Sudden flock-wide take-off from danger",
          "phase": "Predator Escape",
          "math": "Heavy-step perturbation breaking stagnating clusters"
        }
      ],
      "algorithmDescription": [
        "RCO partitions each iteration across its four ethological operators governed by adaptive probability thresholds and iteration progress. In early iterations, cranes prioritize foraging dispersal across the search bounds to map distinct basins.",
        "As promising wetland patches are located, the crane dancing operator combines rhythmic cosine/sine displacements with elite guidance, maintaining moderate diversity while probing local ridges. Communal roosting pulls agents tightly toward the global best and population mean for high-precision convergence, while an alarm-triggered escape mechanism stochastically kicks agents away from overcrowded local traps."
      ],
      "equations": [
        {
          "label": "Foraging Dispersal (Exploration)",
          "tex": "X_i^{(t+1)} = X_i^{(t)} + r_1 \\cdot (X_{r_1}^{(t)} - X_i^{(t)}) + (1 - \\tfrac{t}{T}) \\cdot r_2 \\cdot (X_{\\text{mean}}^{(t)} - X_i^{(t)})"
        },
        {
          "label": "Crane Dancing (Balanced Search)",
          "tex": "X_i^{(t+1)} = X_{\\text{best}}^{(t)} + e^{b \\ell} \\cos(2\\pi \\ell) \\cdot \\left|X_{\\text{best}}^{(t)} - X_i^{(t)}\\right|"
        },
        {
          "label": "Communal Roosting (Exploitation)",
          "tex": "X_i^{(t+1)} = X_{\\text{best}}^{(t)} + c(t) \\cdot \\mathcal{N}(0,1) \\cdot \\left(X_{\\text{best}}^{(t)} - X_i^{(t)}\\right)"
        },
        {
          "label": "Predator Escape (Jump-Out)",
          "tex": "X_i^{(t+1)} = X_i^{(t)} + \\text{Levy}(D) \\odot (X_{\\text{best}}^{(t)} - K \\cdot X_{\\text{mean}}^{(t)})"
        }
      ],
      "variables": [
        {
          "sym": "X_{\\text{mean}}^{(t)}",
          "desc": "Centroid position of the crane flock at iteration t"
        },
        {
          "sym": "\\ell",
          "desc": "Random dance angle parameter in [-1, 1]"
        },
        {
          "sym": "c(t)",
          "desc": "Decaying roosting convergence factor (1 - t/T)^2"
        },
        {
          "sym": "K",
          "desc": "Random integer in {1, 2} scaling escape displacement"
        }
      ],
      "pseudocode": [
        "Initialize N cranes uniformly in [Lb, Ub] and evaluate fitness",
        "for t = 1 to T do",
        "  Compute flock centroid X_mean and global best X_best",
        "  for each crane i = 1 to N do",
        "    Draw mode probability p ~ U(0,1)",
        "    if p < 0.35 * (1 - t/T) + 0.15 then  // Dispersing Foraging",
        "      Explore via peer differential and centroid offset",
        "    else if p < 0.65 then  // Crane Dancing",
        "      Execute spiral/oscillatory dance around X_best",
        "    else if p < 0.90 then  // Communal Roosting",
        "      Converge tightly toward X_best with Gaussian damping",
        "    else  // Predator Escape",
        "      Jump via Lévy flight away from stagnant centroid",
        "    Clamp and accept improved position",
        "return X_best"
      ],
      "operators": [
        "Spiral Path",
        "Centroid Guidance",
        "Lévy Flight",
        "Gaussian Perturbation",
        "Differential Vector"
      ],
      "strengths": [
        "Dedicated predator-escape branch helps recover diversity on multimodal landscapes.",
        "Combines centroid awareness with spiral refinement for balanced mid-run transitions."
      ],
      "failureModes": [
        "Four interacting behavior branches add tuning sensitivity in mode-switching thresholds.",
        "Mathematically blends well-known spiral (WOA-like) and Lévy escape operators under a new avian metaphor."
      ],
      "reportedBenchmarks": "Authors evaluated RCO against 15 optimizers across standard benchmark suites and 8 constrained engineering problems using Wilcoxon signed-rank tests.",
      "reference": {
        "authors": "J. Kang, Z. Ma",
        "title": "Red-Crowned Crane Optimization: A Novel Biomimetic Metaheuristic Algorithm for Engineering Applications",
        "journal": "Biomimetics",
        "year": 2025,
        "volume": "10",
        "issue": "9",
        "pages": "565",
        "doi": "10.3390/biomimetics10090565",
        "bibKey": "kang2025rco"
      },
      "group": null
    },
    {
      "id": "mesboa",
      "acronym": "MESBOA",
      "name": "Multi-Population Enhanced SBOA",
      "year": 2025,
      "status": "Enhanced Variant",
      "predecessorId": "sboa",
      "family": "Avian & Aerial Foragers",
      "species": "Sagittarius serpentarius (Multi-Population Variant)",
      "habitat": "Sub-Saharan African open savannas",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Decouples exploration and exploitation into specialized subpopulations with experience-trend guidance.",
      "summary": "Resolves the rigid time-slicing bottleneck of the 2024 Secretary Bird Optimization Algorithm by partitioning the swarm into cooperative explorer and exploiter subpopulations guided by historical improvement trends.",
      "biologicalInspiration": [
        "While the original 2024 Secretary Bird Optimization Algorithm (SBOA) executes prey searching, exhausting, and attacking in strict sequential thirds of the run (t < T/3, T/3 <= t < 2T/3, t >= 2T/3), real secretary bird pairs and loose territorial groups divide vigilance and foraging roles dynamically rather than obeying a fixed global clock.",
        "MESBOA addresses three documented weaknesses of standard SBOA: an unbalanced exploration–exploitation ratio caused by hard time thresholds, rapid diversity loss in mid-to-late iterations, and susceptibility to local optima in deceptive multimodal landscapes.",
        "By splitting the swarm into parallel exploratory and exploitative subpopulations and introducing an experience-trend vector that tracks where recent fitness gains originated, MESBOA eliminates mutual interference between global search and local refinement."
      ],
      "bioMapping": [
        {
          "bio": "Division of labor between scouting and strike birds",
          "phase": "Multi-Population Split",
          "math": "Dynamic subpopulation partition N = N_exp + N_ext running concurrently"
        },
        {
          "bio": "Learning profitable savanna corridors across hunts",
          "phase": "Experience-Trend Guidance",
          "math": "Momentum-like trend vector from elite archive to current best"
        },
        {
          "bio": "Periodic regrouping and information sharing",
          "phase": "Subpopulation Exchange",
          "math": "Periodic sorting and migration between explorer and exploiter pools"
        }
      ],
      "algorithmDescription": [
        "MESBOA ranks the population each iteration and assigns agents into specialized subpopulations: an exploratory subpopulation that continuously preserves broad differential and Lévy flight search throughout the entire run, and an exploitative subpopulation focused on Brownian exhaustion and tight camouflage refinement around the best solution.",
        "In addition, an experience-trend guidance term tracks the displacement between the top elite subset and the historical population mean, injecting directional momentum that accelerates convergence on narrow valleys while preventing the explorer pool from collapsing prematurely."
      ],
      "equations": [
        {
          "label": "Subpopulation Partition",
          "tex": "\\mathcal{P} = \\mathcal{P}_{\\text{explore}} \\cup \\mathcal{P}_{\\text{exploit}}, \\quad |\\mathcal{P}_{\\text{explore}}| = \\lfloor \\rho(t) N \\rfloor"
        },
        {
          "label": "Experience-Trend Guidance Vector",
          "tex": "\\Delta_{\\text{trend}}^{(t)} = X_{\\text{best}}^{(t)} - \\frac{1}{k}\\sum_{m=1}^{k} X_{(m)}^{(t-1)}"
        },
        {
          "label": "Guided Multi-Pop Update",
          "tex": "X_i^{(t+1)} = X_i^{(t)} + \\eta_1 (X_{r_1}^{(t)} - X_{r_2}^{(t)}) + \\eta_2 \\cdot \\Delta_{\\text{trend}}^{(t)}"
        }
      ],
      "variables": [
        {
          "sym": "\\rho(t)",
          "desc": "Adaptive fraction of agents assigned to exploration subpopulation"
        },
        {
          "sym": "\\Delta_{\\text{trend}}^{(t)}",
          "desc": "Experience-trend displacement vector between current best and prior elite mean"
        },
        {
          "sym": "\\eta_1, \\eta_2",
          "desc": "Stochastic scaling factors for diversity and directional trend"
        }
      ],
      "pseudocode": [
        "Initialize N secretary birds in [Lb, Ub] and evaluate fitness",
        "for t = 1 to T do",
        "  Rank agents by fitness and update experience-trend vector Delta_trend",
        "  Partition swarm into Explorer pool and Exploiter pool",
        "  for each agent in Explorer pool do",
        "    Run differential search + Lévy flight with trend guidance",
        "  for each agent in Exploiter pool do",
        "    Run Brownian exhaustion + camouflage/flight local refinement",
        "  Merge pools, clamp bounds, apply greedy selection, update X_best",
        "return X_best"
      ],
      "operators": [
        "Multi-Population",
        "Experience Trend",
        "Lévy Flight",
        "Brownian Motion",
        "Differential Vector",
        "Greedy Selection"
      ],
      "strengths": [
        "Eliminates the rigid T/3 phase-switching cliff of vanilla SBOA.",
        "Maintains sustained population diversity on high-dimensional multimodal functions (CEC2017/CEC2022)."
      ],
      "failureModes": [
        "Extra population sorting and subpopulation bookkeeping adds slight overhead per iteration.",
        "If the trend vector overshoots on discontinuous landscapes, exploiter agents can oscillate."
      ],
      "reportedBenchmarks": "Authors report significant improvements over original SBOA and 8 basic/enhanced metaheuristics on IEEE CEC2017 and CEC2022 test suites.",
      "reference": {
        "authors": "Jin Zhu, Bojun Liu, Jun Zheng, Shaojie Yin, Meng Wang",
        "title": "An Enhanced Secretary Bird Optimization Algorithm Based on Multi Population Management for Numerical Optimization Problems",
        "journal": "Biomimetics",
        "year": 2025,
        "volume": "10",
        "issue": "11",
        "pages": "761",
        "doi": "10.3390/biomimetics10110761",
        "bibKey": "zhu2025mesboa"
      },
      "group": null
    },
    {
      "id": "sfwoa",
      "acronym": "SFWOA",
      "name": "Superb Fairy-wren Optimization Algorithm",
      "year": 2025,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "species": "Malurus cyaneus",
      "habitat": "Temperate Australian woodlands & dense undergrowth",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Cooperative colony optimizer modeling juvenile growth, brood feeding, and risk-gated predator avoidance.",
      "summary": "Simulates the cooperative breeding society of the superb fairy-wren (Malurus cyaneus) through risk-factor switching between juvenile exploration, cooperative brood feeding, and predator evasion.",
      "biologicalInspiration": [
        "The superb fairy-wren (Malurus cyaneus) of southeastern Australia is celebrated by behavioral ecologists for its cooperative breeding system: dominant breeding pairs are assisted by helper birds that collectively feed chicks, patrol territory boundaries, and sound high-pitched alarm calls against raptors.",
        "Juveniles spend early stages exploring undergrowth broadly to develop foraging skill, while adults alternate between tight provisioning around the nest and instantaneous evasive dives into dense scrub whenever perceived predation risk crosses a threshold.",
        "SFWOA formalizes these three life-history phases—young bird growth, breeding and feeding, and predator avoidance—using a dynamic risk scalar s and proportion threshold r to route search agents smoothly between broad exploration and cooperative exploitation."
      ],
      "bioMapping": [
        {
          "bio": "Juvenile wrens learning to forage across scrub",
          "phase": "Young Bird Growth",
          "math": "Wide randomized boundary-aware exploration"
        },
        {
          "bio": "Helpers and parents provisioning the nest",
          "phase": "Breeding & Feeding",
          "math": "Cooperative attraction toward nest best X* and colony mean"
        },
        {
          "bio": "Fleeing into thick cover on alarm calls",
          "phase": "Predator Avoidance",
          "math": "Risk-gated Lévy/stochastic displacement away from local traps"
        }
      ],
      "algorithmDescription": [
        "Each iteration computes a risk factor s and switching ratio r. When r is small, agents enter the juvenile growth phase, performing wide explorative moves across the domain to maintain territorial diversity.",
        "When r is large and perceived risk s is low, the colony focuses on breeding and feeding—pulling candidate solutions tightly toward the global best nest and weighted peer positions. When risk s exceeds the danger threshold, agents trigger predator avoidance maneuvers using non-uniform jumps that help escape suboptimal basins."
      ],
      "equations": [
        {
          "label": "Risk Factor Dynamics",
          "tex": "s = r_1 \\cdot 20 + r_2 \\cdot 20, \\quad k = 0.2 \\cdot \\sin\\!\\left(\\frac{\\pi}{2} - \\frac{\\pi t}{2T}\\right)"
        },
        {
          "label": "Young Bird Growth (Exploration)",
          "tex": "X_i^{(t+1)} = X_i^{(t)} + (U_b - L_b) \\cdot \\mathbf{r} \\cdot (1 - \\tfrac{t}{T})"
        },
        {
          "label": "Breeding & Feeding (Exploitation)",
          "tex": "X_i^{(t+1)} = X_{\\text{best}}^{(t)} + k \\cdot (X_{\\text{best}}^{(t)} - X_i^{(t)}) \\cdot p_c"
        },
        {
          "label": "Predator Avoidance (Escape)",
          "tex": "X_i^{(t+1)} = X_{\\text{best}}^{(t)} + \\text{Levy}(D) \\odot (X_i^{(t)} - X_{\\text{best}}^{(t)})"
        }
      ],
      "variables": [
        {
          "sym": "s",
          "desc": "Environmental predation risk scalar triggering escape mode"
        },
        {
          "sym": "k",
          "desc": "Decaying trigonometric provisioning gain over iterations"
        },
        {
          "sym": "p_c",
          "desc": "Cooperative feeding weight sampled uniformly in [-1, 1]"
        }
      ],
      "pseudocode": [
        "Initialize N fairy-wren agents in [Lb, Ub] and find X_best",
        "for t = 1 to T do",
        "  Compute adaptive coefficient k(t)",
        "  for each bird i = 1 to N do",
        "    Draw ratio r ~ U(0,1) and risk factor s",
        "    if r > 0.5 then  // Young Bird Growth",
        "      Explore search space around current territory",
        "    else if s < 20 then  // Breeding & Feeding",
        "      Intensify cooperatively toward X_best with gain k(t)",
        "    else  // Predator Avoidance",
        "      Execute Lévy evasive leap relative to X_best",
        "    Clamp and evaluate fitness; update X_best",
        "return X_best"
      ],
      "operators": [
        "Elite Attraction",
        "Lévy Flight",
        "Trigonometric Wave",
        "Risk-Gated Switching"
      ],
      "strengths": [
        "Clean three-branch structure adapts readily to binary wrapper feature selection.",
        "Simple parameter layout with no heavy matrix operations."
      ],
      "failureModes": [
        "As documented by its 2026 ISFOA successor, baseline SFWOA can lose precision and stall on complex multimodal CEC benchmarks.",
        "Random growth jumps can discard good coordinate components if greedy selection is omitted."
      ],
      "reportedBenchmarks": "Evaluated on IEEE CEC2017, CEC2022, 19 constrained engineering problems, and high-dimensional wrapper feature selection benchmarks against 16 optimizers.",
      "reference": {
        "authors": "Heming Jia, Xuelian Zhou, Jinrui Zhang, Seyedali Mirjalili",
        "title": "Superb Fairy-wren Optimization Algorithm: a novel metaheuristic algorithm for solving feature selection problems",
        "journal": "Cluster Computing",
        "year": 2025,
        "volume": "28",
        "issue": "4",
        "pages": "246",
        "doi": "10.1007/s10586-024-04901-w",
        "bibKey": "jia2025sfwoa"
      },
      "group": null
    },
    {
      "id": "sboa",
      "acronym": "SBOA",
      "name": "Secretary Bird Optimization Algorithm",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "species": "Sagittarius serpentarius",
      "habitat": "Sub-Saharan African grasslands & savannas",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Three-stage snake-hunting exploration (differential, Brownian, Lévy) paired with dual predator-evasion exploitation.",
      "summary": "One of the most cited 2024 bio-inspired optimizers, SBOA models the terrestrial raptor Sagittarius serpentarius hunting venomous snakes across three timed stages followed by camouflage or flight predator evasion.",
      "biologicalInspiration": [
        "The secretary bird (Sagittarius serpentarius) is a tall, long-legged terrestrial bird of prey endemic to sub-Saharan Africa, renowned for hunting venomous snakes on foot. Rather than swooping blindly, it executes a disciplined three-part hunting sequence: striding long distances across open savanna to spot snakes, circling and agitating the snake to exhaust its strike reflexes, and finally delivering rapid, high-force stomping strikes to the head.",
        "When confronted by larger savanna predators such as jackals or eagles, the secretary bird relies on two equally vital defensive tactics: blending motionless into tall dry grass (environmental camouflage) or sprinting and taking sudden flight away from danger.",
        "SBOA encodes the hunting triad into three sequential thirds of the optimization budget (differential search, Brownian exhaustion, Lévy flight attack) and applies the dual evasion tactics (local camouflage vs. randomized flight) every iteration for exploitation."
      ],
      "bioMapping": [
        {
          "bio": "Striding across savanna spotting prey (0 < t < T/3)",
          "phase": "Stage 1: Searching Prey",
          "math": "Differential evolution-like jump X_i + (X_{r1} - X_{r2}) * R1"
        },
        {
          "bio": "Circling and exhausting snake reflexes (T/3 <= t < 2T/3)",
          "phase": "Stage 2: Consuming Prey",
          "math": "Brownian motion walk around X_best scaled by exp((t/T)^4)"
        },
        {
          "bio": "Rapid lethal stomping strike (2T/3 <= t <= T)",
          "phase": "Stage 3: Attacking Prey",
          "math": "Lévy flight strike around X_best damped by (1 - t/T)^(2t/T)"
        },
        {
          "bio": "Hiding in grass vs. sprinting/flying away",
          "phase": "Exploitation: Evasion",
          "math": "50/50 split: Gaussian camouflage near X_best vs. peer-guided flight"
        }
      ],
      "algorithmDescription": [
        "Every iteration of SBOA executes both an Exploration pass (hunting) and an Exploitation pass (predator evasion), each followed by greedy acceptance so candidate fitness never degrades.",
        "The Exploration pass is strictly time-staged: for t < T/3, agents explore globally via differential vectors between two random peers; for T/3 <= t < 2T/3, agents orbit the best solution using Gaussian Brownian motion weighted by exp((t/T)^4); for t >= 2T/3, agents strike using heavy-tailed Lévy flights with nonlinear step damping (1 - t/T)^(2t/T). Immediately afterward, the Exploitation pass updates each bird either via tight camouflage perturbations near X_best (C1) or randomized escape flights relative to another agent (C2)."
      ],
      "equations": [
        {
          "label": "Stage 1: Searching Prey (t < T/3)",
          "tex": "X_i^{\\text{new}} = X_i + (X_{r_1} - X_{r_2}) \\odot \\mathbf{R}_1"
        },
        {
          "label": "Stage 2: Consuming Prey (T/3 <= t < 2T/3)",
          "tex": "X_i^{\\text{new}} = X_{\\text{best}} + \\exp\\!\\left(\\left(\\tfrac{t}{T}\\right)^4\\right) (\\mathbf{R}_B - 0.5) \\odot (X_{\\text{best}} - X_i)"
        },
        {
          "label": "Stage 3: Attacking Prey (t >= 2T/3)",
          "tex": "X_i^{\\text{new}} = X_{\\text{best}} + \\left(1 - \\tfrac{t}{T}\\right)^{2t/T} X_i \\odot \\mathbf{R}_L, \\quad \\mathbf{R}_L = 0.5 \\cdot \\text{Levy}(D)"
        },
        {
          "label": "Exploitation C1 (Camouflage, rand < 0.5)",
          "tex": "X_i^{\\text{new}} = X_{\\text{best}} + (2\\mathbf{R}_B - 1)\\left(1 - \\tfrac{t}{T}\\right)^2 X_i"
        },
        {
          "label": "Exploitation C2 (Flight, rand >= 0.5)",
          "tex": "X_i^{\\text{new}} = X_i + \\mathbf{R}_2 \\odot (X_{\\text{rand}} - K \\cdot X_i), \\quad K \\in \\{1, 2\\}"
        }
      ],
      "variables": [
        {
          "sym": "\\mathbf{R}_1, \\mathbf{R}_2",
          "desc": "Uniform random vectors in [0, 1]^D"
        },
        {
          "sym": "\\mathbf{R}_B",
          "desc": "Brownian motion vector drawn from standard normal N(0, 1)^D"
        },
        {
          "sym": "\\mathbf{R}_L",
          "desc": "Mantegna Lévy flight vector with exponent beta = 1.5"
        },
        {
          "sym": "K",
          "desc": "Random integer in {1, 2} controlling escape stride"
        }
      ],
      "pseudocode": [
        "Initialize N secretary birds uniformly in [Lb, Ub]; evaluate fitness",
        "for t = 1 to T do",
        "  Identify global best X_best",
        "  for each bird i = 1 to N do  // Exploration (Hunting)",
        "    if t < T/3 then apply Differential Prey Search",
        "    else if t < 2T/3 then apply Brownian Motion Exhaustion",
        "    else apply Lévy Flight Attack",
        "    Clamp and greedily accept if f(X_new) < f(X_i)",
        "  for each bird i = 1 to N do  // Exploitation (Evasion)",
        "    if rand < 0.5 then apply C1 (Camouflage near X_best)",
        "    else apply C2 (Flight relative to X_rand)",
        "    Clamp and greedily accept if f(X_new) < f(X_i)",
        "return X_best"
      ],
      "operators": [
        "Differential Vector",
        "Brownian Motion",
        "Lévy Flight",
        "Elite Attraction",
        "Greedy Selection"
      ],
      "strengths": [
        "Dual greedy passes per iteration yield very fast convergence on unimodal and moderately multimodal benchmarks.",
        "Rich operator diversity (differential + Brownian + Lévy) within a compact, parameter-light formulation."
      ],
      "failureModes": [
        "Stage 3 and C1 multiply step terms directly by X_i, which induces origin-bias (steps shrink artificially near X=0 and blow up when optima are shifted far from zero!).",
        "Hard T/3 transitions prevent late-stage global recovery—the primary motivation for 2025 variants like MESBOA."
      ],
      "reportedBenchmarks": "Published in Artificial Intelligence Review (2024); authors reported top rankings on CEC2017, CEC2022, and 12 engineering design problems against 15 competing optimizers.",
      "reference": {
        "authors": "Youfa Fu, Dan Liu, Jiadui Chen, Ling He",
        "title": "Secretary bird optimization algorithm: a new metaheuristic for solving global optimization problems",
        "journal": "Artificial Intelligence Review",
        "year": 2024,
        "volume": "57",
        "issue": "5",
        "pages": "123",
        "doi": "10.1007/s10462-024-10729-y",
        "bibKey": "fu2024sboa"
      },
      "group": null
    },
    {
      "id": "bka",
      "acronym": "BKA",
      "name": "Black-Winged Kite Algorithm",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "species": "Elanus caeruleus",
      "habitat": "Open grasslands, agricultural plains & savannas",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Hover-and-dive predatory attack combined with Cauchy-mutated leader-guided seasonal migration.",
      "summary": "Inspired by the hovering agility and seasonal flock migrations of the black-winged kite (Elanus caeruleus), BKA pairs dual-angle dive exploitation with Cauchy-distributed leader migration.",
      "biologicalInspiration": [
        "The black-winged kite (Elanus caeruleus) is a small, remarkably agile raptor famous for 'kiting'—hovering nearly motionless mid-air into the wind by finely adjusting its wing camber and tail pitch while scanning grasslands for rodents and insects. Once a target locks in, it folds its wings into a steep high-speed dive.",
        "Beyond predation, black-winged kites undertake dynamic seasonal migrations in response to climate shifts and food availability. In migratory flocks, leadership is meritocratic: if a leading bird finds poorer conditions than a random flock member, leadership passes dynamically so the swarm avoids dead-end corridors.",
        "BKA captures these two behaviors mathematically: a predatory attack phase that switches between steep targeted dives and hovering sweeps, followed by a leader-evaluated migration phase driven by heavy-tailed Cauchy mutations."
      ],
      "bioMapping": [
        {
          "bio": "Hovering into wind scanning grassland",
          "phase": "Attack Mode A (Hover)",
          "math": "Wide nonlinear sine/exp scaling around current position"
        },
        {
          "bio": "Steep high-speed stoop toward prey",
          "phase": "Attack Mode B (Dive)",
          "math": "Tight nonlinear contraction n(t) toward local target"
        },
        {
          "bio": "Meritocratic seasonal flock migration",
          "phase": "Leader Strategy",
          "math": "Fitness comparison between agent i and random peer r selects leader"
        },
        {
          "bio": "Long-distance wind-carried migratory leaps",
          "phase": "Cauchy Mutation",
          "math": "Heavy-tailed Cauchy(0,1) step prevents local-optima stagnation"
        }
      ],
      "algorithmDescription": [
        "BKA alternates two core phases every iteration: Attacking Behavior and Migration Behavior. During Attacking, a nonlinear decay coefficient n = 0.05 * exp(-2*(t/T)^2) governs local step magnitude. With probability p = 0.9, kites perform an aggressive stoop update; otherwise they widen their hover scan.",
        "During Migration, each kite compares its own fitness f(X_i) against a randomly selected peer's fitness f(X_r). If the kite is fitter, it leads its own Cauchy-perturbed trajectory away from the current global leader; if weaker, it follows the global leader X_L scaled by a Cauchy random variate and a decreasing migration factor m = 2*sin(r + pi/2)."
      ],
      "equations": [
        {
          "label": "Attack Decay Factor",
          "tex": "n(t) = 0.05 \\cdot \\exp\\!\\left(-2 \\left(\\frac{t}{T}\\right)^2\\right)"
        },
        {
          "label": "Attacking Behavior (p = 0.9)",
          "tex": "X_i^{(t+1)} = \\begin{cases} X_i^{(t)} + n(t)(1 + \\sin r) X_i^{(t)}, & p < r \\\\ X_i^{(t)} + n(t)(2r - 1) X_i^{(t)}, & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "Migration with Cauchy Mutation",
          "tex": "X_i^{(t+1)} = \\begin{cases} X_i^{(t)} + C(0,1) \\cdot (X_i^{(t)} - X_L^{(t)}), & f(X_i) < f(X_r) \\\\ X_i^{(t)} + C(0,1) \\cdot (X_L^{(t)} - m \\cdot X_i^{(t)}), & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "Cauchy Variate & Factor m",
          "tex": "C(0,1) = \\tan\\!\\left(\\pi (u - 0.5)\\right), \\quad m = 2 \\sin\\!\\left(r + \\tfrac{\\pi}{2}\\right)"
        }
      ],
      "variables": [
        {
          "sym": "X_L^{(t)}",
          "desc": "Current flock leader (global best black-winged kite)"
        },
        {
          "sym": "C(0,1)",
          "desc": "Standard Cauchy random variate with heavy tails"
        },
        {
          "sym": "n(t)",
          "desc": "Gaussian-shaped decay factor scaling predatory stoop steps"
        },
        {
          "sym": "m",
          "desc": "Migration step coefficient in [0, 2]"
        }
      ],
      "pseudocode": [
        "Initialize N black-winged kites in [Lb, Ub]; find leader X_L",
        "for t = 1 to T do",
        "  Compute n(t) = 0.05 * exp(-2 * (t/T)^2)",
        "  for each kite i = 1 to N do",
        "    // Phase 1: Attacking Behavior",
        "    Update X_i via hover (p < r) or dive (p >= r) equation; greedy accept",
        "    // Phase 2: Migration Behavior",
        "    Pick random peer r; draw Cauchy variate C(0,1)",
        "    if f(X_i) < f(X_r) then move via C(0,1)*(X_i - X_L)",
        "    else follow leader via C(0,1)*(X_L - m*X_i)",
        "    Clamp and greedily accept improved position",
        "  Update leader X_L",
        "return X_L"
      ],
      "operators": [
        "Cauchy Mutation",
        "Elite Attraction",
        "Adaptive Decay Radius",
        "Greedy Selection"
      ],
      "strengths": [
        "Heavy-tailed Cauchy mutations give strong global jump capability on multimodal problems.",
        "Very compact implementation with essentially one fixed constant (p = 0.9)."
      ],
      "failureModes": [
        "Like SBOA, the attacking equations multiply perturbation directly by X_i, causing strong origin-bias when shifted away from zero.",
        "Unbounded Cauchy spikes frequently hit box boundaries and waste evaluations unless damped or repaired."
      ],
      "reportedBenchmarks": "Published in Artificial Intelligence Review (2024); authors report best performance on 66.7% of CEC2022, 72.4% of CEC2017, and 77.8% of complex benchmark functions plus 5 engineering problems.",
      "reference": {
        "authors": "Jun Wang, Wen-chuan Wang, Xiao-xue Hu, Lin Qiu, Hong-fei Zang",
        "title": "Black-winged kite algorithm: a nature-inspired meta-heuristic for solving benchmark functions and engineering problems",
        "journal": "Artificial Intelligence Review",
        "year": 2024,
        "volume": "57",
        "issue": "4",
        "pages": "98",
        "doi": "10.1007/s10462-024-10723-4",
        "bibKey": "wang2024bka"
      },
      "group": null
    },
    {
      "id": "apo",
      "acronym": "APO",
      "name": "Arctic Puffin Optimization",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "species": "Fratercula arctica",
      "habitat": "North Atlantic cliffs & pelagic ocean waters",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Dual-medium optimizer alternating aerial Lévy-flight scanning with tangent-velocity underwater fish foraging.",
      "summary": "Models the amphibious foraging lifecycle of Atlantic puffins across two media: high-altitude aerial flight exploration (Lévy sweeps and swooping dives) and underwater schooling exploitation.",
      "biologicalInspiration": [
        "Atlantic puffins (Fratercula arctica) operate across two sharply different physical media. In the air, flocks fly rapidly over vast stretches of the North Atlantic scanning for silver shoals of sand eels, then fold their wings into steep plunging dives upon spotting prey.",
        "Beneath the ocean surface, puffins literally 'fly' underwater using their short wings as hydrofoils—gathering cooperatively around schools of fish, intensifying pursuit in tight clusters, and executing sudden evasive turns when marine predators such as seals or gulls intrude.",
        "APO maps aerial flight to global exploration (combining Lévy flights with tangent-modulated swooping velocities) and underwater foraging to three exploitation tactics (cooperative gathering, search intensification, and predator avoidance) switched by an iteration-decaying behavioral factor B."
      ],
      "bioMapping": [
        {
          "bio": "Aerial flock scouting over ocean surface",
          "phase": "Aerial Search",
          "math": "Peer difference modulated by Lévy flight and Gaussian noise"
        },
        {
          "bio": "Steep plunging dive into sea",
          "phase": "Swooping Predation",
          "math": "Velocity coefficient S = tan((rand - 0.5) * pi)"
        },
        {
          "bio": "Underwater cooperative schooling pursuit",
          "phase": "Gathering & Intensifying",
          "math": "Adaptive underwater factor f = 0.1*(rand-1)*(T-t)/T"
        },
        {
          "bio": "Rapid underwater turn away from seals",
          "phase": "Predator Avoidance",
          "math": "Directional reversal using random peer differences"
        }
      ],
      "algorithmDescription": [
        "APO switches between Aerial Flight (exploration) and Underwater Foraging (exploitation) using a logarithmic behavioral factor B = 2 * log(1/rand) * (1 - t/T) compared against a threshold C = 0.5.",
        "When B > C, puffins execute two aerial candidates—a Lévy-flight flock scan and a tangent-scaled swooping dive—and merge the best N solutions. When B <= C, puffins transition underwater, generating candidates via gathering, adaptive-factor intensification, and predator avoidance before selecting the top N individuals for the next generation."
      ],
      "equations": [
        {
          "label": "Behavioral Switch Factor",
          "tex": "B = 2 \\cdot \\ln\\!\\left(\\frac{1}{r}\\right) \\cdot \\left(1 - \\frac{t}{T}\\right)"
        },
        {
          "label": "Aerial Lévy Search & Swooping",
          "tex": "Y_i = X_i + (X_i - X_r) \\odot \\text{Levy}(D) + R, \\quad Z_i = Y_i \\cdot \\tan\\!\\left((r - 0.5)\\pi\\right)"
        },
        {
          "label": "Underwater Intensification",
          "tex": "Y_i = W_i \\cdot (1 + f), \\quad f = 0.1 (r - 1) \\frac{T - t}{T}"
        }
      ],
      "variables": [
        {
          "sym": "B",
          "desc": "Stochastic logarithmic factor decaying from exploration to exploitation"
        },
        {
          "sym": "S",
          "desc": "Tangent-distributed swooping velocity coefficient"
        },
        {
          "sym": "f",
          "desc": "Adaptive underwater refinement factor shrinking to zero"
        }
      ],
      "pseudocode": [
        "Initialize N puffins in [Lb, Ub] and evaluate fitness",
        "for t = 1 to T do",
        "  Compute behavioral transition factor B",
        "  if B > 0.5 then  // Aerial Flight (Exploration)",
        "    Generate Y_i via Lévy aerial search and Z_i via tangent swooping",
        "    Merge {X, Y, Z} and select top N individuals",
        "  else  // Underwater Foraging (Exploitation)",
        "    Generate W_i (gathering), Y_i (intensifying), Z_i (predator avoidance)",
        "    Merge candidates and select top N individuals",
        "  Update global best X_best",
        "return X_best"
      ],
      "operators": [
        "Lévy Flight",
        "Cauchy/Tangent Flight",
        "Elitist Merge Selection",
        "Differential Vector"
      ],
      "strengths": [
        "Elitist merging of multiple candidate pools per phase produces fast, monotonic fitness drops.",
        "Tangent swooping naturally introduces heavy-tailed Cauchy-equivalent jumps."
      ],
      "failureModes": [
        "Generating 2–3 full candidate arrays per iteration doubles or triples function evaluations per iteration compared to single-evaluation optimizers—must be normalized by total FEs in fair benchmarks!",
        "Multiplicative tangent swooping Z_i = Y_i * tan(...) can cause extreme boundary clipping on shifted landscapes."
      ],
      "reportedBenchmarks": "Published in Advances in Engineering Software (2024); validated on CEC2017/CEC2022 benchmarks and constrained engineering design problems.",
      "reference": {
        "authors": "Wen-chuan Wang, Wei-can Tian, Dong-mei Xu, Hong-fei Zang",
        "title": "Arctic Puffin Optimization: A Bio-inspired metaheuristic Algorithm for Solving Engineering Design Optimization",
        "journal": "Advances in Engineering Software",
        "year": 2024,
        "volume": "195",
        "issue": "",
        "pages": "103694",
        "doi": "10.1016/j.advengsoft.2024.103694",
        "bibKey": "wang2024apo"
      },
      "group": null
    },
    {
      "id": "cpo",
      "acronym": "CPO",
      "name": "Crested Porcupine Optimizer",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "species": "Hystrix cristata",
      "habitat": "Mediterranean & North African rocky scrublands",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Four-tier progressive defense escalation (sight, sound, odor, physical attack) with cyclic population reduction.",
      "summary": "Models the graded four-stage predator defense strategy of the crested porcupine alongside a cyclic population-size reduction (CPR) schedule that balances diversity preservation with rapid convergence.",
      "biologicalInspiration": [
        "The crested porcupine (Hystrix cristata) rarely wastes energy on immediate combat. Instead, it deploys an escalating four-tier defense perimeter as a predator approaches: first, visual intimidation by erecting its long black-and-white crest quills (Sight); second, rattling hollow tail quills and stamping its feet (Sound); third, releasing pungent warning odors to deter pursuit (Odor); and finally, backing rapidly into the attacker with sharp quills if the threat closes in (Physical Attack).",
        "CPO maps the outer two tiers (Sight and Sound) to global exploration—driving search agents to survey broad defensive zones—and the inner two tiers (Odor and Physical Attack) to progressively tighter local exploitation.",
        "Equally notable is CPO's Cyclic Population Reduction (CPR) mechanism: mimicking the biological fact that only threatened porcupines activate defense at any moment, the active population shrinks cyclically to accelerate convergence and then expands again to restore diversity."
      ],
      "bioMapping": [
        {
          "bio": "Erecting crest quills at long range",
          "phase": "Tier 1: Sight Defense",
          "math": "Gaussian-weighted step between X_best and midpoint Y_i"
        },
        {
          "bio": "Rattling hollow quills & vocalizing",
          "phase": "Tier 2: Sound Defense",
          "math": "Binary-masked differential perturbation using two random peers"
        },
        {
          "bio": "Dispersing pungent chemical deterrent",
          "phase": "Tier 3: Odor Defense",
          "math": "Fitness-weighted diffusion factor S_i driving local convergence"
        },
        {
          "bio": "Charging backward with sharp quills",
          "phase": "Tier 4: Physical Attack",
          "math": "Inelastic collision force vector F_i accelerating toward X_best"
        },
        {
          "bio": "Selective activation of threatened individuals",
          "phase": "Cyclic Pop Reduction",
          "math": "Sawtooth population schedule N(t) pulsing between N_max and N_min"
        }
      ],
      "algorithmDescription": [
        "CPO is among the fastest-adopted 2024 metaheuristics (already spawning over 40 variants by 2026). Each iteration updates the active population size via the Cyclic Population Reduction (CPR) sawtooth formula across T_cycle cycles.",
        "For every active agent, random thresholds choose between Exploration (Sight or Sound) and Exploitation (Odor or Physical Attack). Sight and Sound leverage peer midpoints and binary-masked differential vectors (similar to binomial crossover in DE), whereas Odor and Physical Attack combine fitness-normalized diffusion weights and inelastic momentum equations focused tightly around the global best solution X_CP."
      ],
      "equations": [
        {
          "label": "Cyclic Population Reduction (CPR)",
          "tex": "N(t) = N_{\\min} + (N_{\\max} - N_{\\min}) \\cdot \\left(1 - \\frac{t \\bmod (T/T_c)}{T/T_c}\\right)"
        },
        {
          "label": "Tier 1: Sight (Exploration)",
          "tex": "X_i^{(t+1)} = X_i^{(t)} + \\tau_1 \\cdot \\left|2\\tau_2 X_{\\text{CP}}^{(t)} - Y_i^{(t)}\\right|, \\quad Y_i^{(t)} = \\frac{X_i^{(t)} + X_r^{(t)}}{2}"
        },
        {
          "label": "Tier 2: Sound (Exploration)",
          "tex": "X_i^{(t+1)} = (1 - \\mathbf{U}_1) \\odot X_i^{(t)} + \\mathbf{U}_1 \\odot \\left(Y_i^{(t)} + \\tau_3 (X_{r_1}^{(t)} - X_{r_2}^{(t)})\\right)"
        },
        {
          "label": "Tier 3: Odor (Exploitation)",
          "tex": "X_i^{(t+1)} = (1 - \\mathbf{U}_1) \\odot X_i^{(t)} + \\mathbf{U}_1 \\odot \\left(X_{r_1}^{(t)} + S_i (X_{r_2}^{(t)} - X_{r_3}^{(t)}) - \\tau_3 \\delta \\gamma_t S_i\\right)"
        },
        {
          "label": "Tier 4: Physical Attack (Exploitation)",
          "tex": "X_i^{(t+1)} = X_{\\text{CP}}^{(t)} + \\left(\\alpha (1 - \\tau_4) + \\tau_4\\right) \\left(\\delta X_{\\text{CP}}^{(t)} - X_i^{(t)}\\right) - \\tau_5 \\delta \\gamma_t F_i"
        }
      ],
      "variables": [
        {
          "sym": "X_{\\text{CP}}^{(t)}",
          "desc": "Best solution (dominant crested porcupine) at iteration t"
        },
        {
          "sym": "\\mathbf{U}_1",
          "desc": "Binary mask vector in {0, 1}^D performing coordinate-wise crossover"
        },
        {
          "sym": "S_i, \\gamma_t",
          "desc": "Odor diffusion weight and decaying defense factor"
        },
        {
          "sym": "F_i",
          "desc": "Inelastic collision force vector driving physical attack convergence"
        },
        {
          "sym": "T_c",
          "desc": "Number of cyclic population reduction cycles (typically 2)"
        }
      ],
      "pseudocode": [
        "Initialize N_max porcupines in [Lb, Ub]; set N_min, T_c, alpha, T_f",
        "for t = 1 to T do",
        "  Update active population size N(t) via Cyclic Population Reduction",
        "  Compute defense factor gamma_t",
        "  for i = 1 to N(t) do",
        "    if rand < rand then  // Exploration",
        "      if rand < rand then apply Tier 1 (Sight) else Tier 2 (Sound)",
        "    else  // Exploitation",
        "      if rand < T_f then apply Tier 3 (Odor) else Tier 4 (Physical Attack)",
        "    Clamp bounds and greedily accept if fitness improves",
        "  Update X_CP",
        "return X_CP"
      ],
      "operators": [
        "Population Reduction",
        "Binomial Crossover Mask",
        "Differential Vector",
        "Elite Attraction",
        "Greedy Selection"
      ],
      "strengths": [
        "Cyclic Population Reduction (CPR) genuinely saves function evaluations while periodically refreshing diversity.",
        "Binary mask U_1 enables dimension-wise mixing similar to Differential Evolution, aiding separable and partially separable tasks."
      ],
      "failureModes": [
        "Contains multiple intertwined control constants (alpha, T_f, T_c, N_min) whose defaults may need re-tuning on non-standard domains.",
        "A 2026 systematic PRISMA review noted high-dimensional stagnation and lack of formal convergence proofs."
      ],
      "reportedBenchmarks": "Published in Knowledge-Based Systems (2024); evaluated on CEC2014, CEC2017, CEC2020 and real-world engineering problems, reaching >500 citations within two years.",
      "reference": {
        "authors": "Mohamed Abdel-Basset, Reda Mohamed, Mohamed Abouhawwash",
        "title": "Crested Porcupine Optimizer: A new nature-inspired metaheuristic",
        "journal": "Knowledge-Based Systems",
        "year": 2024,
        "volume": "284",
        "issue": "",
        "pages": "111257",
        "doi": "10.1016/j.knosys.2023.111257",
        "bibKey": "abdelbasset2024cpo"
      },
      "group": null
    },
    {
      "id": "ho",
      "acronym": "HO",
      "name": "Hippopotamus Optimization Algorithm",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "species": "Hippopotamus amphibius",
      "habitat": "Sub-Saharan African rivers, lakes & floodplains",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Trinary-phase herd optimizer combining river social hierarchy, Lévy predator defense, and shrinking-box evasion.",
      "summary": "Published in Nature Scientific Reports, HO models hippopotamus river-herd leadership, territorial defense against predators using Lévy flights, and local refuge evasion.",
      "biologicalInspiration": [
        "Hippopotamuses (Hippopotamus amphibius) live in structured aquatic herds ('pods') led by a dominant mature bull alongside adult females, immature calves, and subordinate males. During the day, the herd shifts together through river pools and sandbars, with females and calves orbiting near the dominant male while young bulls occasionally wander farther out.",
        "When terrestrial predators such as lions, spotted hyenas, or Nile crocodiles threaten calves at the water's edge, adult hippopotamuses charge aggressively with loud vocalizations and powerful jaws to drive intruders away. Conversely, if overwhelmed on land, an individual retreats rapidly to the nearest deep-water sanctuary.",
        "HO builds a trinary-phase architecture directly from these three behaviors: Phase 1 (River Position Update) models hierarchical exploration split across herd roles; Phase 2 (Predator Defense) applies Lévy-modulated repulsion/attraction against random predator positions; and Phase 3 (Predator Evasion) executes shrinking local refinement."
      ],
      "bioMapping": [
        {
          "bio": "Dominant bull guiding herd in river pool",
          "phase": "Phase 1: River Herd (Exploration)",
          "math": "Role-split update toward dominant leader X_dom and subgroup mean MG_i"
        },
        {
          "bio": "Charging predators threatening calves",
          "phase": "Phase 2: Defense (Exploration)",
          "math": "Distance-gated Lévy flight update relative to random predator P"
        },
        {
          "bio": "Retreating into nearest safe river pocket",
          "phase": "Phase 3: Evasion (Exploitation)",
          "math": "Shrinking local hyper-box [Lb/t, Ub/t] fine-tuning around X_i"
        }
      ],
      "algorithmDescription": [
        "HO partitions the population cleanly inside each iteration. In Phase 1 (applied to the first half of the herd), male hippos move toward the dominant leader X_dom, while female/immature hippos update relative to both X_dom and a randomly sampled subgroup mean MG_i, modulated by an iteration-decaying safety factor T_s = exp(-t/T).",
        "In Phase 2 (applied to the second half), a random predator position P is generated inside the search bounds; if P is fitter than agent i, the hippo approaches aggressively using Lévy flight and trigonometric factors, otherwise it moves away to a safer vantage. Finally, Phase 3 applies local shrinking-box perturbation [Lb/t, Ub/t] to every hippo with greedy selection."
      ],
      "equations": [
        {
          "label": "Phase 1: Dominant-Guided Herd Move",
          "tex": "X_i^{M} = X_i + y_1 \\cdot (X_{\\text{dom}} - I_1 X_i), \\quad T_s = \\exp\\!\\left(-\\frac{t}{T}\\right)"
        },
        {
          "label": "Phase 1: Subgroup Mean Attraction",
          "tex": "X_i^{FB} = X_i + h_1 \\odot (X_{\\text{dom}} - I_2 \\cdot MG_i)"
        },
        {
          "label": "Phase 2: Lévy Predator Defense",
          "tex": "X_i^{\\text{def}} = \\mathbf{R}_L \\oplus P + \\left(\\frac{f}{c - d\\cos(2\\pi g)}\\right) \\cdot \\frac{1}{|P - X_i|}"
        },
        {
          "label": "Phase 3: Local Refuge Evasion",
          "tex": "X_i^{\\text{eva}} = X_i + r \\cdot \\left(L_b^{\\text{loc}} + s_1 (U_b^{\\text{loc}} - L_b^{\\text{loc}})\\right), \\quad L_b^{\\text{loc}} = \\frac{L_b}{t}"
        }
      ],
      "variables": [
        {
          "sym": "X_{\\text{dom}}",
          "desc": "Dominant hippopotamus (current global best solution)"
        },
        {
          "sym": "MG_i",
          "desc": "Mean vector of a randomly sampled subgroup of herd members"
        },
        {
          "sym": "P",
          "desc": "Randomly spawned predator position within search bounds"
        },
        {
          "sym": "L_b^{\\text{loc}}, U_b^{\\text{loc}}",
          "desc": "Iteration-contracted local bounds Lb/t and Ub/t"
        }
      ],
      "pseudocode": [
        "Initialize N hippopotamuses in [Lb, Ub]; find dominant leader X_dom",
        "for t = 1 to T do",
        "  // Phase 1: River position update (first N/2 agents)",
        "  for i = 1 to N/2 do",
        "    Update male & female/calf candidate positions using X_dom and subgroup mean MG_i",
        "    Greedily retain improvements",
        "  // Phase 2: Defense against predators (remaining N/2 agents)",
        "  for i = N/2+1 to N do",
        "    Spawn random predator P; compute Lévy defensive step based on f(P) vs f(X_i)",
        "    Greedily retain improvements",
        "  // Phase 3: Local evasion (all N agents)",
        "  Compute local bounds Lb/t and Ub/t; refine every X_i and greedily accept",
        "  Update X_dom",
        "return X_dom"
      ],
      "operators": [
        "Elite Attraction",
        "Centroid Guidance",
        "Lévy Flight",
        "Shrinking Local Box",
        "Greedy Selection"
      ],
      "strengths": [
        "Evaluating local shrinking-box evasion on all agents every iteration yields strong final exploitation accuracy.",
        "Split Phase 1 / Phase 2 population roles prevent all agents from chasing one leader simultaneously."
      ],
      "failureModes": [
        "Multiple candidate evaluations per agent per iteration (Phase 1+3 or Phase 2+3) consume ~2–3x more function evaluations per iteration than 1-eval optimizers.",
        "Phase 3 local bounds Lb/t, Ub/t assume symmetric bounds centered near 0; asymmetric domains shift the local perturbation bias."
      ],
      "reportedBenchmarks": "Published in Scientific Reports (2024); authors reported top rank on 115 of 161 benchmark functions (unimodal, multimodal, CEC2017/2019) and 4 engineering design tasks.",
      "reference": {
        "authors": "Mohammad Hussein Amiri, Nastaran Mehrabi Hashjin, Mohsen Montazeri, Seyedali Mirjalili, Nima Khodadadi",
        "title": "Hippopotamus optimization algorithm: a novel nature-inspired optimization algorithm",
        "journal": "Scientific Reports",
        "year": 2024,
        "volume": "14",
        "issue": "1",
        "pages": "5032",
        "doi": "10.1038/s41598-024-54910-3",
        "bibKey": "amiri2024ho"
      },
      "group": null
    },
    {
      "id": "artpo",
      "acronym": "ArtPO",
      "name": "Artificial Protozoa Optimizer",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Microorganisms & Protists",
      "species": "Euglena gracilis (Protozoa)",
      "habitat": "Freshwater ponds & sunlit aquatic microhabitats",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Microbial optimizer simulating autotrophic/heterotrophic foraging, survival dormancy, and binary-fission reproduction.",
      "summary": "Draws from unicellular protozoa such as Euglena, switching dynamically between light-driven autotrophic foraging, dark heterotrophic absorption, cyst dormancy resets, and masked binary reproduction.",
      "biologicalInspiration": [
        "Unicellular mixotrophic protozoa such as Euglena gracilis display extraordinary metabolic plasticity. In bright light, they act as autotrophs—using chloroplasts and photoreceptive eyespots to photosynthesize and migrate toward optimal light gradients. In darkness, they switch seamlessly to heterotrophic foraging, absorbing dissolved organic nutrients directly from nearby food pockets.",
        "When environmental stress becomes extreme, protozoa enter dormancy by forming protective cysts that can awaken later in completely fresh conditions. Under favorable conditions, they reproduce via asexual binary fission, splitting genetic traits across offspring.",
        "ArtPO maps these four survival pillars onto optimization: autotrophic foraging handles broad peer-neighbor exploration, heterotrophic foraging performs near-optimal local absorption, dormancy injects fresh random restarts to prevent stagnation, and reproduction applies masked local perturbations."
      ],
      "bioMapping": [
        {
          "bio": "Photosynthetic migration in sunlight",
          "phase": "Autotrophic Foraging",
          "math": "Peer-neighbor weighted vector differences across sorted rank pairs"
        },
        {
          "bio": "Nutrient absorption in dark micro-pockets",
          "phase": "Heterotrophic Foraging",
          "math": "Focused local step toward virtual nearby food source X_near"
        },
        {
          "bio": "Protective cyst formation under stress",
          "phase": "Dormancy",
          "math": "Full random re-initialization of selected stressed agents in [Lb, Ub]"
        },
        {
          "bio": "Asexual binary fission splitting",
          "phase": "Reproduction",
          "math": "Binary-masked perturbation Mr around parent protozoa"
        }
      ],
      "algorithmDescription": [
        "ArtPO sorts the population by fitness at each iteration and designates a small proportion pf_max (typically 0.1) for Dormancy or Reproduction while the remaining agents perform Foraging.",
        "Within Foraging, a probability p_ah = 0.5*(1 + cos(t/T * pi)) smoothly transitions agents from early Autotrophic exploration (summing weighted differences across np paired neighbors) to late Heterotrophic exploitation (converging toward a fitness-weighted nearby food estimate X_near). Meanwhile, Dormancy re-seeds worst/random individuals uniformly across the box, and Reproduction perturbs select coordinates using a binary mask Mr."
      ],
      "equations": [
        {
          "label": "Autotrophic-to-Heterotrophic Schedule",
          "tex": "p_{ah}(t) = \\frac{1}{2}\\left(1 + \\cos\\!\\left(\\frac{t}{T}\\pi\\right)\\right)"
        },
        {
          "label": "Autotrophic Foraging (Exploration)",
          "tex": "X_i^{\\text{new}} = X_i + f \\cdot \\left(X_j - X_i + \\frac{1}{np}\\sum_{k=1}^{np} w_a (X_{k^-} - X_{k^+})\\right) \\odot \\mathbf{M}_f"
        },
        {
          "label": "Heterotrophic Foraging (Exploitation)",
          "tex": "X_i^{\\text{new}} = X_i + f \\cdot \\left(X_{\\text{near}} - X_i + \\frac{1}{np}\\sum_{k=1}^{np} w_h (X_{i-k} - X_{i+k})\\right) \\odot \\mathbf{M}_f"
        },
        {
          "label": "Dormancy & Reproduction",
          "tex": "X_i^{\\text{dorm}} = L_b + \\mathbf{r} \\odot (U_b - L_b), \\quad X_i^{\\text{rep}} = X_i \\pm r (L_b + \\mathbf{r} \\odot (U_b - L_b)) \\odot \\mathbf{M}_r"
        }
      ],
      "variables": [
        {
          "sym": "np",
          "desc": "Number of rank-ordered neighbor pairs sampled per agent (default 1)"
        },
        {
          "sym": "w_a, w_h",
          "desc": "Exponential fitness-ratio weights between neighbor pairs"
        },
        {
          "sym": "\\mathbf{M}_f, \\mathbf{M}_r",
          "desc": "Binary dimension masks controlling coordinate updates"
        },
        {
          "sym": "X_{\\text{near}}",
          "desc": "Estimated nearby nutrient source around agent i"
        }
      ],
      "pseudocode": [
        "Initialize N protozoa uniformly in [Lb, Ub]; set np=1, pf_max=0.1",
        "for t = 1 to T do",
        "  Sort population by fitness; compute p_ah(t) and dormancy/repro indices",
        "  for each protozoan i = 1 to N do",
        "    if i in Dormancy/Reproduction subset then",
        "      if rand < p_dr then Re-initialize X_i (Dormancy)",
        "      else Perturb masked coordinates (Reproduction)",
        "    else  // Foraging",
        "      if rand < p_ah(t) then execute Autotrophic neighbor-pair exploration",
        "      else execute Heterotrophic near-food exploitation",
        "    Clamp bounds and greedily accept improved fitness",
        "return X_best"
      ],
      "operators": [
        "Rank-Ordered Neighbors",
        "Binomial Crossover Mask",
        "Dormancy Restart",
        "Differential Vector",
        "Greedy Selection"
      ],
      "strengths": [
        "Rank-ordered neighbor differentials (X_{i-k} - X_{i+k}) provide smooth, scale-free local gradient approximations without explicit derivatives.",
        "Built-in Dormancy restarts naturally protect against complete population collapse."
      ],
      "failureModes": [
        "Sorting and pairwise weight evaluations add mild bookkeeping complexity per iteration.",
        "Frequent full-box dormancy resets late in the run can waste evaluations once the global basin is found."
      ],
      "reportedBenchmarks": "Published in Knowledge-Based Systems (2024); evaluated against 32 algorithms on IEEE CEC2022, 5 engineering designs, and multilevel image segmentation.",
      "reference": {
        "authors": "Xiaopeng Wang, Václav Snášel, Seyedali Mirjalili, Jeng-Shyang Pan, Lingping Kong, Hisham A. Shehadeh",
        "title": "Artificial Protozoa Optimizer (APO): A novel bio-inspired metaheuristic algorithm for engineering optimization",
        "journal": "Knowledge-Based Systems",
        "year": 2024,
        "volume": "295",
        "issue": "",
        "pages": "111737",
        "doi": "10.1016/j.knosys.2024.111737",
        "bibKey": "wang2024artpo"
      },
      "group": null
    },
    {
      "id": "eefo",
      "acronym": "EEFO",
      "name": "Electric Eel Foraging Optimization",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Marine & Aquatic Organisms",
      "species": "Electrophorus voltai",
      "habitat": "Amazon & Orinoco freshwater basins",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Energy-factor switching across four electric eel foraging modes: interacting, resting, migrating, and curling hunts.",
      "summary": "Models the coordinated electro-sensory foraging of Amazonian electric eels across four behavioral regimes regulated by a stochastic decaying Energy Factor E(t).",
      "biologicalInspiration": [
        "Amazonian electric eels (Electrophorus voltai) generate high-voltage discharges up to 860 volts both to stun prey and to sense murky freshwater environments via electrolocation. Field observations revealed that electric eels hunt not only solo, but also cooperatively—herding tetra fish into dense 'bait balls' in shallow water before delivering synchronized shocks.",
        "Between hunts, eels spend intervals conserving energy in quiet resting zones, interact socially by churning water to flush hidden prey, migrate between resting pools and rich hunting areas, and curl tightly around stunned prey to concentrate their electric field lines.",
        "EEFO translates these four distinct foraging modes—Interacting (exploration), Resting, Migrating, and Hunting/Curling (exploitation)—using a stochastic Energy Factor E(t) that decays logarithmically over time."
      ],
      "bioMapping": [
        {
          "bio": "Social churning & electro-sensing across river",
          "phase": "Interacting (E > 1)",
          "math": "Global exploration comparing agent fitness to random peer & centroid"
        },
        {
          "bio": "Energy conservation in shaded resting area",
          "phase": "Resting (E <= 1)",
          "math": "Local search anchored inside shrinking resting zone around X_best"
        },
        {
          "bio": "Traveling from resting pool to prey shoal",
          "phase": "Migrating (E <= 1)",
          "math": "Lévy-assisted displacement from resting zone toward hunting zone"
        },
        {
          "bio": "Curling body around prey to focus electric field",
          "phase": "Hunting / Curling (E <= 1)",
          "math": "Tight cosine-curling spiral around X_best with decaying radius"
        }
      ],
      "algorithmDescription": [
        "EEFO computes a stochastic Energy Factor E(t) = 4 * sin(1 - t/T) * ln(1/rand) at every iteration. Whenever E > 1 (predominant in early iterations), eels enter the Interacting phase, exploring globally via fitness-ordered differences with random peers and population centroids.",
        "When E <= 1, each eel selects among three exploitative behaviors with equal probability: Resting (small Gaussian oscillations inside a contracted resting area around the global best), Hunting (curling around the prey with a shrinking cosine-envelope trajectory), or Migrating (leaping with Lévy flights from the resting anchor toward the hunting zone to bridge nearby local basins)."
      ],
      "equations": [
        {
          "label": "Energy Factor",
          "tex": "E(t) = 4 \\sin\\!\\left(1 - \\frac{t}{T}\\right) \\ln\\!\\left(\\frac{1}{r}\\right)"
        },
        {
          "label": "Interacting Mode (E > 1, Exploration)",
          "tex": "X_i^{(t+1)} = \\begin{cases} X_j^{(t)} + C \\cdot (\\bar{X}^{(t)} - X_i^{(t)}), & f(X_j) < f(X_i) \\\\ X_i^{(t)} + C \\cdot (\\bar{X}^{(t)} - X_j^{(t)}), & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "Hunting / Curling Mode (E <= 1)",
          "tex": "X_i^{(t+1)} = X_{\\text{best}}^{(t)} + \\eta \\cdot \\left|X_{\\text{best}}^{(t)} - X_i^{(t)}\\right|, \\quad \\eta = e^{r(1-t)/T}\\cos(2\\pi r)"
        },
        {
          "label": "Migrating Mode (E <= 1)",
          "tex": "X_i^{(t+1)} = -r_5 R_i + r_6 H_r - L \\odot (H_r - X_i^{(t)})"
        }
      ],
      "variables": [
        {
          "sym": "E(t)",
          "desc": "Stochastic decaying Energy Factor governing exploration vs. exploitation"
        },
        {
          "sym": "\\bar{X}^{(t)}",
          "desc": "Mean position of the eel population"
        },
        {
          "sym": "\\eta",
          "desc": "Curling factor generating oscillatory inward trajectories"
        },
        {
          "sym": "R_i, H_r",
          "desc": "Computed resting-zone and hunting-zone anchor coordinates"
        }
      ],
      "pseudocode": [
        "Initialize N electric eels in [Lb, Ub]; find X_best",
        "for t = 1 to T do",
        "  Compute population centroid X_mean",
        "  for each eel i = 1 to N do",
        "    Compute Energy Factor E = 4 * sin(1 - t/T) * ln(1/rand)",
        "    if E > 1 then  // Interacting (Exploration)",
        "      Explore via centroid + fitness-guided peer churn",
        "    else  // Exploitation (3 equal branches)",
        "      r_mode = rand",
        "      if r_mode < 1/3 then apply Resting local search",
        "      else if r_mode < 2/3 then apply Hunting curling spiral",
        "      else apply Migrating Lévy jump toward hunting zone",
        "    Clamp bounds and greedily accept improved solution",
        "  Update X_best",
        "return X_best"
      ],
      "operators": [
        "Energy-Factor Switching",
        "Centroid Guidance",
        "Spiral Path",
        "Lévy Flight",
        "Gaussian Perturbation"
      ],
      "strengths": [
        "Stochastic Energy Factor allows occasional late-stage exploration bursts even after t > T/2.",
        "Well-balanced trio of local behaviors (resting, curling, migrating) handles both unimodal precision and multimodal basins."
      ],
      "failureModes": [
        "High conceptual overlap in energy-factor switching with Harris Hawks Optimization (HHO) and Moth-Flame curling.",
        "Migrating mode can occasionally overshoot narrow valleys when Lévy steps are large."
      ],
      "reportedBenchmarks": "Published in Expert Systems with Applications (2024); validated across 23 classical functions, CEC2017, CEC2019, and engineering optimization applications.",
      "reference": {
        "authors": "Weiguo Zhao, Liying Wang, Zhenxing Zhang, Honggang Fan, Jiajie Zhang, Seyedali Mirjalili, Nima Khodadadi, Qingjiao Cao",
        "title": "Electric eel foraging optimization: A new bio-inspired optimizer for engineering applications",
        "journal": "Expert Systems with Applications",
        "year": 2024,
        "volume": "238",
        "issue": "",
        "pages": "122200",
        "doi": "10.1016/j.eswa.2023.122200",
        "bibKey": "zhao2024eefo"
      },
      "group": null
    },
    {
      "id": "bslo",
      "acronym": "BSLO",
      "name": "Blood-Sucking Leech Optimizer",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Marine & Aquatic Organisms",
      "species": "Hirudo medicinalis (Aquatic Leeches)",
      "habitat": "Shallow freshwater rice paddies & wetlands",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Dual-group directional and directionless aquatic foraging with periodic re-tracking escapes.",
      "summary": "Models directional thermal/vibration host-tracking and random exploratory swimming of blood-sucking leeches in shallow wetlands, combining fast exploitation with a specialized re-tracking strategy.",
      "biologicalInspiration": [
        "Aquatic blood-sucking leeches inhabiting shallow rice paddies and marshes hunt warm-blooded hosts using exquisite mechanoreceptors and thermoreceptors. When ripples and water vibrations indicate a nearby host, directional leeches swim rapidly along the disturbance gradient with rhythmic sinusoidal body waves.",
        "In contrast, a smaller subset of 'directionless' leeches swims erratically across the paddy without locking onto the primary signal—serendipitously discovering alternate hosts when the main group crowds around a decoy or exhausted target.",
        "BSLO divides its swarm into directional leeches (80% of population) that exploit promising gradients around the host (X_best) and directionless leeches (20%) that perform Lévy-driven global exploration, backed by a re-tracking reset when a host moves out of reach."
      ],
      "bioMapping": [
        {
          "bio": "Swimming along ripple gradient toward host",
          "phase": "Directional Exploitation",
          "math": "Wave-modulated approach toward global best X_prey"
        },
        {
          "bio": "Random wandering across rice paddy",
          "phase": "Directionless Exploration",
          "math": "20% subpopulation using Lévy flight jumps across domain"
        },
        {
          "bio": "Detaching and re-acquiring lost host",
          "phase": "Re-Tracking Strategy",
          "math": "Periodic randomized re-seeding of stalled leeches"
        }
      ],
      "algorithmDescription": [
        "BSLO maintains an explicit 80/20 behavioral division: 80% of agents operate as directional leeches whose movement switches between early exploratory pursuit and late high-precision attachment around X_prey, while 20% operate as directionless leeches executing heavy-tailed Lévy exploration throughout the run.",
        "A decaying wave factor W_L and random perturbation coefficients modulate directional movement so leeches approach the host along slightly undulating paths rather than collapsing onto a single line, while a re-tracking mechanism re-initializes the worst fraction of agents during early-to-mid iterations."
      ],
      "equations": [
        {
          "label": "Directional Exploration",
          "tex": "X_i^{(t+1)} = X_i^{(t)} + W_1 \\cdot X_i^{(t)} - L_1 \\cdot (X_{\\text{prey}}^{(t)} - X_i^{(t)})"
        },
        {
          "label": "Directional Exploitation",
          "tex": "X_i^{(t+1)} = X_{\\text{prey}}^{(t)} + W_1 \\cdot X_{\\text{prey}}^{(t)} - L_2 \\cdot |X_{\\text{prey}}^{(t)} - X_i^{(t)}|"
        },
        {
          "label": "Directionless Lévy Exploration",
          "tex": "X_i^{(t+1)} = X_i^{(t)} + \\text{Levy}(D) \\odot (X_{\\text{prey}}^{(t)} - X_i^{(t)})"
        }
      ],
      "variables": [
        {
          "sym": "X_{\\text{prey}}^{(t)}",
          "desc": "Global best host position at iteration t"
        },
        {
          "sym": "W_1",
          "desc": "Decaying undulation wave factor shrinking with t/T"
        },
        {
          "sym": "L_1, L_2",
          "desc": "Stochastic swimming acceleration coefficients"
        }
      ],
      "pseudocode": [
        "Initialize N leeches in [Lb, Ub]; set directional ratio m = 0.8",
        "for t = 1 to T do",
        "  Identify best host X_prey and compute wave factor W_1",
        "  for i = 1 to floor(m*N) do  // Directional leeches",
        "    if t < T/2 then apply Directional Exploration",
        "    else apply Directional Exploitation near X_prey",
        "  for i = floor(m*N)+1 to N do  // Directionless leeches",
        "    Apply Lévy-flight exploration across search space",
        "  Apply periodic Re-Tracking to worst agents if stagnating",
        "  Clamp bounds and update X_prey",
        "return X_prey"
      ],
      "operators": [
        "Multi-Population",
        "Lévy Flight",
        "Elite Attraction",
        "Dormancy Restart"
      ],
      "strengths": [
        "Persistent 20% directionless subpopulation maintains exploration capacity even in late iterations.",
        "Demonstrated versatility across continuous engineering, ANN training, and manufacturing tasks."
      ],
      "failureModes": [
        "Terms containing W_1 * X_prey introduce mild origin-scale sensitivity when optimum magnitude is very large.",
        "Fixed 80/20 split may under-explore on ultra-rugged landscapes without adaptive ratio tuning."
      ],
      "reportedBenchmarks": "Published in Advances in Engineering Software (2024); validated on standard benchmarks, engineering designs, ANN optimization, and melt electrospinning writing.",
      "reference": {
        "authors": "Jianfu Bai, H. Nguyen-Xuan, Elena Atroshchenko, Gregor Kosec, Lihua Wang, Magd Abdel Wahab",
        "title": "Blood-sucking leech optimizer",
        "journal": "Advances in Engineering Software",
        "year": 2024,
        "volume": "195",
        "issue": "",
        "pages": "103696",
        "doi": "10.1016/j.advengsoft.2024.103696",
        "bibKey": "bai2024bslo"
      },
      "group": null
    },
    {
      "id": "eho",
      "acronym": "EHO",
      "name": "Elk Herd Optimizer",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "species": "Cervus canadensis",
      "habitat": "North American & Eurasian mountain meadows",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Seasonal breeding metaheuristic modeling rutting harem formation, calving recombination, and survival selection.",
      "summary": "Inspired by the annual breeding cycle of elk herds (Cervus canadensis), EHO replaces conventional velocity updates with roulette-wheel harem partitioning, family-based calving crossover, and elitist herd merging.",
      "biologicalInspiration": [
        "Elk (Cervus canadensis) follow a highly structured annual reproductive cycle split into rutting and calving seasons. During autumn rutting, mature bulls advertise their vigor through resonant bugling calls and antler sparring; the strongest bulls assemble larger harems of cows, while weaker bulls secure smaller families or none at all.",
        "In spring calving season, calves inherit traits from both their harem bull and their mother—or occasionally from broader herd genetics—generating structured phenotypic variation anchored around high-fitness family lineages. Finally, during winter selection, all bulls, harems, and calves merge back into a single herd where only the fittest individuals survive into the next breeding cycle.",
        "EHO models this life history directly as an evolutionary-swarm hybrid: roulette-wheel fitness allocation forms dynamic multi-family harems (rutting), family-guided recombination produces offspring (calving), and elitist survival truncation selects the next generation (selection)."
      ],
      "bioMapping": [
        {
          "bio": "Bull bugling & sparring for harem size",
          "phase": "Rutting Season",
          "math": "Roulette-wheel selection assigns harems proportionally to bull fitness"
        },
        {
          "bio": "Calves inheriting bull & harem traits",
          "phase": "Calving Season",
          "math": "Weighted recombination between bull, mother, and random herd member"
        },
        {
          "bio": "Merging families through winter survival",
          "phase": "Selection Season",
          "math": "Pool parents + calves (2N) and keep top N fittest individuals"
        }
      ],
      "algorithmDescription": [
        "Unlike single-leader swarm algorithms that pull every agent toward one global optimum, EHO maintains multiple competing elite bulls (controlled by bull rate B_r, typically 20%). During Rutting, top B_r * N agents become bulls and receive harem members via fitness-proportional roulette-wheel selection.",
        "During Calving, each bull produces a calf perturbed relative to a randomly selected peer, while each harem cow produces a calf blending her own coordinates with her assigned bull and a randomly chosen elk—preserving multi-modal niches! In Selection, all N parents and N calves are merged and truncated to the best N individuals."
      ],
      "equations": [
        {
          "label": "Rutting: Roulette Harem Probability",
          "tex": "p_j = \\frac{|f(X_j)|}{\\sum_{k=1}^{B} |f(X_k)|}, \\quad B = \\lfloor B_r \\cdot N \\rfloor"
        },
        {
          "label": "Calving: Bull Lineage Offspring",
          "tex": "X_i^{\\text{calf}} = X_i + \\alpha \\cdot (X_h - X_i), \\quad \\alpha \\sim \\mathcal{U}(0,1)"
        },
        {
          "label": "Calving: Harem Family Offspring",
          "tex": "X_i^{\\text{calf}} = X_i + \\beta \\cdot (X_{\\text{bull}(i)} - X_i) + \\gamma \\cdot (X_r - X_i), \\quad \\beta, \\gamma \\sim \\mathcal{U}(0,2)"
        }
      ],
      "variables": [
        {
          "sym": "B_r",
          "desc": "Bull ratio (default 0.2) setting number of competing elite families"
        },
        {
          "sym": "X_{\\text{bull}(i)}",
          "desc": "Assigned harem bull leading the family of agent i"
        },
        {
          "sym": "\\alpha, \\beta, \\gamma",
          "desc": "Uniform genetic inheritance weights during calving"
        },
        {
          "sym": "X_h, X_r",
          "desc": "Randomly chosen herd members maintaining cross-family diversity"
        }
      ],
      "pseudocode": [
        "Initialize N elk uniformly in [Lb, Ub]; set bull rate B_r = 0.2",
        "for t = 1 to T do",
        "  Sort herd by fitness; designate top B = floor(B_r * N) as Bulls",
        "  // Rutting Season: Assign remaining cows to bulls via Roulette Wheel",
        "  // Calving Season: Generate N calves",
        "  for each bull j: create calf via peer-guided variation",
        "  for each cow i in bull j's harem: create calf blending cow, bull j, and random elk",
        "  // Selection Season",
        "  Merge N parents + N calves, sort by fitness, retain top N elk",
        "return X_best"
      ],
      "operators": [
        "Multi-Population",
        "Roulette Selection",
        "Family Recombination",
        "Elitist Merge Selection"
      ],
      "strengths": [
        "Multiple competing bull harems naturally preserve multiple basins on multimodal landscapes (e.g., Himmelblau).",
        "Completely free of origin-bias terms—every update is a pure affine/differential combination of population vectors!"
      ],
      "failureModes": [
        "Purely elitist (mu + lambda) truncation can lose diversity quickly if B_r is set too small.",
        "Lacks an explicit heavy-tailed mutation operator (Lévy/Cauchy) for jumping across wide deceptive barriers."
      ],
      "reportedBenchmarks": "Published in Artificial Intelligence Review (2024); evaluated on CEC2017/2020 benchmarks and real-world engineering design tasks.",
      "reference": {
        "authors": "Mohammed Azmi Al-Betar, Mohammed A. Awadallah, Malik Shehadeh Braik, Sharif Makhadmeh, Iyad Abu Doush",
        "title": "Elk herd optimizer: a novel nature-inspired metaheuristic algorithm",
        "journal": "Artificial Intelligence Review",
        "year": 2024,
        "volume": "57",
        "issue": "3",
        "pages": "48",
        "doi": "10.1007/s10462-023-10680-4",
        "bibKey": "albetar2024eho"
      },
      "group": null
    },
    {
      "id": "po_puma",
      "acronym": "PO",
      "name": "Puma Optimizer",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "species": "Puma concolor",
      "habitat": "Americas mountain ranges, forests & canyonlands",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Hyper-heuristic phase-switching predator optimizer that learns whether exploration or exploitation yields better gains.",
      "summary": "Introduces an adaptive hyper-heuristic phase-change mechanism inspired by solitary puma hunting intelligence, dynamically scoring exploration and exploitation rewards over recent iterations.",
      "biologicalInspiration": [
        "The puma (Puma concolor) is a solitary apex ambush predator inhabiting vast, rugged territories across the Americas. Unlike pack hunters, a puma must continuously make strategic energy decisions: whether to patrol unfamiliar territory in search of new hunting grounds (exploration) or return repeatedly to proven ambush corridors where prey frequently pass (exploitation).",
        "Pumas adapt this choice through memory of recent hunting success rather than rigid seasonal schedules. If a familiar ambush site stops yielding prey, the puma promptly abandons it to roam widely; when prey is plentiful, it intensifies local ambushes and short high-acceleration sprints.",
        "PO formalizes this adaptive decision-making via a hyper-heuristic scoring engine: during the first 3 'inexperienced' iterations it runs both phases to measure improvement scores, and thereafter dynamically selects whichever phase—Exploration or Exploitation—has achieved higher weighted fitness gain."
      ],
      "bioMapping": [
        {
          "bio": "Choosing between patrolling new range vs. ambush sites",
          "phase": "Hyper-Heuristic Phase Switch",
          "math": "Reward-scored selection F_explore vs F_exploit using recent gains"
        },
        {
          "bio": "Roaming vast unfamiliar canyon territories",
          "phase": "Exploration Phase",
          "math": "Sorted peer-difference and random coordinate jumps"
        },
        {
          "bio": "Patient ambush & explosive short-range sprint",
          "phase": "Exploitation Phase",
          "math": "Gaussian ambush steps and fast elite-targeted sprints"
        }
      ],
      "algorithmDescription": [
        "PO's key algorithmic contribution is its adaptive hyper-heuristic phase controller. Instead of hardcoding exploration for t < T/2 and exploitation for t >= T/2, PO tracks three reward functions (f1: recent improvement, f2: cumulative multi-step improvement, f3: penalty for unchosen phase stagnation) for both Exploration and Exploitation.",
        "During the first 3 iterations ('inexperienced phase'), both operators run so PO builds initial performance statistics. In all subsequent iterations ('experienced phase'), PO executes whichever phase currently holds the higher composite score—automatically re-triggering exploration whenever exploitation stagnates!"
      ],
      "equations": [
        {
          "label": "Hyper-Heuristic Phase Score",
          "tex": "F_{\\text{phase}} = PF_1 \\cdot f_1 + PF_2 \\cdot f_2 + PF_3 \\cdot f_3"
        },
        {
          "label": "Exploration Update",
          "tex": "Z_i = X_a + G \\cdot (X_a - X_b) + G \\cdot \\left((X_a - X_b) - (X_c - X_d)\\right)"
        },
        {
          "label": "Exploitation Sprint & Ambush",
          "tex": "X_{\\text{new}} = \\begin{cases} \\frac{\\text{mean}(X) \\cdot \\mathcal{N}_1 - (-1)^{\\beta} X_i}{1 + \\alpha r}, & r_4 \\ge 0.5 \\\\ X_{\\text{best}} + \\exp(r_5) \\cdot (X_{r_1} - X_i), & r_4 < 0.5 \\end{cases}"
        }
      ],
      "variables": [
        {
          "sym": "F_{\\text{explore}}, F_{\\text{exploit}}",
          "desc": "Composite hyper-heuristic scores governing next phase selection"
        },
        {
          "sym": "PF_1, PF_2, PF_3",
          "desc": "Priority weights for immediate gain, historical gain, and diversity bonus"
        },
        {
          "sym": "X_a, X_b, X_c, X_d",
          "desc": "Four distinct randomly selected pumas driving differential exploration"
        }
      ],
      "pseudocode": [
        "Initialize N pumas in [Lb, Ub]; initialize scores F_explore, F_exploit",
        "for t = 1 to 3 do  // Inexperienced Phase",
        "  Execute both Exploration and Exploitation; record fitness gains f1, f2",
        "for t = 4 to T do  // Experienced Phase (Hyper-Heuristic)",
        "  if F_explore > F_exploit then",
        "    Run Exploration (differential 4-vector + random dimension mix)",
        "    Update F_explore reward; increment F_exploit stagnation bonus f3",
        "  else",
        "    Run Exploitation (short sprint + ambush toward X_best)",
        "    Update F_exploit reward; increment F_explore stagnation bonus f3",
        "  Update X_best",
        "return X_best"
      ],
      "operators": [
        "Hyper-Heuristic Switching",
        "Differential Vector",
        "Centroid Guidance",
        "Gaussian Perturbation",
        "Greedy Selection"
      ],
      "strengths": [
        "Adaptive phase selection genuinely responds to landscape stagnation instead of relying on a blind clock.",
        "Differential 4-vector exploration provides strong rotation-invariant search steps."
      ],
      "failureModes": [
        "Scoring weights (PF1, PF2, PF3) and reward decay parameters introduce extra configuration complexity.",
        "Early score noise on rugged landscapes can occasionally lock the wrong phase for several iterations until f3 builds up."
      ],
      "reportedBenchmarks": "Published in Cluster Computing (2024); outperformed competitors on 27 of 33 benchmarks and 7 of 10 machine-learning clustering datasets.",
      "reference": {
        "authors": "Benyamin Abdollahzadeh, Nima Khodadadi, Saeid Barshandeh, Pavel Trojovský, Farhad Soleimanian Gharehchopogh, El-Sayed M. El-kenawy, Laith Abualigah, Seyedali Mirjalili",
        "title": "Puma optimizer (PO): a novel metaheuristic optimization algorithm and its application in machine learning",
        "journal": "Cluster Computing",
        "year": 2024,
        "volume": "27",
        "issue": "4",
        "pages": "5235-5283",
        "doi": "10.1007/s10586-023-04221-5",
        "bibKey": "abdollahzadeh2024po"
      },
      "group": null
    },
    {
      "id": "parrot",
      "acronym": "PO-Parrot",
      "name": "Parrot Optimizer",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "species": "Pyrrhura molinae",
      "habitat": "South American woodland canopies (Green-cheeked parakeet)",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Phase-free stochastic optimizer blending four equal-probability behaviors: foraging, staying, communicating, and fear of strangers.",
      "summary": "Departs from rigid two-phase exploration/exploitation schedules by letting each agent randomly choose among four Pyrrhura molinae behaviors every iteration.",
      "biologicalInspiration": [
        "Trained green-cheeked parakeets (Pyrrhura molinae) exhibit highly spontaneous, non-sequential social behaviors rather than predictable two-stage routines. Within minutes, a bird may forage toward food cues, perch ('stay') closely beside its human owner, vocalize and flock-communicate with companions, or abruptly retreat in fear of unfamiliar strangers.",
        "The Parrot Optimizer intentionally breaks away from the conventional 'explore first, exploit second' pipeline by assigning every search agent an equal 25% random chance of executing any of the four behavioral update equations at every single iteration.",
        "Because Lévy flights, centroid flocking, cosine sweeps, and cautious retreat coexist continuously throughout the run, the swarm sustains persistent diversity without requiring an external phase-switch schedule."
      ],
      "bioMapping": [
        {
          "bio": "Foraging toward visible food & owner",
          "phase": "Foraging (25%)",
          "math": "Lévy flight jump toward X_best blended with swarm centroid"
        },
        {
          "bio": "Perching closely beside trusted owner",
          "phase": "Staying (25%)",
          "math": "Tight Lévy-modulated refinement anchored directly on X_best"
        },
        {
          "bio": "Flocking & calling toward group center",
          "phase": "Communicating (25%)",
          "math": "Weighted convergence toward population mean X_mean"
        },
        {
          "bio": "Retreating cautiously from strangers",
          "phase": "Fear of Strangers (25%)",
          "math": "Cosine-modulated re-orientation balancing X_best and current X_i"
        }
      ],
      "algorithmDescription": [
        "At each iteration, every parrot draws a discrete uniform integer st in {1, 2, 3, 4}—eliminating separate exploration and exploitation stages altogether. Behavior 1 (Foraging) explores broadly via Lévy jumps scaled by iteration progress and centroid offsets; Behavior 2 (Staying) intensifies tightly around X_best.",
        "Behavior 3 (Communicating) pulls agents toward the flock mean or random consensus positions, while Behavior 4 (Fear of Strangers) applies cosine-weighted repulsion/re-orientation relative to the global best. Because all four operators run simultaneously across the population, exploration and exploitation occur in continuous parallel."
      ],
      "equations": [
        {
          "label": "Foraging (st = 1)",
          "tex": "X_i^{(t+1)} = (X_i^{(t)} - X_{\\text{best}}) \\odot \\text{Levy}(D) + r \\left(1 - \\tfrac{t}{T}\\right)^{2t/T} X_{\\text{mean}}^{(t)}"
        },
        {
          "label": "Staying (st = 2)",
          "tex": "X_i^{(t+1)} = X_i^{(t)} + X_{\\text{best}} \\odot \\text{Levy}(D) + r \\cdot \\mathbf{1}_D"
        },
        {
          "label": "Communicating (st = 3)",
          "tex": "X_i^{(t+1)} = 0.2 r \\left(1 - \\tfrac{t}{T}\\right)(X_i^{(t)} - X_{\\text{mean}}^{(t)}) \\quad \\text{or} \\quad 0.2 r \\exp\\!\\left(-\\tfrac{t}{r T}\\right)"
        },
        {
          "label": "Fear of Strangers (st = 4)",
          "tex": "X_i^{(t+1)} = X_i^{(t)} + r \\cos\\!\\left(\\tfrac{\\pi t}{2T}\\right)(X_{\\text{best}} - X_i^{(t)}) - \\cos(\\theta)(X_i^{(t)} - X_{\\text{best}})"
        }
      ],
      "variables": [
        {
          "sym": "st \\in \\{1,2,3,4\\}",
          "desc": "Uniformly drawn behavioral state per agent per iteration"
        },
        {
          "sym": "X_{\\text{mean}}^{(t)}",
          "desc": "Current centroid of the parrot flock"
        },
        {
          "sym": "\\text{Levy}(D)",
          "desc": "Heavy-tailed Mantegna Lévy flight vector"
        }
      ],
      "pseudocode": [
        "Initialize N parrots uniformly in [Lb, Ub]; find X_best",
        "for t = 1 to T do",
        "  Compute flock mean X_mean",
        "  for each parrot i = 1 to N do",
        "    Draw random integer st in {1, 2, 3, 4}",
        "    if st == 1 then apply Foraging (Lévy + centroid)",
        "    else if st == 2 then apply Staying (Lévy around X_best)",
        "    else if st == 3 then apply Communicating (flock alignment)",
        "    else apply Fear of Strangers (cosine re-orientation)",
        "    Clamp bounds and update fitness / X_best",
        "return X_best"
      ],
      "operators": [
        "Phase-Free Random Switching",
        "Lévy Flight",
        "Centroid Guidance",
        "Trigonometric Wave"
      ],
      "strengths": [
        "Phase-free architecture avoids premature freezing caused by rigid mid-run switches.",
        "Simple, lightweight code that gained rapid traction in medical diagnostics and feature selection."
      ],
      "failureModes": [
        "Behavior 3 (Communicating) scales absolute positions toward 0 as t -> T, creating noticeable origin-bias on unshifted benchmarks.",
        "Equal 25% probabilities late in the run can slow ultra-fine local polishing."
      ],
      "reportedBenchmarks": "Published in Computers in Biology and Medicine (2024, ESI Hot Paper); benchmarked on 35 functions including CEC2022 and medical diagnosis applications.",
      "reference": {
        "authors": "Junbo Lian, Guohua Hui, Ling Ma, Ting Zhu, Xincan Wu, Ali Asghar Heidari, Yi Chen, Huiling Chen",
        "title": "Parrot optimizer: Algorithm and applications to medical problems",
        "journal": "Computers in Biology and Medicine",
        "year": 2024,
        "volume": "172",
        "issue": "",
        "pages": "108064",
        "doi": "10.1016/j.compbiomed.2024.108064",
        "bibKey": "lian2024parrot"
      },
      "group": null
    },
    {
      "id": "flo",
      "acronym": "FLO",
      "name": "Frilled Lizard Optimization",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Reptiles & Gliders",
      "species": "Chlamydosaurus kingii",
      "habitat": "Northern Australian savannas & eucalyptus woodlands",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Parameter-free two-phase optimizer modeling ambush prey pursuit and vertical treetop retreat.",
      "summary": "Models the sit-and-wait terrestrial hunting dash and subsequent treetop refuge climb of the Australian frilled lizard without requiring user-tuned hyperparameters.",
      "biologicalInspiration": [
        "The frilled lizard (Chlamydosaurus kingii) of northern Australia and New Guinea spends most of its day camouflaged motionless on tree trunks watching the forest floor for insects and small vertebrates. Upon spotting prey, it descends rapidly to dash across the ground and capture its target.",
        "Immediately after feeding, the lizard retreats straight back up to the elevated safety of the treetops to digest and escape ground predators. This stark behavioral alternation—wide ground dashes toward better targets followed by compact local consolidation in a safe perch—provides a minimalist two-phase optimization template.",
        "FLO deliberately avoids extra tuning constants, using only the population size N and iteration limit T alongside candidate-set prey selection and iteration-contracted treetop refinement."
      ],
      "bioMapping": [
        {
          "bio": "Scanning ground for superior insect targets",
          "phase": "Candidate Prey Pool",
          "math": "CP_i = {X_k : f(X_k) < f(X_i)} union {X_best}"
        },
        {
          "bio": "Rapid ground dash toward chosen prey",
          "phase": "Phase 1: Hunting (Exploration)",
          "math": "Movement toward a randomly selected fitter member SP_i"
        },
        {
          "bio": "Climbing back to elevated treetop refuge",
          "phase": "Phase 2: Treetop Retreat (Exploitation)",
          "math": "Shrinking local step (1 - 2r)*(Ub - Lb)/t around current perch"
        }
      ],
      "algorithmDescription": [
        "FLO is completely free of external algorithmic control parameters. In Phase 1 (Hunting / Exploration), each lizard identifies the set CP_i of all population members with strictly better fitness than itself, randomly selects one target SP_i from CP_i, and leaps toward it—creating broad multi-directional exploration toward multiple promising regions rather than collapsing onto a single global best.",
        "In Phase 2 (Moving Up the Tree / Exploitation), each lizard perturbs its own position within a progressively narrowing local radius proportional to (Ub - Lb) / t, accepting the new perch only if objective fitness improves."
      ],
      "equations": [
        {
          "label": "Candidate Prey Set",
          "tex": "CP_i = \\{ X_k \\mid f(X_k) < f(X_i), \\; k \\in \\{1,\\dots,N\\} \\}"
        },
        {
          "label": "Phase 1: Hunting Dash (Exploration)",
          "tex": "X_i^{P1} = X_i + r \\cdot (SP_i - I \\cdot X_i), \\quad SP_i \\in CP_i, \\; I \\in \\{1, 2\\}"
        },
        {
          "label": "Phase 2: Treetop Retreat (Exploitation)",
          "tex": "X_i^{P2} = X_i + (1 - 2r) \\cdot \\frac{U_b - L_b}{t}"
        }
      ],
      "variables": [
        {
          "sym": "CP_i",
          "desc": "Set of strictly fitter candidate prey positions visible to lizard i"
        },
        {
          "sym": "SP_i",
          "desc": "Randomly selected prey target from CP_i"
        },
        {
          "sym": "I \\in \\{1, 2\\}",
          "desc": "Random integer controlling step overshoot"
        }
      ],
      "pseudocode": [
        "Initialize N frilled lizards in [Lb, Ub]; evaluate fitness",
        "for t = 1 to T do",
        "  for each lizard i = 1 to N do",
        "    // Phase 1: Hunting (Exploration)",
        "    Build fitter prey pool CP_i; select random target SP_i",
        "    Compute X_P1 = X_i + r * (SP_i - I * X_i); greedily accept",
        "    // Phase 2: Treetop Retreat (Exploitation)",
        "    Compute X_P2 = X_i + (1 - 2r) * (Ub - Lb) / t; greedily accept",
        "  Update X_best",
        "return X_best"
      ],
      "operators": [
        "Fitter-Pool Targeting",
        "Shrinking Local Box",
        "Greedy Selection"
      ],
      "strengths": [
        "Zero algorithmic control parameters to tune—only N and T.",
        "Selecting random targets from the fitter subset CP_i maintains multi-basin diversity naturally."
      ],
      "failureModes": [
        "Structural template (fitter-pool Phase 1 + (Ub-Lb)/t Phase 2) closely mirrors several other recent parameter-free animal algorithms from the same research family—an important case study in operator similarity.",
        "Two evaluations per agent per iteration double the FE budget per iteration."
      ],
      "reportedBenchmarks": "Published in Computers, Materials & Continua (2024); evaluated on 52 standard functions, IEEE CEC2017, and constrained engineering problems.",
      "reference": {
        "authors": "Ibraheem Abu Falahah, Osama Al-Baik, Saleh Alomari, Gulnara Bektemyssova, Saikat Gochhait, Irina Leonova, Om Parkash Malik, Frank Werner, Mohammad Dehghani",
        "title": "Frilled Lizard Optimization: A Novel Bio-Inspired Optimizer for Solving Engineering Applications",
        "journal": "Computers, Materials & Continua",
        "year": 2024,
        "volume": "79",
        "issue": "3",
        "pages": "3631-3678",
        "doi": "10.32604/cmc.2024.053189",
        "bibKey": "falahah2024flo"
      },
      "group": null
    },
    {
      "id": "wo",
      "acronym": "WO",
      "name": "Walrus Optimizer",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Marine & Aquatic Organisms",
      "species": "Odobenus rosmarus",
      "habitat": "Arctic sea ice floes & sub-Arctic coastal waters",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Danger-and-safety-signal herd optimizer modeling migration, sex-structured roosting, underwater foraging, and gathering.",
      "summary": "Regulates six marine mammal behaviors—migration, male/female/juvenile roosting, foraging, gathering, and fleeing—via coupled danger and safety signals inspired by Arctic walrus herds.",
      "biologicalInspiration": [
        "Arctic walruses (Odobenus rosmarus) live in dense, highly vocal social herds hauled out on drifting sea ice floes and rocky beaches. Two vigilant 'guard' walruses monitor the periphery for polar bears and killer whales; when danger is detected, alarm signals trigger immediate collective migration to distant floes.",
        "Under calm safety conditions, herds partition by demographic role: mature males explore wider haul-out zones using Halton-like quasi-random spacing, females follow both lead males and the herd best, and juveniles perform Lévy-flight exploratory dives under protective supervision while feeding on benthic clams.",
        "WO encodes this rich social structure using two coupled environmental scalars—a decaying Danger Signal and a stochastic Safety Signal—to coordinate global migration, danger fleeing, and role-differentiated roosting/foraging."
      ],
      "bioMapping": [
        {
          "bio": "Guard walruses issuing alarm or all-clear cues",
          "phase": "Danger & Safety Signals",
          "math": "Coupled decaying scalar Danger(t) and stochastic Safety signal"
        },
        {
          "bio": "Collective herd migration to distant ice floes",
          "phase": "Migration (|Danger| >= 1)",
          "math": "Peer-difference displacement driven by squared migration step beta"
        },
        {
          "bio": "Role-structured haul-out (males, females, juveniles)",
          "phase": "Roosting (Safety >= 0.5)",
          "math": "Halton-sequence males, leader-blended females, Lévy juveniles"
        },
        {
          "bio": "Fleeing predators vs. gathering around clam beds",
          "phase": "Fleeing & Gathering",
          "math": "Radial fleeing step vs. convergent gathering around top two leaders"
        }
      ],
      "algorithmDescription": [
        "WO computes a Danger Signal decreasing stochastically over iterations and a uniform Safety Signal in [0, 1]. When |Danger| >= 1, the entire herd migrates across long distances via peer-difference steps to explore new sea-ice basins.",
        "When |Danger| < 1, behavior forks on the Safety Signal: under high safety (>= 0.5), the herd enters Roosting, updating males (Halton quasi-random dispersion), females (interpolating between male peers and X_best), and juveniles (Lévy flights); under low safety (< 0.5), agents alternate between Fleeing (when |Danger| >= 0.5) and tight Gathering around the best and second-best leaders."
      ],
      "equations": [
        {
          "label": "Danger Signal",
          "tex": "\\text{Danger} = A \\cdot R, \\quad A = 2\\alpha, \\quad R = 2r_1 - 1, \\quad \\alpha = 1 - \\frac{t}{T}"
        },
        {
          "label": "Migration (|Danger| >= 1)",
          "tex": "X_i^{(t+1)} = X_i^{(t)} + (X_m^{(t)} - X_n^{(t)}) \\cdot \\beta \\cdot r_3^2"
        },
        {
          "label": "Gathering Exploitation",
          "tex": "X_i^{(t+1)} = \\frac{X_1 + X_2}{2}, \\quad X_1 = X_{\\text{best}} - a_1 b_1 |X_{\\text{best}} - X_i|, \\; X_2 = X_{\\text{2nd}} - a_2 b_2 |X_{\\text{2nd}} - X_i|"
        }
      ],
      "variables": [
        {
          "sym": "\\text{Danger}, \\text{Safety}",
          "desc": "Environmental control signals switching migration, roosting, fleeing, and gathering"
        },
        {
          "sym": "X_{\\text{best}}, X_{\\text{2nd}}",
          "desc": "Top two herd leaders guiding dual-anchor gathering"
        },
        {
          "sym": "\\beta",
          "desc": "Sigmoid-shaped migration step factor adapting over t/T"
        }
      ],
      "pseudocode": [
        "Initialize N walruses in [Lb, Ub]; partition demographic ratios (males, females, juveniles)",
        "for t = 1 to T do",
        "  Compute Danger signal and Safety signal; identify X_best and X_2nd",
        "  if |Danger| >= 1 then",
        "    Execute Migration across all walruses",
        "  else if Safety >= 0.5 then",
        "    Roosting: Halton update (males), blended update (females), Lévy (juveniles)",
        "  else if |Danger| >= 0.5 then",
        "    Execute Fleeing local perturbation",
        "  else",
        "    Execute Gathering toward average of X_best and X_2nd vectors",
        "  Clamp bounds and update leaders",
        "return X_best"
      ],
      "operators": [
        "Multi-Population",
        "Quasi-Random Halton",
        "Lévy Flight",
        "Dual-Leader Guidance",
        "Energy-Factor Switching"
      ],
      "strengths": [
        "Halton quasi-random male updates provide low-discrepancy coverage that outperforms pure uniform noise in moderate dimensions.",
        "Dual-leader gathering (X_best + X_2nd) reduces single-leader tunnel vision."
      ],
      "failureModes": [
        "Six behavioral pathways and demographic ratio constants increase implementation and tuning complexity.",
        "Sharp threshold jumps on Safety and Danger signals can cause jerky convergence curves on noisy objectives."
      ],
      "reportedBenchmarks": "Published in Expert Systems with Applications (2024); validated across CEC benchmarks and constrained structural engineering problems.",
      "reference": {
        "authors": "Muxuan Han, Zunfeng Du, Kum Fai Yuen, Haitao Zhu, Yancang Li, Qiuyu Yuan",
        "title": "Walrus optimizer: A novel nature-inspired metaheuristic algorithm",
        "journal": "Expert Systems with Applications",
        "year": 2024,
        "volume": "239",
        "issue": "",
        "pages": "122413",
        "doi": "10.1016/j.eswa.2023.122413",
        "bibKey": "han2024wo"
      },
      "group": null
    },
    {
      "id": "acor",
      "acronym": "ACO_R",
      "name": "Ant Colony Optimization for Continuous Domains",
      "year": 2008,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Ant",
      "species": "Formicidae (foraging worker ants)",
      "habitat": "Forest floor and leaf-litter foraging trails",
      "simSupported": true,
      "complexity": "O(k · m · D · T)",
      "tagline": "Pheromone matrix replaced by a ranked solution archive sampled through a Gaussian-kernel mixture.",
      "summary": "ACO_R carries the stigmergic logic of ant colonies to real-valued search: a ranked archive of good solutions plays the role of the pheromone trail, and new ants sample each coordinate from a Gaussian centred on an archive member chosen with rank-based probability.",
      "biologicalInspiration": [
        "Foraging ants lay pheromone on the paths they walk; shorter routes to food are traversed more often per unit time, collect more pheromone and attract still more ants, while evaporation lets poor routes fade. The colony therefore converges on short paths without any ant seeing the whole map.",
        "Discrete Ant Colony Optimization encodes this as a pheromone value on every edge of a graph. Socha and Dorigo kept the incremental, population-wide memory but replaced the discrete pheromone table with a continuous probability density built from a small archive of the best solutions found so far."
      ],
      "bioMapping": [
        {
          "bio": "Pheromone trail strength",
          "phase": "Solution archive",
          "math": "k best solutions ranked by fitness, each with a weight ω_l"
        },
        {
          "bio": "Ants preferring strongly marked trails",
          "phase": "Guide selection",
          "math": "Archive member l chosen with probability p_l = ω_l / Σω"
        },
        {
          "bio": "Spread of ants around a marked trail",
          "phase": "Gaussian sampling",
          "math": "Per-coordinate σ from the mean distance of the archive to the guide"
        },
        {
          "bio": "Evaporation of weak trails",
          "phase": "Archive update",
          "math": "New solutions merged in; the worst are dropped to keep size k"
        }
      ],
      "algorithmDescription": [
        "The archive holds k solutions sorted from best to worst. Rank l receives weight ω_l from a Gaussian of the rank with width qk, so a small q concentrates sampling on the very best solutions and a large q spreads it more evenly across the archive.",
        "Each of m ants picks one guiding solution by roulette on these weights and samples every coordinate from a normal distribution centred on that guide. The standard deviation is ξ times the average absolute distance between the guide and the other archive members in that coordinate, so the search narrows automatically as the archive converges. The new solutions are added and the archive is truncated back to the k best."
      ],
      "equations": [
        {
          "label": "Rank weights",
          "tex": "\\omega_l = \\frac{1}{q k \\sqrt{2\\pi}} \\exp\\!\\left(-\\frac{(l-1)^2}{2 q^2 k^2}\\right), \\qquad p_l = \\frac{\\omega_l}{\\sum_{r=1}^{k} \\omega_r}"
        },
        {
          "label": "Kernel width per coordinate",
          "tex": "\\sigma_l^{i} = \\xi \\sum_{e=1}^{k} \\frac{\\lvert s_e^{i} - s_l^{i} \\rvert}{k-1}"
        },
        {
          "label": "Sampling a new solution",
          "tex": "x^{i} \\sim \\mathcal{N}\\!\\left(s_l^{i}, \\left(\\sigma_l^{i}\\right)^2\\right), \\qquad i = 1, \\dots, D"
        }
      ],
      "variables": [
        {
          "sym": "k",
          "desc": "Archive size (number of stored solutions)"
        },
        {
          "sym": "m",
          "desc": "Number of ants (new solutions) per iteration"
        },
        {
          "sym": "q",
          "desc": "Locality of the search: small q favours the best-ranked solutions"
        },
        {
          "sym": "\\xi",
          "desc": "Convergence speed: scales the sampling width (similar to an evaporation rate)"
        },
        {
          "sym": "s_l^{i}",
          "desc": "Coordinate i of the l-th ranked archive solution"
        }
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
      "operators": [
        "Rank-Ordered Neighbors",
        "Gaussian Perturbation",
        "Roulette Selection",
        "Elitist Merge Selection"
      ],
      "strengths": [
        "The sampling width adapts per coordinate from the archive itself, so step sizes need no schedule.",
        "Few parameters (k, m, q, ξ) with interpretable roles; a well-established reference method for continuous ant-based search."
      ],
      "failureModes": [
        "Coordinate-wise sampling ignores correlations between variables, which slows progress on rotated, non-separable problems.",
        "With a small q the archive can lose diversity quickly and stall in the first good basin."
      ],
      "reportedBenchmarks": "The paper compares ACO_R with other ant-based methods for continuous optimization and with a range of other population-based metaheuristics on standard continuous test functions.",
      "reference": {
        "authors": "Krzysztof Socha, Marco Dorigo",
        "title": "Ant colony optimization for continuous domains",
        "journal": "European Journal of Operational Research",
        "year": 2008,
        "volume": "185",
        "issue": "3",
        "pages": "1155–1173",
        "doi": "10.1016/j.ejor.2006.06.046",
        "bibKey": "socha2008acor"
      }
    },
    {
      "id": "abc",
      "acronym": "ABC",
      "name": "Artificial Bee Colony Algorithm",
      "year": 2007,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Bee",
      "species": "Apis mellifera (honey bee)",
      "habitat": "Flowering meadows around the hive",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Employed, onlooker and scout bees share food-source information through a waggle-dance roulette.",
      "summary": "ABC models how a honey-bee colony divides foraging labour: employed bees refine known food sources, onlookers recruit to the richest ones in proportion to their quality, and scouts abandon exhausted sources to search at random.",
      "biologicalInspiration": [
        "A honey-bee colony exploits many flower patches at once. Bees that have found a patch return to the hive and advertise it with a waggle dance whose vigour reflects the patch's profitability; idle bees watching the dances join the better patches more often.",
        "When a patch is exhausted its foragers abandon it and some become scouts that fly out in random directions. Karaboga and Basturk turned these three roles into a minimal optimizer in which each food source is a candidate solution and its nectar amount is the solution's fitness."
      ],
      "bioMapping": [
        {
          "bio": "Employed forager working its patch",
          "phase": "Employed bees",
          "math": "One-coordinate neighbour move v_ij = x_ij + φ(x_ij − x_kj); greedy keep"
        },
        {
          "bio": "Dance-floor recruitment",
          "phase": "Onlooker bees",
          "math": "Source i chosen with probability p_i = fit_i / Σ fit"
        },
        {
          "bio": "Abandoning an exhausted patch",
          "phase": "Scout bees",
          "math": "Source unchanged for more than `limit` trials is re-initialised at random"
        }
      ],
      "algorithmDescription": [
        "Each food source is a position vector. An employed bee perturbs one randomly chosen coordinate of its source toward or away from the same coordinate of a random other source, scaled by φ in [−1, 1], and keeps the new source only if it is better; otherwise a trial counter grows.",
        "Onlookers then pick sources by fitness-proportional roulette and apply the same neighbour move, so good sources receive more refinement. A source whose trial counter exceeds `limit` is abandoned and replaced by a random position (the scout phase), which is ABC's only explicit diversification mechanism."
      ],
      "equations": [
        {
          "label": "Neighbour search (employed and onlooker bees)",
          "tex": "v_{ij} = x_{ij} + \\phi_{ij} \\left(x_{ij} - x_{kj}\\right), \\qquad \\phi_{ij} \\sim U(-1, 1),\\; k \\neq i"
        },
        {
          "label": "Onlooker selection",
          "tex": "p_i = \\frac{\\text{fit}_i}{\\sum_{n=1}^{SN} \\text{fit}_n}, \\qquad \\text{fit}_i = \\begin{cases} \\frac{1}{1 + f_i}, & f_i \\ge 0 \\\\ 1 + \\lvert f_i \\rvert, & f_i < 0 \\end{cases}"
        },
        {
          "label": "Scout re-initialisation",
          "tex": "x_{ij} = x_j^{\\min} + U(0,1) \\left(x_j^{\\max} - x_j^{\\min}\\right) \\quad \\text{if } \\text{trial}_i > \\text{limit}"
        }
      ],
      "variables": [
        {
          "sym": "SN",
          "desc": "Number of food sources (equal to the number of employed bees)"
        },
        {
          "sym": "\\phi_{ij}",
          "desc": "Uniform random factor in [−1, 1]"
        },
        {
          "sym": "\\text{limit}",
          "desc": "Trials without improvement before a source is abandoned"
        },
        {
          "sym": "\\text{fit}_i",
          "desc": "Quality of source i used by the onlooker roulette"
        }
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
      "operators": [
        "Differential Vector",
        "Roulette Selection",
        "Coordinate Subspace Sampling",
        "Dormancy Restart",
        "Greedy Selection"
      ],
      "strengths": [
        "Very few parameters (SN and limit) and a simple, robust update.",
        "Greedy one-coordinate moves make it strong on separable problems."
      ],
      "failureModes": [
        "Changing a single coordinate per move makes progress slow on rotated, non-separable problems.",
        "Exploitation is weak late in the run because the step φ(x_ij − x_kj) shrinks only as the colony converges."
      ],
      "reportedBenchmarks": "The paper compares ABC with a genetic algorithm, particle swarm optimization and a particle-swarm-inspired evolutionary algorithm on high-dimensional numerical benchmark functions.",
      "reference": {
        "authors": "Dervis Karaboga, Bahriye Basturk",
        "title": "A powerful and efficient algorithm for numerical function optimization: artificial bee colony (ABC) algorithm",
        "journal": "Journal of Global Optimization",
        "year": 2007,
        "volume": "39",
        "issue": "3",
        "pages": "459–471",
        "doi": "10.1007/s10898-007-9149-x",
        "bibKey": "karaboga2007abc"
      }
    },
    {
      "id": "fa",
      "acronym": "FA",
      "name": "Firefly Algorithm",
      "year": 2009,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Firefly",
      "species": "Lampyridae (fireflies)",
      "habitat": "Humid meadows and forest edges at dusk",
      "simSupported": true,
      "complexity": "O(N² · D · T)",
      "tagline": "Every firefly is drawn to every brighter one with an attractiveness that fades with distance.",
      "summary": "FA treats each solution as a firefly whose brightness is its fitness. Dimmer fireflies move toward brighter ones with an attractiveness that decays exponentially with squared distance, plus a shrinking random walk, so the swarm can split into sub-swarms around several optima.",
      "biologicalInspiration": [
        "Fireflies produce rhythmic flashes by bioluminescence to attract mates and prey. Light intensity falls with distance from the source and is further absorbed by the air, so a firefly is attracted mainly to bright partners that are close.",
        "Yang abstracted this into three idealised rules: all fireflies are unisex and attract each other, attractiveness is proportional to brightness and decreases with distance, and brightness is set by the objective function."
      ],
      "bioMapping": [
        {
          "bio": "Flash brightness",
          "phase": "Fitness",
          "math": "Brighter = better objective value"
        },
        {
          "bio": "Light absorbed by the air",
          "phase": "Attractiveness decay",
          "math": "β = β₀ exp(−γ r²)"
        },
        {
          "bio": "Flying toward brighter partners",
          "phase": "Attraction move",
          "math": "x_i ← x_i + β(x_j − x_i) for every brighter x_j"
        },
        {
          "bio": "Erratic flight",
          "phase": "Random walk",
          "math": "α(rand − ½) with α shrinking over time"
        }
      ],
      "algorithmDescription": [
        "For every pair (i, j) with firefly j brighter than i, firefly i moves toward j by β₀ exp(−γ r_ij²) times their separation and takes a small random step. The absorption coefficient γ sets the scale: when γ → 0 every firefly sees every other and FA behaves like a swarm with one attractor; when γ → ∞ fireflies are blind and the search becomes a random walk.",
        "Because attraction is local, the population naturally divides into groups around different bright regions, which is why FA is often described as suited to multimodal problems. The random-walk amplitude α is reduced geometrically to move from exploration to refinement."
      ],
      "equations": [
        {
          "label": "Attractiveness",
          "tex": "\\beta(r) = \\beta_0 \\, e^{-\\gamma r^{2}}"
        },
        {
          "label": "Movement toward a brighter firefly",
          "tex": "x_i^{(t+1)} = x_i^{(t)} + \\beta_0 e^{-\\gamma r_{ij}^{2}} \\left(x_j^{(t)} - x_i^{(t)}\\right) + \\alpha \\left(\\text{rand} - \\tfrac{1}{2}\\right)"
        },
        {
          "label": "Random-walk reduction",
          "tex": "\\alpha^{(t)} = \\alpha_0 \\, \\delta^{t}, \\qquad 0 < \\delta < 1"
        }
      ],
      "variables": [
        {
          "sym": "\\beta_0",
          "desc": "Attractiveness at distance zero"
        },
        {
          "sym": "\\gamma",
          "desc": "Light absorption coefficient (sets the length scale of attraction)"
        },
        {
          "sym": "r_{ij}",
          "desc": "Euclidean distance between fireflies i and j"
        },
        {
          "sym": "\\alpha",
          "desc": "Random-walk amplitude, reduced over iterations"
        }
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
      "operators": [
        "Elite Attraction",
        "Fitter-Pool Targeting",
        "Adaptive Decay Radius"
      ],
      "strengths": [
        "Distance-limited attraction lets the swarm hold several optima at once.",
        "Contains PSO-like and random-walk behaviours as limits of the single parameter γ."
      ],
      "failureModes": [
        "Pairwise interactions cost O(N²) per iteration.",
        "Performance depends strongly on γ relative to the scale of the search space; a poorly scaled γ makes it either a single-attractor swarm or a random walk."
      ],
      "reportedBenchmarks": "The paper compares the firefly algorithm with particle swarm optimization and a genetic algorithm on multimodal test functions.",
      "reference": {
        "authors": "Xin-She Yang",
        "title": "Firefly Algorithms for Multimodal Optimization",
        "journal": "Stochastic Algorithms: Foundations and Applications (SAGA 2009), Lecture Notes in Computer Science 5792",
        "year": 2009,
        "volume": "5792",
        "issue": "",
        "pages": "169–178",
        "doi": "10.1007/978-3-642-04944-6_14",
        "bibKey": "yang2009fa"
      }
    },
    {
      "id": "mfo",
      "acronym": "MFO",
      "name": "Moth-Flame Optimization Algorithm",
      "year": 2015,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Lepidoptera",
      "species": "Nocturnal moths (Lepidoptera)",
      "habitat": "Night skies around artificial lights",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Moths spiral logarithmically around a shrinking set of flames that store the best positions found.",
      "summary": "MFO is based on transverse orientation, the way moths keep a fixed angle to a distant light. Near an artificial light the same rule produces a spiral, which MFO uses as its search move: each moth spirals around an assigned flame, and the number of flames shrinks so the search contracts onto the best solutions.",
      "biologicalInspiration": [
        "Moths navigate at night by holding a constant angle to the Moon, which is so far away that this produces an almost straight path. An artificial light is close, so holding a constant angle to it bends the path into a spiral that ends at the light.",
        "Mirjalili used this spiral as the movement operator and separated the population into moths (the searching agents) and flames (the best positions found so far, which act as memory)."
      ],
      "bioMapping": [
        {
          "bio": "Moth in flight",
          "phase": "Search agent",
          "math": "Position M_i updated every iteration"
        },
        {
          "bio": "Artificial light source",
          "phase": "Flame",
          "math": "One of the best N positions found so far"
        },
        {
          "bio": "Spiral path around a light",
          "phase": "Logarithmic spiral",
          "math": "S(M_i, F_j) = D_i · exp(bt) · cos(2πt) + F_j"
        },
        {
          "bio": "Fewer lights to orbit",
          "phase": "Flame reduction",
          "math": "Number of flames decreases linearly from N to 1"
        }
      ],
      "algorithmDescription": [
        "At each iteration the moths and the previous flames are merged and sorted, and the best positions become the new flames. Moth i is assigned flame i (or the last remaining flame once the number of flames has dropped below i) and moves along a logarithmic spiral around it: the distance to the flame is multiplied by e^{bt} cos(2πt), where t is drawn from [r, 1] and r decreases linearly from −1 to −2.",
        "Values of t near 1 send the moth past the flame, values near r bring it close, so each move explores the interval between moth and flame and beyond it. The number of flames decreases linearly over the run, so late in the search all moths orbit only the best solution."
      ],
      "equations": [
        {
          "label": "Spiral flight",
          "tex": "M_i^{(t+1)} = D_i \\, e^{b \\tau} \\cos(2\\pi \\tau) + F_j, \\qquad D_i = \\lvert F_j - M_i \\rvert"
        },
        {
          "label": "Spiral parameter",
          "tex": "\\tau \\sim U(r, 1), \\qquad r = -1 - \\frac{t}{T}"
        },
        {
          "label": "Flame number",
          "tex": "n_F = \\operatorname{round}\\!\\left(N - t \\, \\frac{N - 1}{T}\\right)"
        }
      ],
      "variables": [
        {
          "sym": "M_i",
          "desc": "Position of moth i"
        },
        {
          "sym": "F_j",
          "desc": "Flame j (one of the best positions found)"
        },
        {
          "sym": "b",
          "desc": "Constant defining the shape of the logarithmic spiral"
        },
        {
          "sym": "\\tau",
          "desc": "Random spiral coordinate in [r, 1]"
        },
        {
          "sym": "n_F",
          "desc": "Number of flames in iteration t"
        }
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
      "operators": [
        "Spiral Path",
        "Elite Attraction",
        "Elitist Merge Selection",
        "Population Reduction"
      ],
      "strengths": [
        "Flames give an explicit elitist memory, so the best solutions are never lost.",
        "The spiral covers the space on both sides of each flame and needs only one shape constant b."
      ],
      "failureModes": [
        "Once the flame number reaches one, all moths orbit a single point, so the search can contract prematurely.",
        "Steps are proportional to the moth–flame distance; if every flame shares a coordinate clamped at a bound, that coordinate can no longer move."
      ],
      "reportedBenchmarks": "The paper evaluates MFO on 29 benchmark functions and seven real engineering problems, including marine propeller design, against other well-known nature-inspired algorithms.",
      "reference": {
        "authors": "Seyedali Mirjalili",
        "title": "Moth-flame optimization algorithm: A novel nature-inspired heuristic paradigm",
        "journal": "Knowledge-Based Systems",
        "year": 2015,
        "volume": "89",
        "issue": "",
        "pages": "228–249",
        "doi": "10.1016/j.knosys.2015.07.006",
        "bibKey": "mirjalili2015mfo"
      }
    },
    {
      "id": "boa",
      "acronym": "BOA",
      "name": "Butterfly Optimization Algorithm",
      "year": 2019,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Lepidoptera",
      "species": "Vanessa cardui (painted lady) and other butterflies",
      "habitat": "Sunlit flower meadows",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Fragrance-driven switching between a global move toward the best butterfly and a local random-pair move.",
      "summary": "BOA lets each butterfly emit a fragrance that grows with its fitness. With switch probability p a butterfly moves toward the best one (global search); otherwise it moves using two random butterflies (local search), with the step scaled by its own fragrance.",
      "biologicalInspiration": [
        "Butterflies locate nectar sources and mates largely by smell, using chemoreceptors on their antennae, legs and palps. A butterfly senses the fragrance of others and moves toward the strongest source it perceives; when it senses nothing in particular it wanders.",
        "Arora and Singh modelled the perceived fragrance as a power law of stimulus intensity, f = c I^a, and used it as the step size of each butterfly, with a fixed probability deciding between a guided global move and a random local move."
      ],
      "bioMapping": [
        {
          "bio": "Scent emitted by a butterfly",
          "phase": "Fragrance",
          "math": "f_i = c · I_iᵃ, with I linked to the objective value"
        },
        {
          "bio": "Flying toward the strongest scent",
          "phase": "Global search (probability p)",
          "math": "x_i + (r² g* − x_i) f_i"
        },
        {
          "bio": "Wandering among nearby flowers",
          "phase": "Local search (probability 1 − p)",
          "math": "x_i + (r² x_j − x_k) f_i"
        }
      ],
      "algorithmDescription": [
        "Each butterfly computes its fragrance from its stimulus intensity with sensory modality c and power exponent a. A uniform draw against the switch probability p (0.8 in the paper) decides the move: the global move steps toward r² times the best butterfly g*, the local move steps toward r² times a random butterfly j minus another random butterfly k.",
        "The sensory modality c is increased slightly every iteration. Because both moves aim at r²·g* or r²·x_j rather than at g* or x_j themselves, the search contracts toward the origin as well as toward good solutions, which matters on problems whose optimum is not at the origin."
      ],
      "equations": [
        {
          "label": "Fragrance",
          "tex": "f_i = c \\, I_i^{\\,a}"
        },
        {
          "label": "Global search",
          "tex": "x_i^{(t+1)} = x_i^{(t)} + \\left(r^{2} g^{*} - x_i^{(t)}\\right) f_i"
        },
        {
          "label": "Local search",
          "tex": "x_i^{(t+1)} = x_i^{(t)} + \\left(r^{2} x_j^{(t)} - x_k^{(t)}\\right) f_i"
        }
      ],
      "variables": [
        {
          "sym": "c",
          "desc": "Sensory modality (small constant, increased over iterations)"
        },
        {
          "sym": "a",
          "desc": "Power exponent of the fragrance law"
        },
        {
          "sym": "I_i",
          "desc": "Stimulus intensity of butterfly i (from its objective value)"
        },
        {
          "sym": "p",
          "desc": "Switch probability between global and local search"
        },
        {
          "sym": "g^{*}",
          "desc": "Best butterfly found so far"
        }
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
      "operators": [
        "Elite Attraction",
        "Differential Vector",
        "Risk-Gated Switching",
        "Greedy Selection"
      ],
      "strengths": [
        "Very simple update with one switch probability.",
        "The fragrance factor gives each butterfly a fitness-dependent step size."
      ],
      "failureModes": [
        "The r² factor pulls moves toward the origin, so performance drops on problems with shifted optima.",
        "Step sizes depend on the absolute objective value through c I^a, so results change when the objective is shifted or rescaled."
      ],
      "reportedBenchmarks": "The paper compares BOA with other metaheuristics on a set of benchmark functions and on classical engineering design problems.",
      "reference": {
        "authors": "Sankalap Arora, Satvir Singh",
        "title": "Butterfly optimization algorithm: a novel approach for global optimization",
        "journal": "Soft Computing",
        "year": 2019,
        "volume": "23",
        "issue": "3",
        "pages": "715–734",
        "doi": "10.1007/s00500-018-3102-4",
        "bibKey": "arora2019boa"
      }
    },
    {
      "id": "da",
      "acronym": "DA",
      "name": "Dragonfly Algorithm",
      "year": 2016,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Odonata",
      "species": "Anisoptera (dragonflies)",
      "habitat": "Ponds, reed beds and open air over water",
      "simSupported": true,
      "complexity": "O(N² · D · T)",
      "tagline": "Static hunting swarms and migratory swarms blended through separation, alignment, cohesion, food and enemy terms.",
      "summary": "DA adapts Reynolds' flocking rules to optimization. Each dragonfly combines separation, alignment and cohesion with its neighbours, attraction to food (the best solution) and distraction from an enemy (the worst), and flies a Lévy step when it has no neighbours.",
      "biologicalInspiration": [
        "Dragonflies form two kinds of swarms. In static (feeding) swarms small groups fly back and forth over a small area hunting insects, with abrupt changes of direction. In dynamic (migratory) swarms many dragonflies fly together in one direction over long distances.",
        "Mirjalili mapped feeding swarms to exploration and migratory swarms to exploitation, and expressed both with the five classic swarm behaviours, whose weights change over the run so the swarm moves from scattered hunting to aligned travel."
      ],
      "bioMapping": [
        {
          "bio": "Avoiding collisions",
          "phase": "Separation S",
          "math": "−Σ (X − X_j) over neighbours"
        },
        {
          "bio": "Matching neighbours' velocity",
          "phase": "Alignment A",
          "math": "Mean step vector of neighbours"
        },
        {
          "bio": "Moving toward the group centre",
          "phase": "Cohesion C",
          "math": "Neighbour centroid − X"
        },
        {
          "bio": "Heading for prey",
          "phase": "Food attraction F",
          "math": "X⁺ − X (best solution)"
        },
        {
          "bio": "Fleeing a predator",
          "phase": "Enemy distraction E",
          "math": "X⁻ + X (worst solution)"
        }
      ],
      "algorithmDescription": [
        "Each dragonfly keeps a step vector ΔX. The new step is the weighted sum sS + aA + cC + fF + eE plus inertia w times the previous step, and the position is updated by adding it. Neighbours are dragonflies within a radius that grows over the run, so the swarm gradually behaves as one group.",
        "The behaviour weights are randomised every iteration and their envelope shrinks over time, shifting the balance from separation and wandering to cohesion and food attraction. A dragonfly with no neighbours performs a Lévy flight instead."
      ],
      "equations": [
        {
          "label": "Step vector",
          "tex": "\\Delta X^{(t+1)} = s S_i + a A_i + c C_i + f F_i + e E_i + w \\, \\Delta X^{(t)}"
        },
        {
          "label": "Behaviours",
          "tex": "S_i = -\\sum_{j} (X - X_j), \\quad A_i = \\frac{\\sum_j V_j}{N_n}, \\quad C_i = \\frac{\\sum_j X_j}{N_n} - X, \\quad F_i = X^{+} - X, \\quad E_i = X^{-} + X"
        },
        {
          "label": "Position update and isolated dragonflies",
          "tex": "X^{(t+1)} = \\begin{cases} X^{(t)} + \\Delta X^{(t+1)}, & N_n > 0 \\\\ X^{(t)} + \\text{Lévy}(d) \\times X^{(t)}, & N_n = 0 \\end{cases}"
        }
      ],
      "variables": [
        {
          "sym": "s, a, c, f, e",
          "desc": "Weights of separation, alignment, cohesion, food and enemy terms"
        },
        {
          "sym": "w",
          "desc": "Inertia weight, decreasing from 0.9 to 0.4"
        },
        {
          "sym": "N_n",
          "desc": "Number of neighbours within the current radius"
        },
        {
          "sym": "X^{+}, X^{-}",
          "desc": "Food source (best) and enemy (worst) positions"
        }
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
      "operators": [
        "Centroid Guidance",
        "Elite Attraction",
        "Lévy Flight",
        "Adaptive Decay Radius"
      ],
      "strengths": [
        "Rich swarm dynamics with explicit attraction to the best and repulsion from the worst solution.",
        "The same framework was given binary and multi-objective versions in the original paper."
      ],
      "failureModes": [
        "Neighbourhood computation costs O(N²) per iteration and many weights must be scheduled.",
        "The Lévy step X + Lévy × X is proportional to the position itself, which biases isolated dragonflies relative to the origin."
      ],
      "reportedBenchmarks": "The paper proposes single-objective, binary and multi-objective versions and tests them on benchmark functions and on a submarine propeller design problem.",
      "reference": {
        "authors": "Seyedali Mirjalili",
        "title": "Dragonfly algorithm: a new meta-heuristic optimization technique for solving single-objective, discrete, and multi-objective problems",
        "journal": "Neural Computing and Applications",
        "year": 2016,
        "volume": "27",
        "issue": "4",
        "pages": "1053–1073",
        "doi": "10.1007/s00521-015-1920-1",
        "bibKey": "mirjalili2016da"
      }
    },
    {
      "id": "alo",
      "acronym": "ALO",
      "name": "Ant Lion Optimizer",
      "year": 2015,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Odonata",
      "species": "Myrmeleontidae larvae (antlions)",
      "habitat": "Dry sandy soil with conical pit traps",
      "simSupported": true,
      "complexity": "O(N · D · L · T)",
      "tagline": "Ants random-walk inside shrinking traps around a roulette-chosen antlion and the elite antlion.",
      "summary": "ALO models the pit traps of antlion larvae. Ants perform bounded random walks around an antlion chosen by roulette and around the elite antlion, the walks shrink as the trap's walls tighten, and an antlion that catches a fitter ant moves to its position.",
      "biologicalInspiration": [
        "Antlion larvae dig cone-shaped pits in loose sand and wait buried at the bottom. An ant that wanders into the pit slides toward the centre; when it tries to climb out, the larva throws sand at it so that it slides down further, and then catches it.",
        "Mirjalili represented ants as the searching agents and antlions as stored good solutions. Random walks model wandering ants, roulette selection models how larger traps catch more ants, and a shrinking random-walk range models the ant sliding into the pit."
      ],
      "bioMapping": [
        {
          "bio": "Wandering ant",
          "phase": "Random walk",
          "math": "Cumulative sum of ±1 steps, rescaled into the current bounds"
        },
        {
          "bio": "Larger pits catch more ants",
          "phase": "Roulette selection",
          "math": "Antlion chosen with fitness-proportional probability"
        },
        {
          "bio": "Sand thrown at a climbing ant",
          "phase": "Shrinking boundaries",
          "math": "Walk bounds divided by I = 10^w t/T"
        },
        {
          "bio": "Catching prey and rebuilding the pit",
          "phase": "Elitism",
          "math": "Antlion replaced by a fitter ant; best antlion kept as elite"
        }
      ],
      "algorithmDescription": [
        "Each ant's new position is the average of two random walks: one around an antlion selected by roulette and one around the elite (best) antlion. A walk is the cumulative sum of random ±1 steps, min–max normalised into an interval centred on the antlion whose half-width is the search range divided by a ratio I.",
        "I grows in steps as the run proceeds (I = 10^w t/T with w increasing from 2 to 6 at fixed fractions of the run), so the walks shrink quickly and the ants converge onto the antlions. After evaluation, the ants and antlions are pooled and the best become the new antlions."
      ],
      "equations": [
        {
          "label": "Random walk",
          "tex": "X(t) = \\left[0,\\ \\operatorname{cumsum}\\left(2 r(t_1) - 1\\right),\\ \\dots,\\ \\operatorname{cumsum}\\left(2 r(t_n) - 1\\right)\\right]"
        },
        {
          "label": "Normalisation into the trap",
          "tex": "X_i^{t} = \\frac{\\left(X_i^{t} - a_i\\right)\\left(d_i^{t} - c_i^{t}\\right)}{b_i - a_i} + c_i^{t}"
        },
        {
          "label": "Shrinking bounds",
          "tex": "c^{t} = \\frac{c^{t}}{I}, \\qquad d^{t} = \\frac{d^{t}}{I}, \\qquad I = 10^{w} \\frac{t}{T}"
        },
        {
          "label": "Ant position",
          "tex": "\\text{Ant}_i^{t} = \\frac{R_A^{t} + R_E^{t}}{2}"
        }
      ],
      "variables": [
        {
          "sym": "a_i, b_i",
          "desc": "Minimum and maximum of the random walk in coordinate i"
        },
        {
          "sym": "c_i^{t}, d_i^{t}",
          "desc": "Lower and upper bounds of the walk around the selected antlion"
        },
        {
          "sym": "I",
          "desc": "Shrinking ratio; w = 2, 3, 4, 5, 6 at t > 0.1T, 0.5T, 0.75T, 0.9T, 0.95T"
        },
        {
          "sym": "R_A, R_E",
          "desc": "Random walks around the roulette-selected antlion and the elite"
        }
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
      "operators": [
        "Brownian Motion",
        "Roulette Selection",
        "Elite Attraction",
        "Shrinking Local Box",
        "Elitist Merge Selection"
      ],
      "strengths": [
        "Random walks give a smooth, gradually contracting exploration around good solutions.",
        "Elitism keeps the best solution throughout the run."
      ],
      "failureModes": [
        "Generating full random walks for every ant and coordinate is expensive (O(N · D · walk length) per iteration).",
        "The stepwise schedule for I makes convergence speed depend on fixed fractions of the run rather than on progress."
      ],
      "reportedBenchmarks": "The paper evaluates ALO on mathematical benchmark functions, constrained engineering design problems and ship propeller shape optimization.",
      "reference": {
        "authors": "Seyedali Mirjalili",
        "title": "The Ant Lion Optimizer",
        "journal": "Advances in Engineering Software",
        "year": 2015,
        "volume": "83",
        "issue": "",
        "pages": "80–98",
        "doi": "10.1016/j.advengsoft.2015.01.010",
        "bibKey": "mirjalili2015alo"
      }
    },
    {
      "id": "goa",
      "acronym": "GOA",
      "name": "Grasshopper Optimisation Algorithm",
      "year": 2017,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Orthoptera",
      "species": "Caelifera (grasshoppers and locusts)",
      "habitat": "Grasslands and crop fields",
      "simSupported": true,
      "complexity": "O(N² · D · T)",
      "tagline": "Social repulsion and attraction between grasshoppers, shrunk by a decreasing comfort zone, around the best target.",
      "summary": "GOA models grasshopper swarms through a social force that repels nearby individuals and attracts distant ones. The sum of these forces is scaled by a coefficient c that shrinks over time and added to the best position found, so the swarm settles onto the target.",
      "biologicalInspiration": [
        "Grasshopper nymphs move slowly in small steps, while adults form swarms that travel long distances in abrupt jumps. Within a swarm individuals keep a comfort distance: too close and they repel, farther away they attract each other.",
        "Saremi, Mirjalili and Lewis expressed this as a social force function s(r) and added a decreasing comfort-zone coefficient so that the swarm first spreads and then converges on the target, taken to be the best solution."
      ],
      "bioMapping": [
        {
          "bio": "Repulsion at close range, attraction farther away",
          "phase": "Social force",
          "math": "s(r) = f · exp(−r/l) − exp(−r)"
        },
        {
          "bio": "Shrinking comfort zone",
          "phase": "Coefficient c",
          "math": "c decreases linearly from c_max to c_min"
        },
        {
          "bio": "Swarm heading for food",
          "phase": "Target attraction",
          "math": "Position anchored at the best solution T_d"
        }
      ],
      "algorithmDescription": [
        "For every grasshopper the algorithm sums, over all others, the social force s of their (normalised) distance in the direction of the other grasshopper, scaled by half the search range and by c. The new position is c times this sum plus the best position found so far, so the update is centred on the target.",
        "Because c shrinks both the comfort zone and the overall step, the swarm moves from exploration to exploitation automatically. The update does not use the grasshopper's previous position directly, which distinguishes GOA from most swarm methods."
      ],
      "equations": [
        {
          "label": "Social force",
          "tex": "s(r) = f \\, e^{-r/l} - e^{-r}"
        },
        {
          "label": "Position update",
          "tex": "X_i^{d} = c \\left( \\sum_{j \\neq i} c \\, \\frac{ub_d - lb_d}{2} \\, s\\!\\left(\\lvert x_j^{d} - x_i^{d} \\rvert\\right) \\frac{x_j - x_i}{d_{ij}} \\right) + \\hat{T}_d"
        },
        {
          "label": "Comfort-zone coefficient",
          "tex": "c = c_{\\max} - t \\, \\frac{c_{\\max} - c_{\\min}}{T}"
        }
      ],
      "variables": [
        {
          "sym": "f, l",
          "desc": "Attraction intensity and attractive length scale (0.5 and 1.5)"
        },
        {
          "sym": "d_{ij}",
          "desc": "Distance between grasshoppers i and j"
        },
        {
          "sym": "c",
          "desc": "Decreasing coefficient (c_max = 1, c_min = 0.00001)"
        },
        {
          "sym": "\\hat{T}_d",
          "desc": "Coordinate d of the best solution found (the target)"
        }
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
      "operators": [
        "Elite Attraction",
        "Centroid Guidance",
        "Adaptive Decay Radius"
      ],
      "strengths": [
        "All individuals interact, so the swarm explores broadly early and contracts smoothly.",
        "Only c needs a schedule; f and l are fixed."
      ],
      "failureModes": [
        "O(N²) pairwise forces per iteration.",
        "Positions are re-centred on the target every iteration, so the search can collapse onto the current best if it is a local optimum."
      ],
      "reportedBenchmarks": "The paper tests GOA on benchmark functions, including composite CEC functions, and on structural design problems.",
      "reference": {
        "authors": "Shahrzad Saremi, Seyedali Mirjalili, Andrew Lewis",
        "title": "Grasshopper Optimisation Algorithm: Theory and application",
        "journal": "Advances in Engineering Software",
        "year": 2017,
        "volume": "105",
        "issue": "",
        "pages": "30–47",
        "doi": "10.1016/j.advengsoft.2017.01.004",
        "bibKey": "saremi2017goa"
      }
    },
    {
      "id": "sso",
      "acronym": "SSO",
      "name": "Social Spider Optimization",
      "year": 2013,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Spider",
      "species": "Anelosimus eximius and other colonial spiders",
      "habitat": "Communal webs in tropical forest understorey",
      "simSupported": true,
      "complexity": "O(N² · D · T)",
      "tagline": "Female and male spiders exchange information through web vibrations that fade with distance, and dominant males mate.",
      "summary": "SSO splits the population into females and males that follow different rules. Every spider feels vibrations from others whose strength grows with their weight (fitness) and fades with distance; females are attracted to or repelled from the nearest heavier spider and the best one, dominant males seek the nearest female, weaker males move to the weighted male centre, and mating produces offspring that can replace the worst spider.",
      "biologicalInspiration": [
        "A few spider species live in colonies of many individuals that share one large web. The colony is strongly female-biased, and individuals communicate through vibrations transmitted along the silk: a vibration's strength depends on the size of the spider that produced it and how far it travelled.",
        "Cuevas and co-authors turned these features into an optimizer with explicit sexes. Females make up most of the colony and move by attraction or repulsion; males are divided into dominant and non-dominant ones, and only dominant males mate, inside a fixed mating radius."
      ],
      "bioMapping": [
        {
          "bio": "Spider size",
          "phase": "Weight",
          "math": "w_i = (f_worst − f_i)/(f_worst − f_best)"
        },
        {
          "bio": "Vibrations through the web",
          "phase": "Information exchange",
          "math": "Vib_ij = w_j exp(−d_ij²)"
        },
        {
          "bio": "Female-biased colony",
          "phase": "Population split",
          "math": "N_f = ⌊(0.9 − 0.25 rand) N⌋ females"
        },
        {
          "bio": "Female cooperation",
          "phase": "Female move",
          "math": "± α Vibc (s_c − f_i) ± β Vibb (s_b − f_i) + δ(rand − ½)"
        },
        {
          "bio": "Dominant and weak males",
          "phase": "Male move",
          "math": "Dominant: toward nearest female; others: toward weighted male mean"
        },
        {
          "bio": "Mating",
          "phase": "Offspring",
          "math": "Roulette recombination inside radius r = Σ(ub − lb)/(2D)"
        }
      ],
      "algorithmDescription": [
        "Each spider's weight is its normalised fitness. Female i moves using two vibrations, from the nearest spider heavier than itself (s_c) and from the best spider (s_b); with probability PF the move is an attraction and otherwise a repulsion, plus a small random term.",
        "Males above the median male weight are dominant: they move toward the nearest female, weighted by her vibration. The others move toward the weighted mean of the males. Every dominant male then mates with the females inside the mating radius; each offspring coordinate is copied from one member of that group by weight roulette, and the offspring replaces the worst spider if it is better.",
        "In the atlas engine, squared distances in the vibration formula are divided by the squared box diagonal and multiplied by 25, so vibrations stay informative across dimensions and search ranges; the original exp(−d²) is written for raw distances."
      ],
      "equations": [
        {
          "label": "Weight",
          "tex": "w_i = \\frac{f_{\\text{worst}} - f(s_i)}{f_{\\text{worst}} - f_{\\text{best}}}"
        },
        {
          "label": "Vibration",
          "tex": "\\text{Vib}_{i,j} = w_j \\, e^{-d_{i,j}^{2}}"
        },
        {
          "label": "Female move",
          "tex": "f_i^{k+1} = f_i^{k} \\pm \\alpha \\, \\text{Vib}c_i \\,(s_c - f_i^{k}) \\pm \\beta \\, \\text{Vib}b_i \\,(s_b - f_i^{k}) + \\delta\\left(\\text{rand} - \\tfrac12\\right)"
        },
        {
          "label": "Male move",
          "tex": "m_i^{k+1} = \\begin{cases} m_i^{k} + \\alpha \\, \\text{Vib}f_i \\,(s_f - m_i^{k}) + \\delta(\\text{rand} - \\tfrac12), & w_{N_f+i} > w_{\\text{median}} \\\\ m_i^{k} + \\alpha\\left(\\frac{\\sum_h m_h w_{N_f+h}}{\\sum_h w_{N_f+h}} - m_i^{k}\\right), & \\text{otherwise} \\end{cases}"
        }
      ],
      "variables": [
        {
          "sym": "N_f, N_m",
          "desc": "Numbers of females and males"
        },
        {
          "sym": "s_c, s_b, s_f",
          "desc": "Nearest heavier spider, best spider, nearest female"
        },
        {
          "sym": "\\alpha, \\beta, \\delta",
          "desc": "Uniform random numbers in [0, 1]"
        },
        {
          "sym": "PF",
          "desc": "Probability that a female move is an attraction (0.7)"
        },
        {
          "sym": "r",
          "desc": "Mating radius Σ(ub − lb)/(2D)"
        }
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
      "operators": [
        "Multi-Population",
        "Elite Attraction",
        "Centroid Guidance",
        "Roulette Selection",
        "Binomial Crossover Mask"
      ],
      "strengths": [
        "Separate female and male rules give two different search behaviours in one population.",
        "Mating adds recombination, and the female repulsion branch adds diversity."
      ],
      "failureModes": [
        "Vibrations decay as exp(−d²) with raw distances, so for wide search ranges they are almost zero unless distances are rescaled.",
        "Nearest-neighbour and mating searches cost O(N²) per iteration."
      ],
      "reportedBenchmarks": "The paper compares SSO with particle swarm optimization and artificial bee colony on a set of benchmark functions.",
      "reference": {
        "authors": "Erik Cuevas, Miguel Cienfuegos, Daniel Zaldívar, Marco Pérez-Cisneros",
        "title": "A swarm optimization algorithm inspired in the behavior of the social-spider",
        "journal": "Expert Systems with Applications",
        "year": 2013,
        "volume": "40",
        "issue": "16",
        "pages": "6374–6384",
        "doi": "10.1016/j.eswa.2013.05.041",
        "bibKey": "cuevas2013sso"
      }
    },
    {
      "id": "bwo",
      "acronym": "BWO",
      "name": "Black Widow Optimization Algorithm",
      "year": 2020,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Spider",
      "species": "Latrodectus (black widow spiders)",
      "habitat": "Sheltered irregular cobwebs in dry crevices and wood piles",
      "simSupported": true,
      "complexity": "O(N · D² · T)",
      "tagline": "Pairs procreate a brood, the father and the weaker siblings are cannibalised, and a few widows mutate.",
      "summary": "BWO is an evolutionary algorithm built on the mating behaviour of black widow spiders. The best part of the population is paired; each pair produces many offspring by arithmetic crossover; sexual and sibling cannibalism keep only the fittest of each brood; and swap mutation adds a few variants before the next generation is selected.",
      "biologicalInspiration": [
        "Black widow females are known for sometimes eating the male during or after mating. Their egg sacs hatch many spiderlings, which can eat their siblings while still on the mother's web, so only the strongest survive.",
        "Hayyolalam and Pourhaji Kazem used these two forms of cannibalism as selection steps in a genetic-algorithm-like loop, which they argue speeds convergence by discarding weak solutions early."
      ],
      "bioMapping": [
        {
          "bio": "Mating pair",
          "phase": "Procreation",
          "math": "Pairs from the best PP·N widows; D/2 crossover pairs each"
        },
        {
          "bio": "Female eats the male",
          "phase": "Sexual cannibalism",
          "math": "The weaker parent is discarded"
        },
        {
          "bio": "Spiderlings eat siblings",
          "phase": "Sibling cannibalism",
          "math": "Keep the best (1 − CR) fraction of the brood"
        },
        {
          "bio": "Genetic variation",
          "phase": "Mutation",
          "math": "PM·N widows with two coordinates swapped"
        }
      ],
      "algorithmDescription": [
        "The population is sorted and the best fraction PP is paired at random. For each pair, D/2 offspring pairs are created with y1 = αx1 + (1 − α)x2 and y2 = αx2 + (1 − α)x1, where α is a random vector. The father is removed, and the brood plus mother is sorted so that only the best fraction (1 − CR) survives.",
        "Separately, PM·N widows are mutated by exchanging two randomly chosen coordinates. The survivors and the mutants form the new population, from which the best N continue. The atlas uses the paper's PP = 0.6, CR = 0.44 and PM = 0.4."
      ],
      "equations": [
        {
          "label": "Procreation",
          "tex": "y_1 = \\alpha \\odot x_1 + (1 - \\alpha) \\odot x_2, \\qquad y_2 = \\alpha \\odot x_2 + (1 - \\alpha) \\odot x_1, \\qquad \\alpha \\sim U(0,1)^D"
        },
        {
          "label": "Survivors",
          "tex": "n_{\\text{keep}} = \\left\\lceil (1 - CR) \\, n_{\\text{brood}} \\right\\rceil, \\qquad n_r = PP \\cdot N, \\quad n_m = PM \\cdot N"
        },
        {
          "label": "Mutation",
          "tex": "x' = x \\text{ with } x_a \\leftrightarrow x_b, \\quad a \\neq b \\text{ random}"
        }
      ],
      "variables": [
        {
          "sym": "PP",
          "desc": "Procreating rate (0.6)"
        },
        {
          "sym": "CR",
          "desc": "Cannibalism rate (0.44)"
        },
        {
          "sym": "PM",
          "desc": "Mutation rate (0.4)"
        },
        {
          "sym": "\\alpha",
          "desc": "Random crossover vector"
        }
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
      "operators": [
        "Arithmetic Crossover",
        "Population Reduction",
        "Elitist Merge Selection",
        "Swap Mutation"
      ],
      "strengths": [
        "Strong selection pressure from the two cannibalism steps gives fast early convergence.",
        "Few, interpretable parameters."
      ],
      "failureModes": [
        "Arithmetic crossover only produces points between parents and swapping only reorders values, so the population cannot leave the region spanned by its members once diversity is lost.",
        "The brood size grows with D, so each generation costs O(N·D) evaluations."
      ],
      "reportedBenchmarks": "The paper tests BWO on 51 benchmark functions and on three engineering design problems against several well-known metaheuristics.",
      "reference": {
        "authors": "Vahideh Hayyolalam, Ali Asghar Pourhaji Kazem",
        "title": "Black Widow Optimization Algorithm: A novel meta-heuristic approach for solving engineering optimization problems",
        "journal": "Engineering Applications of Artificial Intelligence",
        "year": 2020,
        "volume": "87",
        "issue": "",
        "pages": "103249",
        "doi": "10.1016/j.engappai.2019.103249",
        "bibKey": "hayyolalam2020bwo"
      }
    },
    {
      "id": "foa",
      "acronym": "FOA",
      "name": "Fruit Fly Optimization Algorithm",
      "year": 2012,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Fly",
      "species": "Drosophila (fruit flies)",
      "habitat": "Orchards and ripening fruit",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Flies scatter around the swarm by smell, then the whole swarm flies to the best-smelling position by sight.",
      "summary": "FOA keeps one swarm location. Each iteration every fly takes a random flight around it (osphresis, the sense of smell); if the best fly smells better than the swarm's record, the swarm flies to that fly's position (vision).",
      "biologicalInspiration": [
        "Fruit flies find food mainly by smell, which works over long distances, and then by sight once close. A swarm spreads out around its current location, sniffs, and then converges on the most promising scent.",
        "Pan formulated this as a two-phase loop with one swarm position: a random smell-based search by each fly and a vision-based move of the whole swarm to the best result."
      ],
      "bioMapping": [
        {
          "bio": "Swarm location",
          "phase": "Centre of search",
          "math": "(X_axis, Y_axis)"
        },
        {
          "bio": "Smell-based scattering",
          "phase": "Osphresis search",
          "math": "X_i = X_axis + RandomValue"
        },
        {
          "bio": "Flying to the food by sight",
          "phase": "Vision update",
          "math": "Swarm moves to the best fly if it improved"
        }
      ],
      "algorithmDescription": [
        "In the original formulation each fly's position is converted to a distance from the origin, Dist = √(X² + Y²), and the decision variable is the smell concentration judgement S = 1/Dist. The best smell (objective) among the flies is compared with the swarm's record and, if better, the swarm moves to that fly.",
        "The atlas follows the widely used direct-coordinate form for multi-dimensional problems: each fly samples x_i = swarm + L(2·rand − 1) in every coordinate with a fixed flight range L (5 % of the search span here), and the decision variables are the coordinates themselves."
      ],
      "equations": [
        {
          "label": "Osphresis (smell) search",
          "tex": "X_i = X_{\\text{axis}} + \\text{RandomValue}, \\qquad Y_i = Y_{\\text{axis}} + \\text{RandomValue}"
        },
        {
          "label": "Smell concentration judgement (original)",
          "tex": "\\text{Dist}_i = \\sqrt{X_i^{2} + Y_i^{2}}, \\qquad S_i = \\frac{1}{\\text{Dist}_i}, \\qquad \\text{Smell}_i = f(S_i)"
        },
        {
          "label": "Vision",
          "tex": "\\text{if } \\min_i \\text{Smell}_i < \\text{Smellbest}: \\; (X_{\\text{axis}}, Y_{\\text{axis}}) \\leftarrow (X_{i^*}, Y_{i^*})"
        }
      ],
      "variables": [
        {
          "sym": "X_{axis}, Y_{axis}",
          "desc": "Swarm location"
        },
        {
          "sym": "\\text{RandomValue}",
          "desc": "Random flight within a fixed range"
        },
        {
          "sym": "S_i",
          "desc": "Smell concentration judgement value (original 1/Dist form)"
        }
      ],
      "pseudocode": [
        "Initialise the swarm location at random",
        "for t = 1 to T do",
        "  for each fly i: random flight around the swarm location",
        "  evaluate the smell of every fly",
        "  if the best fly beats the record: move the swarm there",
        "return the swarm location"
      ],
      "operators": [
        "Shrinking Local Box",
        "Elite Attraction",
        "Greedy Selection"
      ],
      "strengths": [
        "Very simple, with essentially one parameter (the flight range).",
        "Low cost per iteration."
      ],
      "failureModes": [
        "With S = 1/Dist the original decision variable cannot be zero or negative, which restricts the problems it can represent.",
        "A fixed flight range limits final precision and slows escape from wide basins."
      ],
      "reportedBenchmarks": "The paper applies FOA to tuning a general regression neural network for a financial distress model, as a worked example.",
      "reference": {
        "authors": "Wen-Tsao Pan",
        "title": "A new Fruit Fly Optimization Algorithm: Taking the financial distress model as an example",
        "journal": "Knowledge-Based Systems",
        "year": 2012,
        "volume": "26",
        "issue": "",
        "pages": "69–74",
        "doi": "10.1016/j.knosys.2011.07.001",
        "bibKey": "pan2012foa"
      }
    },
    {
      "id": "dfo",
      "acronym": "DFO",
      "name": "Dispersive Flies Optimisation",
      "year": 2014,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Fly",
      "species": "Swarming flies (Diptera)",
      "habitat": "Swarms hovering over food and water",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Each fly moves around its best ring neighbour toward the swarm best, and rare disturbances scatter it.",
      "summary": "DFO is a minimalist swarm. Each fly updates each coordinate from its better ring neighbour plus a random fraction of the vector from itself to the swarm's best fly; with a small probability Δ a coordinate is reset at random, mimicking a swarm dispersing when disturbed.",
      "biologicalInspiration": [
        "Flies swarm over food sources and disperse when a threat appears, then re-form. The swarm's position is held by the attraction of individuals to each other and to the food, and the occasional disturbance prevents the swarm from settling permanently.",
        "Al-Rifaie modelled this with a ring topology, a single attraction term and one disturbance threshold, aiming for a swarm with as few parameters as possible."
      ],
      "bioMapping": [
        {
          "bio": "Neighbouring flies",
          "phase": "Ring topology",
          "math": "Best of the left and right neighbours, x_n"
        },
        {
          "bio": "Food source",
          "phase": "Swarm best",
          "math": "x_s"
        },
        {
          "bio": "Disturbance",
          "phase": "Dispersal",
          "math": "With probability Δ, x_id ← U(lb_d, ub_d)"
        }
      ],
      "algorithmDescription": [
        "Flies are arranged on a ring. For fly i, the better of its two ring neighbours is x_n; each coordinate becomes x_nd + U(0,1)(x_sd − x_id), where x_s is the best fly in the swarm. The best fly itself is not updated (elitism).",
        "Each coordinate is reset uniformly in the search range with probability Δ = 0.001. Moves are unconditional, so diversity comes from the ring and the disturbance."
      ],
      "equations": [
        {
          "label": "Update",
          "tex": "x_{id}^{t+1} = x_{i_n d}^{t} + U(0,1)\\left(x_{sd}^{t} - x_{id}^{t}\\right)"
        },
        {
          "label": "Disturbance",
          "tex": "\\text{if } U(0,1) < \\Delta: \\; x_{id}^{t+1} \\sim U(lb_d, ub_d), \\qquad \\Delta = 0.001"
        }
      ],
      "variables": [
        {
          "sym": "x_{i_n}",
          "desc": "Best of fly i's left and right ring neighbours"
        },
        {
          "sym": "x_s",
          "desc": "Best fly in the swarm"
        },
        {
          "sym": "\\Delta",
          "desc": "Disturbance threshold"
        }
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
      "operators": [
        "Ring Topology",
        "Elite Attraction",
        "Dormancy Restart"
      ],
      "strengths": [
        "Only one parameter besides the population size.",
        "Ring neighbourhoods slow down the spread of information and help keep diversity."
      ],
      "failureModes": [
        "The disturbance acts per coordinate and is rare, so escape from a deep local basin is slow.",
        "Unconditional moves can lose good positions of individual flies (only the swarm best is protected)."
      ],
      "reportedBenchmarks": "The paper compares DFO with standard particle swarm optimization and differential evolution on a set of benchmark functions.",
      "reference": {
        "authors": "Mohammad Majid al-Rifaie",
        "title": "Dispersive Flies Optimisation",
        "journal": "Annals of Computer Science and Information Systems (Proceedings of FedCSIS 2014)",
        "year": 2014,
        "volume": "2",
        "issue": "",
        "pages": "529–538",
        "doi": "10.15439/2014F142",
        "bibKey": "alrifaie2014dfo"
      }
    },
    {
      "id": "mbo",
      "acronym": "MBO",
      "name": "Monarch Butterfly Optimization",
      "year": 2019,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Lepidoptera",
      "species": "Danaus plexippus (monarch butterfly)",
      "habitat": "Migration between North American breeding grounds and Mexican overwintering forests",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Two lands exchange coordinates by migration, and adjusting butterflies copy the best or take a shrinking Lévy step.",
      "summary": "MBO divides the population into Land 1 and Land 2. The migration operator builds each Land-1 butterfly coordinate by coordinate from random butterflies of either land; the butterfly adjusting operator moves each Land-2 butterfly toward the best or a random Land-2 butterfly, with a Lévy step whose weight shrinks as 1/t². Elitism keeps the best butterflies.",
      "biologicalInspiration": [
        "Eastern North American monarch butterflies migrate thousands of kilometres each year between breeding areas and overwintering sites in Mexico, over several generations. Individuals in each region produce offspring that may continue the migration.",
        "Wang, Deb and Cui idealised this as two lands whose sizes follow the share of the year the butterflies spend in each place; offspring are created by migration between the lands and by an adjusting flight."
      ],
      "bioMapping": [
        {
          "bio": "Breeding grounds and overwintering sites",
          "phase": "Land 1 and Land 2",
          "math": "Shares p = 5/12 and 1 − p of the sorted population"
        },
        {
          "bio": "Migration over generations",
          "phase": "Migration operator",
          "math": "Coordinate from a Land-1 butterfly if r ≤ p, else from Land 2"
        },
        {
          "bio": "Local flight",
          "phase": "Butterfly adjusting operator",
          "math": "Copy the best (prob. p), else a random Land-2 butterfly plus α(dx − 0.5)"
        }
      ],
      "algorithmDescription": [
        "For each coordinate of a Land-1 butterfly, r = rand × peri with peri = 1.2; if r ≤ p the coordinate is copied from a random Land-1 butterfly, otherwise from a random Land-2 butterfly.",
        "For each coordinate of a Land-2 butterfly, with probability p it is copied from the best butterfly; otherwise from a random Land-2 butterfly, and if a further random number exceeds the adjusting rate BAR it receives α(dx − 0.5), where dx is a Lévy step and α = S_max/t². The best butterflies of the previous generation replace the worst of the new one."
      ],
      "equations": [
        {
          "label": "Migration operator",
          "tex": "x_{i,k}^{t+1} = \\begin{cases} x_{r_1,k}^{t}, & r = \\text{rand} \\cdot peri \\le p \\\\ x_{r_2,k}^{t}, & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "Butterfly adjusting operator",
          "tex": "x_{j,k}^{t+1} = \\begin{cases} x_{\\text{best},k}^{t}, & \\text{rand} \\le p \\\\ x_{r_3,k}^{t} \\; [+\\, \\alpha (dx_k - 0.5) \\text{ if rand} > BAR], & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "Step weight",
          "tex": "\\alpha = \\frac{S_{\\max}}{t^{2}}, \\qquad dx = \\text{Lévy}(x_j^{t})"
        }
      ],
      "variables": [
        {
          "sym": "p",
          "desc": "Share of Land 1 and migration ratio (5/12)"
        },
        {
          "sym": "peri",
          "desc": "Migration period (1.2)"
        },
        {
          "sym": "BAR",
          "desc": "Butterfly adjusting rate (5/12)"
        },
        {
          "sym": "S_{\\max}",
          "desc": "Maximum walk step (1.0)"
        }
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
      "operators": [
        "Multi-Population",
        "Coordinate Subspace Sampling",
        "Elite Attraction",
        "Lévy Flight"
      ],
      "strengths": [
        "Simple operators and fixed parameters; cheap per iteration.",
        "Copying coordinates from the best butterfly gives fast early progress."
      ],
      "failureModes": [
        "Once α = S_max/t² has decayed, both operators only copy existing coordinate values, so the population cannot create values it does not already hold; this is especially limiting when the optimum is shifted.",
        "There is no greedy acceptance apart from the small elite set."
      ],
      "reportedBenchmarks": "The paper compares MBO with five other metaheuristics on thirty-eight benchmark functions.",
      "reference": {
        "authors": "Gai-Ge Wang, Suash Deb, Zhihua Cui",
        "title": "Monarch butterfly optimization",
        "journal": "Neural Computing and Applications",
        "year": 2019,
        "volume": "31",
        "issue": "7",
        "pages": "1995–2014",
        "doi": "10.1007/s00521-015-1923-y",
        "bibKey": "wang2019mbo"
      }
    },
    {
      "id": "bas",
      "acronym": "BAS",
      "name": "Beetle Antennae Search Algorithm",
      "year": 2017,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Beetle",
      "species": "Longhorn beetles (Cerambycidae)",
      "habitat": "Woodland, foraging by scent",
      "simSupported": true,
      "complexity": "O(D · T) per beetle",
      "tagline": "A single beetle compares the smell at its two antennae and steps toward the stronger side.",
      "summary": "BAS is a single-agent method. At each step the beetle picks a random direction, evaluates the objective at its right and left antenna tips, and moves a step in the direction of the better antenna; antenna length and step size both shrink geometrically.",
      "biologicalInspiration": [
        "Longhorn beetles have long antennae that carry odour receptors. A beetle searching for food or a mate compares the odour strength sensed by the two antennae and turns toward the side where it is stronger.",
        "Jiang and Li turned this into a gradient-free search that needs only two objective evaluations to estimate a descent direction, similar to a randomized finite-difference method."
      ],
      "bioMapping": [
        {
          "bio": "Random body orientation",
          "phase": "Direction",
          "math": "b = rnd(D, 1)/‖rnd(D, 1)‖"
        },
        {
          "bio": "Two antennae",
          "phase": "Probes",
          "math": "x_r = x + d b, x_l = x − d b"
        },
        {
          "bio": "Turning toward the stronger odour",
          "phase": "Step",
          "math": "x ← x − δ b sign(f(x_r) − f(x_l))"
        }
      ],
      "algorithmDescription": [
        "The beetle draws a random unit direction b, evaluates the objective at the two antenna tips x ± d·b, and moves a step δ along +b or −b, whichever antenna sensed the lower objective (for minimisation). The antenna length is updated as d ← 0.95d + 0.01 and the step as δ ← 0.95δ.",
        "BAS uses one beetle. To fit the population lab, the atlas runs N independent beetles in parallel with shared schedules, so each iteration costs three evaluations per beetle; the constant 0.01 in the antenna update is expressed as 0.2 % of the search span."
      ],
      "equations": [
        {
          "label": "Direction and antennae",
          "tex": "\\vec b = \\frac{\\text{rnd}(D, 1)}{\\lVert \\text{rnd}(D, 1) \\rVert}, \\qquad x_r = x^{t} + d^{t} \\vec b, \\qquad x_l = x^{t} - d^{t} \\vec b"
        },
        {
          "label": "Move",
          "tex": "x^{t+1} = x^{t} - \\delta^{t} \\, \\vec b \\, \\operatorname{sign}\\left(f(x_r) - f(x_l)\\right)"
        },
        {
          "label": "Schedules",
          "tex": "d^{t} = 0.95\\, d^{t-1} + 0.01, \\qquad \\delta^{t} = 0.95\\, \\delta^{t-1}"
        }
      ],
      "variables": [
        {
          "sym": "\\vec b",
          "desc": "Random unit direction"
        },
        {
          "sym": "d",
          "desc": "Antenna length (sensing distance)"
        },
        {
          "sym": "\\delta",
          "desc": "Step size"
        }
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
      "operators": [
        "Gradient Estimation",
        "Adaptive Decay Radius"
      ],
      "strengths": [
        "Only two evaluations per step for a descent direction; tiny memory.",
        "Simple to implement and to embed in other methods."
      ],
      "failureModes": [
        "The step size decays geometrically regardless of progress, so the search can freeze before reaching the optimum on high-dimensional problems.",
        "One random direction per step gives a poor gradient estimate as D grows."
      ],
      "reportedBenchmarks": "The preprint demonstrates BAS on two classical test functions (Michalewicz and Goldstein–Price).",
      "reference": {
        "authors": "Xiangyuan Jiang, Shuai Li",
        "title": "BAS: Beetle Antennae Search Algorithm for Optimization Problems",
        "journal": "arXiv preprint arXiv:1710.10724",
        "year": 2017,
        "volume": "",
        "issue": "",
        "pages": "",
        "doi": "10.48550/arXiv.1710.10724",
        "bibKey": "jiang2017bas"
      }
    },
    {
      "id": "glowworm",
      "acronym": "GSO-G",
      "name": "Glowworm Swarm Optimization",
      "year": 2009,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Firefly",
      "species": "Glowworms (bioluminescent Lampyridae)",
      "habitat": "Damp grassland and hedgerows at night",
      "simSupported": true,
      "complexity": "O(N² · D · T)",
      "tagline": "Glowworms move toward brighter neighbours within an adaptive range, so the swarm splits around several optima.",
      "summary": "GSO aims to find many optima at once. Each glowworm carries a luciferin level that rises with the objective and decays over time; it moves a fixed step toward a brighter neighbour chosen with probability proportional to the brightness difference, and its decision range shrinks or grows to keep about n_t neighbours. (Listed as GSO-G to avoid confusion with the Glider Snake Optimizer.)",
      "biologicalInspiration": [
        "Glowworms emit light whose intensity reflects how much luciferin they carry, and they are attracted to brighter individuals nearby. Because each one only sees neighbours within a limited range, groups form around different bright spots.",
        "Krishnanand and Ghose designed GSO for multimodal functions: the local, range-limited attraction lets the swarm split into subgroups that converge on several peaks simultaneously."
      ],
      "bioMapping": [
        {
          "bio": "Glow intensity",
          "phase": "Luciferin update",
          "math": "ℓ_i ← (1 − ρ)ℓ_i + γ J(x_i)"
        },
        {
          "bio": "Attraction to brighter neighbours",
          "phase": "Neighbour choice",
          "math": "p_ij ∝ ℓ_j − ℓ_i over brighter neighbours within r_d^i"
        },
        {
          "bio": "Limited vision",
          "phase": "Adaptive decision range",
          "math": "r_d^i ← min(r_s, max(0, r_d^i + β(n_t − |N_i|)))"
        }
      ],
      "algorithmDescription": [
        "Each iteration starts with a luciferin update: a fraction ρ decays and γ times the objective J(x_i) is added (J = −f for minimisation in the atlas). Glowworm i then looks at neighbours within its decision range r_d^i that carry more luciferin, picks one by roulette on the luciferin difference, and moves a step s toward it.",
        "The decision range grows when there are fewer than n_t neighbours and shrinks when there are more, bounded by the sensor range r_s. The best glowworm has no brighter neighbour and does not move, so there is no explicit global search."
      ],
      "equations": [
        {
          "label": "Luciferin",
          "tex": "\\ell_i(t+1) = (1 - \\rho)\\, \\ell_i(t) + \\gamma \\, J(x_i(t+1))"
        },
        {
          "label": "Neighbour probability",
          "tex": "p_{ij} = \\frac{\\ell_j - \\ell_i}{\\sum_{k \\in N_i} (\\ell_k - \\ell_i)}, \\qquad N_i = \\{ j : d_{ij} < r_d^{i},\\; \\ell_i < \\ell_j \\}"
        },
        {
          "label": "Movement and range",
          "tex": "x_i \\leftarrow x_i + s \\, \\frac{x_j - x_i}{\\lVert x_j - x_i \\rVert}, \\qquad r_d^{i} \\leftarrow \\min\\{ r_s, \\max\\{0, r_d^{i} + \\beta (n_t - |N_i|) \\} \\}"
        }
      ],
      "variables": [
        {
          "sym": "\\rho, \\gamma",
          "desc": "Luciferin decay (0.4) and enhancement (0.6)"
        },
        {
          "sym": "s",
          "desc": "Step size (fixed)"
        },
        {
          "sym": "r_d^i, r_s",
          "desc": "Decision range and sensor range"
        },
        {
          "sym": "\\beta, n_t",
          "desc": "Range-update rate (0.08) and desired number of neighbours (5)"
        }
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
      "operators": [
        "Roulette Selection",
        "Adaptive Decay Radius",
        "Multi-Population"
      ],
      "strengths": [
        "Locates several optima of a multimodal function in one run.",
        "The adaptive range keeps neighbourhoods at a useful size automatically."
      ],
      "failureModes": [
        "The fixed step and the absence of global moves make it slow and imprecise as a single-optimum optimizer.",
        "Pairwise neighbour checks cost O(N²) per iteration."
      ],
      "reportedBenchmarks": "The paper studies GSO's ability to capture multiple peaks of multimodal test functions and analyses its convergence and parameter settings.",
      "reference": {
        "authors": "K. N. Krishnanand, D. Ghose",
        "title": "Glowworm swarm optimization for simultaneous capture of multiple local optima of multimodal functions",
        "journal": "Swarm Intelligence",
        "year": 2009,
        "volume": "3",
        "issue": "2",
        "pages": "87–124",
        "doi": "10.1007/s11721-008-0021-5",
        "bibKey": "krishnanand2009gso"
      }
    },
    {
      "id": "fdo",
      "acronym": "FDO",
      "name": "Fitness Dependent Optimizer",
      "year": 2019,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Bee",
      "species": "Apis mellifera (swarming honey bees)",
      "habitat": "A swarm cluster searching for a new nest site",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Scout bees move with a pace weighted by how their fitness compares with the best, retrying the last good pace.",
      "summary": "FDO models scout bees of a reproductive swarm searching for nest sites. Each scout's pace depends on a fitness weight, the ratio of the best fitness to its own; the pace points toward or away from the best scout depending on the sign of a Lévy-distributed random number, and a scout that fails retries its previous successful pace.",
      "biologicalInspiration": [
        "When a honey-bee colony reproduces, part of it leaves with the old queen and hangs as a cluster while scout bees search for a new nest site. Scouts that find good sites return and recruit others; the swarm eventually chooses one site.",
        "Abdullah and Ahmed treat each scout as a candidate solution and let the quality of its current site, relative to the best one found, decide how far and in which direction it moves next."
      ],
      "bioMapping": [
        {
          "bio": "Scout bee searching",
          "phase": "Agent",
          "math": "x_i(t+1) = x_i(t) + pace"
        },
        {
          "bio": "Quality of a site",
          "phase": "Fitness weight",
          "math": "fw = |f(x*)/f(x_i)| − wf"
        },
        {
          "bio": "Returning to the last good direction",
          "phase": "Pace memory",
          "math": "Retry the previous successful pace if the new one fails"
        }
      ],
      "algorithmDescription": [
        "For minimisation the fitness weight is fw = |f(x*)/f(x_i)| − wf, with wf = 0 or 1 (0 in most of the paper's tests). If fw is 0 or 1, or the fitness is zero, the pace is x_i·r. Otherwise the pace is (x_i − x*)·fw, multiplied by −1 when r < 0, so half the moves go toward the best scout and half away from it. r is a Lévy-distributed number in [−1, 1].",
        "A move is accepted only if it improves the scout; otherwise the scout retries its previous successful pace, and if that fails too it stays where it is. The atlas uses wf = 0 and clips a Mantegna Lévy draw to [−1, 1]."
      ],
      "equations": [
        {
          "label": "Position update",
          "tex": "x_{i,t+1} = x_{i,t} + \\text{pace}"
        },
        {
          "label": "Fitness weight (minimisation)",
          "tex": "fw = \\left| \\frac{f(x^{*}_{t})}{f(x_{i,t})} \\right| - wf, \\qquad wf \\in \\{0, 1\\}"
        },
        {
          "label": "Pace",
          "tex": "\\text{pace} = \\begin{cases} x_{i,t} \\, r, & fw = 1 \\text{ or } fw = 0 \\\\ (x_{i,t} - x^{*}_{t}) \\, fw \\, (-1), & 0 < fw < 1,\\; r < 0 \\\\ (x_{i,t} - x^{*}_{t}) \\, fw, & 0 < fw < 1,\\; r \\ge 0 \\end{cases}, \\qquad r \\in [-1, 1] \\text{ (Lévy)}"
        }
      ],
      "variables": [
        {
          "sym": "x^{*}",
          "desc": "Best scout found so far"
        },
        {
          "sym": "fw",
          "desc": "Fitness weight"
        },
        {
          "sym": "wf",
          "desc": "Weight factor (0 or 1)"
        },
        {
          "sym": "r",
          "desc": "Lévy-distributed random number in [−1, 1]"
        }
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
      "operators": [
        "Lévy Flight",
        "Elite Attraction",
        "Greedy Selection"
      ],
      "strengths": [
        "The pace adapts to how far a scout is behind the best, with no schedule to tune.",
        "Memory of the last successful pace acts like momentum."
      ],
      "failureModes": [
        "fw uses the raw objective ratio, so it depends on the objective's offset and sign; it is meaningless when f(x*) and f(x_i) have different signs.",
        "The x·r pace scales with the position itself, which biases moves relative to the origin."
      ],
      "reportedBenchmarks": "The paper evaluates FDO on classical benchmark functions and the CEC-C06 2019 suite against particle swarm optimization, a genetic algorithm and the dragonfly algorithm, and applies it to two real-world problems.",
      "reference": {
        "authors": "Jaza Mahmood Abdullah, Tarik Ahmed",
        "title": "Fitness Dependent Optimizer: Inspired by the Bee Swarming Reproductive Process",
        "journal": "IEEE Access",
        "year": 2019,
        "volume": "7",
        "issue": "",
        "pages": "43473–43486",
        "doi": "10.1109/ACCESS.2019.2907012",
        "bibKey": "abdullah2019fdo"
      }
    },
    {
      "id": "slo",
      "acronym": "SLO",
      "name": "Seven-spot Ladybird Optimization",
      "year": 2013,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "Beetle",
      "species": "Coccinella septempunctata (seven-spot ladybird)",
      "habitat": "Aphid-infested patches of herbs, crops and shrubs",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Ladybirds search inside resource patches, are drawn to their own and their patch's best spots, and disperse when a spot stops paying off.",
      "summary": "SLO models how seven-spot ladybirds forage for aphids: the search space is divided into patches, each ladybird alternates between a wide (extensive) search guided by its own best position and a narrow (intensive) search guided by the best position found in its patch, and a ladybird that has not improved for a set number of cycles disperses to a point near the global best.",
      "biologicalInspiration": [
        "Seven-spot ladybirds feed on aphids, which are distributed in patches. When prey is scarce, a ladybird moves quickly with few turns (extensive search); after catching prey it slows and turns often, searching intensively near the catch. When a patch is exhausted the ladybirds leave it.",
        "Wang, Zhu and Huang divided the search space into patches, kept per-ladybird, per-patch and global best positions, and turned the two search modes and the abandonment of poor patches into the algorithm's three operators."
      ],
      "bioMapping": [
        {
          "bio": "Aphid patches",
          "phase": "Space division",
          "math": "Each dimension split into n_i parts → n = Π n_i patches (n_i = 2 in the paper)"
        },
        {
          "bio": "Fast, straight foraging when prey is scarce",
          "phase": "Extensive search",
          "math": "V = c·r1·(S_i − X_i) + ε1"
        },
        {
          "bio": "Slow, tortuous search after a catch",
          "phase": "Intensive search",
          "math": "V = c·r2·(L_i − X_i) + ε2"
        },
        {
          "bio": "Leaving an exhausted patch",
          "phase": "Dispersal",
          "math": "After `limit` failures: x_j = gbest_j + φ·w, φ ~ U(−1, 1)"
        }
      ],
      "algorithmDescription": [
        "The paper splits every dimension into two halves (2^D patches) and places m = 20 ladybirds in each patch. Each ladybird remembers its own best position S_i (sbest); each patch remembers its best position L_i (lbest); gbest is the best overall. These memories are updated only when a better fitness is found.",
        "A ladybird moves by X ← X + V with V = c·r·(target − X) + ε, clamped to 0.2·(ub − lb). In extensive search the target is S_i and ε is of order 10⁻⁴; in intensive search the target is L_i and ε is of order 10⁻⁸. The step coefficient c decreases linearly from 10 to 2. A ladybird that fails to improve for limit = 100 cycles is moved to gbest + φ·w with w = 1.",
        "Two details are not specified in the paper and are chosen in the atlas: the rule for switching between the two modes (a 50/50 random choice each move here), and how patches are handled when 2^D patches of 20 ladybirds would not fit a fixed population (here only the first b coordinates are split, with b chosen so that a patch holds about five ladybirds, and the noise terms and w are scaled to the search range)."
      ],
      "equations": [
        {
          "label": "Extensive search",
          "tex": "V_i(t) = c\\, r_1 \\left(S_i(t) - X_i(t)\\right) + \\varepsilon_1, \\qquad X_i(t+1) = X_i(t) + V_i(t)"
        },
        {
          "label": "Intensive search",
          "tex": "V_i(t) = c\\, r_2 \\left(L_i(t) - X_i(t)\\right) + \\varepsilon_2, \\qquad \\lvert V_i \\rvert \\le 0.2\\,(ub - lb)"
        },
        {
          "label": "Step coefficient and dispersal",
          "tex": "c = 10 - 8\\,\\frac{t}{T}, \\qquad x'_{i,j} = x_{\\text{gbest},j} + \\varphi\\, w, \\quad \\varphi \\sim U(-1, 1)"
        }
      ],
      "variables": [
        {
          "sym": "S_i, L_i",
          "desc": "Best position of ladybird i and best position of its patch"
        },
        {
          "sym": "c",
          "desc": "Step coefficient, 10 → 2 over the run"
        },
        {
          "sym": "\\varepsilon_1, \\varepsilon_2",
          "desc": "Small 'sideward vibration' terms (≈10⁻⁴ and 10⁻⁸ in the paper)"
        },
        {
          "sym": "limit, w",
          "desc": "Failures before dispersal (100) and dispersal neighbourhood size (1)"
        },
        {
          "sym": "m, n",
          "desc": "Ladybirds per patch (20) and number of patches (2^D)"
        }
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
      "operators": [
        "Multi-Population",
        "Elite Attraction",
        "Dormancy Restart",
        "Adaptive Decay Radius"
      ],
      "strengths": [
        "Patch memories keep several promising regions in play at once.",
        "Dispersal gives a simple escape from stagnation."
      ],
      "failureModes": [
        "With every dimension split, the number of patches and the population grow as 2^D, which is impractical beyond a few dimensions.",
        "The large step coefficient (up to 10) relies on the velocity clamp to stay stable, and the switching rule between modes is left open."
      ],
      "reportedBenchmarks": "The paper compares SLO with a genetic algorithm, particle swarm optimization and artificial bee colony on five benchmark functions (Griewank, Rastrigin, Rosenbrock, Ackley, Schwefel) at D = 5, 10 and 30.",
      "reference": {
        "authors": "Peng Wang, Zhouquan Zhu, Shuai Huang",
        "title": "Seven-Spot Ladybird Optimization: A Novel and Efficient Metaheuristic Algorithm for Numerical Optimization",
        "journal": "The Scientific World Journal",
        "year": 2013,
        "volume": "2013",
        "issue": "",
        "pages": "378515",
        "doi": "10.1155/2013/378515",
        "bibKey": "wang2013slo"
      }
    },
    {
      "id": "bso",
      "acronym": "BSO",
      "name": "Beetle Swarm Optimization Algorithm",
      "year": 2018,
      "status": "Enhanced Variant",
      "predecessorId": "bas",
      "family": "Insects & Arachnids",
      "group": "Beetle",
      "species": "Longhorn beetles (Cerambycidae)",
      "habitat": "Woodland, foraging by scent",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "A swarm of antennae-sensing beetles whose PSO-style velocity also sets where each beetle's antennae point.",
      "summary": "BSO extends Beetle Antennae Search to a population. Each beetle has a velocity updated as in particle swarm optimization; its two antennae are placed along that velocity, and the position moves by a blend of the velocity and an antennae increment that points toward the better-smelling side.",
      "biologicalInspiration": [
        "A single longhorn beetle compares the odour at its two antenna tips and turns toward the stronger side (see BAS). Wang and Yang added the information sharing of a swarm: each beetle also remembers its own best position and is drawn toward the best position of the group.",
        "The result is a hybrid of BAS and particle swarm optimization in which the swarm supplies the direction of motion and the antennae refine the step along it."
      ],
      "bioMapping": [
        {
          "bio": "Swarm memory",
          "phase": "Velocity (PSO)",
          "math": "V ← ωV + c1 r1 (P_i − X) + c2 r2 (P_g − X)"
        },
        {
          "bio": "Two antennae",
          "phase": "Antenna probes",
          "math": "X_r = X + V·d/2, X_l = X − V·d/2"
        },
        {
          "bio": "Turning toward the stronger odour",
          "phase": "Increment ξ",
          "math": "ξ = δ·V·sign(f(X_r) − f(X_l))"
        },
        {
          "bio": "Blended motion",
          "phase": "Position update",
          "math": "X ← X + λV + (1 − λ)ξ"
        }
      ],
      "algorithmDescription": [
        "Every iteration each beetle evaluates the objective at its two antenna positions, which lie on either side of it along its velocity vector at a distance proportional to d. The increment ξ is δ times the velocity, signed by which antenna sensed the better value. The position is updated by λ times the velocity plus (1 − λ) times the increment, and then the velocity is updated as in PSO with an inertia weight decreasing linearly from 0.9 to 0.4. The step δ shrinks by η = 0.95 per iteration and d is δ divided by a constant.",
        "The preprint leaves λ, c1, c2, the initial δ, the d/δ ratio and the velocity limits unspecified, and its printed increment formula compares the same antenna with itself. The atlas uses λ = 0.4, c1 = c2 = 2, δ0 = 1 (δ scales V), d = δ/2 and |V| ≤ 0.2·span, and signs the increment so that it moves toward the better antenna for minimisation."
      ],
      "equations": [
        {
          "label": "Position",
          "tex": "X_{is}^{k+1} = X_{is}^{k} + \\lambda V_{is}^{k} + (1 - \\lambda)\\, \\xi_{is}^{k}"
        },
        {
          "label": "Velocity and inertia",
          "tex": "V_{is}^{k+1} = \\omega V_{is}^{k} + c_1 r_1 \\left(P_{is}^{k} - X_{is}^{k}\\right) + c_2 r_2 \\left(P_{gs}^{k} - X_{is}^{k}\\right), \\qquad \\omega = \\omega_{\\max} - \\frac{\\omega_{\\max} - \\omega_{\\min}}{K} k"
        },
        {
          "label": "Antennae increment",
          "tex": "\\xi_{is}^{k} = \\delta^{k}\\, V_{is}^{k}\\, \\operatorname{sign}\\!\\left(f(X_{r}^{k}) - f(X_{l}^{k})\\right), \\qquad X_{r,l}^{k} = X^{k} \\pm V^{k} \\frac{d}{2}"
        },
        {
          "label": "Step schedule",
          "tex": "\\delta^{k} = \\eta\\, \\delta^{k-1}, \\quad \\eta = 0.95, \\qquad d^{k} = \\delta^{k} / c"
        }
      ],
      "variables": [
        {
          "sym": "\\lambda",
          "desc": "Blend between velocity and antennae increment (unspecified; 0.4 in the atlas)"
        },
        {
          "sym": "\\omega",
          "desc": "Inertia weight, 0.9 → 0.4"
        },
        {
          "sym": "c_1, c_2",
          "desc": "Acceleration constants (unspecified; 2 in the atlas)"
        },
        {
          "sym": "\\delta, d",
          "desc": "Step size and antenna length"
        }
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
      "operators": [
        "Elite Attraction",
        "Gradient Estimation",
        "Adaptive Decay Radius"
      ],
      "strengths": [
        "Adds a cheap two-probe line search along each particle's direction to PSO.",
        "Reduces to a λ-scaled PSO as δ decays, so it degrades gracefully."
      ],
      "failureModes": [
        "Three evaluations per beetle per iteration (two antennae plus the move).",
        "Several constants are unspecified in the preprint, so reported results are hard to reproduce exactly."
      ],
      "reportedBenchmarks": "The preprint compares BSO with particle swarm optimization, a genetic algorithm and the grasshopper optimisation algorithm on 23 benchmark functions and two constrained engineering problems.",
      "reference": {
        "authors": "Tiantian Wang, Long Yang",
        "title": "Beetle Swarm Optimization Algorithm: Theory and Application",
        "journal": "arXiv preprint arXiv:1808.00206",
        "year": 2018,
        "volume": "",
        "issue": "",
        "pages": "",
        "doi": "10.48550/arXiv.1808.00206",
        "bibKey": "wang2018bso"
      }
    },
    {
      "id": "cs",
      "acronym": "CS",
      "name": "Cuckoo Search",
      "year": 2009,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Cuculus canorus and other brood-parasitic cuckoos",
      "habitat": "Woodland and reed beds where host birds nest",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Cuckoos lay eggs in random nests by Lévy flights; hosts discover a fraction of alien eggs and rebuild those nests.",
      "summary": "Cuckoo Search combines the brood parasitism of cuckoos with Lévy flights. Each nest holds a solution; new solutions are generated by heavy-tailed random steps, replace worse nests, and a fraction pa of nests is abandoned and rebuilt each generation so that the search keeps exploring.",
      "biologicalInspiration": [
        "Several cuckoo species lay their eggs in the nests of other birds, often removing a host egg to raise the chance that their own hatches. A host that recognises an alien egg throws it out or abandons the nest and builds a new one elsewhere.",
        "Yang and Deb idealised this as three rules: each cuckoo lays one egg at a time in a randomly chosen nest; the best nests with high-quality eggs carry over to the next generation; and the number of nests is fixed, with an alien egg discovered with probability pa. Lévy flights, observed in the flight paths of many animals and insects, generate the new eggs."
      ],
      "bioMapping": [
        {
          "bio": "Egg laid in a host nest",
          "phase": "New solution",
          "math": "x_i ← x_i + α ⊕ Lévy(λ)"
        },
        {
          "bio": "Better eggs survive",
          "phase": "Greedy replacement",
          "math": "Replace a nest when the new egg is better"
        },
        {
          "bio": "Host discovers alien eggs",
          "phase": "Abandonment",
          "math": "A fraction pa of nests (components) is rebuilt"
        }
      ],
      "algorithmDescription": [
        "A new solution is generated from nest i by a Lévy flight. The paper states the step as x_i ← x_i + α ⊕ Lévy(λ) with α scaled to the problem; Yang's reference implementation uses a Mantegna Lévy step with β = 3/2 multiplied by 0.01·(x_i − x_best), so that the best nest does not move and the step shrinks as nests converge. The new solution replaces a nest if it is better.",
        "A fraction pa = 0.25 of the nests is then discovered and rebuilt. In the reference implementation every component is kept with probability pa and otherwise moved by a random fraction of the difference between two random nests, followed again by greedy replacement. The paper uses n = 15 nests and reports that the results are not sensitive to n or pa."
      ],
      "equations": [
        {
          "label": "Lévy flight",
          "tex": "x_i^{(t+1)} = x_i^{(t)} + \\alpha \\oplus \\text{Lévy}(\\lambda), \\qquad \\text{Lévy} \\sim u = t^{-\\lambda}, \\; 1 < \\lambda \\le 3"
        },
        {
          "label": "Step used in the atlas (Yang's implementation)",
          "tex": "x_i \\leftarrow x_i + 0.01\\, \\frac{u}{\\lvert v \\rvert^{1/\\beta}} \\left(x_i - x_{\\text{best}}\\right) \\odot \\mathcal{N}(0, 1), \\qquad \\beta = 1.5"
        },
        {
          "label": "Discovery and rebuilding",
          "tex": "x_i \\leftarrow x_i + r\\, K \\odot \\left(x_{p_1(i)} - x_{p_2(i)}\\right), \\qquad K_k = \\mathbb{1}[\\text{rand} > p_a]"
        }
      ],
      "variables": [
        {
          "sym": "\\alpha",
          "desc": "Step size related to the scale of the problem"
        },
        {
          "sym": "\\lambda, \\beta",
          "desc": "Lévy exponent (Mantegna's method with β = 1.5)"
        },
        {
          "sym": "p_a",
          "desc": "Discovery probability (0.25)"
        },
        {
          "sym": "p_1, p_2",
          "desc": "Two random permutations of the nests"
        }
      ],
      "pseudocode": [
        "Generate n host nests; evaluate",
        "while t < T do",
        "  for each nest: get a cuckoo by Lévy flight; replace the nest if better",
        "  abandon a fraction pa of components and rebuild them by a biased random walk; replace if better",
        "  keep the best nest",
        "return the best nest"
      ],
      "operators": [
        "Lévy Flight",
        "Elite Attraction",
        "Differential Vector",
        "Greedy Selection"
      ],
      "strengths": [
        "Only two main parameters (n and pa).",
        "Heavy-tailed steps occasionally make very long jumps, which helps on multimodal landscapes."
      ],
      "failureModes": [
        "Because steps are scaled by (x − x_best), the search contracts with the population; once nests cluster, long jumps vanish.",
        "Two evaluations per nest per generation (Lévy move and discovery)."
      ],
      "reportedBenchmarks": "The paper compares Cuckoo Search with a genetic algorithm and particle swarm optimization on ten test functions, measuring the evaluations needed to reach a tolerance of 1e-5 over 100 runs.",
      "reference": {
        "authors": "Xin-She Yang, Suash Deb",
        "title": "Cuckoo Search via Lévy flights",
        "journal": "2009 World Congress on Nature & Biologically Inspired Computing (NaBIC)",
        "year": 2009,
        "volume": "",
        "issue": "",
        "pages": "210–214",
        "doi": "10.1109/NABIC.2009.5393690",
        "bibKey": "yang2009cs"
      }
    },
    {
      "id": "ba",
      "acronym": "BA",
      "name": "Bat Algorithm",
      "year": 2010,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Microbats (echolocating Microchiroptera)",
      "habitat": "Night air over meadows, forest edges and water",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Echolocating bats tune their call frequency, get quieter and pulse faster as they close in on prey.",
      "summary": "The Bat Algorithm models the echolocation of microbats. Each bat flies with a velocity tuned by a random frequency toward the best solution; with a probability set by its pulse rate it instead searches locally around the best; loudness falls and pulse rate rises over time, shifting the search from exploration to exploitation.",
      "biologicalInspiration": [
        "Microbats emit loud ultrasonic pulses and listen to the echoes to detect prey and obstacles. As a bat homes in on prey it lowers the loudness of its calls and increases their rate.",
        "Yang turned frequency, loudness and pulse rate into three control variables of a swarm search, with the assumptions that bats fly randomly with a velocity, a frequency and a loudness, and that loudness decreases and pulse rate increases as a bat approaches its target."
      ],
      "bioMapping": [
        {
          "bio": "Call frequency",
          "phase": "Frequency tuning",
          "math": "f_i = f_min + (f_max − f_min)β"
        },
        {
          "bio": "Flying toward prey",
          "phase": "Velocity and position",
          "math": "v_i ← v_i + (x_i − x*)f_i, x_i ← x_i + v_i"
        },
        {
          "bio": "Closing in with rapid pulses",
          "phase": "Local walk",
          "math": "x_new = x* + ε·A"
        },
        {
          "bio": "Quieter, faster calls near prey",
          "phase": "Loudness and pulse rate",
          "math": "A ← αA, r = r0(1 − e^{−γt})"
        }
      ],
      "algorithmDescription": [
        "Every bat draws a frequency in [f_min, f_max], adds (x_i − x*)·f_i to its velocity and moves. With a probability tied to its pulse rate it instead generates a solution by a small random walk around the current best whose size is proportional to the loudness. A new solution is accepted only if it is better and a random draw passes the loudness test.",
        "The paper accepts when rand < A_i and uses α = γ = 0.9 with f_max = 100. The atlas follows Yang's later standard implementation (MATLAB File Exchange, 2020): f in [0, 2], a single loudness A = 1 decreased by α = 0.97 per iteration, r = 1 − e^{−0.1t}, a local walk of 0.1·A·N(0,1) in units of a ten-unit domain (1 % of the span here), and acceptance when the new solution is no worse and rand > A."
      ],
      "equations": [
        {
          "label": "Frequency, velocity and position",
          "tex": "f_i = f_{\\min} + (f_{\\max} - f_{\\min})\\beta, \\qquad v_i^{t} = v_i^{t-1} + \\left(x_i^{t} - x_*\\right) f_i, \\qquad x_i^{t} = x_i^{t-1} + v_i^{t}"
        },
        {
          "label": "Local random walk",
          "tex": "x_{\\text{new}} = x_{\\text{old}} + \\varepsilon A^{t}, \\qquad \\varepsilon \\in [-1, 1]"
        },
        {
          "label": "Loudness and pulse rate",
          "tex": "A_i^{t+1} = \\alpha A_i^{t}, \\qquad r_i^{t+1} = r_i^{0}\\left[1 - e^{-\\gamma t}\\right]"
        }
      ],
      "variables": [
        {
          "sym": "f_i",
          "desc": "Frequency of bat i"
        },
        {
          "sym": "x_*",
          "desc": "Current global best"
        },
        {
          "sym": "A, r",
          "desc": "Loudness and pulse emission rate"
        },
        {
          "sym": "\\alpha, \\gamma",
          "desc": "Loudness decay and pulse-rate growth constants"
        }
      ],
      "pseudocode": [
        "Initialise bats x_i, velocities v_i, frequencies, A and r",
        "while t < T do",
        "  for each bat: tune frequency, update velocity and position",
        "    if rand < r: generate a local solution around the best",
        "    evaluate; accept if no worse and rand > A",
        "  decrease A, increase r; update the best",
        "return the best bat"
      ],
      "operators": [
        "Elite Attraction",
        "Gaussian Perturbation",
        "Greedy Selection",
        "Adaptive Decay Radius"
      ],
      "strengths": [
        "Frequency tuning gives a simple, automatic variation of step lengths.",
        "Reduces to PSO-like or harmony-search-like behaviour for particular parameter choices, as the paper notes."
      ],
      "failureModes": [
        "Velocities have no inertia weight, so they can grow and oscillate, which wastes evaluations at higher dimension.",
        "The acceptance test couples selection to the loudness schedule, so improvement can be rejected early in the run."
      ],
      "reportedBenchmarks": "The paper compares the Bat Algorithm with a genetic algorithm and particle swarm optimization on ten benchmark functions, measuring evaluations to a tolerance of 1e-5 over 100 runs.",
      "reference": {
        "authors": "Xin-She Yang",
        "title": "A New Metaheuristic Bat-Inspired Algorithm",
        "journal": "Nature Inspired Cooperative Strategies for Optimization (NICSO 2010), Studies in Computational Intelligence 284",
        "year": 2010,
        "volume": "284",
        "issue": "",
        "pages": "65–74",
        "doi": "10.1007/978-3-642-12538-6_6",
        "bibKey": "yang2010ba"
      }
    },
    {
      "id": "fpa",
      "acronym": "FPA",
      "name": "Flower Pollination Algorithm",
      "year": 2012,
      "status": "Original",
      "predecessorId": null,
      "family": "Plants & Pollination",
      "group": null,
      "species": "Flowering plants and their pollinators",
      "habitat": "Meadows visited by bees, butterflies and birds",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Global cross-pollination by Lévy-flying pollinators, local self-pollination between neighbouring flowers.",
      "summary": "FPA treats each solution as a flower or pollen gamete. With switch probability p a flower is pollinated globally, moving by a Lévy flight relative to the best flower; otherwise it is pollinated locally, moving by a random fraction of the difference between two other flowers. New flowers replace old ones only if they are better.",
      "biologicalInspiration": [
        "Most flowering plants are pollinated by animals. Biotic cross-pollination carries pollen over long distances because pollinators such as bees, birds and bats fly far, often with Lévy-like flight patterns; abiotic and self-pollination act locally. Many pollinators show flower constancy, visiting only certain species.",
        "Yang formulated four rules: biotic cross-pollination is global and uses Lévy flights; abiotic self-pollination is local; flower constancy acts as a reproduction probability proportional to similarity; and a switch probability p decides between global and local pollination."
      ],
      "bioMapping": [
        {
          "bio": "Long-distance pollinators",
          "phase": "Global pollination",
          "math": "x_i ← x_i + L(x_i − g*)"
        },
        {
          "bio": "Self- and wind pollination",
          "phase": "Local pollination",
          "math": "x_i ← x_i + ε(x_j − x_k)"
        },
        {
          "bio": "Proximity and weather",
          "phase": "Switch probability",
          "math": "Global with probability p = 0.8"
        }
      ],
      "algorithmDescription": [
        "For every flower a random number decides the move: below p = 0.8 it takes a Lévy step L (exponent 1.5) along x_i − g*, otherwise it adds ε·(x_j − x_k) for two random flowers with ε uniform in [0, 1]. The new flower is kept if it is better and the best g* is updated. The paper uses n = 25 flowers.",
        "Yang's reference code scales the Lévy step by 0.01 (a typical step of 1 % of the difference to the best), which the atlas adopts. That code also applies the global step when rand > p, the opposite of the paper's description; the atlas follows the paper (global when rand < p)."
      ],
      "equations": [
        {
          "label": "Global pollination",
          "tex": "x_i^{t+1} = x_i^{t} + L\\left(x_i^{t} - g_*\\right), \\qquad L \\sim \\frac{\\lambda \\Gamma(\\lambda) \\sin(\\pi \\lambda / 2)}{\\pi} \\frac{1}{s^{1+\\lambda}}, \\quad \\lambda = 1.5"
        },
        {
          "label": "Local pollination",
          "tex": "x_i^{t+1} = x_i^{t} + \\varepsilon \\left(x_j^{t} - x_k^{t}\\right), \\qquad \\varepsilon \\sim U(0, 1)"
        },
        {
          "label": "Switch",
          "tex": "\\text{global if } \\text{rand} < p, \\qquad p = 0.8"
        }
      ],
      "variables": [
        {
          "sym": "g_*",
          "desc": "Best flower found so far"
        },
        {
          "sym": "L",
          "desc": "Lévy-distributed step (λ = 1.5)"
        },
        {
          "sym": "p",
          "desc": "Switch probability between global and local pollination"
        },
        {
          "sym": "\\varepsilon",
          "desc": "Uniform random factor for local pollination"
        }
      ],
      "pseudocode": [
        "Initialise n flowers; find the best g*",
        "while t < T do",
        "  for each flower i:",
        "    if rand < p: global pollination by a Lévy flight relative to g*",
        "    else: local pollination with two random flowers j, k",
        "    evaluate; keep if better",
        "  update g*",
        "return g*"
      ],
      "operators": [
        "Lévy Flight",
        "Differential Vector",
        "Elite Attraction",
        "Greedy Selection"
      ],
      "strengths": [
        "One main parameter (p) besides the population size.",
        "Combines heavy-tailed global steps with a DE-like local move."
      ],
      "failureModes": [
        "Global steps are proportional to the distance from the best, so exploration fades as flowers cluster.",
        "Implementations differ in step scaling and in the direction of the switch test, which changes results."
      ],
      "reportedBenchmarks": "The paper compares FPA with a genetic algorithm and particle swarm optimization on ten test functions and solves the pressure vessel design problem.",
      "reference": {
        "authors": "Xin-She Yang",
        "title": "Flower Pollination Algorithm for Global Optimization",
        "journal": "Unconventional Computation and Natural Computation (UCNC 2012), Lecture Notes in Computer Science 7445",
        "year": 2012,
        "volume": "7445",
        "issue": "",
        "pages": "240–249",
        "doi": "10.1007/978-3-642-32894-7_27",
        "bibKey": "yang2012fpa"
      }
    },
    {
      "id": "cso",
      "acronym": "CSO",
      "name": "Chicken Swarm Optimization",
      "year": 2014,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Gallus gallus domesticus (domestic chicken)",
      "habitat": "Farmyards and village groves",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "A pecking order of roosters, hens and chicks, rebuilt every few generations, each rank with its own foraging rule.",
      "summary": "CSO divides the population into groups, each led by a rooster with several hens and chicks. Roosters search around their own best with a Gaussian step whose size depends on how they compare with another rooster; hens follow their rooster and steal from better chickens; chicks follow their mother. The hierarchy is recomputed from fitness every G generations.",
      "biologicalInspiration": [
        "A chicken flock has a clear social hierarchy: dominant roosters lead groups, hens stay near their rooster and compete for food, and chicks follow their mothers. The order changes over time as chickens grow, age and fight.",
        "In the algorithm the hierarchy is a ranking by fitness — the best become roosters, the next hens and the rest chicks — with each class using a different update and the grouping refreshed every G iterations."
      ],
      "bioMapping": [
        {
          "bio": "Dominant rooster",
          "phase": "Rooster update",
          "math": "x ← x·(1 + N(0, σ²)), σ from comparison with another rooster"
        },
        {
          "bio": "Hen following its rooster and stealing food",
          "phase": "Hen update",
          "math": "x + c1·r·(x_rooster − x) + c2·r·(x_other − x)"
        },
        {
          "bio": "Chick following its mother",
          "phase": "Chick update",
          "math": "x + FL·(x_mother − x), FL ∈ [0.5, 0.9]"
        },
        {
          "bio": "Changing pecking order",
          "phase": "Regrouping",
          "math": "Roles reassigned by fitness every G iterations"
        }
      ],
      "algorithmDescription": [
        "Every G = 10 iterations the chickens are sorted by personal-best fitness: the best 15 % become roosters, the next 70 % hens and the rest chicks; half of the hens are mothers, each hen is assigned a rooster and each chick a mother. A rooster samples around its personal best with a Gaussian factor (1 + σ·N(0,1)); σ is 1 if it is fitter than a randomly chosen rival rooster, otherwise exp((f_rival − f_i)/(|f_i| + ε)).",
        "A hen moves from its personal best toward its rooster with weight c1 = exp((f_i − f_rooster)/(|f_i| + ε)) and toward another, better-ranked chicken with weight c2 = exp(f_other − f_i). A chick moves toward its mother with a factor FL in [0.5, 0.9]. Personal bests are updated greedily.",
        "The paper is paywalled; these rules follow the authors' MATLAB code (Xian-Bing Meng, revised 2015). The atlas caps c1 and c2 at 1, which leaves the code's behaviour unchanged when the hen is the worse of the pair."
      ],
      "equations": [
        {
          "label": "Rooster",
          "tex": "x_{i}^{t+1} = x_{i}^{t} \\left(1 + \\mathcal{N}(0, \\sigma^2)\\right), \\qquad \\sigma^2 = \\begin{cases} 1, & f_i \\le f_k \\\\ \\exp\\!\\left(\\frac{f_k - f_i}{\\lvert f_i \\rvert + \\varepsilon}\\right), & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "Hen",
          "tex": "x_{i}^{t+1} = x_{i}^{t} + c_1 r_1 \\left(x_{r_1}^{t} - x_{i}^{t}\\right) + c_2 r_2 \\left(x_{r_2}^{t} - x_{i}^{t}\\right), \\quad c_1 = e^{\\frac{f_i - f_{r_1}}{\\lvert f_i \\rvert + \\varepsilon}}, \\; c_2 = e^{f_{r_2} - f_i}"
        },
        {
          "label": "Chick",
          "tex": "x_{i}^{t+1} = x_{i}^{t} + FL \\left(x_{m}^{t} - x_{i}^{t}\\right), \\qquad FL \\in [0.5, 0.9]"
        }
      ],
      "variables": [
        {
          "sym": "G",
          "desc": "Generations between regroupings (10)"
        },
        {
          "sym": "r_1, r_2",
          "desc": "Hen's rooster and another better-ranked chicken"
        },
        {
          "sym": "m",
          "desc": "Chick's mother hen"
        },
        {
          "sym": "FL",
          "desc": "How closely a chick follows its mother"
        }
      ],
      "pseudocode": [
        "Initialise N chickens; evaluate",
        "for t = 1 to T do",
        "  if t mod G = 1: rank by fitness; assign roosters, hens, mothers and chicks",
        "  update roosters, hens and chicks with their own rules",
        "  evaluate; update personal and global bests",
        "return the global best"
      ],
      "operators": [
        "Multi-Population",
        "Gaussian Perturbation",
        "Elite Attraction",
        "Fitter-Pool Targeting"
      ],
      "strengths": [
        "Role-specific updates give a built-in mix of exploration (roosters) and exploitation (hens, chicks).",
        "Simple to implement; the regrouping keeps the hierarchy aligned with fitness."
      ],
      "failureModes": [
        "The rooster update multiplies the position by (1 + noise), so it searches relative to the origin; on problems whose optimum is far from zero this bias hurts badly.",
        "Weights computed from raw fitness values (c1, c2, σ) depend on the objective's scale and offset."
      ],
      "reportedBenchmarks": "The paper's experiments are not summarised here because only the authors' code, not the paper's full text, was available to the atlas; see the reference.",
      "reference": {
        "authors": "Xianbing Meng, Yu Liu, Xiaozhi Gao, Hengzhen Zhang",
        "title": "A New Bio-inspired Algorithm: Chicken Swarm Optimization",
        "journal": "Advances in Swarm Intelligence (ICSI 2014), Lecture Notes in Computer Science 8794",
        "year": 2014,
        "volume": "8794",
        "issue": "",
        "pages": "86–94",
        "doi": "10.1007/978-3-319-11857-4_10",
        "bibKey": "meng2014cso"
      }
    },
    {
      "id": "bsa",
      "acronym": "BSA",
      "name": "Bird Swarm Algorithm",
      "year": 2016,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Flocking songbirds (e.g. finches and sparrows)",
      "habitat": "Open fields and hedgerows where flocks forage",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Birds alternate foraging and vigilance, and every few generations fly off as producers or scroungers.",
      "summary": "BSA models three social behaviours of bird flocks. Each generation a bird either forages, moving toward its own and the flock's best positions, or keeps vigilance, moving toward the flock centre while competing with another bird; every FQ generations the flock flies to a new site and splits into producers, which search widely, and scroungers, which follow a producer.",
      "biologicalInspiration": [
        "Foraging birds trade off feeding against scanning for predators: an individual either eats or raises its head to watch, and birds near the centre of a flock are safer. When a flock moves to a new site, some birds find food themselves (producers) and others exploit what producers find (scroungers).",
        "In the algorithm these become three kinds of move — foraging, vigilance toward the flock centre, and a periodic flight in which the flock splits into producers and scroungers."
      ],
      "bioMapping": [
        {
          "bio": "Feeding",
          "phase": "Foraging",
          "math": "x + C·r·(p_i − x) + S·r·(g − x)"
        },
        {
          "bio": "Scanning for predators",
          "phase": "Vigilance",
          "math": "x + A1·r·(mean − x) + A2·r·(p_k − x)"
        },
        {
          "bio": "Flock moves to a new site",
          "phase": "Flight (every FQ)",
          "math": "Producers x·(1 + N(0,1)); scroungers x + FL·(x_producer − x)"
        }
      ],
      "algorithmDescription": [
        "In ordinary generations each bird forages with a probability drawn from [0.8, 1], moving toward the global best and its personal best with coefficients c1 = c2 = 1.5, and otherwise keeps vigilance: it moves toward the mean of the personal bests with a weight exp(−f_i/Σf · N) and toward or away from a random bird k with a weight depending on how their fitness compares.",
        "Every FQ = 10 generations the flock flies: in the authors' code the half of the population that contains the best bird becomes the producers, which move as x·(1 + N(0, 1)), and the other half scrounge by moving a fraction FL ∈ [0.5, 0.9] toward a random producer's personal best. Personal bests are updated greedily.",
        "The paper is paywalled; the rules follow the authors' MATLAB code (Xian-Bing Meng, 2015). Its vigilance weights assume positive fitness values, so the atlas computes them from personal-best fitness shifted to make the best 0."
      ],
      "equations": [
        {
          "label": "Foraging",
          "tex": "x_{i}^{t+1} = x_{i}^{t} + C\\, r_1 \\left(p_i - x_i^{t}\\right) + S\\, r_2 \\left(g - x_i^{t}\\right)"
        },
        {
          "label": "Vigilance",
          "tex": "x_{i}^{t+1} = x_{i}^{t} + A_1 r_1 \\left(\\bar{p} - x_i^{t}\\right) + A_2 r_2 \\left(p_k - x_i^{t}\\right), \\quad A_1 = a_1 e^{-\\frac{f_i}{\\Sigma f} N}, \\; A_2 = a_2 e^{\\left(\\frac{f_i - f_k}{\\lvert f_k - f_i \\rvert + \\varepsilon}\\right)\\frac{N f_k}{\\Sigma f}}"
        },
        {
          "label": "Flight: producers and scroungers",
          "tex": "x_{i}^{t+1} = x_i^{t}\\left(1 + \\mathcal{N}(0, 1)\\right), \\qquad x_{j}^{t+1} = x_j^{t} + FL \\left(p_{i} - x_j^{t}\\right)"
        }
      ],
      "variables": [
        {
          "sym": "C, S",
          "desc": "Cognitive and social coefficients (1.5)"
        },
        {
          "sym": "a_1, a_2",
          "desc": "Vigilance constants (1)"
        },
        {
          "sym": "FQ",
          "desc": "Generations between flights (10)"
        },
        {
          "sym": "FL",
          "desc": "Scrounger following factor in [0.5, 0.9]"
        }
      ],
      "pseudocode": [
        "Initialise N birds; evaluate",
        "for t = 1 to T do",
        "  if t mod FQ ≠ 0:",
        "    each bird forages (prob. in [0.8, 1]) or keeps vigilance",
        "  else:",
        "    split into producers and scroungers; producers search widely, scroungers follow",
        "  evaluate; update personal and global bests",
        "return the global best"
      ],
      "operators": [
        "Elite Attraction",
        "Centroid Guidance",
        "Multi-Population",
        "Gaussian Perturbation"
      ],
      "strengths": [
        "Several behaviours with different step characters in one population.",
        "Foraging is a PSO-like move without velocity, which converges quickly."
      ],
      "failureModes": [
        "The producer move multiplies the position by (1 + noise), so it is biased toward the origin and degrades on shifted problems.",
        "Vigilance weights depend on the raw scale and sign of the objective."
      ],
      "reportedBenchmarks": "The paper's experiments are not summarised here because only the authors' code, not the paper's full text, was available to the atlas; see the reference.",
      "reference": {
        "authors": "Xian-Bing Meng, X. Z. Gao, Lihua Lu, Yu Liu, Hengzhen Zhang",
        "title": "A new bio-inspired optimisation algorithm: Bird Swarm Algorithm",
        "journal": "Journal of Experimental & Theoretical Artificial Intelligence",
        "year": 2016,
        "volume": "28",
        "issue": "4",
        "pages": "673–687",
        "doi": "10.1080/0952813X.2015.1042530",
        "bibKey": "meng2016bsa"
      }
    },
    {
      "id": "bes",
      "acronym": "BES",
      "name": "Bald Eagle Search",
      "year": 2020,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Haliaeetus leucocephalus (bald eagle)",
      "habitat": "Lakes, rivers and coasts with large fish",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Select a hunting area, search it on a polar spiral, then swoop on the prey along a hyperbolic path.",
      "summary": "BES copies the three-stage fishing strategy of bald eagles. Eagles first select a space near the best location found so far, then search inside it by flying spiral paths around the flock centre, and finally swoop toward the best point. Each stage generates a new position for every eagle and keeps it only if it is better.",
      "biologicalInspiration": [
        "Bald eagles hunt fish by first choosing an area, often near where food was found before, then circling over it in a spiral to scan the water, and finally diving at the prey from a height.",
        "The algorithm turns these three stages — select space, search in space and swoop — into three successive update steps per iteration, using polar coordinates to produce the spiral paths."
      ],
      "bioMapping": [
        {
          "bio": "Choosing a hunting area",
          "phase": "Select space",
          "math": "P_best + α·r·(P_mean − P_i)"
        },
        {
          "bio": "Spiral scanning flight",
          "phase": "Search in space",
          "math": "P_i + y(i)(P_i − P_{i+1}) + x(i)(P_i − P_mean), polar spiral"
        },
        {
          "bio": "Diving at the prey",
          "phase": "Swoop",
          "math": "r·P_best + x₁(i)(P_i − c₁P_mean) + y₁(i)(P_i − c₂P_best)"
        }
      ],
      "algorithmDescription": [
        "Select space: every eagle proposes P_best + α·r·(P_mean − P_i) with α = 2 and r uniform per coordinate. Search in space: an eagle moves from its position along a spiral given by θ = aπ·rand and r(θ) = θ + R·rand (a = 10, R = 1.5), with x(i) = r sin θ and y(i) = r cos θ normalised by their maximum absolute values; the step combines the difference to the next eagle and the difference to the mean.",
        "Swoop: θ = aπ·e^{rand}, r = θ, x₁ = r sinh θ, y₁ = r cosh θ (normalised); the new position is rand·P_best + x₁(P_i − 2P_mean) + y₁(P_i − 2P_best). Every stage uses greedy replacement, so one iteration costs about 3N evaluations.",
        "The paper is paywalled; the rules and constants follow the authors' MATLAB code (Hassan Alsattar, 2021), in which α = 2 and c₁ = c₂ = 2 are fixed."
      ],
      "equations": [
        {
          "label": "Select space",
          "tex": "P_{\\text{new},i} = P_{\\text{best}} + \\alpha\\, r \\left(P_{\\text{mean}} - P_i\\right), \\qquad \\alpha = 2"
        },
        {
          "label": "Search in space",
          "tex": "P_{\\text{new},i} = P_i + y(i)\\left(P_i - P_{i+1}\\right) + x(i)\\left(P_i - P_{\\text{mean}}\\right), \\quad \\theta = a\\pi\\,\\text{rand}, \\; r = \\theta + R\\,\\text{rand}, \\; x = \\frac{r\\sin\\theta}{\\max\\lvert r\\sin\\theta \\rvert}, \\; y = \\frac{r\\cos\\theta}{\\max\\lvert r\\cos\\theta \\rvert}"
        },
        {
          "label": "Swoop",
          "tex": "P_{\\text{new},i} = \\text{rand}\\cdot P_{\\text{best}} + x_1(i)\\left(P_i - c_1 P_{\\text{mean}}\\right) + y_1(i)\\left(P_i - c_2 P_{\\text{best}}\\right), \\quad \\theta = a\\pi e^{\\text{rand}}, \\; x_1 \\propto \\theta\\sinh\\theta, \\; y_1 \\propto \\theta\\cosh\\theta"
        }
      ],
      "variables": [
        {
          "sym": "\\alpha",
          "desc": "Position-change control in the select stage (2)"
        },
        {
          "sym": "a, R",
          "desc": "Spiral shape and search-cycle parameters (10 and 1.5)"
        },
        {
          "sym": "c_1, c_2",
          "desc": "Swoop intensities toward the mean and the best (2)"
        },
        {
          "sym": "P_{mean}, P_{best}",
          "desc": "Mean position of the eagles and best position found"
        }
      ],
      "pseudocode": [
        "Initialise N eagles; evaluate",
        "for t = 1 to T do",
        "  select space: propose around P_best toward P_mean; keep if better",
        "  search in space: polar-spiral move; keep if better",
        "  swoop: hyperbolic move toward P_best; keep if better",
        "return P_best"
      ],
      "operators": [
        "Spiral Path",
        "Centroid Guidance",
        "Elite Attraction",
        "Greedy Selection"
      ],
      "strengths": [
        "Three complementary moves per iteration with greedy selection make steady progress.",
        "Spiral coordinates produce varied step directions without extra parameters."
      ],
      "failureModes": [
        "About three evaluations per eagle per iteration.",
        "After normalisation by the maximum, the swoop coefficients are close to zero for most eagles, so the swoop mostly samples rand·P_best, which is biased toward the origin."
      ],
      "reportedBenchmarks": "The paper's experiments are not summarised here because only the authors' code, not the paper's full text, was available to the atlas; see the reference.",
      "reference": {
        "authors": "H. A. Alsattar, A. A. Zaidan, B. B. Zaidan",
        "title": "Novel meta-heuristic bald eagle search optimisation algorithm",
        "journal": "Artificial Intelligence Review",
        "year": 2020,
        "volume": "53",
        "issue": "3",
        "pages": "2237–2264",
        "doi": "10.1007/s10462-019-09732-5",
        "bibKey": "alsattar2020bes"
      }
    },
    {
      "id": "mfbo",
      "acronym": "MFBO",
      "name": "Magnificent Frigatebird Optimization",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Fregata magnificens (magnificent frigatebird)",
      "habitat": "Tropical Atlantic and eastern Pacific coasts and open sea",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Frigatebirds rob better-fed birds in the air, then skim fish from the surface with ever finer strokes.",
      "summary": "MFBO is a two-phase, parameter-free population method. In the exploration phase each bird attacks a randomly chosen bird with a better objective value (kleptoparasitism); in the exploitation phase it makes a small move toward the best solution whose size shrinks as 1/t. Both moves are accepted greedily.",
      "biologicalInspiration": [
        "Magnificent frigatebirds cannot land on water and steal much of their food in flight, chasing boobies and tropicbirds until they drop or regurgitate their catch. They also take fish and squid from the sea surface without getting wet.",
        "The authors map the chase of a better-fed bird to a large move toward a random better solution, and the surface fishing to a small local step around the best solution."
      ],
      "bioMapping": [
        {
          "bio": "Chasing a bird that has food",
          "phase": "Exploration (kleptoparasitism)",
          "math": "x + (1 − 2r)(SS − I·x), SS ∈ {better birds}"
        },
        {
          "bio": "Skimming prey from the surface",
          "phase": "Exploitation",
          "math": "x + (1 − 2r)(best − x)/t"
        }
      ],
      "algorithmDescription": [
        "For each bird i the set CS_i of birds with a better objective value is formed and one of them, SS_i, is drawn at random. The candidate x + (1 − 2r)(SS_i − I·x), with r uniform in [0, 1] and I randomly 1 or 2, replaces the bird if it is no worse (Eqs. 4–6). The best bird, whose set is empty, uses the best solution itself.",
        "The second phase moves each bird by (1 − 2r)(best − x)/t, where t is the iteration counter, again with greedy acceptance (Eqs. 7–8). The page renders the division by t only as text, so it is taken from the paper's description of t as a control parameter that shrinks the step. MFBO shares its structure with Frilled Lizard Optimization and the Pufferfish Optimization Algorithm from the same group; it differs in the (1 − 2r) coefficient of the first phase and in moving toward the best rather than by a span-scaled random step in the second."
      ],
      "equations": [
        {
          "label": "Candidate prey set",
          "tex": "CS_i = \\{ X_k : F_k < F_i,\\; k \\in \\{1,\\dots,N\\} \\}"
        },
        {
          "label": "Phase 1 (exploration)",
          "tex": "x^{P1}_{i,j} = x_{i,j} + (1 - 2 r_{i,j}) \\left( SS_{i,j} - I_{i,j}\\, x_{i,j} \\right), \\qquad I_{i,j} \\in \\{1, 2\\}"
        },
        {
          "label": "Phase 2 (exploitation)",
          "tex": "x^{P2}_{i,j} = x_{i,j} + (1 - 2 r_{i,j}) \\, \\frac{\\text{best}_j - x_{i,j}}{t}"
        },
        {
          "label": "Greedy acceptance",
          "tex": "X_i \\leftarrow X^{P}_i \\;\\text{ if }\\; F^{P}_i \\le F_i"
        }
      ],
      "variables": [
        {
          "sym": "SS_i",
          "desc": "Randomly chosen bird from the better set CS_i"
        },
        {
          "sym": "I_{i,j}",
          "desc": "Random integer, 1 or 2"
        },
        {
          "sym": "r_{i,j}",
          "desc": "Uniform random number in [0, 1]"
        },
        {
          "sym": "t",
          "desc": "Iteration counter"
        }
      ],
      "pseudocode": [
        "Initialise N birds uniformly; evaluate",
        "for t = 1 … T do",
        "  for each bird i: pick SS_i from the better birds; phase-1 move; accept if no worse",
        "  phase-2 move toward the best scaled by 1/t; accept if no worse",
        "  update the best solution",
        "return the best solution"
      ],
      "operators": [
        "Fitter-Pool Targeting",
        "Elite Attraction",
        "Adaptive Decay Radius",
        "Greedy Selection"
      ],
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
      "reference": {
        "authors": "Tareq Hamadneh, Khalid Kaabneh, Ibraheem AbuFalahah, Gulnara Bektemyssova, Galymzhan Shaikemelev, Dauren Umutkulov, Sayan Omarov, Zeinab Monrazeri, Frank Werner, Mohammad Dehghani",
        "title": "Magnificent Frigatebird Optimization: A New Bio-Inspired Metaheuristic Approach for Solving Optimization Problems",
        "journal": "Computers, Materials & Continua",
        "year": 2024,
        "volume": "80",
        "issue": "2",
        "pages": "2721–2741",
        "doi": "10.32604/cmc.2024.054317",
        "bibKey": "hamadneh2024mfbo"
      }
    },
    {
      "id": "mgo",
      "acronym": "MGO",
      "name": "Moss Growth Optimization",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Plants & Pollination",
      "group": null,
      "species": "Mosses (Bryophyta)",
      "habitat": "Damp forest floors, rocks and bark",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Spores ride the prevailing wind; moss spreads sexually and by fragments; dried moss revives from its best state.",
      "summary": "MGO steers the population with a wind direction computed from the part of the population that lies on the far side of the best solution, then generates trials by spore dispersal along that wind and by dual propagation (copying parts of the best). Instead of greedy selection it uses cryptobiosis: every trial is recorded, and after ten records each moss restarts from the best state it has recorded.",
      "biologicalInspiration": [
        "Moss spores are carried by wind, and new plants grow where conditions suit them. Moss also reproduces sexually and vegetatively, by fragments that regrow.",
        "Many mosses survive drought in a state of cryptobiosis and resume growth when water returns. The authors use the wind for direction, the two kinds of reproduction for search moves, and cryptobiosis as a memory that replaces greedy selection."
      ],
      "bioMapping": [
        {
          "bio": "Prevailing wind",
          "phase": "Wind direction",
          "math": "D_wind = mean over the selected subgroup of (best − x)"
        },
        {
          "bio": "Spores carried by wind",
          "phase": "Spore dispersal search",
          "math": "x + step1 ⊙ D_wind (or step2 when rand ≤ d1)"
        },
        {
          "bio": "Sexual and vegetative spread",
          "phase": "Dual propagation search",
          "math": "one dimension from the best, or crossover with the best"
        },
        {
          "bio": "Revival after drought",
          "phase": "Cryptobiosis",
          "math": "after 10 records, x ← best recorded state"
        }
      ],
      "algorithmDescription": [
        "Each iteration starts by partitioning the population: for ⌊D/4⌋ randomly ordered dimensions (at least one), the individuals on the larger side of the best solution's coordinate are kept. The wind D_wind is the mean of (best − x) over the survivors, and their share α = |subgroup|/N sets the step2 magnitude through γ = 1/√(1 − α²).",
        "Spore dispersal adds step1 ⊙ D_wind with step1 = w(rand − 0.5)(1 − t/T), w = 2, or, with probability d1 = 0.2, the smaller step2. With probability 0.8 dual propagation follows: either one random dimension is set from the best solution plus a small step along the wind, or a random tenth of the dimensions are copied from the best.",
        "Trials do not replace the base population. Each is evaluated and recorded; after rec_num = 10 records (the base plus nine trial rounds) every moss restarts from its best recorded state. The paper's equations did not survive text extraction, so the update rules follow the MGO core as published in the authors' group's code (step and partition formulas annotated with the paper's equation numbers); the constants w = 2, d1 = 0.2, the 0.5 gate and rec_num = 10 match the paper's text."
      ],
      "equations": [
        {
          "label": "Wind direction",
          "tex": "D_{\\text{wind}} = \\frac{1}{|S|} \\sum_{x \\in S} \\left( x_{\\text{best}} - x \\right), \\qquad \\alpha = |S| / N"
        },
        {
          "label": "Spore dispersal",
          "tex": "x' = x + \\begin{cases} w\\,(\\mathbf{r} - 0.5)\\,E \\odot D_{\\text{wind}} & \\text{rand} > d_1 \\\\ 0.1\\,w\\,(\\mathbf{r} - 0.5)\\,E\\left(1 + \\tfrac{1}{2}\\left(1 + \\tanh \\tfrac{\\alpha}{\\gamma}\\right) E\\right) \\odot D_{\\text{wind}} & \\text{otherwise} \\end{cases}, \\quad E = 1 - \\tfrac{t}{T}"
        },
        {
          "label": "Dual propagation (with probability 0.8)",
          "tex": "x'_{k} = x_{\\text{best},k} + 0.1(\\text{rand} - 0.5)E\\, D_{\\text{wind},k} \\;\\;\\text{or}\\;\\; x' = (1 - \\mathbf{a}) \\odot x' + \\mathbf{a} \\odot x_{\\text{best}}"
        },
        {
          "label": "Cryptobiosis",
          "tex": "\\text{after } rec\\_num = 10 \\text{ records: } x_i \\leftarrow \\arg\\min_{r} f\\!\\left(x_i^{(r)}\\right)"
        }
      ],
      "variables": [
        {
          "sym": "S",
          "desc": "Subgroup left after the best-anchored partition"
        },
        {
          "sym": "w, d_1",
          "desc": "Step constant (2) and step-switch probability (0.2)"
        },
        {
          "sym": "\\mathbf{a}",
          "desc": "Binary mask, each entry 1 with probability 0.1"
        },
        {
          "sym": "rec\\_num",
          "desc": "Number of stored records before revival (10)"
        }
      ],
      "pseudocode": [
        "Initialise N mosses; evaluate; store them as the first record",
        "while FEs remain do",
        "  partition by the best; compute D_wind, step1, step2, step3 and the mask",
        "  for each moss: spore dispersal; with p = 0.8 dual propagation; clip; evaluate; record",
        "  if 10 records are stored: each moss restarts from its best record",
        "return the best solution"
      ],
      "operators": [
        "Elite Attraction",
        "Centroid Guidance",
        "Binomial Crossover Mask",
        "Dormancy Restart"
      ],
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
      "reference": {
        "authors": "Boli Zheng, Yi Chen, Chaofan Wang, Ali Asghar Heidari, Lei Liu, Huiling Chen",
        "title": "The moss growth optimization (MGO): concepts and performance",
        "journal": "Journal of Computational Design and Engineering",
        "year": 2024,
        "volume": "11",
        "issue": "5",
        "pages": "184–221",
        "doi": "10.1093/jcde/qwae080",
        "bibKey": "zheng2024mgo"
      }
    },
    {
      "id": "sbfo",
      "acronym": "SBFO",
      "name": "Sharpbelly Fish Optimization",
      "year": 2025,
      "status": "Original",
      "predecessorId": null,
      "family": "Marine & Aquatic Organisms",
      "group": null,
      "species": "Hemiculter leucisculus (sharpbelly)",
      "habitat": "Rivers, lakes and reservoirs of East Asia",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Shoaling sharpbellies dart toward food, gather where one has found it, scatter when it runs out and flee from disturbances.",
      "summary": "Sharpbelly Fish Optimization moves each fish by the sum of four velocity components: a fast swim toward the best solution whose speed rises as the fish's own objective worsens, a gathering pull toward the best, a random escape jolt with probability Pf, and a large dispersal jump once the best has not improved for Ts iterations. Positions are replaced unconditionally.",
      "biologicalInspiration": [
        "The sharpbelly is a small, fast surface-feeding cyprinid that forms loose shoals. Shoals converge where food is found, spread out to search when it is exhausted, and scatter at sudden disturbances.",
        "The authors turn these behaviours into four additive velocity terms."
      ],
      "bioMapping": [
        {
          "bio": "Fast swimming for food",
          "phase": "Swim",
          "math": "s_i·r ⊙ (best − x), s_i = 1 − f_i/(max f + ε)"
        },
        {
          "bio": "Gathering where food is found",
          "phase": "Gather",
          "math": "α·r ⊙ (best − x)"
        },
        {
          "bio": "Escape from disturbance",
          "phase": "Disturb",
          "math": "δ·N(0, 1) with probability P_f"
        },
        {
          "bio": "Dispersal when food runs out",
          "phase": "Disperse",
          "math": "0.2(ub − lb)(2r − 1) after T_s iterations without improvement"
        }
      ],
      "algorithmDescription": [
        "Each fish receives a velocity made of four terms and moves by it; the result is clipped to the bounds and replaces the old position without a greedy test (Eqs. 3–10). The swim speed s_i = 1 − f_i/(max_j f_j + ε) makes fish far below the worst move faster toward the best.",
        "After all fish have moved and been evaluated, the best is updated and a single stagnation counter is reset or incremented. The paper's parameter table is an image; the values α = 0.3, δ = 0.05(ub − lb), P_f = 0.4, T_s = 5 and a dispersal radius of 0.2(ub − lb) are taken from the authors' code (github.com/DYHuestc/SFO-project), which the atlas follows."
      ],
      "equations": [
        {
          "label": "Velocity",
          "tex": "V_i = s_i\\, \\mathbf{r}_1 \\odot (X_{\\text{best}} - X_i) + \\alpha\\, \\mathbf{r}_2 \\odot (X_{\\text{best}} - X_i) + \\mathbb{1}[r < P_f]\\, \\delta\\, \\mathcal{N}(0, I) + \\mathbb{1}[c \\ge T_s]\\, \\gamma (2\\mathbf{r}_3 - 1)(ub - lb)"
        },
        {
          "label": "Swim speed",
          "tex": "s_i = 1 - \\frac{f(X_i)}{\\max_j f(X_j) + \\varepsilon}"
        },
        {
          "label": "Position",
          "tex": "X_i \\leftarrow \\min\\!\\left(\\max(X_i + V_i,\\, lb),\\, ub\\right)"
        }
      ],
      "variables": [
        {
          "sym": "\\alpha",
          "desc": "Gathering weight (0.3)"
        },
        {
          "sym": "\\delta, P_f",
          "desc": "Disturbance magnitude 0.05(ub − lb) and probability 0.4"
        },
        {
          "sym": "\\gamma, T_s",
          "desc": "Dispersal radius 0.2 and stagnation threshold 5 iterations"
        },
        {
          "sym": "c",
          "desc": "Iterations since the best last improved"
        }
      ],
      "pseudocode": [
        "Initialise N fish; evaluate; set the best; c ← 0",
        "for t = 1 … T do",
        "  for each fish: build the four-term velocity; move; clip",
        "  evaluate all fish; if the best improved then c ← 0 else c ← c + 1",
        "return the best solution"
      ],
      "operators": [
        "Elite Attraction",
        "Gaussian Perturbation",
        "Regeneration Restart"
      ],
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
      "reference": {
        "authors": "Jian Liu, Rong Wang, Yonghong Deng, Xiaona Huang, Zhibin Li",
        "title": "Sharpbelly Fish Optimization Algorithm: A Bio-Inspired Metaheuristic for Complex Engineering",
        "journal": "Biomimetics",
        "year": 2025,
        "volume": "10",
        "issue": "7",
        "pages": "445",
        "doi": "10.3390/biomimetics10070445",
        "bibKey": "liu2025sbfo"
      }
    },
    {
      "id": "gbfio",
      "acronym": "GBFIO",
      "name": "Grizzly Bear Fat Increase Optimizer",
      "year": 2025,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "group": null,
      "species": "Ursus arctos horribilis (grizzly bear)",
      "habitat": "Forests, alpine meadows and salmon rivers of western North America",
      "simSupported": true,
      "complexity": "O(N · D · T · (2 + F))",
      "tagline": "Before hibernation a grizzly forages on five food sources, hunts and guards its cubs, and fishes for salmon.",
      "summary": "GBFIO runs three greedy phases per bear and iteration: a searching phase that pulls the bear toward the five best solutions with steeply decreasing random weights; a hunting phase against the best (with probability 0.7) or a cub-protection phase against the best of three random bears; and a fishing phase of 25 small multiplicative steps.",
      "biologicalInspiration": [
        "Grizzly bears gain a large share of their body mass in late summer and autumn, eating fish, honey, shellfish, carrion and plants, hunting larger prey and defending cubs against predators such as coyotes.",
        "The authors rank the five best solutions as the five food sources, model hunting and cub care as moves relative to the best and to a 'coyote', and model salmon fishing as repeated small perturbations."
      ],
      "bioMapping": [
        {
          "bio": "Five food sources",
          "phase": "Searching",
          "math": "x + Σ r_k(L_k − x), k = 1…5"
        },
        {
          "bio": "Hunting prey",
          "phase": "Hunting (β ≤ 0.7)",
          "math": "x − A(2r₁x − r₂·best), A = α(2r − 1)"
        },
        {
          "bio": "Protecting cubs from a coyote",
          "phase": "Care",
          "math": "x − B(2r·cub₁ − r·coyote) − B(2r·cub₂ − r·coyote)"
        },
        {
          "bio": "Salmon fishing",
          "phase": "Fishing",
          "math": "25 × x ← (1 + η γ cos 2πr) x"
        }
      ],
      "algorithmDescription": [
        "In the searching phase the five best bears act as fish, honey, shellfish, corpse and plants. The candidate x + Σ_k r_k(L_k − x) uses r1 = 2·rand·rand, r2 = rand·rand, r3 = rand²·rand, r4 = rand⁴·rand and r5 = rand⁸·rand, so better sources pull harder on average (Eqs. 1–11).",
        "With probability 0.7 the bear hunts the best solution: ΔX = 2r1·x − r2·best and x − A·ΔX with A = α(2r − 1), α falling linearly from 2.5 to 0. Otherwise it protects its cubs: of three random bears the best is the coyote and the other two are cubs, and x − B(2r·cub1 − r·coyote) − B(2r·cub2 − r·coyote) with B = ρ(2r − 1), ρ falling from 1.25 to 0 (Eqs. 12–18).",
        "Finally the bear fishes 25 times, each attempt x ← (1 + F)x with F = η·γ·cos(2πr), η = 0.3 and γ falling from 1 to 0, accepted greedily (Eqs. 19–21). Every phase is greedy and the paper's code clips candidates to the bounds. The paper is inconsistent in places (the 0.7 threshold appears as 0.75 in its code, and the parameter list in Section 3.2 swaps η and ρ); the atlas follows the equations of Section 2."
      ],
      "equations": [
        {
          "label": "Searching",
          "tex": "X' = X + \\sum_{k=1}^{5} r_k \\left( L_k - X \\right), \\quad r_1 = 2 r r,\\; r_2 = r r,\\; r_3 = r^2 r,\\; r_4 = r^4 r,\\; r_5 = r^8 r"
        },
        {
          "label": "Hunting",
          "tex": "\\Delta X = 2 r_1 X - r_2 X_{\\text{best}}, \\qquad X' = X - A\\, \\Delta X, \\qquad A = \\alpha (2 r_3 - 1),\\; \\alpha: 2.5 \\to 0"
        },
        {
          "label": "Cub care",
          "tex": "X' = X - B\\,(2 r_4 X_{c1} - r_5 X_{\\text{coy}}) - B\\,(2 r_6 X_{c2} - r_7 X_{\\text{coy}}), \\qquad B = \\rho (2 r_8 - 1),\\; \\rho: 1.25 \\to 0"
        },
        {
          "label": "Fishing (25 attempts)",
          "tex": "X^{(f)} = (1 + F)\\, X^{(f-1)}, \\qquad F = \\eta\\, \\gamma \\cos(2\\pi r), \\; \\eta = 0.3,\\; \\gamma: 1 \\to 0"
        }
      ],
      "variables": [
        {
          "sym": "L_1 \\dots L_5",
          "desc": "The five best bears (fish, honey, shell, corpse, plants)"
        },
        {
          "sym": "X_{\\text{coy}}, X_{c1}, X_{c2}",
          "desc": "Best and the other two of three random bears"
        },
        {
          "sym": "\\beta",
          "desc": "Uniform draw choosing hunting (β ≤ 0.7) or care"
        },
        {
          "sym": "\\alpha, \\rho, \\gamma",
          "desc": "Linearly decreasing coefficients (2.5, 1.25, 1 → 0)"
        }
      ],
      "pseudocode": [
        "Initialise N bears; evaluate",
        "for t = 1 … T do",
        "  for each bear: searching move toward the five best (greedy)",
        "    hunting (β ≤ 0.7) or cub-care move (greedy)",
        "    25 fishing steps x ← (1 + F)x, each greedy",
        "return the best solution"
      ],
      "operators": [
        "Elite Attraction",
        "Multi-Population",
        "Adaptive Decay Radius",
        "Greedy Selection"
      ],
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
      "reference": {
        "authors": "Moslem Dehghani, Mokhtar Aly, Jose Rodriguez, Ehsan Sheybani, Giti Javidi",
        "title": "A Novel Nature-Inspired Optimization Algorithm: Grizzly Bear Fat Increase Optimizer",
        "journal": "Biomimetics",
        "year": 2025,
        "volume": "10",
        "issue": "6",
        "pages": "379",
        "doi": "10.3390/biomimetics10060379",
        "bibKey": "dehghani2025gbfio"
      }
    },
    {
      "id": "ssmo",
      "acronym": "SSMO",
      "name": "Sooty Shearwater Migration Optimizer",
      "year": 2026,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Ardenna grisea (sooty shearwater)",
      "habitat": "Southern-hemisphere breeding islands and a figure-of-eight Pacific migration route",
      "simSupported": true,
      "complexity": "O(N · (D·L + log N) · T)",
      "tagline": "Shearwaters migrate in groups guided by experienced birds, ride the wind, remember good sites and forage harder where food is poor.",
      "summary": "SSMO ranks the flock into elites, a main group and weak birds each iteration. A bird moves by a blend of elite guidance (weighted unit directions toward the elites) and molting memory (a pull toward the best ever found), shifting from the first to the second as μ = 1 − (t/T)² falls, plus a wind term from two other birds. A masked Gaussian foraging perturbation, larger for birds worse than the median, follows, and the candidate replaces the bird only if strictly better.",
      "biologicalInspiration": [
        "Sooty shearwaters make one of the longest migrations of any animal, a figure-of-eight loop around the Pacific, using winds and following experienced birds. They moult during the non-breeding season and forage intensively in productive waters.",
        "The authors use the experienced birds as elite guides, the wind as a differential vector between flock members, moult as a memory of the best site, and foraging as a local perturbation whose intensity depends on how well a bird is doing."
      ],
      "bioMapping": [
        {
          "bio": "Following experienced birds",
          "phase": "Elite guidance",
          "math": "E = γ Σ_k e^{−k/L} (S_k − S)/‖S_k − S‖"
        },
        {
          "bio": "Riding the wind",
          "phase": "Wind-driven migration",
          "math": "W = η (S_{r2} − S_{r3}), η ~ N(0.5, 0.1²)"
        },
        {
          "bio": "Moult and site memory",
          "phase": "Molting memory",
          "math": "G = ψ (S_best − S)"
        },
        {
          "bio": "Intensive foraging",
          "phase": "Adaptive foraging",
          "math": "masked Gaussian, stronger above the median"
        }
      ],
      "algorithmDescription": [
        "The flock is sorted; the L = max(2, round(0.15N)) best are elites and the first M = max(5, round(0.6N)) form the elite-plus-main pool (Eqs. 3–4). Elite guidance sums the unit vectors from the bird to each elite, weighted by e^{−k/L}, and scales the sum by γ ∈ [0.6, 1.4] (Eqs. 5–7). Wind is η(S_r2 − S_r3) with r2 from the pool and r3 from the whole flock (Eqs. 8–10). Molting memory is ψ(S_best − S) with ψ ∈ [0.8, 1.4] (Eqs. 11–12).",
        "The migration candidate is S + μE + (1 − μ)G + W with μ = 1 − (t/T)² (Eqs. 13–14). Foraging then adds c(ub − lb)ξ on a random mask of dimensions: birds above the median use mask probability 0.35q and scale 0.03q, the others 0.12q and 0.005q, with q = 0.8 (Eqs. 15–17). The candidate is clipped and replaces the bird only if strictly better (Eqs. 19–20)."
      ],
      "equations": [
        {
          "label": "Elite guidance",
          "tex": "E_i = \\gamma_i \\sum_{k=1}^{L} e^{-k/L}\\, \\frac{S_k - S_i}{\\lVert S_k - S_i \\rVert + \\varepsilon}, \\qquad \\gamma_i \\in [0.6, 1.4]"
        },
        {
          "label": "Wind and molting memory",
          "tex": "W_i = \\eta_i\\,(S_{r_2} - S_{r_3}),\\; \\eta_i \\sim \\mathcal{N}(0.5, 0.1^2); \\qquad G_i = \\psi_i\\,(S_{\\text{best}} - S_i),\\; \\psi_i \\in [0.8, 1.4]"
        },
        {
          "label": "Migration",
          "tex": "\\tilde{S}_i = S_i + \\mu E_i + (1 - \\mu) G_i + W_i, \\qquad \\mu = 1 - (t / T_{\\max})^2"
        },
        {
          "label": "Adaptive foraging",
          "tex": "\\hat{S}_i = \\tilde{S}_i + c\\,(ub - lb) \\odot m_i \\odot \\xi_i, \\quad (p, c) = \\begin{cases} (0.35q,\\, 0.03q) & f(S_i) > \\text{median} \\\\ (0.12q,\\, 0.005q) & \\text{otherwise} \\end{cases}"
        }
      ],
      "variables": [
        {
          "sym": "L, M",
          "desc": "Elite count max(2, round(0.15N)) and pool size max(5, round(0.6N))"
        },
        {
          "sym": "\\mu",
          "desc": "Guidance-to-memory blend, 1 − (t/T)²"
        },
        {
          "sym": "m_i",
          "desc": "Binary mask, each dimension selected with probability p"
        },
        {
          "sym": "q",
          "desc": "Foraging intensity (0.8)"
        }
      ],
      "pseudocode": [
        "Initialise N birds; evaluate; S_best ← best",
        "for t = 1 … T do",
        "  sort; define elites (L) and the pool (M); compute the median objective",
        "  for each bird: E, W, G; migration candidate; masked Gaussian foraging; clip",
        "  replace the bird if strictly better; update S_best",
        "return S_best"
      ],
      "operators": [
        "Elite Attraction",
        "Differential Vector",
        "Binomial Crossover Mask",
        "Rank-Ordered Neighbors",
        "Greedy Selection"
      ],
      "strengths": [
        "Unit-direction elite guidance is insensitive to how far away the elites are.",
        "The median split adapts the local perturbation to each bird's standing."
      ],
      "failureModes": [
        "Elite guidance has a fixed length of up to about γΣe^{−k/L} regardless of the problem's scale, so the step is large on small domains and small on large ones.",
        "The wind term is not damped by μ and keeps a differential step to the end."
      ],
      "reportedBenchmarks": "The paper evaluates SSMO with N = 30 on CEC 2017 at D = 30, 50 and 100 (10,000 × D evaluations, 30 runs) and CEC 2022 at D = 10 and 20 against eleven algorithms, on photovoltaic parameter identification and on engineering design problems with 15,000 evaluations.",
      "reference": {
        "authors": "Xiaohan Lin, Xiangkun Song, Jian Zhao",
        "title": "Sooty Shearwater Migration Optimizer: A Novel Metaheuristic Algorithm for Engineering Optimization and Photovoltaic Parameter Identification",
        "journal": "Biomimetics",
        "year": 2026,
        "volume": "11",
        "issue": "10",
        "pages": "751",
        "doi": "10.3390/biomimetics11100751",
        "bibKey": "lin2026ssmo"
      }
    },
    {
      "id": "pwo",
      "acronym": "PWO",
      "name": "Painted Wolf Optimization",
      "year": 2026,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "group": null,
      "species": "Lycaon pictus (African wild dog, painted wolf)",
      "habitat": "Savanna and open woodland of sub-Saharan Africa",
      "simSupported": true,
      "complexity": "O(N · D² · T)",
      "tagline": "Before a hunt the pack holds a sneezing rally; once enough wolves vote, they set off together toward the leader's prey.",
      "summary": "PWO lets the whole pack decide each iteration whether to explore or exploit through a voting rally: every wolf whose cost is close enough to the alpha's adds a fixed vote, and the total is compared with a random threshold. Exploring wolves jump relative to a random wolf or to the alpha and the pack mean; exploiting wolves close in on the alpha dimension by dimension. Moves are unconditional.",
      "biologicalInspiration": [
        "African wild dogs hold a social rally before hunting, and field studies have found that the pack leaves to hunt only after enough members have 'sneezed'; dominant animals need fewer sneezes to start a hunt than subordinates.",
        "PWO turns this quorum into a pack-wide switch: votes from wolves near the alpha accumulate into a rally strength, which decides the phase of the whole pack in that iteration."
      ],
      "bioMapping": [
        {
          "bio": "Sneeze vote",
          "phase": "Voting rally",
          "math": "rally += 0.04 if cost_i − AI·cost_α ≤ cost_α"
        },
        {
          "bio": "Quorum to start a hunt",
          "phase": "Phase switch",
          "math": "explore if rally < round(a·E0/AI + r)"
        },
        {
          "bio": "Searching the range",
          "phase": "Exploration",
          "math": "random-wolf jump or (alpha − mean) − rally·|alpha − x|"
        },
        {
          "bio": "Closing on the prey",
          "phase": "Exploitation",
          "math": "x_j ← α_j − (rally + a·A1·AI)|α_j − x_j|"
        }
      ],
      "algorithmDescription": [
        "With a falling linearly from 2 to 0, the alpha influence is AI = |0.04/a|. Each non-alpha wolf with cost − AI·cost_α ≤ cost_α adds 0.04 to the rally strength, and the threshold is round(a·E0/AI + r) with E0 = 2r − r′ (Eqs. 1–3). Because the threshold scales as a², the pack explores early and exploits late.",
        "When exploring, each wolf loops over the dimensions and, with probability 0.5 per dimension, either sets its whole position to the scalar X_rand,j − A1·|(2·AI·r1 + r2)X_rand,j − x_j| (Eqs. 4–5) or to (alpha − mean) − rally·|alpha − x| (Eq. 6). The paper's Eq. 5 writes a vector update from one scalar, and the author's code does exactly that, so the atlas follows it: every coordinate receives the same value. When exploiting, each coordinate moves to α_j − A2·|α_j − x_j| with A2 = rally + a·A1·AI (Eqs. 7–9).",
        "Positions are evaluated at the start of each iteration and only the alpha is kept greedily. The code divides by a, which is zero in the last iteration; the atlas floors a at 1e-12."
      ],
      "equations": [
        {
          "label": "Alpha influence and rally",
          "tex": "AI = \\left|\\frac{0.04}{a}\\right|, \\qquad \\text{rally} = \\sum_{i \\ne \\alpha} 0.04\\; \\mathbb{1}\\!\\left[f_i - AI\\, f_\\alpha \\le f_\\alpha\\right], \\qquad a = 2\\left(1 - \\tfrac{t}{T}\\right)"
        },
        {
          "label": "Threshold",
          "tex": "\\theta = \\operatorname{round}\\!\\left( \\frac{a\\,(2 r_3 - r_4)}{AI} + r_4 \\right), \\qquad \\text{explore if rally} < \\theta"
        },
        {
          "label": "Exploration",
          "tex": "X_i \\leftarrow X_{\\text{rand},j} - A_1 \\left| (2\\,AI\\, r_1 + r_2)\\, X_{\\text{rand},j} - x_{i,j} \\right| \\;\\;\\text{or}\\;\\; X_i \\leftarrow (X_\\alpha - \\bar X) - \\text{rally}\\, |X_\\alpha - X_i|"
        },
        {
          "label": "Exploitation",
          "tex": "x_{i,j} \\leftarrow X_{\\alpha,j} - \\left(\\text{rally} + a A_1 AI\\right) |X_{\\alpha,j} - x_{i,j}|, \\qquad A_1 = 2 a r_1 - a"
        }
      ],
      "variables": [
        {
          "sym": "AI",
          "desc": "Alpha influence |0.04/a|"
        },
        {
          "sym": "\\text{rally}",
          "desc": "Accumulated votes (0.04 per voting wolf)"
        },
        {
          "sym": "\\theta",
          "desc": "Random rally threshold"
        },
        {
          "sym": "a",
          "desc": "Control parameter, 2 → 0"
        }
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
      "operators": [
        "Elite Attraction",
        "Centroid Guidance",
        "Risk-Gated Switching"
      ],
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
      "reference": {
        "authors": "Saeid Sheikhi",
        "title": "Painted Wolf Optimization: A Novel Nature-Inspired Metaheuristic Algorithm for Real-World Optimization Problems",
        "journal": "Computers, Materials & Continua",
        "year": 2026,
        "volume": "87",
        "issue": "2",
        "pages": "7",
        "doi": "10.32604/cmc.2026.077788",
        "bibKey": "sheikhi2026pwo"
      }
    },
    {
      "id": "spo",
      "acronym": "SPO",
      "name": "Sunn Pest Optimization",
      "year": 2026,
      "status": "Original",
      "predecessorId": null,
      "family": "Insects & Arachnids",
      "group": "True bug",
      "species": "Eurygaster integriceps (sunn pest) and its natural enemies",
      "habitat": "Wheat fields and mountain overwintering sites of West and Central Asia",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Sunn pests migrate on the wind, settle into fields, and are culled by ground beetles, a fungus and egg parasitoids when they stagnate.",
      "summary": "SPO alternates a wind-driven migration (Lévy-scaled moves relative to the best for the first 40 % of the run, then differential moves) with three escalating natural-enemy operators triggered by a stagnation counter: the Carabid operator re-seeds part of the above-average population, the Beauveria operator re-draws the coordinates farthest from the best around it, and the Parasitoid operator re-seeds 30 % of the non-elite population and resets the counter.",
      "biologicalInspiration": [
        "The sunn pest is a major wheat pest that migrates between mountain overwintering sites and lowland fields, carried partly by wind. Its populations are kept in check by predatory carabid beetles, the entomopathogenic fungus Beauveria bassiana and egg parasitoids.",
        "The author uses migration for the main search and the three natural enemies as stagnation-triggered diversification operators of increasing strength."
      ],
      "bioMapping": [
        {
          "bio": "Wind-assisted migration",
          "phase": "Lévy migration (t < 0.4T)",
          "math": "x + 0.01·L(β) ⊙ (x − best) + 0.3w·r ⊙ (best − x)"
        },
        {
          "bio": "Settling and spreading in fields",
          "phase": "Differential migration",
          "math": "x + 1.5w·r ⊙ (best − x) + 0.5·r ⊙ (x_r1 − x_r2)"
        },
        {
          "bio": "Carabid predation",
          "phase": "stag ≥ 8",
          "math": "re-seed ⌈0.2|W|⌉ above-mean members"
        },
        {
          "bio": "Beauveria infection",
          "phase": "stag ≥ 16",
          "math": "⌈0.3D⌉ farthest coordinates ← best + N(0, (0.01·range)²), greedy"
        },
        {
          "bio": "Egg parasitoids",
          "phase": "stag ≥ 24",
          "math": "re-seed ⌊0.3(N − 1)⌋ non-elite members"
        }
      ],
      "algorithmDescription": [
        "The wind coefficient w falls linearly from 0.9 to 0.2 (Eq. 2). For t < 0.4T every individual takes a Lévy migration step (Mantegna, β = 1.5, scale 0.01) relative to the best plus a wind-weighted pull toward it (Eq. 3); afterwards it takes a differential migration step with α1 = 1.5w and α2 = 0.5 (Eq. 6). Migration replaces positions without a greedy test.",
        "A stagnation counter increases whenever the best fails to improve by 1e-10 (Eq. 7), and is raised to 24 if the population variance around its centroid falls below 1e-4 of its initial value (Eqs. 8–9). The Carabid (≥ 8), Beauveria (≥ 16) and Parasitoid (≥ 24) operators then fire every iteration while the counter stays above their thresholds (Eqs. 10–17); Parasitoid resets it. Finally the worst 10 % are replaced by copies of the best (Eq. 18).",
        "Where the paper is ambiguous the atlas takes the reading closest to the text: the Carabid operator re-seeds the worst members of the above-mean set W, the Beauveria noise uses 0.01·range as a standard deviation, and its dimension count uses the ceiling of Eq. 12."
      ],
      "equations": [
        {
          "label": "Wind coefficient",
          "tex": "w(t) = w_{\\max} - \\frac{t}{T}\\,(w_{\\max} - w_{\\min}), \\qquad w_{\\max} = 0.9,\\; w_{\\min} = 0.2"
        },
        {
          "label": "Lévy migration (t < 0.4T)",
          "tex": "X_i \\leftarrow X_i + 0.01\\, L(\\beta) \\odot (X_i - X_{\\text{best}}) + 0.3\\, w\\, \\mathbf{r}_1 \\odot (X_{\\text{best}} - X_i)"
        },
        {
          "label": "Differential migration",
          "tex": "X_i \\leftarrow X_i + 1.5\\, w\\, \\mathbf{r}_1 \\odot (X_{\\text{best}} - X_i) + 0.5\\, \\mathbf{r}_2 \\odot (X_{r_1} - X_{r_2})"
        },
        {
          "label": "Beauveria operator",
          "tex": "\\hat x_{i,d} = x_{\\text{best},d} + \\mathcal{N}\\!\\left(0, (0.01\\,(ub_d - lb_d))^2\\right), \\quad d \\in J_i = \\operatorname{top}_{\\lceil 0.3D \\rceil} |x_{i,d} - x_{\\text{best},d}|"
        }
      ],
      "variables": [
        {
          "sym": "w",
          "desc": "Wind coefficient, 0.9 → 0.2"
        },
        {
          "sym": "L(\\beta)",
          "desc": "Mantegna Lévy step, β = 1.5"
        },
        {
          "sym": "stag",
          "desc": "Iterations without improvement (thresholds 8, 16, 24)"
        },
        {
          "sym": "W",
          "desc": "Members with above-mean fitness"
        }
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
      "operators": [
        "Lévy Flight",
        "Elite Attraction",
        "Differential Vector",
        "Regeneration Restart",
        "Coordinate Subspace Sampling"
      ],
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
      "reference": {
        "authors": "Samet Diri",
        "title": "Sunn Pest Optimization (SPO): A Phase-Differentiated Bio-Inspired Metaheuristic for Global Optimization with Application to Precision Agriculture Monitoring Networks",
        "journal": "Biomimetics",
        "year": 2026,
        "volume": "11",
        "issue": "9",
        "pages": "676",
        "doi": "10.3390/biomimetics11090676",
        "bibKey": "diri2026spo"
      }
    },
    {
      "id": "ccmgo",
      "acronym": "CCMGO",
      "name": "Crisscross Moss Growth Optimization",
      "year": 2025,
      "status": "Enhanced Variant",
      "predecessorId": "mgo",
      "family": "Plants & Pollination",
      "group": null,
      "species": "Mosses (Bryophyta)",
      "habitat": "Damp forest floors, rocks and bark",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "MGO with a crisscross pass: mosses swap material pairwise and blend two of their own dimensions.",
      "summary": "CCMGO keeps MGO's wind direction, spore dispersal, dual propagation and cryptobiosis, lets the number of partition divisions grow with the evaluation count, and adds a crisscross pass after each MGO iteration: horizontal crossover between random pairs and vertical crossover between two dimensions of the same individual, both accepted greedily.",
      "biologicalInspiration": [
        "As in MGO, the moss metaphor covers spore dispersal, sexual and vegetative propagation and survival by cryptobiosis.",
        "The added crisscross search comes from the crisscross optimization algorithm (Meng et al., 2014) and is not tied to moss biology."
      ],
      "bioMapping": [
        {
          "bio": "Moss growth (as MGO)",
          "phase": "MGO iteration",
          "math": "wind, spores, dual propagation, cryptobiosis"
        },
        {
          "bio": "Exchange between neighbouring cushions",
          "phase": "Horizontal crossover",
          "math": "H_i = r x_i + (1 − r) x_k + c (x_i − x_k), c ∈ [−1, 1]"
        },
        {
          "bio": "Internal recombination",
          "phase": "Vertical crossover",
          "math": "x_{j1} ← r x_{j1} + (1 − r) x_{j2}"
        }
      ],
      "algorithmDescription": [
        "The MGO update is unchanged except that the number of partition divisions is (FEs/MaxFEs + 1)·D/4 instead of D/4 (Eq. 15), so later iterations use more dimensions to select the wind subgroup.",
        "After each MGO iteration the population is paired at random; each pair produces two horizontal offspring per Eqs. 12–13, each kept if it beats its own parent. Each individual then blends two random dimensions (Eq. 14), again greedily. The paper does not say how pairs are formed or which slot the vertical offspring replaces; the atlas follows the original crisscross optimizer (random pairing, the first dimension replaced) and applies the pass to MGO's base population, writing any gain into the current record so that cryptobiosis keeps it."
      ],
      "equations": [
        {
          "label": "Growing division count",
          "tex": "\\text{divide\\_num} = \\left(\\frac{FEs}{MaxFEs} + 1\\right) \\frac{D}{4}"
        },
        {
          "label": "Horizontal crossover",
          "tex": "H_{i,j} = r_1 x_{i,j} + (1 - r_1) x_{k,j} + c_1 (x_{i,j} - x_{k,j}), \\quad H_{k,j} = r_2 x_{k,j} + (1 - r_2) x_{i,j} + c_2 (x_{k,j} - x_{i,j})"
        },
        {
          "label": "Vertical crossover",
          "tex": "V_{i,j_1} = r_3\\, x_{i,j_1} + (1 - r_3)\\, x_{i,j_2}"
        }
      ],
      "variables": [
        {
          "sym": "r_1, r_2, r_3",
          "desc": "Uniform in [0, 1]"
        },
        {
          "sym": "c_1, c_2",
          "desc": "Uniform in [−1, 1]"
        },
        {
          "sym": "j_1, j_2",
          "desc": "Two distinct random dimensions"
        }
      ],
      "pseudocode": [
        "Initialise as MGO",
        "while FEs remain do",
        "  one MGO iteration with divide_num = (FEs/MaxFEs + 1)·D/4",
        "  horizontal crossover over random pairs (greedy)",
        "  vertical crossover for every individual (greedy)",
        "return the best"
      ],
      "operators": [
        "Elite Attraction",
        "Centroid Guidance",
        "Arithmetic Crossover",
        "Dormancy Restart",
        "Greedy Selection"
      ],
      "strengths": [
        "Horizontal crossover with c ∈ [−1, 1] extrapolates beyond the pair, which helps on unimodal and ill-conditioned problems.",
        "Greedy crisscross steps give MGO the monotone progress it otherwise lacks between revivals."
      ],
      "failureModes": [
        "The crisscross pass costs about 2N evaluations per iteration, tripling MGO's cost per iteration.",
        "Vertical crossover blends coordinates of different variables, which helps only when the optimum has similar values across dimensions."
      ],
      "reportedBenchmarks": "The paper compares CCMGO with MGO and other algorithms on CEC 2017 (29 functions, D = 30, N = 30, 300,000 evaluations, 30 runs) and applies it to reservoir production optimization.",
      "reference": {
        "authors": "Tong Yue, Tao Li",
        "title": "Crisscross Moss Growth Optimization: An Enhanced Bio-Inspired Algorithm for Global Production and Optimization",
        "journal": "Biomimetics",
        "year": 2025,
        "volume": "10",
        "issue": "1",
        "pages": "32",
        "doi": "10.3390/biomimetics10010032",
        "bibKey": "yue2025ccmgo"
      }
    },
    {
      "id": "clpo",
      "acronym": "CL-PO",
      "name": "Comprehensive-Learning Parrot Optimizer",
      "year": 2026,
      "status": "Enhanced Variant",
      "predecessorId": "parrot",
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Pyrrhura molinae (green-cheeked parakeet), as in PO",
      "habitat": "Dry forests and woodland of central South America",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Parakeets that stop improving learn dimension by dimension from the best memories of their flock-mates.",
      "summary": "CL-PO keeps the four Parrot Optimizer behaviours for parrots that are still improving, and sends any parrot whose personal best has not improved for two iterations to a comprehensive-learning step: for each dimension it copies, with a rank-dependent probability, the better of two random peers' personal bests, and moves a random fraction of the way toward that exemplar.",
      "biologicalInspiration": [
        "Parrots learn foraging and vocal behaviour socially from flock-mates.",
        "The learning strategy itself comes from comprehensive-learning PSO (Liang et al., 2006), where each dimension of a particle can learn from a different peer's personal best."
      ],
      "bioMapping": [
        {
          "bio": "Foraging, staying, communicating, fear of strangers",
          "phase": "PO behaviours (not stagnant)",
          "math": "unchanged PO updates"
        },
        {
          "bio": "Learning from flock-mates",
          "phase": "Comprehensive learning (sc ≥ 2)",
          "math": "x_j ← x_j + r(pbest_{f(j),j} − x_j)"
        }
      ],
      "algorithmDescription": [
        "Every parrot keeps a personal best and a counter sc of iterations without improving it. A parrot with sc < 2 runs one of the four PO behaviours chosen at random, exactly as in PO. A parrot with sc ≥ 2 builds an exemplar: for each dimension, with probability P_c = 0.5·(e^{10(i−1)/N} − 1)/(e^{10} − 1), it takes that coordinate from the better of two random peers' personal bests, otherwise from its own; if no dimension was borrowed, one random dimension learns from a better peer (Eqs. 6–8).",
        "The parrot then moves x_j ← x_j + r(exemplar_j − x_j). Moves are unconditional, as in PO; the personal best and counter are updated greedily. The paper does not say whether rank index 1 is the best parrot; the atlas assumes it is, so the best parrots learn least, as in CLPSO."
      ],
      "equations": [
        {
          "label": "Learning probability",
          "tex": "P_{c,i} = a + b\\, \\frac{e^{10 (i - 1)/N} - 1}{e^{10} - 1}, \\qquad a = 0,\\; b = 0.5"
        },
        {
          "label": "Exemplar",
          "tex": "f_i(j) = \\begin{cases} \\arg\\min_{k \\in \\{k_1, k_2\\}} f(p_k) & r < P_{c,i} \\\\ i & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "Learning step",
          "tex": "x_{i,j} \\leftarrow x_{i,j} + r\\,(p_{f_i(j),j} - x_{i,j}), \\qquad \\text{triggered when } sc_i \\ge \\delta = 2"
        }
      ],
      "variables": [
        {
          "sym": "sc_i",
          "desc": "Iterations since parrot i's personal best improved"
        },
        {
          "sym": "\\delta",
          "desc": "Stagnation trigger (2)"
        },
        {
          "sym": "p_k",
          "desc": "Personal best of parrot k"
        },
        {
          "sym": "P_{c,i}",
          "desc": "Rank-dependent learning probability (0 to 0.5)"
        }
      ],
      "pseudocode": [
        "Initialise as PO; personal bests ← positions; sc ← 0",
        "for t = 1 … T do",
        "  for each parrot: if sc ≥ 2 then comprehensive-learning step else a random PO behaviour",
        "  evaluate; update the personal best and sc",
        "return the best"
      ],
      "operators": [
        "Lévy Flight",
        "Centroid Guidance",
        "Elite Attraction",
        "Rank-Ordered Neighbors"
      ],
      "strengths": [
        "Learning per dimension from different peers mixes building blocks that the four PO behaviours cannot combine.",
        "The trigger targets only stagnant parrots, so PO's own behaviour is left intact elsewhere."
      ],
      "failureModes": [
        "Without greedy selection the position wanders even after a good exemplar step; only the personal best is kept.",
        "With δ = 2, most parrots are stagnant most of the time in PO, so the learning step dominates after the first iterations."
      ],
      "reportedBenchmarks": "The paper compares CL-PO with PO and other algorithms on CEC 2017 (N = 30, 300,000 evaluations, 30 runs) and applies it to reservoir production optimization.",
      "reference": {
        "authors": "Boyang Yu, Yizhong Zhang",
        "title": "A Bio-Inspired Comprehensive Learning Strategy-Enhanced Parrot Optimizer: Performance Evaluation and Application to Reservoir Production Optimization",
        "journal": "Biomimetics",
        "year": 2026,
        "volume": "11",
        "issue": "2",
        "pages": "135",
        "doi": "10.3390/biomimetics11020135",
        "bibKey": "yu2026clpo"
      }
    },
    {
      "id": "bepso",
      "acronym": "BEPSO",
      "name": "Biased Eavesdropping PSO",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Mixed-species foraging flocks (eavesdropping on contact calls)",
      "habitat": "Woodland and forest where several bird species forage together",
      "simSupported": true,
      "complexity": "O(N² · D · T)",
      "tagline": "A particle that finds something better calls out; neighbours of its own group come, and eavesdroppers from the other group may exploit the call.",
      "summary": "BEPSO is a heterogeneous PSO. Every improving particle broadcasts slightly mutated copies of its new position to nearby particles. Receivers decide whether to use such a call according to whether the caller is from their own group and to a bias they have learned from past calls; otherwise they take an alternative guide. Every 20 iterations the swarm alternates between this broadcast mode and a three-subswarm mode in which positive, negative and unbiased particles follow their own subswarm's best.",
      "biologicalInspiration": [
        "Many animals give contact or food calls that attract members of their own group to a resource, and other species often eavesdrop on those calls. Whether eavesdropping pays depends on experience.",
        "BEPSO splits the swarm into two groups that treat each other as conspecifics or heterospecifics, lets improving particles 'call', and lets each particle build a positive or negative bias toward acting on calls from what happened to it after following them."
      ],
      "bioMapping": [
        {
          "bio": "Contact call after finding food",
          "phase": "Broadcast",
          "math": "mutated copies of an improved position sent within a signal radius"
        },
        {
          "bio": "Eavesdropping across groups",
          "phase": "Call acceptance",
          "math": "accept if bias = 1, or same group & bias = 0, or other group & bias = −1"
        },
        {
          "bio": "Learning from experience",
          "phase": "Bias",
          "math": "±0.01Δf² accumulated; bias ±1 at |20|"
        },
        {
          "bio": "Forming bias-based flocks",
          "phase": "Multi-swarm mode",
          "math": "three subswarms follow their own best"
        }
      ],
      "algorithmDescription": [
        "The velocity update is PSO with a sigmoid inertia falling from 0.99 to 0.2 (raised by 0.15 for particles worse than the swarm mean, lowered for better ones), c1 falling from 2.5 to 0.5 and c2 rising from 0.5 to 2.5, a velocity limit of 0.15·span and synchronous evaluation. The social guide is the global best, a received call, or the subswarm best.",
        "After evaluation, each particle that improved sends calls from a point between its old and new positions. The radius is drawn from the lower or upper half of [0.01, 0.10]·span·D depending on a coin flip and the caller's fitness, and at most n/8 nearest particles receive a call. Each call is the caller's position with each coordinate moved toward a bound with probability 0.1. A receiver that does not accept the call takes an alternative guide: a blend of four receivers, a random non-receiver, or the most dissimilar of half the swarm.",
        "A particle that used a call accumulates positive or negative evidence (0.01 times the squared change of its objective) until it reaches ±20 and becomes biased; biases reset when 80 % of particles are biased. Broadcasting and the multi-swarm mode stop for the last 10 % of iterations, which are plain global-best PSO.",
        "The atlas follows the authors' public code (github.com/FTVarna/BEPSO), written for the 2021 conference version (doi:10.1109/SSCI50451.2021.9660113). The 2024 journal paper describes the same mechanism, but with a radius range of 0.001–0.01·span·D and a swarm of 40; its pseudocode is only an image."
      ],
      "equations": [
        {
          "label": "Velocity",
          "tex": "v_i \\leftarrow w_i v_i + c_1 \\mathbf{r}_1 \\odot (p_i - x_i) + c_2 \\mathbf{r}_2 \\odot (g_i - x_i), \\quad |v_{ij}| \\le 0.15\\,(ub - lb)"
        },
        {
          "label": "Schedules",
          "tex": "w(t) = 0.99 - \\frac{0.79}{1 + e^{-5(2t/T - 1)}} \\pm 0.15, \\quad c_1 = 2.5 - 2t/T, \\quad c_2 = 0.5 + 2t/T"
        },
        {
          "label": "Call acceptance",
          "tex": "\\text{accept} \\iff b_k = 1 \\;\\lor\\; (\\text{same group} \\land b_k = 0) \\;\\lor\\; (\\text{other group} \\land b_k = -1)"
        },
        {
          "label": "Bias evidence",
          "tex": "\\alpha_k \\mathrel{+}= 0.01\\,\\Delta f_k^2 \\text{ if improved}, \\quad \\beta_k \\mathrel{-}= 0.01\\,\\Delta f_k^2 \\text{ otherwise}; \\quad b_k = \\pm 1 \\text{ at } |{\\cdot}| \\ge 20"
        }
      ],
      "variables": [
        {
          "sym": "g_i",
          "desc": "Social guide: global best, received call, or subswarm best"
        },
        {
          "sym": "b_k",
          "desc": "Learned bias of particle k: −1, 0 or +1"
        },
        {
          "sym": "SR",
          "desc": "Signal radius in [0.01, 0.10]·span·D (code)"
        },
        {
          "sym": "n/8",
          "desc": "Maximum number of receivers per call"
        }
      ],
      "pseudocode": [
        "Initialise positions, zero velocities, random biases",
        "for t = 1 … T do",
        "  every 20 iterations toggle multi-swarm mode; every 10 re-split the two groups",
        "  update velocities (guide: gbest, received call or subswarm best) and positions; evaluate all",
        "  if t < 0.9T: every improved particle broadcasts calls; receivers accept or take an alternative guide",
        "return the global best"
      ],
      "operators": [
        "Elite Attraction",
        "Multi-Population",
        "Binomial Crossover Mask",
        "Arithmetic Crossover"
      ],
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
      "reference": {
        "authors": "Fevzi Tugrul Varna, Phil Husbands",
        "title": "Two New Bio-Inspired Particle Swarm Optimisation Algorithms for Single-Objective Continuous Variable Problems Based on Eavesdropping and Altruistic Animal Behaviours",
        "journal": "Biomimetics",
        "year": 2024,
        "volume": "9",
        "issue": "9",
        "pages": "538",
        "doi": "10.3390/biomimetics9090538",
        "bibKey": "varna2024bepso"
      }
    },
    {
      "id": "ahpso",
      "acronym": "AHPSO",
      "name": "Altruistic Heterogeneous PSO",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "group": null,
      "species": "Vampire bats and other food-sharing animals (reciprocal altruism)",
      "habitat": "Roosts and colonies where individuals share resources",
      "simSupported": true,
      "complexity": "O(N · (D + α) · T)",
      "tagline": "Particles need energy to act; those short of it borrow from altruistic lenders, and how they move depends on who helped them.",
      "summary": "AHPSO gives every particle a current energy and an activation threshold. Active particles move as in PSO. An inactive particle either fails to qualify for help and follows the least altruistic particle's personal best, or borrows energy from up to α lenders; a successful borrower follows the most altruistic particle's personal best, and one still short of energy follows the mean of half its lenders with a damped velocity.",
      "biologicalInspiration": [
        "Reciprocal altruism, such as food sharing among vampire bats, lets individuals survive lean periods by borrowing from others, and lenders tend to help those who have helped before.",
        "AHPSO models particles as energy-driven agents. The ratio of lends to borrows is a particle's altruism, which decides whether others will lend to it and which particle it learns from."
      ],
      "bioMapping": [
        {
          "bio": "Energy to forage",
          "phase": "Activation",
          "math": "active iff E_c ≥ E_a"
        },
        {
          "bio": "Asking for help",
          "phase": "Qualification",
          "math": "φ = (L_i/B_i)·(δ/n) ≥ β"
        },
        {
          "bio": "Sharing food",
          "phase": "Borrowing",
          "math": "each lender gives (E_a − E_c)/α if it can"
        },
        {
          "bio": "Learning from helpers",
          "phase": "Social guide",
          "math": "most- or least-altruistic pbest, or the lenders' mean"
        }
      ],
      "algorithmDescription": [
        "Velocities follow PSO with the same sigmoid inertia, c1 and c2 schedules and velocity limit as BEPSO, but particles are updated and evaluated one at a time. For the last 10 % of iterations every particle is treated as active.",
        "An inactive particle computes φ = (L_i/B_i)(δ/n), where L and B count its lends and borrows and δ is the number of active particles. If φ < β (β is 0.7 or the mean altruism, each with probability 0.5) its social term points at the personal best of the least altruistic other particle. Otherwise it asks α random particles for (E_a − E_c)/α each; lenders with enough energy give it and increase their lend count. If the borrower is then active it follows the most altruistic particle's personal best; if not, it follows the mean position of half its lenders, and its velocity is multiplied by its energy.",
        "Energies are redrawn every iteration (E_c ∈ [0.1, 1], E_a ∈ [0.5, 1]) and lend/borrow counts every 5. The atlas follows the authors' public code (github.com/FTVarna/AHPSO, written for the 2021 conference version, doi:10.1109/SSCI50451.2021.9660149) with its defaults, where the paired-particle model of the 2024 journal version is switched off and α = 20; the journal text uses α ∈ [10, 18], energies redrawn every 5 iterations and the paired model on."
      ],
      "equations": [
        {
          "label": "Activation and qualification",
          "tex": "\\text{active} \\iff E_{c,i} \\ge E_{a,i}, \\qquad \\varphi_i = \\frac{L_i}{B_i}\\cdot\\frac{\\delta}{n}, \\qquad \\text{help if } \\varphi_i \\ge \\beta"
        },
        {
          "label": "Energy request",
          "tex": "E_r = \\frac{E_{a,i} - E_{c,i}}{\\alpha}, \\qquad E_{c,i} \\leftarrow \\min\\!\\left(1, E_{c,i} + \\textstyle\\sum_{\\text{lenders with } E_c \\ge E_r} E_r\\right)"
        },
        {
          "label": "Velocity (borrower still inactive)",
          "tex": "v_i \\leftarrow E_{c,i}\\left[ w v_i + c_1 \\mathbf{r}_1 \\odot (p_i - x_i) + c_2 \\mathbf{r}_2 \\odot (\\bar x_{\\text{lenders}} - x_i) \\right]"
        }
      ],
      "variables": [
        {
          "sym": "E_c, E_a",
          "desc": "Current and activation energy"
        },
        {
          "sym": "L_i, B_i",
          "desc": "Number of times particle i lent and borrowed; altruism = L/B"
        },
        {
          "sym": "\\delta",
          "desc": "Number of active particles"
        },
        {
          "sym": "\\alpha",
          "desc": "Number of potential lenders (20 in the code)"
        }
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
      "operators": [
        "Elite Attraction",
        "Centroid Guidance",
        "Energy-Factor Switching",
        "Rank-Ordered Neighbors"
      ],
      "strengths": [
        "Particles that are refused or still inactive learn from other particles' memories instead of the global best, which keeps diversity.",
        "Cheap: the energy bookkeeping adds O(α) work per inactive particle."
      ],
      "failureModes": [
        "Because energies and counts are redrawn so often, 'altruism' is mostly random noise; the mechanism acts largely as a randomised choice of social guide.",
        "With fewer than α + 1 particles the lender pool covers almost the whole swarm (the atlas caps α at N − 1)."
      ],
      "reportedBenchmarks": "Reported together with BEPSO: CEC 2013, 2014 and 2017 at D = 30, 50 and 100 with 10,000·D evaluations, constrained real-world problems, and 13 PSO variants, L-SHADE and I-CPA for comparison.",
      "reference": {
        "authors": "Fevzi Tugrul Varna, Phil Husbands",
        "title": "Two New Bio-Inspired Particle Swarm Optimisation Algorithms for Single-Objective Continuous Variable Problems Based on Eavesdropping and Altruistic Animal Behaviours",
        "journal": "Biomimetics",
        "year": 2024,
        "volume": "9",
        "issue": "9",
        "pages": "538",
        "doi": "10.3390/biomimetics9090538",
        "bibKey": "varna2024ahpso"
      }
    },
    {
      "id": "mscpo",
      "acronym": "MSCPO",
      "name": "Multi-Strategy Enhanced Crested Porcupine Optimizer",
      "year": 2026,
      "status": "Enhanced Variant",
      "predecessorId": "cpo",
      "family": "Terrestrial Mammals",
      "group": null,
      "species": "Hystrix cristata (crested porcupine), as in CPO",
      "habitat": "Rocky hills, savanna and scrub of Africa and southern Europe",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "CPO with chaotic opposition start-up and three of its four defences rebuilt around difference vectors.",
      "summary": "MSCPO keeps CPO's four-defence structure and cyclic population reduction. It initialises with a Kent chaotic map plus opposition-based learning, replaces the first (sight) defence by a difference step that is uniform or Lévy-scaled, replaces the second (sound) defence by a dual-differential perturbation, keeps the odour defence, and replaces the fourth (physical-attack) defence by a periodic, peer-relative perturbation.",
      "biologicalInspiration": [
        "As in CPO, a crested porcupine escalates its defence from visual and acoustic warnings to odour and finally a physical attack as a threat approaches.",
        "The four strategies of MSCPO are algorithmic changes and are not tied to new biology."
      ],
      "bioMapping": [
        {
          "bio": "(start-up)",
          "phase": "KCOL",
          "math": "Kent map r = 0.4, 10 iterations; keep the better of x and lb + ub − x"
        },
        {
          "bio": "Sight",
          "phase": "APO-DME",
          "math": "x + ε(x_r1 − x_r2) or x + 0.5·Lévy(x_r1 − x_r2)"
        },
        {
          "bio": "Sound",
          "phase": "ADDP",
          "math": "mask mid point + F(x_r1 − x_r2) + F(x_best − x) with p = 0.5"
        },
        {
          "bio": "Odour",
          "phase": "unchanged",
          "math": "CPO odour defence"
        },
        {
          "bio": "Physical attack",
          "phase": "PDAP",
          "math": "x + η(P − I·x) if P is better, else x + η(x − P); η = sin 2πU1 + cos 2πU2"
        }
      ],
      "algorithmDescription": [
        "Initial positions come from a Kent chaotic map (control parameter 0.4, 10 iterations) scaled to the bounds; each is compared with its opposite point lb + ub − x and the better one is kept (Eqs. 12–15).",
        "The first defence becomes APO-DME: with equal probability x + ε(x_r1 − x_r2) with ε ~ U(0, 1), or x + F_L·Lévy⊙(x_r1 − x_r2) with F_L = 0.5 and Mantegna β = 1.5 (Eqs. 16–20). The second becomes ADDP: a mid point built with two binary masks from x, CPO's y = (x + x_r)/2 and a difference vector, to which, with probability 0.5, F(x_r1 − x_r2) + F(x_best − x) is added (Eqs. 21–22). The paper does not define y in the visible text; the atlas uses CPO's definition.",
        "The fourth defence becomes PDAP: with η = sin(2πU1) + cos(2πU2) and a random peer P, the particle moves to x + η(P − I·x), I ∈ {1, 2}, if P is better, or to x + η(x − P) otherwise (Eqs. 23–24). The odour defence, the cyclic population reduction and greedy acceptance are those of the atlas's CPO implementation."
      ],
      "equations": [
        {
          "label": "Kent map and opposition",
          "tex": "K_{m+1} = \\begin{cases} K_m / 0.4 & K_m \\le 0.4 \\\\ (1 - K_m)/0.6 & \\text{otherwise} \\end{cases}, \\qquad \\breve x = lb + ub - x"
        },
        {
          "label": "APO-DME (sight)",
          "tex": "x' = x + \\begin{cases} \\varepsilon\\,(x_{r_1} - x_{r_2}) & r < 0.5 \\\\ 0.5\\,\\text{Lévy}(\\beta) \\odot (x_{r_1} - x_{r_2}) & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "ADDP (sound)",
          "tex": "x_{\\text{mid}} = U_1 x + (1 - U_1)\\left(y + U_2 (x_{r_1} - x_{r_2})\\right), \\quad x' = x_{\\text{mid}} + F (x_{r_1} - x_{r_2}) + F (x_{\\text{best}} - x) \\text{ w.p. } 0.5"
        },
        {
          "label": "PDAP (physical attack)",
          "tex": "\\eta = \\sin 2\\pi U_1 + \\cos 2\\pi U_2, \\qquad x' = \\begin{cases} x + \\eta (P - I x) & f(x) > f(P) \\\\ x + \\eta (x - P) & \\text{otherwise} \\end{cases}"
        }
      ],
      "variables": [
        {
          "sym": "U_1, U_2",
          "desc": "Binary masks (ADDP) or uniform draws (PDAP)"
        },
        {
          "sym": "F",
          "desc": "Shared random scale in [0, 1]"
        },
        {
          "sym": "P",
          "desc": "Random peer"
        },
        {
          "sym": "y",
          "desc": "CPO's mid point (x + x_r)/2"
        }
      ],
      "pseudocode": [
        "KCOL initialisation (chaotic positions and their opposites, keep the better)",
        "for t = 1 … T do",
        "  cyclic population reduction as in CPO",
        "  for each active porcupine: APO-DME, ADDP, odour or PDAP by CPO's two random gates; keep if better",
        "return the best"
      ],
      "operators": [
        "Chaotic Map",
        "Lévy Flight",
        "Differential Vector",
        "Trigonometric Wave",
        "Population Reduction",
        "Greedy Selection"
      ],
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
      "reference": {
        "authors": "Zhaoyong Fan, Xi Li, Zhenhua Xiao, Lianying Zou, Wangming Zhang",
        "title": "A Multi-Strategy Enhanced Crested Porcupine Optimizer with Targeted Defense Mechanism Improvement for Global Optimization",
        "journal": "Biomimetics",
        "year": 2026,
        "volume": "11",
        "issue": "9",
        "pages": "634",
        "doi": "10.3390/biomimetics11090634",
        "bibKey": "fan2026mscpo"
      }
    },
    {
      "id": "bea",
      "acronym": "BEA",
      "name": "Bacterial Evolutionary Algorithm",
      "year": 1999,
      "status": "Original",
      "predecessorId": null,
      "family": "Microorganisms & Protists",
      "group": null,
      "species": "Bacteria (mutation and horizontal gene transfer)",
      "habitat": "Bacterial populations exchanging plasmids and transposons",
      "simSupported": true,
      "complexity": "O(N · D · (N_c · N_seg + T_n))",
      "tagline": "Each bacterium clones itself and mutates one stretch of its genome at a time; good stretches are then copied into the weaker half by gene transfer.",
      "summary": "BEA replaces crossover with the two genetic mechanisms of bacteria. Bacterial mutation clones each individual, redraws one segment of the genome in the clones and keeps the best clone, segment by segment. Gene transfer copies a block of coordinates from a member of the better half of the population into a member of the worse half, which spreads good building blocks horizontally.",
      "biologicalInspiration": [
        "Bacteria reproduce clonally, so variation comes from mutation and from horizontal gene transfer: plasmids and other mobile elements move short stretches of DNA from one cell to another, even across lineages.",
        "Nawa and Furuhashi used these two mechanisms to tune the rule base and membership functions of fuzzy systems, where a 'segment' was the part of the chromosome that encodes one rule."
      ],
      "bioMapping": [
        {
          "bio": "Clonal reproduction",
          "phase": "Bacterial mutation",
          "math": "N_c clones, one segment redrawn per clone"
        },
        {
          "bio": "Selection of the fittest clone",
          "phase": "Bacterial mutation",
          "math": "best clone replaces the bacterium if strictly better"
        },
        {
          "bio": "Plasmid transfer from fitter cells",
          "phase": "Gene transfer",
          "math": "block of 0.2·D coordinates copied from the better half to the worse half"
        }
      ],
      "algorithmDescription": [
        "The genome is cut into N_seg = min(10, D) consecutive segments. For each segment in turn, every bacterium makes N_c = 2 clones in which that segment is redrawn uniformly within the bounds; if the best clone is strictly better than the bacterium, it replaces it.",
        "Gene transfer then runs twice per epoch. The population is sorted; every member of the worse half receives a block of round(0.2·D) consecutive coordinates, starting at a random position, from a random member of the better half, and the result is accepted without comparison.",
        "The atlas follows Dik's MQL5 port. The original paper keeps one unchanged clone among the N_c and repeats gene transfer N_inf times on random pairs; the port has no reference clone, fixes the number of transfers and always takes the receiver from the worse half and the donor from the better half."
      ],
      "equations": [
        {
          "label": "Segment mutation",
          "tex": "x^{(c)}_{j} \\sim \\mathcal{U}(lb, ub) \\text{ for } j \\in S_s, \\quad x^{(c)}_{j} = x_j \\text{ otherwise}, \\quad c = 1 \\dots N_c"
        },
        {
          "label": "Clone selection",
          "tex": "x \\leftarrow \\arg\\min_c f(x^{(c)}) \\;\\text{ if } \\min_c f(x^{(c)}) < f(x)"
        },
        {
          "label": "Gene transfer",
          "tex": "x_{\\text{rec}, j} \\leftarrow x_{\\text{src}, j}, \\quad j = s_0 \\dots s_0 + \\lfloor 0.2D \\rceil - 1, \\quad \\text{rec} \\in \\text{worse half}, \\ \\text{src} \\in \\text{better half}"
        }
      ],
      "variables": [
        {
          "sym": "N_c",
          "desc": "Clones per bacterium per segment (2)"
        },
        {
          "sym": "N_{seg}",
          "desc": "Number of genome segments, min(10, D)"
        },
        {
          "sym": "S_s",
          "desc": "Coordinates of segment s"
        },
        {
          "sym": "T_n",
          "desc": "Gene-transfer rounds per epoch (2)"
        }
      ],
      "pseudocode": [
        "Initialise N bacteria uniformly; evaluate",
        "repeat until the budget is spent",
        "  for each segment s: for each bacterium, make N_c clones with segment s redrawn; keep the best clone if strictly better",
        "  repeat T_n times: sort; each worse-half bacterium receives a block of coordinates from a random better-half bacterium",
        "return the best bacterium"
      ],
      "operators": [
        "Coordinate Subspace Sampling",
        "Greedy Selection",
        "Family Recombination",
        "Fitter-Pool Targeting"
      ],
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
      "reference": {
        "authors": "Norberto Eiji Nawa, Takeshi Furuhashi",
        "title": "Fuzzy system parameters discovery by bacterial evolutionary algorithm",
        "journal": "IEEE Transactions on Fuzzy Systems",
        "year": 1999,
        "volume": "7",
        "issue": "5",
        "pages": "608--616",
        "doi": "10.1109/91.797983",
        "bibKey": "nawa1999bea"
      }
    },
    {
      "id": "choa",
      "acronym": "ChOA",
      "name": "Chimp Optimization Algorithm",
      "year": 2020,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "group": null,
      "species": "Pan troglodytes (common chimpanzee)",
      "habitat": "Tropical forests of West and Central Africa",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Four hunting roles, attacker, barrier, chaser and driver, each pull the group with its own schedule; the chimps go where the four pulls average out.",
      "summary": "ChOA extends the leader-following scheme of grey wolf optimization with four leaders and four groups of coefficients that change at different rates, so the pull of each leader is strong or weak at different stages. Every chimp moves to the average of four points, one near each leader, and a chaotic multiplier perturbs its distance to them.",
      "biologicalInspiration": [
        "Chimpanzees hunting monkeys in the canopy take distinct roles: a driver pushes the prey, barriers block escape routes, chasers pursue and an attacker makes the capture.",
        "The paper adds that chimps become less cohesive late in a hunt, when individuals abandon their roles to get a share of the meat; the original algorithm models that as a chaotic phase."
      ],
      "bioMapping": [
        {
          "bio": "Attacker, barrier, chaser, driver",
          "phase": "Leaders",
          "math": "four best positions found so far"
        },
        {
          "bio": "Role-specific tactics",
          "phase": "Coefficients",
          "math": "C1, C2 with cube-root and cubic schedules"
        },
        {
          "bio": "Encircling the prey",
          "phase": "Move",
          "math": "x ← mean_k(L_k − A_k·|C_k·L_k − m·x|)"
        }
      ],
      "algorithmDescription": [
        "The four best-ever distinct positions are the attacker, barrier, chaser and driver. For each chimp and coordinate, four candidate points are computed, one from each leader, and the chimp moves to their mean; the move is unconditional.",
        "Each leader has its own coefficients. With u = t^{1/3} and w = t^3, C1 = [1.95 − 2u, 1.95 − 2u, 2.5 − 2w, 2.5 − 2w] scales the step and C2 = [2u + 0.5, 2w + 0.5, 2u + 0.5, 2w + 0.5] scales the leader; f = 2 − 2t shrinks everything. Each chimp has a fixed chaotic multiplier m from a piecewise map.",
        "The atlas follows Dik's BChimp port. Dik made A = f·C1·(2r − 1), which is zero-mean, because the published form A = 2f·C1·r − f is biased for C1 ≠ 1; he removed the late chaotic replacement phase, and he keeps the leaders as the four best positions ever found rather than the four best of the current population."
      ],
      "equations": [
        {
          "label": "Coefficients",
          "tex": "A_k = f\\,C1_k\\,(2r_1 - 1), \\quad C_k = C2_k\\, r_2, \\quad f = 2(1 - t/T)"
        },
        {
          "label": "Distance to a leader",
          "tex": "d_k = |C_k\\, L_k - m_i\\, x_i|"
        },
        {
          "label": "Move",
          "tex": "x_i \\leftarrow \\tfrac{1}{4}\\textstyle\\sum_{k=1}^{4} \\left(L_k - A_k\\, d_k\\right)"
        },
        {
          "label": "Schedules",
          "tex": "C1 = (1.95 - 2t^{1/3},\\ 1.95 - 2t^{1/3},\\ 2.5 - 2t^3,\\ 2.5 - 2t^3)"
        }
      ],
      "variables": [
        {
          "sym": "L_k",
          "desc": "Attacker, barrier, chaser, driver: the four best positions so far"
        },
        {
          "sym": "m_i",
          "desc": "Chaotic multiplier of chimp i (piecewise map, P = 0.4)"
        },
        {
          "sym": "f",
          "desc": "Global decay factor, 2 → 0"
        },
        {
          "sym": "C1_k, C2_k",
          "desc": "Step and leader scale of role k"
        }
      ],
      "pseudocode": [
        "Initialise N chimps; compute chaotic multipliers m_i",
        "for t = 1 … T do",
        "  update the four best-ever leaders",
        "  compute f, C1, C2",
        "  for each chimp and coordinate: four leader-relative points; move to their mean",
        "return the attacker"
      ],
      "operators": [
        "Elite Attraction",
        "Chaotic Map",
        "Adaptive Decay Radius",
        "Dual-Leader Guidance"
      ],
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
      "reference": {
        "authors": "M. Khishe, M. R. Mosavi",
        "title": "Chimp optimization algorithm",
        "journal": "Expert Systems with Applications",
        "year": 2020,
        "volume": "149",
        "issue": null,
        "pages": "113338",
        "doi": "10.1016/j.eswa.2020.113338",
        "bibKey": "khishe2020choa"
      }
    },
    {
      "id": "coyote",
      "acronym": "COA",
      "name": "Coyote Optimization Algorithm",
      "year": 2018,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "group": null,
      "species": "Canis latrans (coyote)",
      "habitat": "North and Central American prairies, deserts, forests and cities",
      "simSupported": true,
      "complexity": "O(N · D · log N_c · T)",
      "tagline": "Coyotes live in packs; each learns from its alpha and from the pack's shared culture, pups are born from two parents, and coyotes sometimes change packs.",
      "summary": "COA divides the population into packs. Within a pack, each coyote moves by the sum of two random-weighted differences: toward the alpha (the pack's best) and toward the cultural tendency (the coordinate-wise median of the pack). Each pack produces one pup from two parents and a little random mutation, which replaces the worst coyote if it is better. Coyotes occasionally swap packs.",
      "biologicalInspiration": [
        "Coyotes live in small packs led by an alpha pair, share hunting and territorial behaviour within the pack, and young adults leave to join other packs.",
        "Pierezan and Coelho map these to a social update driven by the alpha and the pack's 'culture', to birth and death that renew each pack, and to transitions between packs that mix information."
      ],
      "bioMapping": [
        {
          "bio": "Alpha of the pack",
          "phase": "Social",
          "math": "best coyote in the pack"
        },
        {
          "bio": "Pack culture",
          "phase": "Social",
          "math": "coordinate-wise median of the pack"
        },
        {
          "bio": "Birth of a pup",
          "phase": "Renewal",
          "math": "two forced genes, others from parents or random with P_s = 1/D"
        },
        {
          "bio": "Leaving the pack",
          "phase": "Migration",
          "math": "swap with probability 0.005·N_c²"
        }
      ],
      "algorithmDescription": [
        "Coyotes are split into packs of N_c = 5. For each pack the alpha and the cultural tendency (median of each coordinate) are computed from the positions at the start of the iteration. Every coyote proposes x + r1·(alpha − x_rc1) + r2·(tend − x_rc2) with two random pack mates rc1, rc2 and keeps it only if strictly better.",
        "One pup per pack is created: two random coordinates are taken one from each parent, every other coordinate comes from parent 1 or parent 2 with probability (1 − P_s)/2 each or is random with P_s = 1/D. The pup replaces the worst coyote (the oldest on ties) if it is strictly better; ages are tracked for that tie-break.",
        "With probability 0.005·N_c² two coyotes from different packs swap packs. The atlas follows Dik's port, which uses packs of 5 like the paper; with the atlas population of 30 there are 6 packs instead of the paper's 20 (100 coyotes)."
      ],
      "equations": [
        {
          "label": "Cultural tendency",
          "tex": "\\text{cult}_{p,j} = \\operatorname{median}\\{x_{c,j} : c \\in p\\}"
        },
        {
          "label": "Social update",
          "tex": "x_c' = x_c + r_1 (\\alpha_p - x_{rc_1}) + r_2 (\\text{cult}_p - x_{rc_2})"
        },
        {
          "label": "Pup",
          "tex": "\\text{pup}_j = \\begin{cases} x_{r_1, j} & j = j_1 \\text{ or } r < (1 - P_s)/2 \\\\ x_{r_2, j} & j = j_2 \\text{ or } r < 1 - P_s \\\\ \\mathcal{U}(lb, ub) & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "Pack exchange",
          "tex": "P_e = 0.005\\, N_c^2"
        }
      ],
      "variables": [
        {
          "sym": "N_c",
          "desc": "Coyotes per pack (5)"
        },
        {
          "sym": "\\alpha_p",
          "desc": "Best coyote of pack p"
        },
        {
          "sym": "P_s",
          "desc": "Scatter probability, 1/D"
        },
        {
          "sym": "P_e",
          "desc": "Probability of a pack exchange per iteration"
        }
      ],
      "pseudocode": [
        "Initialise coyotes and split them into packs of N_c",
        "for t = 1 … T do",
        "  with probability P_e swap two coyotes between packs",
        "  for each pack: compute alpha and median tendency; social update with greedy acceptance",
        "  each pack: create a pup; replace the worst (oldest) if the pup is better; age all coyotes",
        "return the best coyote"
      ],
      "operators": [
        "Multi-Population",
        "Differential Vector",
        "Centroid Guidance",
        "Family Recombination",
        "Greedy Selection"
      ],
      "strengths": [
        "The median tendency is robust to outliers in the pack, and differences between random mates give DE-like self-scaling steps.",
        "Small packs keep several independent search threads, which suits multimodal landscapes."
      ],
      "failureModes": [
        "The update has no explicit step-size control; once a pack has converged its differences vanish and only pups and exchanges add variation.",
        "With few, small packs, exchanges are rare (P_e = 0.125 per iteration) and packs can converge to different local optima without sharing information."
      ],
      "reportedBenchmarks": "The original paper tests COA on 40 benchmark functions at D = 10 against PSO, GWO, ABC, FFA, CS and others.",
      "reference": {
        "authors": "Juliano Pierezan, Leandro dos Santos Coelho",
        "title": "Coyote Optimization Algorithm: A New Metaheuristic for Global Optimization Problems",
        "journal": "2018 IEEE Congress on Evolutionary Computation (CEC)",
        "year": 2018,
        "volume": null,
        "issue": null,
        "pages": "1--8",
        "doi": "10.1109/CEC.2018.8477769",
        "bibKey": "pierezan2018coa"
      }
    },
    {
      "id": "cvo",
      "acronym": "CVO",
      "name": "Corona Virus Optimization",
      "year": 2022,
      "status": "Original",
      "predecessorId": null,
      "family": "Microorganisms & Protists",
      "group": null,
      "species": "SARS-CoV-2 (an epidemic model, not an organism's behaviour)",
      "habitat": "Human populations during the COVID-19 pandemic",
      "simSupported": true,
      "complexity": "O(N · (D + log P) · T)",
      "tagline": "Carriers infect R0 new hosts each; only infections no worse than their carrier spread further, and the infected pool narrows as it grows.",
      "summary": "CVO keeps a pool of infected solutions. In each epoch every carrier in turn infects R0 new candidates by Gaussian perturbation; a candidate that is no worse than its carrier becomes infected. If the epoch improved the global best, the new infections replace the pool; otherwise they are added to it, and the pool is sorted and truncated.",
      "biologicalInspiration": [
        "An epidemic spreads from carriers to contacts at an average rate R0, and the number of infected people grows until immunity or measures stop it.",
        "The algorithm turns this into an elitist sampling scheme: the 'virus' is the search pattern, good solutions are carriers, and the pool of infected solutions is the population that drives the search."
      ],
      "bioMapping": [
        {
          "bio": "Carrier",
          "phase": "Pool",
          "math": "one of the best solutions found"
        },
        {
          "bio": "Basic reproduction number",
          "phase": "Spread",
          "math": "R0 = 5 candidates per carrier"
        },
        {
          "bio": "Successful infection",
          "phase": "Selection",
          "math": "candidate no worse than its carrier"
        },
        {
          "bio": "New wave",
          "phase": "Pool reset",
          "math": "pool replaced when the global best improves"
        }
      ],
      "algorithmDescription": [
        "The pool starts with the five best initial solutions and has a capacity of P = 4N. In each epoch the k-th of N candidates is spread from carrier ⌊k/R0⌋ of the sorted pool, with each coordinate perturbed by λ·N(0, 1), λ = ρ·(I/P)·(ub − lb), ρ = 0.1 and I the current pool size.",
        "A candidate no worse than its carrier joins the epoch's new infections. If the best candidate beats the global best, the pool is replaced by the new infections; otherwise they are appended. The pool is then sorted and cut to P.",
        "The atlas follows Dik's port (article 22887), which models the spread and the pool only. The paper's super-spreaders, virus variants, deaths and social-distancing measures are not in the port, and the step is scaled by the search range instead of being absolute. The step grows as the pool fills, so a larger pool means wider spreading."
      ],
      "equations": [
        {
          "label": "Spread",
          "tex": "v_j = c_j + \\lambda\\, \\mathcal{N}(0, 1), \\quad \\lambda = \\rho\\, \\frac{I}{P}\\,(ub - lb)"
        },
        {
          "label": "Infection",
          "tex": "v \\in \\mathcal{I}_{\\text{new}} \\iff f(v) \\le f(c)"
        },
        {
          "label": "Pool update",
          "tex": "\\mathcal{P} \\leftarrow \\begin{cases} \\mathcal{I}_{\\text{new}} & \\min f(\\mathcal{I}_{\\text{new}}) < f^* \\\\ \\mathcal{P} \\cup \\mathcal{I}_{\\text{new}} & \\text{otherwise} \\end{cases}"
        }
      ],
      "variables": [
        {
          "sym": "R_0",
          "desc": "Candidates spread by each carrier (5)"
        },
        {
          "sym": "\\rho",
          "desc": "Spread coefficient (0.1)"
        },
        {
          "sym": "I, P",
          "desc": "Current pool size and capacity (4N)"
        },
        {
          "sym": "c",
          "desc": "Carrier: a member of the sorted pool"
        }
      ],
      "pseudocode": [
        "Initialise N solutions; seed the pool with the best 5",
        "for t = 1 … T do",
        "  for k = 1 … N: spread a candidate from carrier ⌊k/R0⌋; keep it as an infection if no worse than the carrier",
        "  if the epoch improved the global best: pool ← new infections; else pool ← pool ∪ new infections",
        "  sort and truncate the pool to P",
        "return the best solution"
      ],
      "operators": [
        "Gaussian Perturbation",
        "Elitist Merge Selection",
        "Fitter-Pool Targeting",
        "Adaptive Decay Radius"
      ],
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
      "reference": {
        "authors": "Alireza Salehan, Arash Deldari",
        "title": "Corona virus optimization (CVO): a novel optimization algorithm inspired from the Corona virus pandemic",
        "journal": "The Journal of Supercomputing",
        "year": 2022,
        "volume": "78",
        "issue": "4",
        "pages": "5712--5743",
        "doi": "10.1007/s11227-021-04100-z",
        "bibKey": "salehan2022cvo"
      }
    },
    {
      "id": "beluga",
      "acronym": "BWO",
      "name": "Beluga Whale Optimization",
      "year": 2022,
      "status": "Original",
      "predecessorId": null,
      "family": "Marine & Aquatic Organisms",
      "group": null,
      "species": "Delphinapterus leucas (beluga whale)",
      "habitat": "Arctic and sub-Arctic coastal waters",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Belugas swim in pairs, hunt with Lévy-like moves and sometimes die and sink, and the balance among the three shifts over the run.",
      "summary": "BWO lets each whale choose one of three moves by a balance factor that shrinks over the run: paired swimming with sine and cosine terms (exploration), a Lévy-flight move toward the best whale (exploitation), or a whale fall that drops the whale to a new position near another (escape).",
      "biologicalInspiration": [
        "Belugas often swim in synchronised pairs, hunt cooperatively and share information about prey. Whales that die sink to the sea floor, and the whale fall feeds a whole community.",
        "The algorithm turns the paired swimming into an exploration move, the hunt into a Lévy-flight exploitation move and the whale fall into a small chance of relocation, which falls over the run."
      ],
      "bioMapping": [
        {
          "bio": "Paired swimming",
          "phase": "Exploration",
          "math": "x_pj + (x_r,p1 − x_pj)(1 + r1)·sin/cos(2πr2)"
        },
        {
          "bio": "Cooperative hunting",
          "phase": "Exploitation",
          "math": "r3·best − r4·x + C1·L_F·(x_r − x)"
        },
        {
          "bio": "Whale fall",
          "phase": "Escape",
          "math": "r5·x − r6·x_r + r7·X_step"
        }
      ],
      "algorithmDescription": [
        "Each whale draws a balance factor B_f = B0·(1 − t/2), B0 ~ U(0, 1). If B_f ≤ W_f = 0.1 − 0.05t, it falls: the new position is r5·x − r6·x_r + r7·X_step with X_step = (ub − lb)·exp(−C2·t), C2 = 2·W_f·N.",
        "If B_f > 0.5 it explores: each coordinate copies a random coordinate p_j of itself and moves it toward coordinate p1 of a random whale, with a sine term on even and a cosine term on odd coordinates. Otherwise it exploits: r3·best − r4·x + C1·L_F·(x_r − x), with C1 = 2r4(1 − t) and L_F a Lévy step (β = 1.5, scale 0.05).",
        "The atlas follows Dik's port of the original, which evaluates each whale once per iteration with the fall as one of three branches; the paper applies the fall as a separate step after exploration and exploitation. Selection is greedy."
      ],
      "equations": [
        {
          "label": "Balance factor",
          "tex": "B_f = B_0\\,(1 - t/2T), \\quad W_f = 0.1 - 0.05\\,t/T"
        },
        {
          "label": "Exploration",
          "tex": "x_{i,j}' = x_{i,p_j} + (x_{r,p_1} - x_{i,p_j})(1 + r_1)\\,\\{\\sin, \\cos\\}(2\\pi r_2)"
        },
        {
          "label": "Exploitation",
          "tex": "x_i' = r_3\\, x^* - r_4\\, x_i + C_1\\, L_F\\, (x_r - x_i), \\quad C_1 = 2 r_4 (1 - t/T)"
        },
        {
          "label": "Whale fall",
          "tex": "x_i' = r_5\\, x_i - r_6\\, x_r + r_7\\, X_{\\text{step}}, \\quad X_{\\text{step}} = (ub - lb)\\, e^{-C_2 t/T}"
        }
      ],
      "variables": [
        {
          "sym": "B_f",
          "desc": "Balance factor; > 0.5 explores, ≤ 0.5 exploits"
        },
        {
          "sym": "W_f",
          "desc": "Whale-fall probability threshold, 0.1 → 0.05"
        },
        {
          "sym": "L_F",
          "desc": "Lévy step, β = 1.5, scaled by 0.05"
        },
        {
          "sym": "x_r",
          "desc": "A random other whale"
        }
      ],
      "pseudocode": [
        "Initialise N whales; evaluate",
        "for t = 1 … T do",
        "  for each whale: draw B_f",
        "    if B_f ≤ W_f: whale fall; elif B_f > 0.5: paired swimming; else: Lévy hunting toward the best",
        "    evaluate; keep the move if it is better",
        "return the best whale"
      ],
      "operators": [
        "Trigonometric Wave",
        "Lévy Flight",
        "Elite Attraction",
        "Regeneration Restart",
        "Greedy Selection"
      ],
      "strengths": [
        "The three moves are cheap and the balance between them is automatic, with no parameters to tune.",
        "Whale falls give a small, steady rate of relocation that helps on deceptive functions such as Schwefel's."
      ],
      "failureModes": [
        "The exploitation and fall moves are scalar combinations such as r3·best − r4·x, which contract toward the origin when the population is near it. The atlas smoke test finds BWO very strong on unshifted functions and very weak on shifted ones (shifted 10-D sphere: error ≈ 7·10³ after 20,000 evaluations).",
        "The exploration move copies coordinates across dimensions (p_j, p1), which mixes coordinates of different meaning and breaks on non-symmetric bounds."
      ],
      "reportedBenchmarks": "The original paper tests BWO on 30 benchmark functions (unimodal, multimodal, composition) and four engineering problems, mostly with the optimum at the origin, against 15 metaheuristics.",
      "reference": {
        "authors": "Changting Zhong, Gang Li, Zeng Meng",
        "title": "Beluga whale optimization: A novel nature-inspired metaheuristic algorithm",
        "journal": "Knowledge-Based Systems",
        "year": 2022,
        "volume": "251",
        "issue": null,
        "pages": "109215",
        "doi": "10.1016/j.knosys.2022.109215",
        "bibKey": "zhong2022bwo"
      }
    },
    {
      "id": "aoa_arch",
      "acronym": "AOA",
      "name": "Archimedes Optimization Algorithm",
      "year": 2021,
      "status": "Original",
      "predecessorId": null,
      "family": "Physics-Inspired (Reference)",
      "group": null,
      "species": "None: immersed objects and Archimedes' principle (physics)",
      "habitat": "A fluid in which objects of different density and volume settle",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Objects in a fluid collide, settle and drift toward the object in equilibrium; their accelerations decide how far each one moves.",
      "summary": "AOA gives each solution a density, a volume and an acceleration per coordinate. Densities and volumes drift toward those of the best object. Early on, objects 'collide' and take their acceleration from a random object, and move relative to random objects (exploration); later they take it from the best object and move around it (exploitation). The normalised acceleration is the step size.",
      "biologicalInspiration": [
        "Archimedes' principle: an immersed object feels a buoyant force equal to the weight of the displaced fluid, so objects of different density and volume accelerate until they settle at equilibrium.",
        "AOA is a physics-inspired, not a bio-inspired method. It is included as a reference point because it appears in the user-supplied MQL5 series and in comparison tables of many bio-inspired papers."
      ],
      "bioMapping": [
        {
          "bio": "Density and volume of an object",
          "phase": "Attributes",
          "math": "den, vol ∈ (0, 1)^D drift toward the best's"
        },
        {
          "bio": "Collision between objects",
          "phase": "Exploration",
          "math": "acceleration from a random object (TF ≤ 0.45)"
        },
        {
          "bio": "Equilibrium",
          "phase": "Exploitation",
          "math": "acceleration from the best object; move around x_best"
        }
      ],
      "algorithmDescription": [
        "With TF = exp(t − 1) (t the run fraction) and d = exp(1 − t) − t, densities and volumes move a random fraction toward the best object's. The acceleration of each coordinate is (den_m + vol_m·acc_m)/(den·vol·r) with m a random object while TF < 0.45 and the best object afterwards, and is normalised over all objects and coordinates to [0.1, 0.9].",
        "While TF < 0.4, objects move by x + 2·r·acc·(x_rand − x)·d. Afterwards, x_best ± 6·r·acc·(T·x_best − x)·d with T = min(2·TF, 1) and the sign set by p = 2r − 0.5. New positions are kept only if better.",
        "The atlas follows Dik's port, whose switch thresholds are 0.45 and 0.4 rather than the paper's 0.5. The code attached to his article fixes the time variable at 1, so TF and d do not change; the atlas uses the schedule the article describes. The paper also uses C1 = 2, C2 = 6, C3 = 2 and C4 = 0.5 constants; these appear above as 2, 6, the factor in T and the 0.5 in p."
      ],
      "equations": [
        {
          "label": "Transfer and density factors",
          "tex": "TF = \\exp\\!\\left(\\tfrac{t - T}{T}\\right), \\quad d = \\exp\\!\\left(\\tfrac{T - t}{T}\\right) - \\tfrac{t}{T}"
        },
        {
          "label": "Attributes",
          "tex": "\\rho_i \\leftarrow \\rho_i + r(\\rho_{\\text{best}} - \\rho_i), \\quad V_i \\leftarrow V_i + r(V_{\\text{best}} - V_i)"
        },
        {
          "label": "Acceleration",
          "tex": "a_i = \\frac{\\rho_m + V_m a_m}{r\\,\\rho_i V_i}, \\quad a_i \\leftarrow 0.9\\, \\frac{a_i - \\min a}{\\max a - \\min a} + 0.1"
        },
        {
          "label": "Moves",
          "tex": "x_i' = \\begin{cases} x_i + 2 r\\, a_i (x_{\\text{rand}} - x_i)\\, d & TF < 0.4 \\\\ x_{\\text{best}} \\pm 6 r\\, a_i (\\min(2TF, 1)\\, x_{\\text{best}} - x_i)\\, d & \\text{otherwise} \\end{cases}"
        }
      ],
      "variables": [
        {
          "sym": "\\rho_i, V_i",
          "desc": "Density and volume of object i (per coordinate)"
        },
        {
          "sym": "a_i",
          "desc": "Normalised acceleration: the step scale"
        },
        {
          "sym": "TF",
          "desc": "Transfer factor, exp(t − 1): exploration → exploitation"
        },
        {
          "sym": "d",
          "desc": "Density decreasing factor"
        }
      ],
      "pseudocode": [
        "Initialise positions, densities, volumes and accelerations",
        "for t = 1 … T do",
        "  compute TF and d; move densities and volumes toward the best object's",
        "  acceleration from a random object (collision) or the best; normalise to [0.1, 0.9]",
        "  explore around random objects or exploit around the best; greedy acceptance",
        "return the best object"
      ],
      "operators": [
        "Elite Attraction",
        "Adaptive Decay Radius",
        "Phase-Free Random Switching",
        "Greedy Selection"
      ],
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
      "reference": {
        "authors": "Fatma A. Hashim, Kashif Hussain, Essam H. Houssein, Mai S. Mabrouk, Walid Al-Atabany",
        "title": "Archimedes optimization algorithm: a new metaheuristic algorithm for solving optimization problems",
        "journal": "Applied Intelligence",
        "year": 2021,
        "volume": "51",
        "issue": "3",
        "pages": "1531--1551",
        "doi": "10.1007/s10489-020-01893-z",
        "bibKey": "hashim2021aoa"
      }
    },
    {
      "id": "aca",
      "acronym": "ACA",
      "name": "Andean Condor Algorithm",
      "year": 2019,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Vultur gryphus (Andean condor)",
      "habitat": "High Andes, from Venezuela to Tierra del Fuego",
      "simSupported": true,
      "complexity": "O(N · (D + log N) · T)",
      "tagline": "The better condors circle their patch closely; the rest fly off to search new ground, and some swap roles each day.",
      "summary": "ACA splits the population by rank. Condors in the better part intensify: they change one coordinate by a small increment of one of four sizes. The rest explore: they redraw half of their coordinates at random. A fixed share of condors swaps roles each iteration, and moves that are no worse are kept.",
      "biologicalInspiration": [
        "Andean condors soar for hours over large areas looking for carrion and, once food is found, circle and descend around it; older, dominant birds feed first.",
        "Almonacid and Soto designed ACA for the manufacturing cell-formation problem: a binary assignment of machines to cells. The continuous form used here is Dik's adaptation."
      ],
      "bioMapping": [
        {
          "bio": "Dominant birds circling food",
          "phase": "Intensification",
          "math": "one coordinate changed by a small increment"
        },
        {
          "bio": "Soaring search",
          "phase": "Exploration",
          "math": "⌊D/2⌋ coordinates redrawn uniformly"
        },
        {
          "bio": "Changing behaviour",
          "phase": "Role swap",
          "math": "role flipped with PC = 0.2"
        }
      ],
      "algorithmDescription": [
        "Condors are ranked by fitness. Those with rank/N < DP = 0.5 intensify and the others explore; each condor's role is then flipped with probability PC = 0.2.",
        "Intensification adds one increment to one random coordinate, chosen from four kinds: U(0.3·lb, 0.3·ub), U(0.1·lb, 0.1·ub), U(−1, 1) or U(−0.05, 0.05). Exploration redraws ⌊D/2⌋ random coordinates uniformly in the bounds. A move is kept if it is not worse.",
        "The original paper is a binary method for cell formation (published in Natural Computing, online 2018, in print 2019); the continuous rules follow Dik's port (article 22525), whose rule for balancing the two roles had to be reconstructed in the atlas from his description."
      ],
      "equations": [
        {
          "label": "Role",
          "tex": "\\text{intensify}_i = \\left[\\tfrac{\\text{rank}_i}{N} < DP\\right] \\oplus [r < PC]"
        },
        {
          "label": "Intensification",
          "tex": "x_{i,j} \\leftarrow x_{i,j} + \\delta, \\quad \\delta \\in \\{\\mathcal{U}(0.3\\,lb, 0.3\\,ub),\\ \\mathcal{U}(0.1\\,lb, 0.1\\,ub),\\ \\mathcal{U}(-1, 1),\\ \\mathcal{U}(-0.05, 0.05)\\}"
        },
        {
          "label": "Exploration",
          "tex": "x_{i,j} \\sim \\mathcal{U}(lb, ub) \\text{ for } \\lfloor D/2 \\rfloor \\text{ random } j"
        }
      ],
      "variables": [
        {
          "sym": "DP",
          "desc": "Share of the population that intensifies (0.5)"
        },
        {
          "sym": "PC",
          "desc": "Role-flip probability (0.2)"
        },
        {
          "sym": "\\delta",
          "desc": "Intensification increment, one of four sizes"
        }
      ],
      "pseudocode": [
        "Initialise N condors; evaluate",
        "for t = 1 … T do",
        "  rank the condors; assign roles by DP and flip each with probability PC",
        "  intensifiers: change one coordinate by a small increment; explorers: redraw half the coordinates",
        "  evaluate; keep the move if it is not worse",
        "return the best condor"
      ],
      "operators": [
        "Coordinate Subspace Sampling",
        "Rank-Ordered Neighbors",
        "Hyper-Heuristic Switching",
        "Greedy Selection"
      ],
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
      "reference": {
        "authors": "Boris Almonacid, Ricardo Soto",
        "title": "Andean Condor Algorithm for cell formation problems",
        "journal": "Natural Computing",
        "year": 2019,
        "volume": "18",
        "issue": "2",
        "pages": "351--381",
        "doi": "10.1007/s11047-018-9675-0",
        "bibKey": "almonacid2019aca"
      }
    },
    {
      "id": "gwo",
      "acronym": "GWO",
      "name": "Grey Wolf Optimizer",
      "year": 2014,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "group": null,
      "species": "Canis lupus (grey wolf)",
      "habitat": "Forests, tundra and grasslands of the Northern Hemisphere",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "The three best wolves, alpha, beta and delta, lead; every other wolf moves to the average of three points, one beside each leader.",
      "summary": "GWO keeps the three best positions found so far as the alpha, beta and delta wolves. Each wolf computes, coordinate by coordinate, a point at a random distance from each leader and moves to their mean. The coefficient a falls from 2 to 0, so early steps may overshoot the leaders (|A| > 1, exploration) and late steps fall between the wolf and the leaders (encircling).",
      "biologicalInspiration": [
        "Grey wolves live in packs with a strict social hierarchy: a dominant alpha pair, beta wolves that support them, subordinate deltas, and omegas at the bottom.",
        "A hunt has stages: tracking and approaching the prey, encircling and harassing it until it stops moving, then attacking. GWO maps the hierarchy to the three best solutions and the hunt to a shrinking encircling move."
      ],
      "bioMapping": [
        {
          "bio": "Alpha, beta, delta wolves",
          "phase": "Leaders",
          "math": "three best positions so far"
        },
        {
          "bio": "Encircling the prey",
          "phase": "Move",
          "math": "X_k = L_k − A·|C·L_k − x|"
        },
        {
          "bio": "Attacking vs searching",
          "phase": "Schedule",
          "math": "a: 2 → 0, |A| < 1 exploits"
        }
      ],
      "algorithmDescription": [
        "For every wolf and coordinate j, three points are formed, one per leader L_k: A = 2a·r1 − a, C = 2·r2 (fresh random numbers per leader and coordinate), D = |C·L_k,j − x_j| and X_k = L_k,j − A·D. The wolf moves to (X1 + X2 + X3)/3; the move is accepted unconditionally.",
        "a decreases linearly from 2 to 0 over the run. While a > 1, |A| can exceed 1 and wolves are pushed away from the leaders; afterwards every step lands between the wolf and the leaders.",
        "The atlas follows EvoloPy's GWO.py. The leaders are the three best positions found so far; when a new alpha appears the old alpha becomes beta and the old beta delta. The reference code shifts only the scores in that case, leaving the old positions, which the atlas treats as a bug."
      ],
      "equations": [
        {
          "label": "Coefficients",
          "tex": "A = 2a\\,r_1 - a, \\quad C = 2 r_2, \\quad a = 2\\,(1 - t/T)"
        },
        {
          "label": "Encircling",
          "tex": "D_k = |C\\, L_{k} - x|, \\quad X_k = L_k - A\\, D_k, \\quad k \\in \\{\\alpha, \\beta, \\delta\\}"
        },
        {
          "label": "Update",
          "tex": "x(t + 1) = \\tfrac{1}{3}(X_\\alpha + X_\\beta + X_\\delta)"
        }
      ],
      "variables": [
        {
          "sym": "L_\\alpha, L_\\beta, L_\\delta",
          "desc": "The three best positions found so far"
        },
        {
          "sym": "a",
          "desc": "Decreases linearly from 2 to 0"
        },
        {
          "sym": "A, C",
          "desc": "Random coefficients, drawn per leader and coordinate"
        }
      ],
      "pseudocode": [
        "Initialise N wolves; evaluate; set alpha, beta, delta",
        "for t = 1 … T do",
        "  a ← 2(1 − t/T)",
        "  for each wolf and coordinate: three leader-relative points; move to their mean",
        "  evaluate; update alpha, beta, delta",
        "return alpha"
      ],
      "operators": [
        "Elite Attraction",
        "Adaptive Decay Radius",
        "Dual-Leader Guidance"
      ],
      "strengths": [
        "Only two user settings (population size and iterations) and a very short update.",
        "Three leaders average out the pull of a single best solution, which slows premature collapse a little compared with a one-leader rule."
      ],
      "failureModes": [
        "Moves are unconditional and centred on the leaders, so once the leaders are close the pack collapses and stops exploring.",
        "The term |C·L − x| is a coordinate-wise product, so the step scales with the coordinates' magnitude. On the atlas smoke test it solves unshifted 10-D Rastrigin to 10⁻¹² but not the shifted version; moves that contract toward the origin inflate results on benchmarks whose optimum is at the origin (Kudela 2022, doi 10.1038/s42256-022-00579-0). The atlas benchmarks are shifted, which removes that advantage."
      ],
      "reportedBenchmarks": "The paper tests 29 benchmark functions (unimodal, multimodal, fixed-dimension and CEC 2005 composition) and three engineering design problems against PSO, GSA, DE, EP and ES.",
      "reference": {
        "authors": "Seyedali Mirjalili, Seyed Mohammad Mirjalili, Andrew Lewis",
        "title": "Grey Wolf Optimizer",
        "journal": "Advances in Engineering Software",
        "year": 2014,
        "volume": "69",
        "issue": null,
        "pages": "46--61",
        "doi": "10.1016/j.advengsoft.2013.12.007",
        "bibKey": "mirjalili2014gwo"
      }
    },
    {
      "id": "woa",
      "acronym": "WOA",
      "name": "Whale Optimization Algorithm",
      "year": 2016,
      "status": "Original",
      "predecessorId": null,
      "family": "Marine & Aquatic Organisms",
      "group": null,
      "species": "Megaptera novaeangliae (humpback whale)",
      "habitat": "Oceans worldwide; feeds in cold polar and temperate waters",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Humpbacks swim up toward their prey in a shrinking spiral of bubbles; half the time a whale follows that spiral, half the time it closes in on the best whale or a random one.",
      "summary": "WOA moves each whale with one of three rules. With probability 0.5 it spirals around the best whale along a logarithmic spiral. Otherwise it encircles a target: the best whale when |A| < 1, a random whale when |A| ≥ 1. A falls from 2 to 0 over the run, so random targets are chosen less and less often.",
      "biologicalInspiration": [
        "Humpback whales hunt schools of krill and small fish by bubble-net feeding: a whale dives, then swims upward in a spiral while releasing bubbles, which form a shrinking net that traps the prey near the surface.",
        "WOA models the spiral swim as a logarithmic spiral around the best solution and the approach to the prey as the encircling move of grey wolf optimization."
      ],
      "bioMapping": [
        {
          "bio": "Bubble-net spiral",
          "phase": "Exploitation",
          "math": "|L − x|·e^{bl}·cos(2πl) + L"
        },
        {
          "bio": "Encircling the prey",
          "phase": "Exploitation",
          "math": "L − A·|C·L − x| (|A| < 1)"
        },
        {
          "bio": "Searching for prey",
          "phase": "Exploration",
          "math": "x_rand − A·|C·x_rand − x| (|A| ≥ 1)"
        }
      ],
      "algorithmDescription": [
        "For each whale, scalars A = 2a·r1 − a, C = 2·r2, l ~ U(a2, 1) and p ~ U(0, 1) are drawn, with a falling from 2 to 0 and a2 from −1 to −2. If p < 0.5 and |A| ≥ 1, every coordinate moves relative to a random whale; if p < 0.5 and |A| < 1, relative to the best whale. If p ≥ 0.5, the whale moves along the spiral |L_j − x_j|·e^{l}·cos(2πl) + L_j (b = 1).",
        "All moves are unconditional. The atlas follows EvoloPy's WOA.py."
      ],
      "equations": [
        {
          "label": "Encircling / search",
          "tex": "x' = T - A\\,|C\\,T - x|, \\quad T = \\begin{cases} x^* & |A| < 1 \\\\ x_{\\text{rand}} & |A| \\ge 1 \\end{cases}"
        },
        {
          "label": "Spiral",
          "tex": "x' = |x^* - x|\\; e^{b l} \\cos(2\\pi l) + x^*, \\quad l \\sim \\mathcal{U}(a_2, 1)"
        },
        {
          "label": "Coefficients",
          "tex": "A = 2a\\,r_1 - a, \\quad C = 2 r_2, \\quad a = 2(1 - t/T), \\quad a_2 = -1 - t/T"
        }
      ],
      "variables": [
        {
          "sym": "x^*",
          "desc": "Best whale found so far"
        },
        {
          "sym": "p",
          "desc": "Switch between encircling and the spiral, U(0, 1)"
        },
        {
          "sym": "b",
          "desc": "Spiral shape constant (1)"
        },
        {
          "sym": "l",
          "desc": "Spiral parameter, U(a2, 1)"
        }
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
      "operators": [
        "Spiral Path",
        "Elite Attraction",
        "Phase-Free Random Switching",
        "Adaptive Decay Radius"
      ],
      "strengths": [
        "Very few parameters; the spiral move gives a natural mixture of large and small steps around the best solution.",
        "Strong early exploration through the random-whale target."
      ],
      "failureModes": [
        "Half of all moves are spirals around one best whale and the rest collapse onto it once |A| < 1, so diversity disappears in the second half of the run.",
        "A, C and l are scalars per whale. A whale that lands on the leader L can afterwards only reach points of the form αL + β|L| (encircling gives L − A·|C − 1|·|L|, the spiral L + s·|1 − k|·|L|), so the swarm collapses into a two-dimensional subspace through the origin. On the atlas smoke test it stalls at an error of 5·10² – 10³ on the shifted 10-D sphere after about 300 iterations, while it solves the unshifted sphere to 10⁻¹². On the atlas smoke test it solves unshifted 10-D Rastrigin to 10⁻¹² but not the shifted version; moves that contract toward the origin inflate results on benchmarks whose optimum is at the origin (Kudela 2022, doi 10.1038/s42256-022-00579-0). The atlas benchmarks are shifted, which removes that advantage.",
        "Non-greedy moves on rotated, ill-conditioned functions: the atlas smoke test leaves shifted 10-D Rosenbrock at ≈ 10⁵ after 20,000 evaluations."
      ],
      "reportedBenchmarks": "The paper tests 29 benchmark functions and six structural design problems against PSO, GSA, DE, FEP and other methods.",
      "reference": {
        "authors": "Seyedali Mirjalili, Andrew Lewis",
        "title": "The Whale Optimization Algorithm",
        "journal": "Advances in Engineering Software",
        "year": 2016,
        "volume": "95",
        "issue": null,
        "pages": "51--67",
        "doi": "10.1016/j.advengsoft.2016.01.008",
        "bibKey": "mirjalili2016woa"
      }
    },
    {
      "id": "ssa",
      "acronym": "SSA",
      "name": "Salp Swarm Algorithm",
      "year": 2017,
      "status": "Original",
      "predecessorId": null,
      "family": "Marine & Aquatic Organisms",
      "group": null,
      "species": "Salpidae (salps, pelagic tunicates)",
      "habitat": "Open ocean, especially the cold waters of the Southern Ocean",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Salps swim in long chains; the leaders search around the food source and every follower moves halfway to the salp in front of it.",
      "summary": "SSA treats the population as a chain. The leaders sample positions around the best solution (the food) in a box whose size c1 shrinks quickly over the run. Each follower moves to the midpoint between itself and its predecessor in the chain, so information flows down the chain gradually.",
      "biologicalInspiration": [
        "Salps are barrel-shaped, jelly-like animals that move by jet propulsion and often join into long chains of individuals, which may improve locomotion and foraging.",
        "The algorithm takes the chain literally: the front of the chain leads toward food and each member follows the one ahead."
      ],
      "bioMapping": [
        {
          "bio": "Chain leaders",
          "phase": "Leader move",
          "math": "F ± c1·((ub − lb)·c2 + lb)"
        },
        {
          "bio": "Followers",
          "phase": "Follow",
          "math": "(x_i + x_{i−1})/2"
        },
        {
          "bio": "Food source",
          "phase": "Target",
          "math": "best position found"
        }
      ],
      "algorithmDescription": [
        "c1 = 2·exp(−(4t/T)²) falls from 2 to nearly 0. For each leader and coordinate, c2 and c3 are drawn from U(0, 1) and the new coordinate is F_j + c1·((ub − lb)·c2 + lb) if c3 < 0.5, or F_j − c1·((ub − lb)·c2 + lb) otherwise, where F is the food source (the best position found).",
        "Each follower moves to the midpoint of its own position and that of the salp before it in the chain (in index order; the chain is never re-sorted). All moves are unconditional.",
        "The atlas follows EvoloPy's SSA.py, which, like Mirjalili's MATLAB code, makes the first half of the chain leaders (the paper describes a single leader). EvoloPy also fixes the population at 50; the atlas uses the chosen population size."
      ],
      "equations": [
        {
          "label": "Leaders",
          "tex": "x_j = F_j \\pm c_1\\,\\big((ub_j - lb_j)\\,c_2 + lb_j\\big), \\quad \\pm \\text{ by } c_3 < 0.5"
        },
        {
          "label": "Schedule",
          "tex": "c_1 = 2\\, e^{-(4t/T)^2}"
        },
        {
          "label": "Followers",
          "tex": "x_i \\leftarrow \\tfrac{1}{2}(x_i + x_{i-1}), \\quad i > N/2"
        }
      ],
      "variables": [
        {
          "sym": "F",
          "desc": "Food source: the best position found"
        },
        {
          "sym": "c_1",
          "desc": "Exploration coefficient, 2 → 0"
        },
        {
          "sym": "c_2, c_3",
          "desc": "Random numbers in [0, 1], drawn per coordinate"
        }
      ],
      "pseudocode": [
        "Initialise N salps; evaluate; F ← best",
        "for t = 1 … T do",
        "  c1 ← 2·exp(−(4t/T)²)",
        "  leaders (first half): sample around F; followers: midpoint with predecessor",
        "  evaluate; update F",
        "return F"
      ],
      "operators": [
        "Elite Attraction",
        "Ring Topology",
        "Adaptive Decay Radius"
      ],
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
      "reference": {
        "authors": "Seyedali Mirjalili, Amir H. Gandomi, Seyedeh Zahra Mirjalili, Shahrzad Saremi, Hossam Faris, Seyed Mohammad Mirjalili",
        "title": "Salp Swarm Algorithm: A bio-inspired optimizer for engineering design problems",
        "journal": "Advances in Engineering Software",
        "year": 2017,
        "volume": "114",
        "issue": null,
        "pages": "163--191",
        "doi": "10.1016/j.advengsoft.2017.07.002",
        "bibKey": "mirjalili2017ssa"
      }
    },
    {
      "id": "sma",
      "acronym": "SMA",
      "name": "Slime Mould Algorithm",
      "year": 2020,
      "status": "Original",
      "predecessorId": null,
      "family": "Microorganisms & Protists",
      "group": null,
      "species": "Physarum polycephalum (many-headed slime mould)",
      "habitat": "Decaying wood and leaf litter in shady, moist forests",
      "simSupported": true,
      "complexity": "O(N · (D + log N) · T)",
      "tagline": "A slime mould thickens the veins that lead to rich food and lets the others wither; good solutions get heavy weights and poor ones light weights.",
      "summary": "SMA ranks the population and gives every agent a weight: above 1 for the better half and below 1 for the worse half, scaled logarithmically by fitness. Each coordinate then either moves around the best position by the weighted difference of two random agents (with probability p that is high for poor agents), or is multiplied by a shrinking random factor. A small share of agents is relocated at random each iteration.",
      "biologicalInspiration": [
        "The plasmodium of Physarum polycephalum spreads as a network of tubes. Cytoplasm flows back and forth in rhythmic waves, and tubes that carry more flow toward food thicken while others shrink, so the network converges on short paths between food sources.",
        "SMA uses the fitness-dependent weights for the positive and negative feedback of this flow, an oscillating factor for the rhythmic contraction, and random relocation for the plasmodium's search for new food."
      ],
      "bioMapping": [
        {
          "bio": "Vein thickening (positive feedback)",
          "phase": "Weights",
          "math": "W = 1 + r·log10(...) for the better half"
        },
        {
          "bio": "Vein shrinking (negative feedback)",
          "phase": "Weights",
          "math": "W = 1 − r·log10(...) for the worse half"
        },
        {
          "bio": "Oscillating cytoplasmic flow",
          "phase": "Move",
          "math": "vb ∈ [−a, a], vc ∈ [−b, b]"
        },
        {
          "bio": "Searching new food",
          "phase": "Relocation",
          "math": "random position with z = 0.03"
        }
      ],
      "algorithmDescription": [
        "After sorting, the weight of the agent of rank i is W = 1 + r·log10((bF − f_i)/(bF − wF) + 1) for the better half and 1 − r·log10(...) for the worse half, per coordinate, where bF and wF are the best and worst current fitness.",
        "With probability z = 0.03 an agent jumps to a random position. Otherwise p = tanh|f_i − DF| (DF the best fitness so far) and, per coordinate, with probability p the agent moves to X_b + vb·(W·X_A − X_B) with two random agents A, B and vb ~ U(−a, a), a = atanh(1 − t/T); else x_j ← vc·x_j with vc ~ U(−b, b), b = 1 − t/T.",
        "All moves are unconditional. The atlas follows the authors' SMA.m; the fitness values used in an iteration are those of the positions at its start."
      ],
      "equations": [
        {
          "label": "Weights",
          "tex": "W_i = 1 \\pm r\\,\\log_{10}\\!\\left(\\frac{bF - f_i}{bF - wF} + 1\\right) \\quad (+ \\text{ better half}, - \\text{ worse half})"
        },
        {
          "label": "Approach food",
          "tex": "x_j' = \\begin{cases} X_{b,j} + v_b\\,(W_{ij} X_{A,j} - X_{B,j}) & r < p \\\\ v_c\\, x_j & r \\ge p \\end{cases}, \\quad p = \\tanh|f_i - DF|"
        },
        {
          "label": "Oscillation",
          "tex": "v_b \\sim \\mathcal{U}(-a, a),\\ a = \\operatorname{artanh}(1 - t/T), \\quad v_c \\sim \\mathcal{U}(-b, b),\\ b = 1 - t/T"
        }
      ],
      "variables": [
        {
          "sym": "W",
          "desc": "Fitness weight of an agent, per coordinate"
        },
        {
          "sym": "p",
          "desc": "Probability of moving around the best; high for poor agents"
        },
        {
          "sym": "z",
          "desc": "Random relocation probability (0.03)"
        },
        {
          "sym": "X_b",
          "desc": "Best position found so far"
        }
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
      "operators": [
        "Rank-Ordered Neighbors",
        "Differential Vector",
        "Elite Attraction",
        "Regeneration Restart",
        "Adaptive Decay Radius"
      ],
      "strengths": [
        "The fitness weights and p give an adaptive split: poor agents are pulled strongly toward the best, good agents make small moves.",
        "Random relocation keeps a steady trickle of global samples."
      ],
      "failureModes": [
        "The branch x_j ← vc·x_j multiplies a coordinate by a number in (−b, b): it pulls every coordinate toward 0, whatever the landscape. On the atlas smoke test it solves unshifted 10-D Rastrigin to 10⁻¹² but not the shifted version; moves that contract toward the origin inflate results on benchmarks whose optimum is at the origin (Kudela 2022, doi 10.1038/s42256-022-00579-0). The atlas benchmarks are shifted, which removes that advantage.",
        "p = tanh|f − DF| depends on the absolute scale of the objective; for small fitness differences almost every move is the origin-directed scaling."
      ],
      "reportedBenchmarks": "The paper tests SMA on 33 benchmark functions (including CEC 2014 composition functions) and four engineering design problems against 14 methods.",
      "reference": {
        "authors": "Shimin Li, Huiling Chen, Mingjing Wang, Ali Asghar Heidari, Seyedali Mirjalili",
        "title": "Slime mould algorithm: A new method for stochastic optimization",
        "journal": "Future Generation Computer Systems",
        "year": 2020,
        "volume": "111",
        "issue": null,
        "pages": "300--323",
        "doi": "10.1016/j.future.2020.03.055",
        "bibKey": "li2020sma"
      }
    },
    {
      "id": "hho",
      "acronym": "HHO",
      "name": "Harris Hawks Optimization",
      "year": 2019,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Parabuteo unicinctus (Harris's hawk)",
      "habitat": "Deserts and scrub from the southwestern USA to Chile and Argentina",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Harris's hawks hunt in teams: they perch and wait, then surround the rabbit, and as it tires they switch from a soft to a hard besiege with rapid dives.",
      "summary": "HHO sets the prey's escaping energy E = 2(1 − t/T)·(2r − 1) for every hawk. With |E| ≥ 1 the hawk explores, perching relative to a random hawk or to the rabbit and the flock's mean. With |E| < 1 it besieges the rabbit: a soft or hard besiege, or a progressive dive that tries a leader-directed step and then a Lévy-perturbed one and keeps the first that improves.",
      "biologicalInspiration": [
        "Harris's hawks are among the few raptors that hunt cooperatively. A group perches, watches, then attacks a rabbit from several directions at once in a 'surprise pounce'; when the rabbit escapes, the hawks change tactics with quick team dives.",
        "The algorithm turns the rabbit's energy into a schedule that moves hawks from exploration (perching) to exploitation (besieging), and the zigzag escape of the rabbit into Lévy-flight dives."
      ],
      "bioMapping": [
        {
          "bio": "Perching and waiting",
          "phase": "Exploration (|E| ≥ 1)",
          "math": "random hawk or rabbit − mean"
        },
        {
          "bio": "Soft besiege",
          "phase": "Exploitation (0.5 ≤ |E| < 1)",
          "math": "ΔX − E·|J·X_rabbit − x|"
        },
        {
          "bio": "Hard besiege",
          "phase": "Exploitation (|E| < 0.5)",
          "math": "X_rabbit − E·|ΔX|"
        },
        {
          "bio": "Team rapid dives",
          "phase": "Exploitation (r < 0.5)",
          "math": "Y, then Z = Y + S·Lévy"
        }
      ],
      "algorithmDescription": [
        "E = 2(1 − t/T)·(2r − 1). If |E| ≥ 1, with probability 0.5 the hawk moves to x_rand − r1·|x_rand − 2r2·x|, otherwise to (X_rabbit − mean) − r3·(lb + r4·(ub − lb)).",
        "If |E| < 1 and r ≥ 0.5: a hard besiege X_rabbit − E·|X_rabbit − x| (|E| < 0.5) or a soft besiege (X_rabbit − x) − E·|J·X_rabbit − x| with jump strength J = 2(1 − r). These moves are unconditional.",
        "If |E| < 1 and r < 0.5: progressive rapid dives. Y = X_rabbit − E·|J·X_rabbit − x| (with x replaced by the flock mean when |E| < 0.5) is tried; if it is not better, Z = Y + S·Lévy(1.5) is tried; the hawk moves only if one improves.",
        "The atlas follows the authors' HHO.m. The reference code evaluates the current hawk again before each comparison; the atlas uses its stored fitness, so a dive costs one or two evaluations."
      ],
      "equations": [
        {
          "label": "Escaping energy",
          "tex": "E = 2E_0\\,(1 - t/T), \\quad E_0 \\sim \\mathcal{U}(-1, 1)"
        },
        {
          "label": "Exploration",
          "tex": "x' = \\begin{cases} x_{\\text{rand}} - r_1 |x_{\\text{rand}} - 2 r_2 x| & q < 0.5 \\\\ (X_{\\text{rabbit}} - X_m) - r_3 (lb + r_4 (ub - lb)) & q \\ge 0.5 \\end{cases}"
        },
        {
          "label": "Soft / hard besiege",
          "tex": "x' = \\Delta X - E\\,|J X_{\\text{rabbit}} - x| \\quad \\text{or} \\quad x' = X_{\\text{rabbit}} - E\\,|\\Delta X|, \\quad \\Delta X = X_{\\text{rabbit}} - x"
        },
        {
          "label": "Rapid dives",
          "tex": "Y = X_{\\text{rabbit}} - E\\,|J X_{\\text{rabbit}} - x|, \\quad Z = Y + S \\cdot \\mathrm{Levy}(1.5)"
        }
      ],
      "variables": [
        {
          "sym": "E",
          "desc": "Escaping energy of the rabbit"
        },
        {
          "sym": "J",
          "desc": "Random jump strength of the rabbit, 2(1 − r)"
        },
        {
          "sym": "X_m",
          "desc": "Mean position of the flock"
        },
        {
          "sym": "S",
          "desc": "Random vector in [0, 1]^D scaling the Lévy step"
        }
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
      "operators": [
        "Energy-Factor Switching",
        "Lévy Flight",
        "Elite Attraction",
        "Centroid Guidance",
        "Greedy Selection"
      ],
      "strengths": [
        "Four clearly separated moves, selected by the energy schedule, give a well-defined transition from exploration to exploitation.",
        "The greedy rapid-dive moves add a local search that the pure leader-following methods of its generation lack."
      ],
      "failureModes": [
        "The hard-besiege and dive moves are centred on the rabbit; late in the run almost every hawk ends near it.",
        "The exploration move (X_rabbit − X_m) − r·(lb + r·(ub − lb)) is not centred on the search area for non-symmetric bounds. On the atlas smoke test it solves unshifted 10-D Rastrigin to 10⁻¹² but not the shifted version; moves that contract toward the origin inflate results on benchmarks whose optimum is at the origin (Kudela 2022, doi 10.1038/s42256-022-00579-0). The atlas benchmarks are shifted, which removes that advantage."
      ],
      "reportedBenchmarks": "The paper tests HHO on 29 benchmark functions (up to D = 1000 for the scalable ones) and six engineering problems against GA, PSO, BBO, FPA, GWO, BAT, FA, CS, MFO, TLBO and DE.",
      "reference": {
        "authors": "Ali Asghar Heidari, Seyedali Mirjalili, Hossam Faris, Ibrahim Aljarah, Majdi Mafarja, Huiling Chen",
        "title": "Harris hawks optimization: Algorithm and applications",
        "journal": "Future Generation Computer Systems",
        "year": 2019,
        "volume": "97",
        "issue": null,
        "pages": "849--872",
        "doi": "10.1016/j.future.2019.02.028",
        "bibKey": "heidari2019hho"
      }
    },
    {
      "id": "hgs",
      "acronym": "HGS",
      "name": "Hunger Games Search",
      "year": 2021,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "group": null,
      "species": "Social animals in general (hunger-driven foraging)",
      "habitat": "Any habitat where animals compete for food",
      "simSupported": true,
      "complexity": "O(N · (D + log N) · T)",
      "tagline": "Hunger drives risk: the hungrier an animal, the more its moves are weighted toward the best food found, and starving ones take larger gambles.",
      "summary": "HGS gives every agent a hunger value that grows each iteration with how far its fitness lies from the best, and resets to zero when it reaches the best. Two hunger-based weights scale a move toward a best position, with a random sign and a step that shrinks over the run. A few agents are instead scaled by a random factor.",
      "biologicalInspiration": [
        "Hunger is a homeostatic drive that makes animals forage, take risks and compete; hungrier animals search harder and accept more danger to get food.",
        "HGS makes hunger a per-agent state that rises with poor fitness and turns it into weights on the move toward the best food."
      ],
      "bioMapping": [
        {
          "bio": "Hunger",
          "phase": "State",
          "math": "H_i += max(100(1 + r), scaled fitness gap); 0 at the best"
        },
        {
          "bio": "Hunger-driven effort",
          "phase": "Weights",
          "math": "W1, W2 from H_i / ΣH"
        },
        {
          "bio": "Approach or range",
          "phase": "Move",
          "math": "W1·X_b ± R·W2·|X_b − x|"
        }
      ],
      "algorithmDescription": [
        "Each iteration every agent not at the best fitness BF adds max(100·(1 + r), (f − BF)/(WF − BF)·r·2·(ub − lb)) to its hunger (WF is the worst fitness seen); agents at BF reset to 0. ΣH is the total hunger.",
        "Weights per coordinate: W1 = H·N/ΣH·r with probability 0.03 (else 1) and W2 = 2r·(1 − exp(−|H − ΣH|)). E = sech|f − BF|. Each coordinate becomes W1·X_b + R·W2·|X_b − x| if r > E, else W1·X_b − R·W2·|X_b − x|, with R ~ U(−shrink, shrink), shrink = 2(1 − t/T). With probability 0.03 the agent is instead multiplied by 1 + N(0, 1).",
        "X_b is drawn from the positions that reached the best fitness since it last improved. All moves are unconditional.",
        "The atlas follows the authors' HGS.m with two corrections: the 0.03 scaling uses the whole position vector (HGS.m multiplies by the last coordinate X(i,j), a stale loop index), and the weights cover every coordinate (HGS.m starts its loop at the second one)."
      ],
      "equations": [
        {
          "label": "Hunger",
          "tex": "H_i \\leftarrow \\begin{cases} 0 & f_i = BF \\\\ H_i + \\max\\!\\big(100(1 + r),\\ \\tfrac{f_i - BF}{WF - BF}\\, 2r\\,(ub - lb)\\big) & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "Weights",
          "tex": "W_1 = \\begin{cases} \\tfrac{H_i N}{\\Sigma H} r_4 & r_3 < l \\\\ 1 & \\text{else} \\end{cases}, \\quad W_2 = 2 r_5\\,(1 - e^{-|H_i - \\Sigma H|})"
        },
        {
          "label": "Move",
          "tex": "x_j' = W_1 X_{b,j} \\pm R\\, W_2\\, |X_{b,j} - x_j|, \\quad R \\sim \\mathcal{U}(-s, s),\\ s = 2(1 - t/T), \\quad + \\text{ if } r > \\operatorname{sech}|f_i - BF|"
        }
      ],
      "variables": [
        {
          "sym": "H_i",
          "desc": "Hunger of agent i"
        },
        {
          "sym": "l",
          "desc": "Probability of the hunger-scaled W1 and of the random scaling (0.03)"
        },
        {
          "sym": "s",
          "desc": "Shrink factor, 2 → 0"
        },
        {
          "sym": "X_b",
          "desc": "A position that reached the best fitness"
        }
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
      "operators": [
        "Elite Attraction",
        "Adaptive Decay Radius",
        "Gaussian Perturbation",
        "Risk-Gated Switching"
      ],
      "strengths": [
        "Hunger gives each agent a memory of how long it has been unsuccessful, which modulates its step without extra parameters.",
        "Very fast convergence on unimodal functions."
      ],
      "failureModes": [
        "The hunger increment has a floor of 100·(1 + r) whatever the problem scale, so the weights depend on the units of the objective.",
        "W1 multiplies the best position by a random factor and the 0.03 rule multiplies a whole agent by 1 + N(0, 1); both are moves relative to the origin. On the atlas smoke test it solves unshifted 10-D Rastrigin to 10⁻¹² but not the shifted version; moves that contract toward the origin inflate results on benchmarks whose optimum is at the origin (Kudela 2022, doi 10.1038/s42256-022-00579-0). The atlas benchmarks are shifted, which removes that advantage."
      ],
      "reportedBenchmarks": "The paper tests HGS on 23 classical benchmark functions, IEEE CEC 2014 functions and four engineering problems against a range of classical and advanced methods.",
      "reference": {
        "authors": "Yutao Yang, Huiling Chen, Ali Asghar Heidari, Amir H. Gandomi",
        "title": "Hunger games search: Visions, conception, implementation, deep analysis, perspectives, and towards performance shifts",
        "journal": "Expert Systems with Applications",
        "year": 2021,
        "volume": "177",
        "issue": null,
        "pages": "114864",
        "doi": "10.1016/j.eswa.2021.114864",
        "bibKey": "yang2021hgs"
      }
    },
    {
      "id": "mpa",
      "acronym": "MPA",
      "name": "Marine Predators Algorithm",
      "year": 2020,
      "status": "Original",
      "predecessorId": null,
      "family": "Marine & Aquatic Organisms",
      "group": null,
      "species": "Ocean predators: sharks, tunas, marlins, sunfish",
      "habitat": "Open ocean",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Predators switch from Brownian to Lévy movement as prey get scarce; the run moves through three stages of predator–prey speed ratios.",
      "summary": "MPA splits the run into three equal stages. In the first, every prey explores with Brownian steps. In the second, half the population switches to Lévy steps and the other half moves around the elite with Brownian steps. In the third, all move around the elite with Lévy steps. A marine-memory rule keeps the better of the old and new positions, and fish aggregating devices (FADs) add occasional long jumps.",
      "biologicalInspiration": [
        "Tracking studies of sharks, tunas and other marine predators show that they use Lévy flights where prey is sparse and Brownian motion where prey is abundant, and switch between the two as conditions change.",
        "Fish aggregating devices, floating objects where fish gather, and eddies change the predators' behaviour and make them take long jumps to other areas; MPA models these as a perturbation that keeps the search from stagnating."
      ],
      "bioMapping": [
        {
          "bio": "Brownian search when prey is dense",
          "phase": "Stage 1 and half of stage 2",
          "math": "R_B ~ N(0, 1) steps"
        },
        {
          "bio": "Lévy search when prey is sparse",
          "phase": "Half of stage 2 and stage 3",
          "math": "R_L = 0.05·Lévy(1.5)"
        },
        {
          "bio": "Marine memory",
          "phase": "Selection",
          "math": "keep the better of old and new"
        },
        {
          "bio": "FADs and eddies",
          "phase": "Perturbation",
          "math": "random jumps with probability 0.2"
        }
      ],
      "algorithmDescription": [
        "The elite is the best position found. Per coordinate with R ~ U(0, 1), R_B ~ N(0, 1) and R_L = 0.05·Lévy(1.5): stage 1 (t < T/3) x + P·R·R_B·(Elite − R_B·x); stage 2 (T/3 ≤ t < 2T/3) the first half x + P·R·R_L·(Elite − R_L·x), the second half Elite + P·CF·R_B·(R_B·Elite − x); stage 3 Elite + P·CF·R_L·(R_L·Elite − x). P = 0.5, CF = (1 − t/T)^(2t/T).",
        "After each move the marine memory keeps the old position if it was better. Then FADs: with probability 0.2 each coordinate with r < 0.2 gets CF·(lb + r·(ub − lb)) added; otherwise every prey adds (0.2(1 − r) + r)·(x_a − x_b) for two randomly permuted prey. This move is also kept only if it improves (the memory step at the start of the next iteration in MPA.m).",
        "The atlas follows the authors' MPA.m. An iteration costs 2N evaluations."
      ],
      "equations": [
        {
          "label": "Stage 1",
          "tex": "x' = x + P\\,R \\otimes R_B \\otimes (\\mathit{Elite} - R_B \\otimes x)"
        },
        {
          "label": "Stage 3",
          "tex": "x' = \\mathit{Elite} + P\\,CF\\, R_L \\otimes (R_L \\otimes \\mathit{Elite} - x), \\quad CF = (1 - t/T)^{2t/T}"
        },
        {
          "label": "FADs",
          "tex": "x' = \\begin{cases} x + CF\\,[lb + R\\,(ub - lb)] \\otimes U & r \\le 0.2 \\\\ x + [0.2(1 - r) + r]\\,(x_{r1} - x_{r2}) & r > 0.2 \\end{cases}"
        }
      ],
      "variables": [
        {
          "sym": "R_B",
          "desc": "Normally distributed Brownian step"
        },
        {
          "sym": "R_L",
          "desc": "Lévy step (β = 1.5), scaled by 0.05"
        },
        {
          "sym": "CF",
          "desc": "Step-size control, 1 → 0"
        },
        {
          "sym": "U",
          "desc": "Binary mask, 1 where r < 0.2"
        }
      ],
      "pseudocode": [
        "Initialise N prey; evaluate; Elite ← best",
        "for t = 1 … T do",
        "  stage 1, 2 or 3 move by t/T; keep the better of old and new (marine memory)",
        "  FADs perturbation; keep the better of old and new",
        "  update Elite",
        "return Elite"
      ],
      "operators": [
        "Brownian Motion",
        "Lévy Flight",
        "Elite Attraction",
        "Greedy Selection",
        "Differential Vector"
      ],
      "strengths": [
        "Memory and greedy selection protect good positions, while the FAD step adds DE-like difference moves that scale with the population's spread.",
        "The fixed three-stage schedule gives predictable exploration early and exploitation late."
      ],
      "failureModes": [
        "The steps R_B·(Elite − R_B·x) and R_L·(R_L·Elite − x) multiply the position or the elite by a random factor, a pull toward the origin. On the atlas smoke test it solves unshifted 10-D Rastrigin and Rosenbrock to 10⁻¹² but not the shifted versions; moves that multiply a position or the best position by a random factor pull toward the origin and inflate results on benchmarks whose optimum is there (Kudela 2022, doi 10.1038/s42256-022-00579-0).",
        "The stage boundaries are fixed fractions of the budget, so the behaviour does not react to stagnation."
      ],
      "reportedBenchmarks": "The paper tests MPA on 29 test functions, the CEC-BC-2017 suite, randomly generated landscapes, three engineering problems and two real-world applications against GA, PSO, GSA, CS, SSA and CMA-ES.",
      "reference": {
        "authors": "Afshin Faramarzi, Mohammad Heidarinejad, Seyedali Mirjalili, Amir H. Gandomi",
        "title": "Marine Predators Algorithm: A nature-inspired metaheuristic",
        "journal": "Expert Systems with Applications",
        "year": 2020,
        "volume": "152",
        "issue": null,
        "pages": "113377",
        "doi": "10.1016/j.eswa.2020.113377",
        "bibKey": "faramarzi2020mpa"
      }
    },
    {
      "id": "avoa",
      "acronym": "AVOA",
      "name": "African Vultures Optimization Algorithm",
      "year": 2021,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "African vultures (Gyps and related genera)",
      "habitat": "Savannas and open plains of Africa",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Vultures follow the two strongest birds to food; hungry birds roam widely, sated ones circle and compete at the carcass.",
      "summary": "AVOA steers each vulture by a 'satiation' rate F that shrinks over the run with a sinusoidal disturbance. With |F| ≥ 1 the vulture searches relative to one of the two best vultures. With 0.5 ≤ |F| < 1 it circles or spirals around it (rotating flight), and with |F| < 0.5 the vultures compete at the food: they average moves toward both best vultures, or take a Lévy flight.",
      "biologicalInspiration": [
        "African vultures feed on carcasses found by searching large areas from the air. Stronger birds dominate at a food source, while weaker and hungrier birds search further or try to take food from others.",
        "AVOA divides the population by quality (the two best vultures lead) and uses the bird's energy, high when it has eaten, to decide whether it searches, circles or competes."
      ],
      "bioMapping": [
        {
          "bio": "Strongest vultures",
          "phase": "Leaders",
          "math": "BV1 (p = 0.8) or BV2 (p = 0.2)"
        },
        {
          "bio": "Satiation / hunger",
          "phase": "Schedule",
          "math": "F = P1·(2r − 1), P1 = (2r + 1)(1 − t/T) + a"
        },
        {
          "bio": "Rotating flight",
          "phase": "Exploitation 1",
          "math": "spiral s1 + s2 with cos x, sin x"
        },
        {
          "bio": "Competition at food",
          "phase": "Exploitation 2",
          "math": "average of both leaders or Lévy"
        }
      ],
      "algorithmDescription": [
        "R is the best vulture with probability 0.8 and the second best with probability 0.2. a = U(−2, 2)·(sin^γ(πt/2T) + cos(πt/2T) − 1) with γ = 2.5 and P1 = (2r + 1)(1 − t/T) + a; each vulture draws F = P1·(2r − 1).",
        "|F| ≥ 1: with p1 = 0.6, R − |2r·R − x|·F; otherwise R − F + r·(lb + r·(ub − lb)). 0.5 ≤ |F| < 1: with p3 = 0.6, |2r·R − x|·(F + r) − (R − x); otherwise R − (s1 + s2) with s1 = R·(r·x/2π)·cos x and s2 = R·(r·x/2π)·sin x. |F| < 0.5: with p2 = 0.4, the mean of BV_k − (BV_k·x)/(BV_k − x²)·F for k = 1, 2; otherwise R − |R − x|·F·Lévy.",
        "All moves are unconditional. The atlas follows the authors' AVOA.m, including its bookkeeping of the second-best vulture: BV2 is replaced only by a vulture that is better than BV2 and worse than BV1, and it is not demoted when a new best appears."
      ],
      "equations": [
        {
          "label": "Satiation",
          "tex": "F = P_1 (2r - 1), \\quad P_1 = (2r + 1)(1 - t/T) + a, \\quad a = h\\left(\\sin^{\\gamma}\\tfrac{\\pi t}{2T} + \\cos\\tfrac{\\pi t}{2T} - 1\\right)"
        },
        {
          "label": "Exploration",
          "tex": "x' = \\begin{cases} R - |2r R - x|\\,F & r < p_1 \\\\ R - F + r\\,(lb + r(ub - lb)) & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "Competition",
          "tex": "A_k = BV_k - \\frac{BV_k \\odot x}{BV_k - x^2} F, \\quad x' = \\tfrac{1}{2}(A_1 + A_2)"
        }
      ],
      "variables": [
        {
          "sym": "BV_1, BV_2",
          "desc": "Best and second-best vultures"
        },
        {
          "sym": "R",
          "desc": "Leader of this move, BV1 with probability 0.8"
        },
        {
          "sym": "F",
          "desc": "Satiation rate of the vulture"
        },
        {
          "sym": "h",
          "desc": "Uniform random number in [−2, 2]"
        }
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
      "operators": [
        "Dual-Leader Guidance",
        "Energy-Factor Switching",
        "Lévy Flight",
        "Spiral Path",
        "Roulette Selection"
      ],
      "strengths": [
        "Four distinct move types, selected by F, give a long exploratory phase with a sinusoidal disturbance that re-opens exploration now and then.",
        "On the atlas smoke test it solves the shifted 10-D sphere and Schwefel 2.26 to 10⁻¹¹."
      ],
      "failureModes": [
        "The competition move divides by BV_k − x² and the rotating flight uses cos x and sin x of the raw coordinates, so its steps depend on the coordinate system and the units.",
        "The second-best vulture is never demoted, so after a few improvements BV2 can be far worse than the second-best vulture of the population."
      ],
      "reportedBenchmarks": "The paper tests AVOA on 36 standard benchmark functions and 11 engineering design problems against eight metaheuristics.",
      "reference": {
        "authors": "Benyamin Abdollahzadeh, Farhad Soleimanian Gharehchopogh, Seyedali Mirjalili",
        "title": "African vultures optimization algorithm: A new nature-inspired metaheuristic algorithm for global optimization problems",
        "journal": "Computers & Industrial Engineering",
        "year": 2021,
        "volume": "158",
        "issue": null,
        "pages": "107408",
        "doi": "10.1016/j.cie.2021.107408",
        "bibKey": "abdollahzadeh2021avoa"
      }
    },
    {
      "id": "gto",
      "acronym": "GTO",
      "name": "Artificial Gorilla Troops Optimizer",
      "year": 2021,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "group": null,
      "species": "Gorilla gorilla, Gorilla beringei (gorillas)",
      "habitat": "Tropical forests of equatorial Africa",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Gorillas live in troops led by a silverback; they migrate, follow the leader, or young males fight for the females.",
      "summary": "GTO runs two greedy phases each iteration. In exploration, a gorilla migrates to a random place, moves toward another gorilla, or moves relative to the troop's candidate positions. In exploitation, it either follows the silverback (while the control value a is still large) or competes for adult females with a Gaussian move around the silverback.",
      "biologicalInspiration": [
        "Gorillas live in troops of one adult male silverback, several females and their young. The silverback leads the troop to food, settles disputes and protects it; young males eventually leave, and males compete, sometimes violently, for adult females.",
        "GTO maps migration to exploration, following the silverback to exploitation with a large step, and competition for females to exploitation with a small Gaussian step."
      ],
      "bioMapping": [
        {
          "bio": "Migration to unknown places",
          "phase": "Exploration",
          "math": "random position with p = 0.03"
        },
        {
          "bio": "Moving toward other gorillas",
          "phase": "Exploration",
          "math": "(r − a)·X_r + C·Z·x"
        },
        {
          "bio": "Following the silverback",
          "phase": "Exploitation (a ≥ 0.8)",
          "math": "C·|mean GX|·(x − X_sb) + x"
        },
        {
          "bio": "Competition for females",
          "phase": "Exploitation (a < 0.8)",
          "math": "X_sb − (2r − 1)(X_sb − x)·3h"
        }
      ],
      "algorithmDescription": [
        "a = (cos 2r + 1)(1 − t/T) and C = a(2r − 1). Exploration: with p = 0.03 the candidate is a random point; otherwise with probability 0.5 (r − a)·X_r + C·Z⊙x with Z ~ U(−a, a)^D, or x − C·(C·(x − GX_r) + r·(x − GX_s)), where GX are the troop's candidate positions from the previous phase. Candidates replace gorillas only if better.",
        "Exploitation: if a ≥ W = 0.8, x + C·|mean(GX)|⊙(x − X_sb) (GTO.m computes (|mean|^g)^(1/g) with g = 2^C, which equals |mean|); otherwise X_sb − (X_sb(2r − 1) − x(2r − 1))·β·h with β = 3 and h ~ N(0, 1), a vector or one number with probability 0.5 each. Again greedy.",
        "The atlas follows the authors' GTO.m. An iteration costs 2N evaluations."
      ],
      "equations": [
        {
          "label": "Control",
          "tex": "a = (\\cos 2r_1 + 1)(1 - t/T), \\quad C = a(2r_2 - 1)"
        },
        {
          "label": "Exploration",
          "tex": "GX = \\begin{cases} lb + r(ub - lb) & r < p \\\\ (r - a) X_r + C \\cdot Z \\odot x & r \\ge 0.5 \\\\ x - C\\,(C(x - GX_r) + r(x - GX_s)) & r < 0.5 \\end{cases}"
        },
        {
          "label": "Exploitation",
          "tex": "GX = \\begin{cases} C\\,|\\overline{GX}| \\odot (x - X_{sb}) + x & a \\ge W \\\\ X_{sb} - (2r - 1)(X_{sb} - x)\\,\\beta h & a < W \\end{cases}"
        }
      ],
      "variables": [
        {
          "sym": "X_{sb}",
          "desc": "Silverback: the best position found"
        },
        {
          "sym": "GX",
          "desc": "Candidate positions of the troop"
        },
        {
          "sym": "W",
          "desc": "Switch between following and competing (0.8)"
        },
        {
          "sym": "\\beta",
          "desc": "Competition step (3)"
        }
      ],
      "pseudocode": [
        "Initialise N gorillas; evaluate; silverback ← best",
        "for t = 1 … T do",
        "  compute a, C",
        "  exploration candidates GX; replace gorillas that improve",
        "  exploitation candidates (follow or compete); replace gorillas that improve",
        "return the silverback"
      ],
      "operators": [
        "Elite Attraction",
        "Differential Vector",
        "Gaussian Perturbation",
        "Greedy Selection",
        "Regeneration Restart"
      ],
      "strengths": [
        "Two greedy phases with different step types: large leader-relative moves and fine Gaussian moves around the best.",
        "On the atlas smoke test it solves the shifted 10-D sphere to 10⁻¹²."
      ],
      "failureModes": [
        "The move (r − a)·X_r + C·Z⊙x scales positions by random factors, a contraction toward the origin. On the atlas smoke test it solves unshifted 10-D Rastrigin and Rosenbrock to 10⁻¹² but not the shifted versions; moves that multiply a position or the best position by a random factor pull toward the origin and inflate results on benchmarks whose optimum is there (Kudela 2022, doi 10.1038/s42256-022-00579-0).",
        "Because a = (cos 2r + 1)(1 − t/T) is random, the switch between following and competing is noisy rather than a clean schedule."
      ],
      "reportedBenchmarks": "The paper tests GTO on 52 benchmark functions (classical, CEC 2017) and seven engineering problems against ten metaheuristics.",
      "reference": {
        "authors": "Benyamin Abdollahzadeh, Farhad Soleimanian Gharehchopogh, Seyedali Mirjalili",
        "title": "Artificial gorilla troops optimizer: A new nature-inspired metaheuristic algorithm for global optimization problems",
        "journal": "International Journal of Intelligent Systems",
        "year": 2021,
        "volume": "36",
        "issue": "10",
        "pages": "5887--5958",
        "doi": "10.1002/int.22535",
        "bibKey": "abdollahzadeh2021gto"
      }
    },
    {
      "id": "poa",
      "acronym": "POA",
      "name": "Pelican Optimization Algorithm",
      "year": 2022,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Pelecanus spp. (pelicans)",
      "habitat": "Coasts, lakes and rivers worldwide",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Pelicans dive toward a school of fish, then beat their wings on the water to drive the fish up and scoop them.",
      "summary": "POA draws a random prey position each iteration. Each pelican moves toward the prey if the prey is better, or away from it if not (phase 1), then makes a small local move that shrinks over the run (phase 2). Both moves are accepted only if they improve.",
      "biologicalInspiration": [
        "Pelicans hunt cooperatively: once a school is found they dive on it from a height, then spread their wings on the water surface to herd the fish upward into shallow water before scooping them into the throat pouch.",
        "The dive becomes a move toward a randomly generated prey position, and the wing beating a local search whose radius shrinks over the run."
      ],
      "bioMapping": [
        {
          "bio": "Identifying prey",
          "phase": "Prey",
          "math": "random position each iteration"
        },
        {
          "bio": "Diving toward the prey",
          "phase": "Phase 1",
          "math": "x + r·(p − I·x) or x + r·(x − p)"
        },
        {
          "bio": "Winging on the water surface",
          "phase": "Phase 2",
          "math": "x + R(1 − t/T)(2r − 1)·x"
        }
      ],
      "algorithmDescription": [
        "A prey position p is drawn uniformly at random every iteration and evaluated. Phase 1: if F_p < F_i, x + r·(p − I·x) with I = 1 or 2 drawn for each pelican; otherwise x + r·(x − p). The move is kept only if it improves.",
        "Phase 2: x + R·(1 − t/T)·(2r − 1)·x with R = 0.2, per coordinate; also kept only if it improves. An iteration costs 2N + 1 evaluations, the one being the prey.",
        "The atlas follows the open-access paper (Sensors 22, 855): Eqs. 4–7 and Algorithm 1."
      ],
      "equations": [
        {
          "label": "Phase 1",
          "tex": "x_{ij}^{P1} = \\begin{cases} x_{ij} + r\\,(p_j - I\\, x_{ij}) & F_p < F_i \\\\ x_{ij} + r\\,(x_{ij} - p_j) & \\text{otherwise} \\end{cases}, \\quad I \\in \\{1, 2\\}"
        },
        {
          "label": "Phase 2",
          "tex": "x_{ij}^{P2} = x_{ij} + R\\,(1 - t/T)\\,(2r - 1)\\, x_{ij}, \\quad R = 0.2"
        },
        {
          "label": "Update",
          "tex": "X_i \\leftarrow X_i^{P} \\text{ if } F_i^{P} < F_i"
        }
      ],
      "variables": [
        {
          "sym": "p",
          "desc": "Prey: a random position, redrawn each iteration"
        },
        {
          "sym": "I",
          "desc": "Random integer, 1 or 2"
        },
        {
          "sym": "R",
          "desc": "Local search radius constant (0.2)"
        }
      ],
      "pseudocode": [
        "Initialise N pelicans; evaluate",
        "for t = 1 … T do",
        "  draw and evaluate a random prey position",
        "  for each pelican: phase 1 toward or away from the prey; keep if better",
        "    phase 2 local move; keep if better",
        "return the best pelican"
      ],
      "operators": [
        "Greedy Selection",
        "Adaptive Decay Radius"
      ],
      "strengths": [
        "Very simple, with one constant; greedy acceptance means a pelican never gets worse.",
        "Phase 1 keeps sampling the whole domain through the random prey."
      ],
      "failureModes": [
        "The phase 2 step is proportional to |x|: around the origin it vanishes and far from it it is large, so the local search depends on where the optimum lies. On the atlas smoke test it solves unshifted 10-D Rastrigin and Rosenbrock to 10⁻¹² but not the shifted versions; moves that multiply a position or the best position by a random factor pull toward the origin and inflate results on benchmarks whose optimum is there (Kudela 2022, doi 10.1038/s42256-022-00579-0).",
        "Phase 1 uses a random point, not a good solution, so it carries no information from the population; on the atlas smoke test POA stays at error ≈ 5 on the shifted 10-D sphere and ≈ 14 on the unshifted one after 20,000 evaluations."
      ],
      "reportedBenchmarks": "The paper tests POA on 23 benchmark functions, CEC 2017 and four engineering design problems against eight algorithms.",
      "reference": {
        "authors": "Pavel Trojovský, Mohammad Dehghani",
        "title": "Pelican Optimization Algorithm: A Novel Nature-Inspired Algorithm for Engineering Applications",
        "journal": "Sensors",
        "year": 2022,
        "volume": "22",
        "issue": "3",
        "pages": "855",
        "doi": "10.3390/s22030855",
        "bibKey": "trojovsky2022poa"
      }
    },
    {
      "id": "tso",
      "acronym": "TSO",
      "name": "Tuna Swarm Optimization",
      "year": 2021,
      "status": "Original",
      "predecessorId": null,
      "family": "Marine & Aquatic Organisms",
      "group": null,
      "species": "Thunnus spp. (tunas)",
      "habitat": "Open ocean, tropical to temperate waters",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Tunas hunt in schools, swirling in a spiral to herd the prey or closing in along a parabola behind a leader.",
      "summary": "TSO moves each tuna by one of two cooperative foraging patterns. In spiral foraging, it follows a reference point (random early, the best later) and the tuna in front of it, with a spiral factor. In parabolic foraging, it moves relative to the best along a parabola, or scales its own position. A small share of tunas is regenerated at random.",
      "biologicalInspiration": [
        "Tunas are fast, continuous swimmers that hunt schooling fish in groups. Observed group tactics include swimming in a spiral to drive prey into shallow water, and chasing in a parabolic formation with the prey as the focus.",
        "TSO turns each tactic into an update rule, with the chain of tunas following one another as in a school."
      ],
      "bioMapping": [
        {
          "bio": "Spiral foraging",
          "phase": "Spiral",
          "math": "α1·R + β·(R − x) + α2·x_prev"
        },
        {
          "bio": "Parabolic foraging",
          "phase": "Parabola",
          "math": "X_b + r(X_b − x) + TF·p²·(X_b − x)"
        },
        {
          "bio": "Following the school",
          "phase": "Chain",
          "math": "α2 weight on the tuna in front"
        }
      ],
      "algorithmDescription": [
        "With z = 0.05 a tuna is regenerated at a random position. Otherwise, with probability 0.5, spiral foraging: x' = α1·R + β·(R − x) + α2·x_prev, where R is a random point when t/T < rand (early in the run) and the best position otherwise, x_prev is the tuna in front in the school (the tuna itself for the first), α1 = a + (1 − a)t/T, α2 = (1 − a) − (1 − a)t/T with a = 0.7, β = e^{bl}·cos(2πb), b ~ U(0, 1) and l = e^{3cos(((T + 1/t) − 1)π)}.",
        "Otherwise, parabolic foraging with TF = ±1 and p = (1 − t/T)^{t/T}: with probability 0.5, X_b + r·(X_b − x) + TF·p²·(X_b − x); else TF·p²·x. All moves are unconditional.",
        "The atlas follows the open-access paper. Its Eq. 8 and Algorithm 1 give opposite tests for using the random reference point; the atlas follows Algorithm 1 (random reference while t/T < rand), which matches the text's account of a shift from exploration to exploitation. The extracted Eq. 6 for l is garbled in the paper's published HTML and PDF text layers; the atlas uses the reading above."
      ],
      "equations": [
        {
          "label": "Spiral",
          "tex": "x' = \\alpha_1 R + \\beta\\,(R - x) + \\alpha_2\\, x_{\\text{prev}}, \\quad R = \\begin{cases} x_{\\text{rand}} & t/T < r \\\\ x^* & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "Coefficients",
          "tex": "\\alpha_1 = a + (1 - a)\\tfrac{t}{T}, \\ \\alpha_2 = (1 - a) - (1 - a)\\tfrac{t}{T}, \\ \\beta = e^{bl}\\cos 2\\pi b, \\ l = e^{3\\cos(((T + 1/t) - 1)\\pi)}"
        },
        {
          "label": "Parabola",
          "tex": "x' = \\begin{cases} x^* + r(x^* - x) + TF\\,p^2 (x^* - x) & r < 0.5 \\\\ TF\\, p^2\\, x & \\text{otherwise} \\end{cases}, \\quad p = (1 - t/T)^{t/T}"
        }
      ],
      "variables": [
        {
          "sym": "a",
          "desc": "Weight constant (0.7)"
        },
        {
          "sym": "z",
          "desc": "Random regeneration probability (0.05)"
        },
        {
          "sym": "TF",
          "desc": "Random sign, ±1"
        },
        {
          "sym": "x_{\\text{prev}}",
          "desc": "The tuna in front in the school"
        }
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
      "operators": [
        "Spiral Path",
        "Elite Attraction",
        "Ring Topology",
        "Regeneration Restart",
        "Phase-Free Random Switching"
      ],
      "strengths": [
        "The random reference point keeps the spiral move exploratory early in the run without a separate phase.",
        "Chaining to the tuna in front spreads information gradually through the school."
      ],
      "failureModes": [
        "The parabolic branch TF·p²·x multiplies the position by ±p² < 1, a direct jump toward the origin. On the atlas smoke test it solves unshifted 10-D Rastrigin and Rosenbrock to 10⁻¹² but not the shifted versions; moves that multiply a position or the best position by a random factor pull toward the origin and inflate results on benchmarks whose optimum is there (Kudela 2022, doi 10.1038/s42256-022-00579-0).",
        "Moves are unconditional and the random reference point is a uniform sample, so early spiral moves discard good positions."
      ],
      "reportedBenchmarks": "The paper tests TSO on 23 benchmark functions, CEC 2017 and three engineering problems against nine algorithms.",
      "reference": {
        "authors": "Lei Xie, Tong Han, Huan Zhou, Zhuo-Ran Zhang, Bo Han, Andi Tang",
        "title": "Tuna Swarm Optimization: A Novel Swarm-Based Metaheuristic Algorithm for Global Optimization",
        "journal": "Computational Intelligence and Neuroscience",
        "year": 2021,
        "volume": "2021",
        "issue": null,
        "pages": "9210050",
        "doi": "10.1155/2021/9210050",
        "bibKey": "xie2021tso"
      }
    },
    {
      "id": "rbmo",
      "acronym": "RBMO",
      "name": "Red-billed Blue Magpie Optimizer",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Avian & Aerial Foragers",
      "group": null,
      "species": "Urocissa erythroryncha (red-billed blue magpie)",
      "habitat": "Forests and open woodland of East and Southeast Asia",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Magpies search in small parties or large flocks, then close in on the food together, and store what they find.",
      "summary": "RBMO alternates a search phase and an attack phase, each followed by food storage, which keeps the better of old and new positions. In both phases a magpie uses the mean of a random party: 2–5 birds or 10 to N birds, with equal probability. It searches by moving along the difference between that mean and a random magpie, and attacks by sampling around the best food with a Gaussian step scaled by the distance to the party mean and a shrinking factor.",
      "biologicalInspiration": [
        "Red-billed blue magpies forage on the ground and in trees, alone, in small groups or in larger flocks, and take insects, fruit, small vertebrates and eggs. They cooperate when hunting larger prey and cache food for later.",
        "RBMO turns the group sizes into two kinds of party means, the cooperative attack into a Gaussian move around the best food, and caching into an elitist memory."
      ],
      "bioMapping": [
        {
          "bio": "Small parties and large flocks",
          "phase": "Group mean",
          "math": "mean of p ∈ [2, 5] or q ∈ [10, N] magpies"
        },
        {
          "bio": "Searching for food",
          "phase": "Search",
          "math": "x + r·(mean − x_R1)"
        },
        {
          "bio": "Attacking prey together",
          "phase": "Attack",
          "math": "X_food + CF·(mean − x)⊙N(0, 1)"
        },
        {
          "bio": "Storing food",
          "phase": "Memory",
          "math": "keep the better of old and new"
        }
      ],
      "algorithmDescription": [
        "Search: with probability ε = 0.5 the party is p ∈ [2, 5] random magpies, otherwise q ∈ [10, N]; the magpie moves to x + r·(mean − x_R1) with one random scalar r and a random magpie R1.",
        "Attack: X_food + CF·(mean − x)⊙N(0, 1)^D with CF = (1 − t/T)^(2t/T) and a fresh party of the same two sizes.",
        "After each phase, food storage keeps each magpie's better position. The loops update a working copy in place, so later magpies in a phase use the earlier ones' unchecked candidates, as in RBMO.m. An iteration costs 2N evaluations; the atlas follows the authors' code."
      ],
      "equations": [
        {
          "label": "Search",
          "tex": "x' = x + r\\,\\big(\\overline{X}_{p\\,|\\,q} - x_{R_1}\\big), \\quad p \\in [2, 5],\\ q \\in [10, N]"
        },
        {
          "label": "Attack",
          "tex": "x' = X_{\\text{food}} + CF\\,\\big(\\overline{X}_{p\\,|\\,q} - x\\big) \\odot \\mathcal{N}(0, 1), \\quad CF = (1 - t/T)^{2t/T}"
        },
        {
          "label": "Food storage",
          "tex": "x \\leftarrow \\begin{cases} x' & f(x') \\le f(x) \\\\ x & \\text{otherwise} \\end{cases}"
        }
      ],
      "variables": [
        {
          "sym": "\\overline{X}_{p|q}",
          "desc": "Mean of a random party of p or q magpies"
        },
        {
          "sym": "\\varepsilon",
          "desc": "Probability of the small party (0.5)"
        },
        {
          "sym": "CF",
          "desc": "Step control, 1 → 0"
        },
        {
          "sym": "X_{\\text{food}}",
          "desc": "Best position found"
        }
      ],
      "pseudocode": [
        "Initialise N magpies; evaluate",
        "for t = 1 … T do",
        "  search: move along (party mean − random magpie); food storage",
        "  attack: Gaussian step around the food scaled by (party mean − x); food storage",
        "return the food"
      ],
      "operators": [
        "Centroid Guidance",
        "Differential Vector",
        "Elite Attraction",
        "Gaussian Perturbation",
        "Greedy Selection"
      ],
      "strengths": [
        "Every move is built from differences between positions, so the method is invariant to shifts of the coordinate system: it gives the same results on shifted and unshifted functions in the atlas smoke test.",
        "The two party sizes mix local and global averages; solves the shifted 10-D sphere to 10⁻¹²."
      ],
      "failureModes": [
        "The search step uses one random scalar r for all coordinates, so it moves along a single line per magpie.",
        "q is drawn from [10, N], so the method needs at least ten magpies."
      ],
      "reportedBenchmarks": "The paper tests RBMO on CEC 2014 and CEC 2017, 2-D and 3-D UAV path planning and engineering design problems against a range of classical and recent methods.",
      "reference": {
        "authors": "Shengwei Fu, Ke Li, Haisong Huang, Chi Ma, Qingsong Fan, Yunwei Zhu",
        "title": "Red-billed blue magpie optimizer: a novel metaheuristic algorithm for 2D/3D UAV path planning and engineering design problems",
        "journal": "Artificial Intelligence Review",
        "year": 2024,
        "volume": "57",
        "issue": "6",
        "pages": "134",
        "doi": "10.1007/s10462-024-10716-3",
        "bibKey": "fu2024rbmo"
      }
    },
    {
      "id": "ala",
      "acronym": "ALA",
      "name": "Artificial Lemming Algorithm",
      "year": 2025,
      "status": "Original",
      "predecessorId": null,
      "family": "Terrestrial Mammals",
      "group": null,
      "species": "Lemmus lemmus (Norway lemming)",
      "habitat": "Arctic tundra and mountain heath of northern Europe",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Lemmings migrate far, dig burrows, forage around them and dodge predators; an energy factor that falls over the run decides which.",
      "summary": "ALA draws an energy E = 2·ln(1/r)·θ for each lemming, with θ = 2·atan(1 − FE/maxFE) falling over the run. High-energy lemmings explore: they migrate around the best position with a Brownian mixture of their own and a random lemming's offset, or dig toward the best along the difference to a random lemming. Low-energy lemmings exploit: they forage along a spiral around the best, or evade predators with a Lévy step. Moves are kept only if they improve.",
      "biologicalInspiration": [
        "Norway lemmings are known for population cycles and long-distance mass migrations. Between migrations they dig burrow systems, forage near them, and escape predators such as owls, foxes and stoats with rapid zigzag runs.",
        "ALA maps migration and burrow digging to exploration and foraging and predator evasion to exploitation, with an energy factor that decreases over the run."
      ],
      "bioMapping": [
        {
          "bio": "Long-distance migration",
          "phase": "Exploration (E > 1, p = 0.3)",
          "math": "X* + F·RB⊙(r1(X* − x) + (1 − r1)(x − x_rand))"
        },
        {
          "bio": "Digging holes",
          "phase": "Exploration (E > 1)",
          "math": "x + F·r(1 + sin(FE/2))·(X* − x_rand)"
        },
        {
          "bio": "Foraging",
          "phase": "Exploitation (E ≤ 1)",
          "math": "X* + F·x·spiral·r"
        },
        {
          "bio": "Evading predators",
          "phase": "Exploitation (E ≤ 1)",
          "math": "X* + F·G·Lévy⊙(X* − x)"
        }
      ],
      "algorithmDescription": [
        "θ = 2·atan(1 − FE/maxFE) and F = ±1 per iteration; each lemming draws E = 2·ln(1/r)·θ. E > 1: with probability 0.3 migration, X* + F·RB⊙(r1⊙(X* − x) + (1 − r1)⊙(x − x_rand)) with RB ~ N(0, 1)^D and r1 ~ U(−1, 1)^D; otherwise digging, x + F·r·(1 + sin(FE/2))·(X* − x_rand).",
        "E ≤ 1: with probability 0.5 foraging, X* + F·x·spiral·r with spiral = ‖X* − x‖·(sin 2πr + cos 2πr); otherwise evading, X* + F·G·Lévy(1.5)⊙(X* − x) with G = 2·sign(r − 0.5)·(1 − FE/maxFE).",
        "All candidates are computed from the positions at the start of the iteration and accepted only if better. The atlas follows the authors' ALA.m in its function-evaluation form."
      ],
      "equations": [
        {
          "label": "Energy",
          "tex": "E = 2\\ln(1/r)\\,\\theta, \\quad \\theta = 2\\arctan(1 - FE/FE_{\\max})"
        },
        {
          "label": "Migration",
          "tex": "x' = X^* + F\\, R_B \\odot \\big(r_1 \\odot (X^* - x) + (1 - r_1) \\odot (x - x_{\\text{rand}})\\big)"
        },
        {
          "label": "Foraging",
          "tex": "x' = X^* + F\\, x \\cdot \\lVert X^* - x \\rVert (\\sin 2\\pi r_3 + \\cos 2\\pi r_3)\\, r"
        },
        {
          "label": "Evading",
          "tex": "x' = X^* + F\\, G\\, \\mathrm{Levy}(1.5) \\odot (X^* - x), \\quad G = 2\\,\\mathrm{sign}(r - 0.5)(1 - FE/FE_{\\max})"
        }
      ],
      "variables": [
        {
          "sym": "E",
          "desc": "Energy of a lemming; E > 1 explores"
        },
        {
          "sym": "F",
          "desc": "Direction flag, ±1 per iteration"
        },
        {
          "sym": "R_B",
          "desc": "Brownian (standard normal) vector"
        },
        {
          "sym": "X^*",
          "desc": "Best position found"
        }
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
      "operators": [
        "Energy-Factor Switching",
        "Brownian Motion",
        "Lévy Flight",
        "Spiral Path",
        "Greedy Selection"
      ],
      "strengths": [
        "Three of the four moves use only differences of positions, and moves are greedy; on the atlas smoke test it gives the same errors on shifted and unshifted functions and reaches 0.7 on shifted Rosenbrock.",
        "ln(1/r) has an exponential distribution, so a few lemmings keep exploring until late in the run."
      ],
      "failureModes": [
        "The foraging move scales the lemming's own position x by the spiral factor, a step that depends on the coordinates' magnitude.",
        "The digging step uses sin(FE/2), which oscillates with the evaluation counter rather than with the search state."
      ],
      "reportedBenchmarks": "The paper compares ALA with 17 methods on CEC 2017 (D = 10, 30, 50, 100) and CEC 2022, and applies it to engineering design, photovoltaic model identification and FOPID tuning.",
      "reference": {
        "authors": "Yaning Xiao, Hao Cui, Ruba Abu Khurma, Pedro A. Castillo",
        "title": "Artificial lemming algorithm: a novel bionic meta-heuristic technique for solving real-world engineering optimization problems",
        "journal": "Artificial Intelligence Review",
        "year": 2025,
        "volume": "58",
        "issue": "3",
        "pages": "84",
        "doi": "10.1007/s10462-024-11023-7",
        "bibKey": "xiao2025ala"
      }
    },
    {
      "id": "waoa",
      "acronym": "WaOA",
      "name": "Walrus Optimization Algorithm",
      "year": 2023,
      "status": "Original",
      "predecessorId": null,
      "family": "Marine & Aquatic Organisms",
      "group": null,
      "species": "Odobenus rosmarus (walrus)",
      "habitat": "Arctic coasts, sea ice and shallow shelf seas",
      "simSupported": true,
      "complexity": "O(N · D · T)",
      "tagline": "Walruses follow the strongest of the herd to feed, migrate toward other herds, and escape predators within a shrinking range.",
      "summary": "WaOA runs three greedy phases per walrus and iteration. It moves toward the strongest walrus (feeding), toward or away from a random walrus depending on which is better (migration), and then makes a local move whose range shrinks as 1/t (escaping predators).",
      "biologicalInspiration": [
        "Walruses live in large herds led by the strongest animals, feed on the sea floor, migrate with the seasons between sea ice and land haul-outs, and defend themselves against polar bears and killer whales.",
        "WaOA maps the leadership of the strongest walrus to the best solution, migration to a move relative to a random member, and escape to a local search with a range that shrinks with the iteration count."
      ],
      "bioMapping": [
        {
          "bio": "Feeding behind the strongest walrus",
          "phase": "Phase 1",
          "math": "x + r·(SW − I·x)"
        },
        {
          "bio": "Migration",
          "phase": "Phase 2",
          "math": "toward x_k if better, else away"
        },
        {
          "bio": "Escaping predators",
          "phase": "Phase 3",
          "math": "x + lb/t + (ub/t − r·lb/t)"
        }
      ],
      "algorithmDescription": [
        "Phase 1: x_j + r·(SW_j − I·x_j) with SW the best walrus, r ~ U(0, 1) and I ∈ {1, 2} per coordinate. Phase 2: for a random walrus k ≠ i, x_j + r·(x_k,j − I·x_j) if F_k < F_i, else x_j + r·(x_j − x_k,j).",
        "Phase 3, as Eq. 7 of the paper is printed and its MathML confirms: x_j + lb_j/t + (ub_j/t − r·lb_j/t). For symmetric bounds lb = −ub this equals x_j + r·ub_j/t, a step in the positive direction only; the atlas implements the printed formula.",
        "Each phase keeps its candidate only if it improves, so an iteration costs 3N evaluations. The atlas follows the open-access paper (Sci. Rep. 13, 8775)."
      ],
      "equations": [
        {
          "label": "Feeding",
          "tex": "x_{ij}^{P1} = x_{ij} + r\\,(SW_j - I\\, x_{ij})"
        },
        {
          "label": "Migration",
          "tex": "x_{ij}^{P2} = \\begin{cases} x_{ij} + r\\,(x_{kj} - I\\, x_{ij}) & F_k < F_i \\\\ x_{ij} + r\\,(x_{ij} - x_{kj}) & \\text{otherwise} \\end{cases}"
        },
        {
          "label": "Escaping (as printed)",
          "tex": "x_{ij}^{P3} = x_{ij} + \\Big(\\tfrac{lb_j}{t} + \\big(\\tfrac{ub_j}{t} - r \\cdot \\tfrac{lb_j}{t}\\big)\\Big)"
        }
      ],
      "variables": [
        {
          "sym": "SW",
          "desc": "Strongest walrus: the best solution"
        },
        {
          "sym": "I",
          "desc": "Random integer, 1 or 2, per coordinate"
        },
        {
          "sym": "lb/t, ub/t",
          "desc": "Local bounds that shrink with the iteration count"
        }
      ],
      "pseudocode": [
        "Initialise N walruses; evaluate",
        "for t = 1 … T do",
        "  for each walrus: feeding toward SW (greedy); migration relative to a random walrus (greedy);",
        "    escaping within the local bounds (greedy)",
        "return the strongest walrus"
      ],
      "operators": [
        "Elite Attraction",
        "Differential Vector",
        "Shrinking Local Box",
        "Greedy Selection"
      ],
      "strengths": [
        "Three greedy moves per iteration: a walrus never gets worse.",
        "Phase 2 compares the walrus with a random one and moves away from it when it is worse, a simple repulsion rule."
      ],
      "failureModes": [
        "On the atlas smoke test it solves unshifted 10-D Rastrigin and Rosenbrock to 10⁻¹² but not the shifted versions: the term r·(target − I·x) with I = 2 pulls toward the origin (Kudela 2022, doi 10.1038/s42256-022-00579-0).",
        "The printed phase-3 step is one-sided for symmetric bounds (x + r·ub/t), so the local search cannot move in the negative direction of any coordinate. On the shifted 10-D sphere the atlas smoke test ends at an error of 21."
      ],
      "reportedBenchmarks": "The paper tests WaOA on 68 benchmark functions (unimodal, multimodal, CEC 2015, CEC 2017) and four engineering problems against ten methods.",
      "reference": {
        "authors": "Pavel Trojovský, Mohammad Dehghani",
        "title": "A new bio-inspired metaheuristic algorithm for solving optimization problems based on walruses behavior",
        "journal": "Scientific Reports",
        "year": 2023,
        "volume": "13",
        "issue": "1",
        "pages": "8775",
        "doi": "10.1038/s41598-023-35863-5",
        "bibKey": "trojovsky2023waoa"
      }
    },
    {
      "id": "pfoa",
      "acronym": "PFOA",
      "name": "Pufferfish Optimization Algorithm",
      "year": 2024,
      "status": "Original",
      "predecessorId": null,
      "family": "Marine & Aquatic Organisms",
      "group": null,
      "species": "Tetraodontidae (pufferfish)",
      "habitat": "Tropical and subtropical coastal seas",
      "simSupported": true,
      "complexity": "O(N² + N · D · T)",
      "tagline": "A predator attacks a pufferfish; the pufferfish inflates into a spiny ball and the predator is pushed back.",
      "summary": "PFOA moves each member toward a randomly chosen better member (the predator attacking a pufferfish), then makes a local move whose range shrinks as 1/t (the pufferfish's defence). Both moves are accepted only if they are not worse.",
      "biologicalInspiration": [
        "Pufferfish defend themselves by rapidly filling their elastic stomachs with water, turning into a much larger, often spiny ball that predators find hard to swallow; many also carry tetrodotoxin.",
        "PFOA models the predator's approach as a move toward a better solution and the predator being repelled by the inflated fish as a local random step around the current position."
      ],
      "bioMapping": [
        {
          "bio": "Predator attacking a pufferfish",
          "phase": "Phase 1",
          "math": "x + r·(SP − I·x), SP a random better member"
        },
        {
          "bio": "Inflation defence",
          "phase": "Phase 2",
          "math": "x + (1 − 2r)(ub − lb)/t"
        }
      ],
      "algorithmDescription": [
        "Phase 1: SP is chosen at random among the members with a better objective value, and the member moves to x + r·(SP − I·x), r and I ∈ {1, 2} drawn per coordinate. The best member has no better member; the paper does not say what it does, and the atlas skips phase 1 for it.",
        "Phase 2: x + (1 − 2r)·(ub − lb)/t per coordinate. Both phases accept a candidate if it is not worse (Eqs. 6 and 8; Algorithm 1 writes a strict comparison).",
        "The atlas follows the open-access paper (Biomimetics 9, 65). Its update rules are the same as those of the Kookaburra Optimization Algorithm (Dehghani et al. 2023, Biomimetics 8, 470, doi 10.3390/biomimetics8060470), which is therefore not added separately."
      ],
      "equations": [
        {
          "label": "Candidate set",
          "tex": "CP_i = \\{X_k : F_k < F_i,\\ k \\ne i\\}, \\quad SP_i \\sim \\mathcal{U}(CP_i)"
        },
        {
          "label": "Phase 1",
          "tex": "x_{ij}^{P1} = x_{ij} + r_{ij}\\,(SP_{ij} - I_{ij}\\, x_{ij}), \\quad I_{ij} \\in \\{1, 2\\}"
        },
        {
          "label": "Phase 2",
          "tex": "x_{ij}^{P2} = x_{ij} + (1 - 2 r_{ij})\\, \\frac{ub_j - lb_j}{t}"
        }
      ],
      "variables": [
        {
          "sym": "CP_i",
          "desc": "Members better than member i"
        },
        {
          "sym": "SP_i",
          "desc": "The selected better member"
        },
        {
          "sym": "I",
          "desc": "Random integer, 1 or 2"
        }
      ],
      "pseudocode": [
        "Initialise N pufferfish; evaluate",
        "for t = 1 … T do",
        "  for each member: phase 1 toward a random better member (keep if not worse)",
        "    phase 2 local move of range (ub − lb)/t (keep if not worse)",
        "return the best"
      ],
      "operators": [
        "Fitter-Pool Targeting",
        "Shrinking Local Box",
        "Greedy Selection"
      ],
      "strengths": [
        "Moving toward a random better member rather than the single best keeps some diversity.",
        "The phase-2 box of width (ub − lb)/t shrinks fast: at t = 100 it is 1 % of the domain, a simple local search."
      ],
      "failureModes": [
        "On the atlas smoke test it solves unshifted 10-D Rastrigin and Rosenbrock to 10⁻¹² but not the shifted versions: the term r·(target − I·x) with I = 2 pulls toward the origin (Kudela 2022, doi 10.1038/s42256-022-00579-0).",
        "Building the candidate set costs O(N) per member, O(N²) per iteration.",
        "The same rules were published as the Kookaburra Optimization Algorithm a year earlier."
      ],
      "reportedBenchmarks": "The paper tests PFOA on CEC 2017 (D = 10 to 100) and CEC 2011 real-world problems against twelve methods.",
      "reference": {
        "authors": "Osama Al-Baik, Saleh Alomari, Omar Alssayed, Saikat Gochhait, Irina Leonova, Uma Dutta, Om Parkash Malik, Zeinab Montazeri, Mohammad Dehghani",
        "title": "Pufferfish Optimization Algorithm: A New Bio-Inspired Metaheuristic Algorithm for Solving Optimization Problems",
        "journal": "Biomimetics",
        "year": 2024,
        "volume": "9",
        "issue": "2",
        "pages": "65",
        "doi": "10.3390/biomimetics9020065",
        "bibKey": "albaik2024pfoa"
      }
    }
  ],
  "scope": "Recent (2024–2026) bio-inspired algorithms plus classic insect-inspired algorithms, added in batches"
};
