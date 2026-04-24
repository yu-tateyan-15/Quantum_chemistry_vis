# Implementation Notes

## Change classification

This is a new implementation, not a refactor of existing scientific code.

Scientific assumptions are explicit and intentionally limited:

- hydrogenic orbitals are one-electron textbook orbitals
- the two-electron display is an independent closed-shell pair using a one-electron density
- radial and angular plots are normalized to fixed comparison scales in the UI

## Why there is no global install step

The first version is designed to avoid interference with other environments.

- Python server uses the standard library.
- Scientific core uses only the Python standard library.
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

UI:

- radial plot shows `R_nl(r) / max|R_nl|` on fixed axes
- angular plot shows `Y_l^m / max|Y_l^m|` on a fixed polar scale

### Two-electron display

```text
Psi(r1, r2) = psi(r1) psi(r2) chi_singlet
rho(r) = 2 |psi(r)|^2
```

Code:

- `orbital_point_cloud`: keeps `value = psi` and adds `density = 2 psi^2`

The visualization shows `rho(r)`, not the full two-electron wavefunction.

## Future additions

Additions should keep the same scientific boundary:

- PySCF/Psi4 should initially generate precomputed cube assets.
- 3Dmol.js should render real molecular orbitals from cube files.
- Vite/TypeScript should be added only when the no-build prototype stabilizes.
