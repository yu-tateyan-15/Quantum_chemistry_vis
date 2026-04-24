# Software Development Plan

## Product goal

Build a lecture support tool that lets students explore how orbitals change with
quantum numbers, and then extend that intuition toward molecular orbitals.

The product should feel more like a scientific sandbox than a passive slide deck.

## Product principles

- immediate visual feedback
- explicit separation of physics layers and approximations
- misconception-resistant labeling
- precompute expensive things
- support both lecture mode and student self-exploration

## Recommended product modules

| Module | Core question | Physics/model | Runtime cost | Priority |
| --- | --- | --- | --- | --- |
| AO Explorer | What changes when I vary `n`, `l`, `m`? | exact hydrogenic AO | very low | P0 |
| Quantum Number Validator | Which combinations are allowed? | quantum-number rules | trivial | P0 |
| Real vs Complex Orbital View | Why do chemistry orbitals look different from `Y_l^m`? | linear combinations of spherical harmonics | very low | P1 |
| Radial Distribution Lab | Why are `2s` and `2p` different in size and nodes? | `R_nl` and `4 pi r^2 |R|^2` | very low | P0 |
| LCAO Diatomic Builder | How do bonding and antibonding orbitals appear? | tiny LCAO model | very low | P1 |
| Huckel Arena | How do pi MOs change across conjugated systems? | simple Huckel theory | low | P1 |
| Real Molecule Gallery | How do computed MOs look for real molecules? | precomputed PySCF/Psi4 assets | low at runtime | P2 |
| Instructor Mode | How do I use this in class quickly? | presets, annotations, exports | low | P1 |

## Architecture recommendation

### 1. Python computation layer

Create a Python package that owns all scientific logic:

- analytic hydrogenic orbital evaluation
- real-orbital transforms
- small-matrix LCAO and Huckel solvers
- grid generation and resampling
- PySCF/Psi4 asset-generation wrappers
- metadata packaging for the front-end

Reason:

- easier testing
- easier reuse in notebooks
- clean separation between physics and UI

### 2. TypeScript front-end

Use a TypeScript single-page web front-end.

Preferred rendering stack:

- primary renderer: 3Dmol.js
- optional advanced volume layer: VTK.js

Reason:

- the user explicitly prefers a non-Python front-end
- browser delivery is lecture friendly
- Node and npm are already available locally

### 3. Asset pipeline

Add an offline content pipeline for:

- precomputed `cube` files
- simplified JSON metadata for presets
- preview PNGs for fast selection
- lesson bundles for individual lectures

Reason:

- expensive calculations should not happen during class
- content needs to be curated, versioned, and reused

## Technology recommendation

### Scientific core

- Python
- NumPy
- SciPy
- optional SymPy only if symbolic derivations are needed

### Quantum engines

- PySCF as the primary Python-native engine
- Psi4 as a secondary offline engine for comparison cases and richer cube export workflows

### Front-end visualization

- 3Dmol.js for molecule plus cube visualization
- VTK.js only when custom contouring/slicing is needed

### Storage formats

- JSON for lesson metadata and presets
- NPY or compressed arrays for analytic grids if needed
- CUBE for molecular orbital and density assets
- PNG for thumbnails and instructor exports

## Why this stack is the best fit

### For the MVP

The MVP does not need live SCF. The value comes from:

- exact hydrogenic visuals
- quantum-number interaction
- clear nodal reasoning
- small, transparent MO models

This makes the first release fast, correct, and teachable.

### For later realism

Once the concept layer is stable, precomputed PySCF/Psi4 assets can add:

- real molecules
- basis-set comparisons
- HOMO/LUMO examples
- density and ESP overlays

without compromising responsiveness.

## Proposed milestones

### Phase 0: Research and scaffolding

Deliverables:

- source catalog
- theory/approximation note
- software plan
- repo structure proposal

Exit criteria:

- the product scope is fixed
- the physics layers are clearly labeled

### Phase 1: AO MVP

Deliverables:

- AO Explorer
- Quantum Number Validator
- Radial Distribution Lab
- preset examples: `1s`, `2s`, `2p`, `3p`, `3d`

Exit criteria:

- changing `n`, `l`, `m` updates the view in under 200 ms on a typical laptop
- node counts are displayed correctly
- real/complex toggle is verified for representative orbitals

### Phase 2: MO Concept Layer

Deliverables:

- LCAO Diatomic Builder
- Huckel Arena
- occupancy and bond-order overlays

Exit criteria:

- students can see how in-phase and out-of-phase combinations arise
- the app can explain bonding, antibonding, and nodal growth

### Phase 3: Real Molecule Asset Pipeline

Deliverables:

- Python scripts for PySCF/Psi4 precomputation
- curated cube assets for a small molecule set
- metadata for lesson presets

Suggested first molecules:

- `H2+`
- `H2`
- `HeH+`
- `N2`
- `O2`
- `CO`
- `benzene` pi system

Exit criteria:

- the front-end can load precomputed assets without blocking
- each asset is labeled with method and basis set

### Phase 4: Classroom Packaging

Deliverables:

- instructor preset library
- lecture mode with annotations
- exportable screenshots or shareable view state
- quick-start lesson scripts

Exit criteria:

- an instructor can open the app and reach a useful preset in seconds

## Suggested game mechanics

Keep the game loops short and concept-linked.

Recommended loops:

- "Pick valid quantum numbers"
- "Predict the number of radial and angular nodes"
- "Match the orbital shape to the quantum numbers"
- "Choose the in-phase combination that lowers energy"
- "Rank pi MOs by node count"
- "Spot the misconception" using deliberately wrong statements

Avoid:

- arbitrary point scoring detached from physics
- heavy chemistry notation before the visual intuition exists

## Recommended repo layout for the next implementation step

```text
Quantum_chemistry/
  research/
    qm_lecture_ui/
  app/
    backend/
      src/
      tests/
      scripts/
    frontend/
      src/
      public/
  assets/
    analytic/
    precomputed/
    thumbnails/
  notebooks/
    instructor/
    experiments/
  docs/
    lessons/
    architecture/
```

## Main risks and mitigations

### Risk 1: confusing textbook orbitals with computed orbitals

Mitigation:

- label every view by model type
- keep hydrogenic and SCF views in separate modules

### Risk 2: angle and phase convention bugs

Mitigation:

- add golden-image tests for `1s`, `2p_z`, `3d_z2`, `p_x`, `d_x2-y2`

### Risk 3: overusing live quantum chemistry in class

Mitigation:

- default to analytic or precomputed assets
- keep live quantum calculations behind an instructor-only workflow

### Risk 4: installation friction

Mitigation:

- do not use the system Python directly
- create an isolated scientific environment before PySCF/Psi4 work

### Risk 5: product scope explosion

Mitigation:

- finish AO MVP before adding real-molecule content
- keep Huckel and LCAO modules transparent and small

## Final recommendation

The first implemented version should be:

- a TypeScript web front-end
- backed by a small Python scientific core
- centered on exact hydrogenic orbitals plus lightweight LCAO/Huckel models
- extended later with precomputed PySCF/Psi4 assets

That path gives the best balance of pedagogy, responsiveness, maintainability,
and scientific honesty.
