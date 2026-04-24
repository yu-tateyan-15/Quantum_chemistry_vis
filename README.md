# Quantum Orbital Lab

Lecture-oriented UI and scientific core for exploring atomic orbitals, simple
linear-combination models, and Huckel molecular orbitals.

## Current scope

This first implementation intentionally avoids installing packages into global
or shared environments. It runs from this repository with the system Python and
the NumPy already available on the machine.

Included:

- hydrogenic real atomic orbitals
- independent one-electron and two-electron closed-shell displays
- quantum number validation and node counts
- radial function samples
- 3D orbital point-cloud visualization
- two-center 1s LCAO visualization
- simple Huckel pi-chain eigenproblem
- static browser UI served by a local Python server

Not included yet:

- live PySCF/Psi4 calculations
- production DFT functionals
- TypeScript/Vite build pipeline
- 3Dmol.js cube rendering

Those are planned as later layers after the lightweight conceptual MVP is stable.

## Run locally

From the repository root:

```bash
PYTHONPATH=app/backend python3 -m qm_orbitals.server
```

Then open:

```text
http://127.0.0.1:8000
```

## Test

```bash
PYTHONPATH=app/backend python3 -m unittest discover app/backend/tests
```

## Scientific formulas

### Hydrogenic orbital

```text
psi_nlm(r, theta, phi) = R_nl(r) Y_lm(theta, phi)
rho = 2 Z_eff r / n
```

Implemented in:

- `qm_orbitals.atomic.radial_wavefunction`
- `qm_orbitals.atomic.real_spherical_harmonic`
- `qm_orbitals.atomic.orbital_value`

### Two-electron display

```text
Psi(r1, r2) = psi(r1) psi(r2) chi_singlet
rho(r) = 2 |psi(r)|^2
```

Implemented in:

- `qm_orbitals.atomic.orbital_point_cloud`

The UI displays the one-electron density for an independent closed-shell pair.
It does not display the full six-dimensional two-electron wavefunction.

### LCAO

```text
psi = c_A chi_A + c_B chi_B
```

Implemented in:

- `qm_orbitals.lcao.diatomic_lcao_value`

### Huckel

```text
H_ii = alpha
H_ij = beta when atoms i and j are adjacent
H c_k = E_k c_k
```

Implemented in:

- `qm_orbitals.huckel.solve_huckel`

## Environment policy

Do not install scientific dependencies into the system Python.

When PySCF/Psi4 work starts, create an isolated conda/mamba environment such as:

```bash
conda create -n qm-lecture -c conda-forge python=3.12 numpy scipy pyscf
conda activate qm-lecture
```

Psi4 can be added in a separate environment if dependency resolution becomes
fragile.
