# Quantum Orbital Lab

Lecture-oriented UI and scientific core for exploring hydrogenic atomic
orbitals and one- or two-electron teaching displays.

## Current scope

This first implementation intentionally avoids installing packages into global
or shared environments. It runs from this repository with the system Python and
the Python standard library.

Included:

- hydrogenic real atomic orbitals
- independent one-electron and two-electron closed-shell displays
- quantum number validation and node counts
- radial function samples
- fixed-scale normalized radial and angular plots for comparison
- English/Japanese UI text switching
- 3D orbital point-cloud visualization
- static browser UI served by a local Python server

Not included yet:

- LCAO or Huckel modules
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

Stop the server with `Ctrl-C` in the terminal.

## Use from GitHub

After this project is pushed to GitHub, other users can run it locally with:

```bash
git clone <repository-url>
cd Quantum_chemistry
PYTHONPATH=app/backend python3 -m qm_orbitals.server
```

Then open:

```text
http://127.0.0.1:8000
```

No `pip install`, `npm install`, or conda environment is required for the current
AO-only prototype.

## Publish to GitHub

This repository is already initialized locally with commits. To publish it:

1. Create an empty repository on GitHub.
2. Copy the new repository URL.
3. Add the remote from this local repository.
4. Push the `main` branch.

Example with SSH:

```bash
git remote add origin git@github.com:<owner>/<repo>.git
git push -u origin main
```

Example with HTTPS:

```bash
git remote add origin https://github.com/<owner>/<repo>.git
git push -u origin main
```

Check that the remote is set:

```bash
git remote -v
```

Important: this app uses a small Python local server for `/api/orbital` and
`/api/radial`. GitHub Pages cannot run that Python backend directly. GitHub is
currently suitable for sharing the source code; users should clone and run the
local server. A later static-only build or hosted backend would be needed for a
one-click public web page.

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

## Environment policy

Do not install scientific dependencies into the system Python.

When PySCF/Psi4 work starts, create an isolated conda/mamba environment such as:

```bash
conda create -n qm-lecture -c conda-forge python=3.12 numpy scipy pyscf
conda activate qm-lecture
```

Psi4 can be added in a separate environment if dependency resolution becomes
fragile.
