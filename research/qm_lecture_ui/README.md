# QM Lecture UI/Game Research Pack

Collected on: 2026-04-24 (Asia/Tokyo)

This folder contains the first-pass research and planning set for a lecture-oriented
UI/game about atomic orbitals, molecular orbitals, and how they change with
quantum numbers.

## What is saved here

- `sources/annotated_sources.md`
  A curated source catalog with implementation notes.
- `notes/theory_and_approximations.md`
  The theory map, required math, low-cost approximation ladder, and compute tradeoffs.
- `plans/software_development_plan.md`
  The proposed software scope, architecture, milestones, and risks.

## Important interpretation rule

The software must distinguish at least five different objects:

- hydrogenic textbook atomic orbitals
- effective-nuclear-charge atomic orbitals
- Gaussian basis functions
- canonical molecular orbitals from SCF/DFT
- simplified model orbitals such as Huckel pi orbitals

They are related, but they are not the same object. A major design goal is to
prevent students from collapsing these concepts into one.

## Current local environment

- Workspace is not currently a Git repository.
- Python 3.13.2 is available.
- Node v23.7.0 and npm 10.9.2 are available.
- NumPy is available.
- SciPy is not installed.
- PySCF is not installed.
- Psi4 is not installed.

## Immediate recommendation

Build the first classroom-ready version without live ab initio calculations.

1. Start with analytic hydrogenic orbitals so the response is instant.
2. Add effective-nuclear-charge variants to connect quantum numbers to many-electron trends.
3. Add tiny-matrix LCAO and Huckel modules for molecular orbitals.
4. Add precomputed PySCF/Psi4 cube assets only after the conceptual core works.

## Why this sequencing is technically sound

- Analytic hydrogenic orbitals are exact for the one-electron atom and very cheap.
- Small-matrix LCAO/Huckel models are fast enough for real-time interaction.
- PySCF/Psi4 are best used as offline or background asset generators for lecture content,
  not as the first interactive layer.

## Copyright and mirroring note

For paywalled or restricted journal content, this repository stores bibliographic
metadata and research notes rather than full-text copies. Open teaching pages and
official documentation are linked directly in the source catalog.
