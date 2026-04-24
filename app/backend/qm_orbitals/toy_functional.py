"""Small density-functional examples for teaching, not production DFT."""

from __future__ import annotations

from math import pi


def lda_exchange_energy_density(rho: float) -> dict[str, float | str]:
    """Return local Dirac exchange quantities for a positive density.

    This is a teaching-only local exchange model:

    epsilon_x(rho) = -3/4 * (3/pi)^(1/3) * rho^(1/3)
    e_x(rho) = rho * epsilon_x(rho)
    """

    if rho < 0:
        raise ValueError("rho must be non-negative")
    if rho == 0:
        epsilon_x = 0.0
        energy_density = 0.0
    else:
        epsilon_x = -0.75 * (3.0 / pi) ** (1.0 / 3.0) * rho ** (1.0 / 3.0)
        energy_density = rho * epsilon_x
    return {
        "model": "teaching_only_dirac_local_exchange",
        "rho": rho,
        "epsilon_x": epsilon_x,
        "energy_density": energy_density,
        "warning": "This omits correlation, gradients, spin polarization, and self-consistency.",
    }

