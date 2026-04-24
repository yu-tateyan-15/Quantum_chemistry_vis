"""Local development server for the lecture UI.

The server uses only the Python standard library so it can run without touching
global package state. Scientific routines live in the sibling modules.
"""

from __future__ import annotations

import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from .atomic import allowed_quantum_numbers, orbital_point_cloud, radial_distribution
from .huckel import solve_chain
from .lcao import diatomic_lcao_point_cloud
from .toy_functional import lda_exchange_energy_density


ROOT = Path(__file__).resolve().parents[3]
FRONTEND_DIR = ROOT / "app" / "frontend"


class LectureUiHandler(SimpleHTTPRequestHandler):
    """Serve static UI files and small JSON endpoints."""

    def __init__(self, *args: object, **kwargs: object) -> None:
        super().__init__(*args, directory=str(FRONTEND_DIR), **kwargs)

    def do_GET(self) -> None:  # noqa: N802 - http.server requires this name.
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self._handle_api(parsed.path, parse_qs(parsed.query))
            return
        if parsed.path == "/":
            self.path = "/index.html"
        super().do_GET()

    def _handle_api(self, path: str, query: dict[str, list[str]]) -> None:
        try:
            if path == "/api/allowed":
                payload = allowed_quantum_numbers(_int(query, "max_n", 5))
            elif path == "/api/orbital":
                payload = orbital_point_cloud(
                    n=_int(query, "n", 2),
                    l=_int(query, "l", 1),
                    m=_int(query, "m", 0),
                    z_eff=_float(query, "z_eff", 1.0),
                    grid_size=_int(query, "grid_size", 25),
                    threshold_fraction=_float(query, "threshold", 0.20),
                )
            elif path == "/api/radial":
                n = _int(query, "n", 2)
                l = _int(query, "l", 1)
                z_eff = _float(query, "z_eff", 1.0)
                r_max = max(8.0, float(n * n) * 2.8 / z_eff)
                r_values = [r_max * i / 160 for i in range(161)]
                payload = radial_distribution(n, l, r_values, z_eff)
            elif path == "/api/lcao":
                payload = diatomic_lcao_point_cloud(
                    distance=_float(query, "distance", 2.0),
                    coefficient_a=_float(query, "ca", 1.0),
                    coefficient_b=_float(query, "cb", 1.0),
                    zeta=_float(query, "zeta", 1.0),
                    grid_size=_int(query, "grid_size", 25),
                    threshold_fraction=_float(query, "threshold", 0.22),
                )
            elif path == "/api/huckel":
                payload = solve_chain(
                    atom_count=_int(query, "atoms", 4),
                    alpha=_float(query, "alpha", 0.0),
                    beta=_float(query, "beta", -1.0),
                ).as_dict()
            elif path == "/api/functional":
                payload = lda_exchange_energy_density(_float(query, "rho", 0.05))
            else:
                self._send_json({"error": f"unknown endpoint: {path}"}, status=404)
                return
            self._send_json(payload)
        except ValueError as exc:
            self._send_json({"error": str(exc)}, status=400)

    def _send_json(self, payload: object, status: int = 200) -> None:
        encoded = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)


def run(host: str = "127.0.0.1", port: int = 8000) -> None:
    """Run the local lecture UI server."""

    server = ThreadingHTTPServer((host, port), LectureUiHandler)
    print(f"Serving QM lecture UI at http://{host}:{port}")
    server.serve_forever()


def _int(query: dict[str, list[str]], key: str, default: int) -> int:
    values = query.get(key)
    return int(values[0]) if values else default


def _float(query: dict[str, list[str]], key: str, default: float) -> float:
    values = query.get(key)
    return float(values[0]) if values else default


if __name__ == "__main__":
    run()

