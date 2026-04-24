"""Small LCAO models for visual teaching."""

from __future__ import annotations

from math import exp, sqrt


def normalized_1s_slater(x: float, y: float, z: float, center_x: float, zeta: float = 1.0) -> float:
    """Evaluate a normalized 1s Slater-type orbital centered on the x axis."""

    if zeta <= 0:
        raise ValueError("zeta must be positive")
    r = sqrt((x - center_x) ** 2 + y * y + z * z)
    return (zeta**3 / 3.141592653589793) ** 0.5 * exp(-zeta * r)


def diatomic_lcao_value(
    x: float,
    y: float,
    z: float,
    distance: float,
    coefficient_a: float,
    coefficient_b: float,
    zeta: float = 1.0,
) -> float:
    """Evaluate c_A chi_A + c_B chi_B for two 1s Slater orbitals."""

    if distance <= 0:
        raise ValueError("distance must be positive")
    chi_a = normalized_1s_slater(x, y, z, -distance / 2.0, zeta)
    chi_b = normalized_1s_slater(x, y, z, distance / 2.0, zeta)
    return coefficient_a * chi_a + coefficient_b * chi_b


def diatomic_lcao_point_cloud(
    distance: float = 2.0,
    coefficient_a: float = 1.0,
    coefficient_b: float = 1.0,
    zeta: float = 1.0,
    grid_size: int = 25,
    threshold_fraction: float = 0.22,
    max_points: int = 2200,
) -> dict[str, object]:
    """Sample a two-orbital LCAO field for browser visualization."""

    if grid_size < 9 or grid_size > 45:
        raise ValueError("grid_size must be between 9 and 45")
    if threshold_fraction < 0.0 or threshold_fraction > 0.95:
        raise ValueError("threshold_fraction must be between 0 and 0.95")

    extent = max(5.0, distance * 1.8)
    step = 2.0 * extent / (grid_size - 1)
    candidates: list[dict[str, float]] = []
    max_abs = 0.0
    for ix in range(grid_size):
        x = -extent + ix * step
        for iy in range(grid_size):
            y = -extent + iy * step
            for iz in range(grid_size):
                z = -extent + iz * step
                value = diatomic_lcao_value(x, y, z, distance, coefficient_a, coefficient_b, zeta)
                abs_value = abs(value)
                max_abs = max(max_abs, abs_value)
                candidates.append({"x": x, "y": y, "z": z, "value": value, "abs": abs_value})

    cutoff = max_abs * threshold_fraction
    points = [point for point in candidates if point["abs"] >= cutoff]
    points.sort(key=lambda item: item["abs"], reverse=True)
    points = points[:max_points]
    for point in points:
        point["amplitude"] = point.pop("abs") / max_abs if max_abs > 0 else 0.0

    return {
        "model": "two_center_1s_lcao",
        "formula": "psi = c_A chi_A + c_B chi_B",
        "parameters": {
            "distance": distance,
            "coefficient_a": coefficient_a,
            "coefficient_b": coefficient_b,
            "zeta": zeta,
        },
        "extent": extent,
        "max_abs": max_abs,
        "points": points,
    }

