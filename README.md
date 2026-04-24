# Quantum Orbital Lab

Lecture-oriented UI and scientific core for exploring atomic orbitals, simple
linear-combination models, Huckel molecular orbitals, and a teaching-only local
density functional.

## Current scope

This first implementation intentionally avoids installing packages into global
or shared environments. It runs from this repository with the system Python and
the NumPy already available on the machine.

Included:

- hydrogenic real atomic orbitals
- quantum number validation and node counts
- radial function samples
- 3D orbital point-cloud visualization
- two-center 1s LCAO visualization
- simple Huckel pi-chain eigenproblem
- teaching-only local exchange functional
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

### Teaching-only local exchange

```text
epsilon_x(rho) = -3/4 * (3/pi)^(1/3) * rho^(1/3)
e_x(rho) = rho * epsilon_x(rho)
```

Implemented in:

- `qm_orbitals.toy_functional.lda_exchange_energy_density`

This is not a complete DFT implementation. It omits correlation, gradients, spin
polarization, and self-consistency.

## Environment policy

Do not install scientific dependencies into the system Python.

When PySCF/Psi4 work starts, create an isolated conda/mamba environment such as:

```bash
conda create -n qm-lecture -c conda-forge python=3.12 numpy scipy pyscf
conda activate qm-lecture
```

Psi4 can be added in a separate environment if dependency resolution becomes
fragile.

