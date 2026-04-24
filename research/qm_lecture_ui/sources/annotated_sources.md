# Annotated Sources

Collected on: 2026-04-24 (Asia/Tokyo)

This file is intentionally biased toward primary or official sources:

- official university teaching materials
- official software documentation
- official mathematical references
- peer-reviewed chemistry education papers

For each entry, "use" means how it should inform the product.

## Core quantum mechanics and atomic orbitals

1. MIT OCW 5.111, "Hydrogen atom energy levels"
URL: <https://ocw.mit.edu/courses/5-111-principles-of-chemical-science-fall-2008/resources/lecnotes05/>
Access: open
Use: energy quantization, spectral transitions, and the role of the principal quantum number `n`.
Why it matters: good entry-level lecture framing for the first teaching screen.

2. MIT OCW 5.111, "Hydrogen atom wavefunctions (orbitals)"
URL: <https://ocw.mit.edu/courses/5-111-principles-of-chemical-science-fall-2008/resources/lecnotes06/>
Access: open
Use: orbital shapes, radial probability, and the distinction between wavefunction sign and probability density.
Why it matters: anchors the first interactive AO explorer.

3. MIT OCW 5.61, "lecture21to22.pdf"
URL: <https://ocw.mit.edu/courses/5-61-physical-chemistry-fall-2007/resources/lecture21to22/>
Access: open
Use: total hydrogen wavefunctions, orbital symmetry, and the hydrogen-atom solution at a physical chemistry level.
Why it matters: supports the more rigorous mode for upper-level students.

4. NIST Digital Library of Mathematical Functions, Section 14.30
URL: <https://dlmf.nist.gov/14.30>
Access: open
Use: spherical harmonics, orthogonality, addition theorem, and the angular-momentum eigenvalue equations.
Why it matters: authoritative mathematical reference for the angular part of `psi_nlm`.

5. NIST Atomic Spectroscopy Compendium, "Atomic States, Shells, and Configurations"
URL: <https://www.nist.gov/pml/atomic-spectroscopy-compendium-basic-ideas-notation-data-and-formulas/atomic-spectroscopy-10>
Access: open
Use: allowed quantum numbers, shell/subshell notation, and state labels.
Why it matters: direct support for the "allowed quantum number combinations" game logic.

6. SciPy reference, `scipy.special.sph_harm_y`
URL: <https://docs.scipy.org/doc/scipy/reference/generated/scipy.special.sph_harm_y.html>
Access: open
Use: implementation of spherical harmonics in Python.
Why it matters: the current SciPy reference makes the `theta`/`phi` convention explicit and notes the Condon-Shortley phase.
Implementation note: this convention must be documented in code and UI labels because chemistry texts often swap the angle names.

7. SciPy reference, `scipy.special.assoc_laguerre`
URL: <https://docs.scipy.org/doc/scipy/reference/generated/scipy.special.assoc_laguerre.html>
Access: open
Use: implementation of the generalized Laguerre polynomials in Python.
Why it matters: needed for the radial factor of hydrogenic orbitals.

## Molecular orbitals, approximations, and electronic structure

8. MIT OCW 5.111, "Molecular orbital theory"
URL: <https://ocw.mit.edu/courses/5-111-principles-of-chemical-science-fall-2008/resources/lecnotes14/>
Access: open
Use: bonding/antibonding orbitals, homonuclear and heteronuclear diatomics, and MO diagrams from `s` and `p` AOs.
Why it matters: core source for the MO builder module.

9. MIT OCW 5.61, "lecture28to29.pdf"
URL: <https://ocw.mit.edu/courses/5-61-physical-chemistry-fall-2007/resources/lecture28to29/>
Access: open
Use: Born-Oppenheimer approximation, variational principle, molecular orbital theory, and overlap repulsion.
Why it matters: defines the minimum approximation stack the software should explain explicitly.

10. MIT OCW 5.61, "lecture25.pdf"
URL: <https://ocw.mit.edu/courses/5-61-physical-chemistry-fall-2007/resources/lecture25/>
Access: open
Use: helium atom, noninteracting electron approximation, and independent-electron approximation.
Why it matters: bridges exact hydrogenic orbitals to many-electron approximations without jumping directly to black-box SCF.

11. MIT OCW 5.61, "lecture30.pdf"
URL: <https://ocw.mit.edu/courses/5-61-physical-chemistry-fall-2007/resources/lecture30/>
Access: open
Use: molecular orbital theory, antisymmetrized wavefunctions, and diatomics.
Why it matters: supports the transition from simple LCAO pictures to proper electronic structure language.

