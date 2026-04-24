# Theory and Approximation Map

## Pedagogical target

The software should help students build three linked intuitions:

1. quantum numbers constrain what orbitals are allowed
2. orbital shape, nodes, size, and phase change systematically with those quantum numbers
3. molecular orbitals come from combining atomic-orbital-like building blocks under approximations

## Minimum theory stack

### 1. Hydrogenic atomic orbitals

Use the separated form

`psi_nlm(r, theta, phi) = R_nl(r) Y_l^m(theta, phi)`

This is the exact one-electron solution and the cleanest starting point for teaching.

What the app should expose:

- allowed values: `n = 1, 2, ...`, `l = 0 ... n-1`, `m = -l ... +l`
- radial nodes: `n - l - 1`
- angular nodes: `l`
- total nodes: `n - 1`
- sign/phase of the wavefunction
- probability density `|psi|^2`
- radial distribution `4 pi r^2 |R_nl(r)|^2`

### 2. Real orbitals versus complex spherical harmonics

Chemistry classes usually show real combinations such as:

- `p_x`, `p_y`, `p_z`
- real `d` orbitals such as `d_x2-y2` and `d_z2`

But the mathematically natural basis is the complex `Y_l^m`.

Product requirement:

- expose a "complex basis / real chemistry basis" toggle
- keep phase coloring available even when showing real orbitals
- document the sign convention and angle convention explicitly

Implementation note:

SciPy's current `sph_harm_y` uses `theta = polar` and `phi = azimuthal`, and includes the Condon-Shortley phase.

### 3. Many-electron atoms are not hydrogen

Students often overgeneralize hydrogenic orbitals to all atoms.

The product should explicitly teach that:

- hydrogenic orbitals are exact for one-electron atoms
- many-electron atoms are usually treated with central-field or independent-electron approximations
- shielding and penetration shift effective orbital size and energy
- basis functions used in quantum chemistry are not themselves the final orbitals

### 4. Molecular orbitals

The next conceptual step is LCAO:

`psi_i = sum_mu C_mu_i chi_mu`

The app should visually connect:

- AO overlap
- in-phase versus out-of-phase combinations
- bonding versus antibonding
- nodal structure
- occupancy and bond order

### 5. Basis sets and computed orbitals

For real molecules, students need to see that computed orbitals depend on:

- choice of orbital basis
- polarization functions
- diffuse functions
- SCF method and convergence

This should be a later module, not the first one.

## Required computational primitives

- evaluate associated Laguerre polynomials for `R_nl`
- evaluate spherical harmonics for `Y_l^m`
- transform complex harmonics into real chemistry orbitals
- sample scalar fields on Cartesian grids
- extract positive and negative isosurfaces
- generate 2D slices and radial plots
- solve small dense eigenproblems for LCAO/Huckel models
- export or ingest `cube` data for precomputed molecular examples

## Recommended approximation ladder

| Tier | Model | Cost | Real-time suitability | Teaching value | Recommended role |
| --- | --- | --- | --- | --- | --- |
| T0 | Exact hydrogenic AO | very low | excellent | quantum numbers, nodes, shapes, phase | MVP core |
| T1 | Effective-nuclear-charge AO | very low | excellent | shielding and size trends | phase 1 extension |
| T2 | Tiny LCAO diatomics (`H2+`, `H2`, `HeH+`) | very low | excellent | bonding/antibonding and overlap | phase 2 core |
| T3 | Simple Huckel pi model | low | excellent | conjugation, symmetry, MO energy ladders | phase 2 core |
| T4 | Semiempirical models via PySCF extension | low to moderate | good if backend | bridge to realistic molecules | optional |
| T5 | Precomputed HF/DFT cube assets | offline moderate, runtime low | excellent at runtime | real molecules without classroom latency | strongly recommended |
| T6 | Live PySCF/Psi4 calculations in app | moderate to high | poor for first version | authentic calculations | instructor/offline mode only |

## Recommendation by content area

### Atomic-orbital teaching

Use T0 first, T1 second.

Reason:

- exact physics
- instant updates
- clean dependence on `n`, `l`, and `m`
- no basis-set confusion in the first interaction

### Molecular-orbital teaching

Use T2 and T3 before any live SCF.

Reason:

- students can see how orbitals are built
- the matrix size is tiny
- eigenvectors can be shown directly
- the game logic is easy to explain

### Real-molecule gallery

Use T5 with precomputed assets from PySCF or Psi4.

Reason:

- avoids classroom waiting time
- allows curation of a clean set of examples
- makes browser rendering the only runtime cost

## PySCF and Psi4 roles

### PySCF

Best role:

- Python-native asset generation
- scripting for minimal examples
- cube export via `pyscf.tools.cubegen`
- optional semiempirical bridge via extensions

Strength:

- easy to integrate into a Python content pipeline

### Psi4

Best role:

- offline generation of orbitals, densities, basis-function cubes, and ESP
- comparative examples for basis-set effects
- instructor notebooks and precomputation scripts

Strength:

- rich documentation around cube export and basis handling

## Front-end rendering guidance

### Primary choice: 3Dmol.js

Use when you need:

- atoms and bonds
- direct `cube` support
- fast classroom deployment
- one viewer for both molecular geometry and isosurfaces

### Secondary choice: VTK.js

Use when you need:

- custom scalar-field slicing
- browser-side contour extraction
- more general scientific visualization workflows

Recommendation:

- start with 3Dmol.js as the main renderer
- add VTK.js only if a later module needs advanced volumetric interaction

## Misconceptions the product must actively prevent

- orbitals are not directly observable objects in the naive sense
- orbital sign is not the same as charge
- `|psi|^2` is not the same thing as `psi`
- hydrogenic orbital shapes are not exact orbitals of many-electron atoms
- a basis function is not the same as a canonical orbital
- orbital energy diagrams depend on approximation level

## Technical cautions

### Angle conventions

Different libraries swap `theta` and `phi`.
Lock one internal convention and test it against known `1s`, `2p_z`, `3d_z2` reference plots.

### Phase conventions

Equivalent orbitals can differ by a global sign.
Do not encode pedagogical meaning into absolute sign choice.

### Grid resolution

Large grids improve visuals but scale memory and contour cost quickly.
Use adaptive presets:

- low for live dragging
- medium for settled view
- high only for export

### Labeling

Every screen should state which layer is being shown:

- "hydrogenic AO"
- "effective-Z AO"
- "LCAO MO"
- "Huckel pi MO"
- "HF/DFT canonical MO"

This is not cosmetic. It is part of the pedagogy.
