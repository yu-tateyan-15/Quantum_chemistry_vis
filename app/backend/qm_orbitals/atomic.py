"""Hydrogenic atomic orbitals for lecture-scale visualization.

The formulas use atomic units with the Bohr radius set to 1.
"""

from __future__ import annotations

from dataclasses import dataclass
from math import cos, exp, factorial, pi, sin, sqrt


MAX_N = 5


@dataclass(frozen=True)
class QuantumNumbers:
    """Allowed hydrogenic quantum numbers."""

    n: int
    l: int
    m: int

    def validate(self) -> None:
        if self.n < 1 or self.n > MAX_N:
            raise ValueError(f"n must be between 1 and {MAX_N}")
        if self.l < 0 or self.l >= self.n:
            raise ValueError("l must satisfy 0 <= l < n")
        if self.m < -self.l or self.m > self.l:
            raise ValueError("m must satisfy -l <= m <= l")

    @property
    def radial_nodes(self) -> int:
        return self.n - self.l - 1

    @property
    def angular_nodes(self) -> int:
        return self.l

    @property
    def total_nodes(self) -> int:
        return self.n - 1


def allowed_quantum_numbers(max_n: int = MAX_N) -> list[dict[str, int]]:
    """Return all allowed `(n, l, m)` combinations up to `max_n`."""

    if max_n < 1 or max_n > MAX_N:
        raise ValueError(f"max_n must be between 1 and {MAX_N}")
    values: list[dict[str, int]] = []
    for n in range(1, max_n + 1):
        for l in range(n):
            for m in range(-l, l + 1):
                values.append({"n": n, "l": l, "m": m})
    return values


def associated_laguerre(k: int, alpha: int, x: float) -> float:
    """Evaluate L_k^alpha(x) for non-negative integer `k` and `alpha`."""

    if k < 0:
        raise ValueError("k must be non-negative")
    if alpha < 0:
        raise ValueError("alpha must be non-negative")

    total = 0.0
    for i in range(k + 1):
        coefficient = (-1.0) ** i * _comb(k + alpha, k - i) / factorial(i)
        total += coefficient * x**i
    return total


def radial_wavefunction(n: int, l: int, r: float, z_eff: float = 1.0) -> float:
    """Evaluate the hydrogenic radial function R_nl(r).

    Formula:

    rho = 2 Z_eff r / n
    R_nl = sqrt((2Z/n)^3 * (n-l-1)! / (2n(n+l)!))
           * exp(-rho/2) * rho^l * L_{n-l-1}^{2l+1}(rho)
    """

    qn = QuantumNumbers(n=n, l=l, m=0)
    qn.validate()
    if r < 0:
        raise ValueError("r must be non-negative")
    if z_eff <= 0:
        raise ValueError("z_eff must be positive")

    rho = 2.0 * z_eff * r / n
    norm = sqrt((2.0 * z_eff / n) ** 3 * factorial(n - l - 1) / (2.0 * n * factorial(n + l)))
    polynomial = associated_laguerre(n - l - 1, 2 * l + 1, rho)
    return norm * exp(-rho / 2.0) * rho**l * polynomial


def associated_legendre(l: int, m: int, x: float) -> float:
    """Evaluate P_l^m(x), including the Condon-Shortley phase."""

    if l < 0:
        raise ValueError("l must be non-negative")
    if m < 0 or m > l:
        raise ValueError("m must satisfy 0 <= m <= l")
    if x < -1.0 or x > 1.0:
        raise ValueError("x must be in [-1, 1]")

    p_mm = 1.0
    if m > 0:
        somx2 = sqrt(max(0.0, (1.0 - x) * (1.0 + x)))
        factor = 1.0
        for _ in range(1, m + 1):
            p_mm *= -factor * somx2
            factor += 2.0

    if l == m:
        return p_mm

    p_mmp1 = x * (2 * m + 1) * p_mm
    if l == m + 1:
        return p_mmp1

    p_prev = p_mm
    p_current = p_mmp1
    for ell in range(m + 2, l + 1):
        p_next = ((2 * ell - 1) * x * p_current - (ell + m - 1) * p_prev) / (ell - m)
        p_prev = p_current
        p_current = p_next
    return p_current


def real_spherical_harmonic(l: int, m: int, theta: float, phi: float) -> float:
    """Evaluate real spherical harmonics used for chemistry-style orbitals.

    `theta` is the polar angle from the positive z axis. `phi` is the azimuth.
    """

    if m < -l or m > l:
        raise ValueError("m must satisfy -l <= m <= l")
    abs_m = abs(m)
    norm = sqrt((2 * l + 1) / (4.0 * pi) * factorial(l - abs_m) / factorial(l + abs_m))
    legendre = associated_legendre(l, abs_m, cos(theta))
    if m > 0:
        return sqrt(2.0) * norm * legendre * cos(abs_m * phi)
    if m < 0:
        return sqrt(2.0) * norm * legendre * sin(abs_m * phi)
    return norm * legendre