12. MIT OCW 5.61, "lecture31.pdf"
URL: <https://ocw.mit.edu/courses/5-61-physical-chemistry-fall-2007/resources/lecture31/>
Access: open
Use: the basic approximation behind Huckel molecular orbital theory for conjugated systems.
Why it matters: ideal fast model for a game-like pi-system module.

13. MIT OCW 5.61, "lecture32to33.pdf"
URL: <https://ocw.mit.edu/courses/5-61-physical-chemistry-fall-2007/resources/lecture32to33/>
Access: open
Use: AO basis selection and polarization basis functions.
Why it matters: critical for explaining why computed orbitals differ from textbook hydrogenic pictures.

14. Psi4 manual, "Basis Sets"
URL: <https://psicode.org/psi4manual/master/basissets.html>
Access: open
Use: Gaussian basis functions, spherical vs Cartesian support, auxiliary bases, diffuse functions, polarization functions.
Why it matters: concrete documentation for the basis-set teaching layer and for offline asset generation.

15. Basis Set Exchange
URL: <https://www.basissetexchange.org/>
Access: open
Use: searchable, up-to-date basis set metadata and export.
Why it matters: practical source for a basis-set browser or instructor-side asset pipeline.

16. Journal of Chemical Education, "Graphical Representation of Huckel Molecular Orbitals"
URL: <https://pubs.acs.org/doi/10.1021/acs.jchemed.9b00687>
Access: metadata/abstract
Use: pedagogical framing for a graphical Huckel module.
Why it matters: directly aligned with a low-cost MO game.

17. Journal of Chemical Education, "Practical Training in Simple Huckel Theory: Matrix Diagonalization for Highly Symmetric Molecules and Visualization of Molecular Orbitals"
URL: <https://pubs.acs.org/doi/abs/10.1021/acs.jchemed.8b00244>
Access: metadata/abstract
Use: concrete examples for symmetry-aware Huckel teaching tasks.
Why it matters: suggests exercises that are computationally light but conceptually strong.

## Official software documentation for implementation

18. PySCF user docs, "How to install PySCF"
URL: <https://pyscf.org/user/install.html>
Access: open
Use: environment setup and packaging decisions.
Why it matters: the docs recommend dedicated conda environments and give a concrete `python=3.12` example, which is useful because the current local Python is 3.13.2.

19. PySCF source docs, `pyscf.tools.cubegen`
URL: <https://pyscf.org/_modules/pyscf/tools/cubegen.html>
Access: open
Use: generation of cube files for densities, orbitals, and electrostatic potential.
Why it matters: gives a direct Python path from computed orbitals to browser-viewable volumetric assets.
Implementation note: grid resolution and margin settings can be exposed in instructor tooling.

20. PySCF user docs, "Extensions"
URL: <https://pyscf.org/user/extensions.html>
Access: open
Use: optional lower-cost semiempirical bridge via `pyscf.semiempirical`.
Why it matters: provides a route to add approximate molecular examples before full ab initio content.

21. Psi4 manual index
URL: <https://psicode.org/psi4manual/master/index.html>
Access: open
Use: overview of Psi4 capabilities, tutorials, and supported workflows.
Why it matters: confirms Psi4 is best treated as an offline or instructor-side quantum engine rather than a front-end runtime dependency.

22. Psi4 manual, "Generation of Cube Files - cubeprop()"
URL: <https://psicode.org/psi4manual/master/cubeprop.html>
Access: open
Use: cube export for orbitals, frontier orbitals, densities, basis functions, and ESP.
Why it matters: strong fit for a precomputed "gallery of real molecules" module.
Implementation note: the docs explicitly warn about grid size and disk usage for large molecules.

23. MolSSI, "Quantum Mechanics Tools: Intermolecular Potential Energy Surfaces"
URL: <https://education.molssi.org/qm-tools/03-inter-pes/index.html>
Access: open
Use: examples of teaching with Psi4 inside Python notebooks, loops over geometric parameters, and 2D/3D plotting.
Why it matters: good model for instructor notebooks and workshop material.

24. MolSSI, "Quantum Mechanics Tools: Basis set convergence of molecular properties"
URL: <https://education.molssi.org/qm-tools/04-vib-freq/index.html>
Access: open
Use: basis-set convergence as a teaching topic.
Why it matters: useful for a more advanced lesson on why orbital shapes and properties depend on basis choice.

