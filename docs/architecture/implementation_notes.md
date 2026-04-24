# Implementation Notes

## Change classification

This is a new implementation, not a refactor of existing scientific code.

Scientific assumptions are explicit and intentionally limited:

- hydrogenic orbitals are one-electron textbook orbitals
- LCAO uses two normalized 1s Slater-type functions
- Huckel uses one pi basis function per atom and adjacency-only coupling
- the local exchange functional is teaching-only and not a complete DFT method

## Why there is no global install step

The first version is designed to avoid interference with other environments.

- Python server uses the standard library.
- Scientific core uses NumPy only for the Huckel eigenproblem.
- Front-end uses plain HTML/CSS/JavaScript.
- No `pip install`, `npm install`, conda install, or global tool install is required.

## Formula-to-code mapping

### Hydrogenic AO

```text
psi_nlm = R_nl Y_lm
rho = 2 Z_eff r / n
R_nl = N exp(-rho/2) rho^l L_{n-l-1}^{2l+1}(rho)
```

Code:

- `associated_laguerre`: finite-sum generalized Laguerre polynomial
- `radial_wavefunction`: `R_nl`
- `real_spherical_harmonic`: real chemistry-style `Y_lm`
- `orbital_value`: full `psi_nlm`

### LCAO

```text
psi = c_A chi_A + c_B chi_B
chi(r) = (zeta^3/pi)^(1/2) exp(-zeta r)
```

Code:

- `normalized_1s_slater`: `chi`
- `diatomic_lcao_value`: linear combination

### Huckel

```text
H = alpha I + beta A
H c_k = E_k c_k
```

Code:

- `chain_adjacency`: adjacency matrix `A`
- `solve_huckel`: eigenvalues `E_k` and coefficients `c_k`

### Local exchange

```text
epsilon_x = -3/4 * (3/pi)^(1/3) * rho^(1/3)
e_x = rho * epsilon_x
```

Code:

- `lda_exchange_energy_density`

## Future additions

Additions should keep the same scientific boundary:

- PySCF/Psi4 should initially generate precomputed cube assets.
- 3Dmol.js should render real molecular orbitals from cube files.
- Vite/TypeScript should be added only when the no-build prototype stabilizes.