def orbital_value(n: int, l: int, m: int, x: float, y: float, z: float, z_eff: float = 1.0) -> float:
    """Evaluate the real hydrogenic orbital psi_nlm at Cartesian coordinates."""

    qn = QuantumNumbers(n=n, l=l, m=m)
    qn.validate()
    r = sqrt(x * x + y * y + z * z)
    if r == 0.0:
        theta = 0.0
        phi = 0.0
    else:
        theta = _acos_clamped(z / r)
        phi = _atan2(y, x)
    return radial_wavefunction(n, l, r, z_eff) * real_spherical_harmonic(l, m, theta, phi)


def radial_distribution(n: int, l: int, r_values: list[float], z_eff: float = 1.0) -> list[dict[str, float]]:
    """Return R_nl(r) and r^2 R_nl(r)^2 samples for plotting."""

    QuantumNumbers(n=n, l=l, m=0).validate()
    samples: list[dict[str, float]] = []
    for r in r_values:
        radial = radial_wavefunction(n, l, r, z_eff)
        samples.append({"r": r, "radial": radial, "distribution": r * r * radial * radial})
    return samples


def orbital_point_cloud(
    n: int,
    l: int,
    m: int,
    z_eff: float = 1.0,
    electron_count: int = 1,
    grid_size: int = 31,
    threshold_fraction: float = 0.20,
    max_points: int = 5200,
) -> dict[str, object]:
    """Sample an orbital on a Cartesian grid and keep high-amplitude points."""

    qn = QuantumNumbers(n=n, l=l, m=m)
    qn.validate()
    if electron_count not in (1, 2):
        raise ValueError("electron_count must be 1 or 2")
    if grid_size < 9 or grid_size > 55:
        raise ValueError("grid_size must be between 9 and 55")
    if threshold_fraction < 0.0 or threshold_fraction > 0.95:
        raise ValueError("threshold_fraction must be between 0 and 0.95")
    if max_points < 100 or max_points > 16000:
        raise ValueError("max_points must be between 100 and 16000")

    extent = max(6.0, float(n * n) * 1.6 / z_eff)
    step = 2.0 * extent / (grid_size - 1)
    candidates: list[dict[str, float]] = []
    max_abs = 0.0

    for ix in range(grid_size):
        x = -extent + ix * step
        for iy in range(grid_size):
            y = -extent + iy * step
            for iz in range(grid_size):
                z = -extent + iz * step
                value = orbital_value(n, l, m, x, y, z, z_eff)
                abs_value = abs(value)
                max_abs = max(max_abs, abs_value)
                candidates.append(
                    {
                        "x": x,
                        "y": y,
                        "z": z,
                        "value": value,
                        "density": electron_count * value * value,
                        "abs": abs_value,
                    }
                )

    cutoff = max_abs * threshold_fraction
    kept = [point for point in candidates if point["abs"] >= cutoff]
    kept.sort(key=lambda item: item["abs"], reverse=True)
    points = kept[:max_points]
    for point in points:
        point["amplitude"] = point.pop("abs") / max_abs if max_abs > 0 else 0.0

    return {
        "quantum_numbers": {
            "n": n,
            "l": l,
            "m": m,
            "radial_nodes": qn.radial_nodes,
            "angular_nodes": qn.angular_nodes,
            "total_nodes": qn.total_nodes,
        },
        "model": "hydrogenic_real_orbital",
        "electron_model": _electron_model(electron_count),
        "electron_count": electron_count,
        "units": "bohr_radius_atomic_units",
        "extent": extent,
        "max_abs": max_abs,
        "points": points,
    }


def _electron_model(electron_count: int) -> dict[str, str]:
    if electron_count == 1:
        return {
            "name": "one-electron orbital amplitude",
            "formula": "psi_nlm(r,theta,phi) = R_nl(r) Y_lm(theta,phi)",
            "visualized_quantity": "signed orbital amplitude psi",
        }
    return {
        "name": "two-electron independent closed-shell pair",
        "formula": "Psi(r1,r2) = psi(r1) psi(r2) chi_singlet; rho(r) = 2 |psi(r)|^2",
        "visualized_quantity": "one-electron density rho(r), not the full 6D two-electron wavefunction",
    }


def _comb(n: int, k: int) -> int:
    if k < 0 or k > n:
        return 0
    return factorial(n) // (factorial(k) * factorial(n - k))


def _acos_clamped(value: float) -> float:
    from math import acos

    return acos(max(-1.0, min(1.0, value)))


def _atan2(y: float, x: float) -> float:
    from math import atan2

    return atan2(y, x)