25. MolSSI, "Scientific Visualization Using Python - Preparing to Plot"
URL: <https://education.molssi.org/python-visualization/introduction.html>
Access: open
Use: visualization of hydrogen orbitals from precalculated data.
Why it matters: a proof point that a precomputed-data mode is viable for teaching.

## Front-end and visualization stack

26. 3Dmol.js documentation
URL: <https://3dmol.org/doc/>
Access: open
Use: molecular visualization in the browser, direct support for `cube` format, and TypeScript-compatible import patterns.
Why it matters: best first-choice renderer for molecules plus isosurfaces in a teaching web app.

27. 3Dmol.js `VolumeData`
URL: <https://3dmol.csb.pitt.edu/doc/VolumeData.html>
Access: open
Use: parsing volumetric data in `cube`, `dx`, and `vasp` formats.
Why it matters: direct path for rendering orbital grids exported from PySCF/Psi4.

28. VTK.js overview
URL: <https://kitware.github.io/vtk-js/docs/>
Access: open
Use: scientific visualization in the browser, including volumetric methods.
Why it matters: good secondary tool when custom slicing, contouring, or scalar-field interaction goes beyond what 3Dmol.js provides.

29. VTK.js `ImageMarchingCubes`
URL: <https://kitware.github.io/vtk-js/api/Filters_General_ImageMarchingCubes.html>
Access: open
Use: browser-side isosurface generation from scalar volumes.
Why it matters: gives an in-browser fallback if the app wants to compute contours from analytic grids without pre-exported meshes.

## Pedagogy, misconceptions, and game design

30. Journal of Chemical Education, "Visualizing the Hydrogen Atomic Orbitals: A Tool for Undergraduate Physical Chemistry"
URL: <https://pubs.acs.org/doi/10.1021/acs.jchemed.4c00547>
Access: metadata/abstract
Use: a recent teaching-focused precedent specifically about hydrogen-orbital visualization.
Why it matters: validates the core product direction.

31. Journal of Chemical Education, "Inquiry-Based Activities and Games That Engage Students in Learning Atomic Orbitals"
URL: <https://pubs.acs.org/doi/10.1021/acs.jchemed.1c01023>
Access: metadata/abstract
Use: inquiry-based and gamified teaching patterns around atomic orbitals and representational competence.
Why it matters: strong design reference for classroom game loops.

32. Journal of Chemical Education, "Orbitals: Some Fiction and Some Facts"
URL: <https://pubs.acs.org/doi/10.1021/ed200673w>
Access: metadata/abstract
Use: common misconceptions about orbitals, orbital energies, delocalization, and graphical representations.
Why it matters: should directly shape wording, labels, and help text in the product.

33. Journal of Chemical Education, "Molecular Orbital Animations for Organic Chemistry"
URL: <https://pubs.acs.org/doi/10.1021/ed077p790>
Access: metadata/abstract
Use: animation of HOMO/LUMO ideas and reaction-oriented MO thinking.
Why it matters: supports a later extension from static orbitals to orbital interactions.

34. Journal of Chemical Education, "A 3-D Diagram of the Relationships among Atomic Orbitals"
URL: <https://pubs.acs.org/doi/10.1021/ed073p210>
Access: metadata/abstract
Use: visual mapping between quantum numbers and orbital families.
Why it matters: excellent inspiration for a compact "quantum number lattice" mini-game.

35. Journal of Chemical Education, "Orbital plots of the hydrogen atom"
URL: <https://pubs.acs.org/doi/10.1021/ed065p23>
Access: metadata/abstract
Use: historical precedent for educational orbital plotting.
Why it matters: reinforces the long-standing teaching value of interactive orbital graphics.

## Recommended core subset for immediate implementation

If time is limited, start with these sources first:

- MIT 5.111 hydrogen energy levels
- MIT 5.111 hydrogen wavefunctions
- MIT 5.111 molecular orbital theory
- NIST DLMF 14.30
- NIST atomic spectroscopy quantum numbers
- SciPy `sph_harm_y`
- SciPy `assoc_laguerre`
- PySCF `cubegen`
- Psi4 `cubeprop`
- 3Dmol.js docs
- VTK.js `ImageMarchingCubes`
- J Chem Educ 2022 orbitals games paper
- J Chem Educ 2012 misconceptions paper
