"""Huckel molecular orbital models for small pi systems."""

from __future__ import annotations

from dataclasses import dataclass

import numpy as np


@dataclass(frozen=True)
class HuckelResult:
    """Eigenvalues and eigenvectors of a Huckel Hamiltonian."""

    alpha: float
    beta: float
    adjacency: list[list[int]]
    eigenvalues: list[float]
    eigenvectors: list[list[float]]

    @property
    def homo_index(self) -> int:
        electron_count = len(self.adjacency)
        return max(0, electron_count // 2 - 1)

    @property
    def lumo_index(self) -> int:
        return min(len(self.eigenvalues) - 1, self.homo_index + 1)

    def as_dict(self) -> dict[str, object]:
        return {
            "model": "simple_huckel_pi_system",
            "formula": "H_ii = alpha, H_ij = beta for adjacent atoms",
            "alpha": self.alpha,
            "beta": self.beta,
            "adjacency": self.adjacency,
            "eigenvalues": self.eigenvalues,
            "eigenvectors": self.eigenvectors,
            "homo_index": self.homo_index,
            "lumo_index": self.lumo_index,
        }


def chain_adjacency(atom_count: int) -> list[list[int]]:
    """Return the adjacency matrix for a linear conjugated chain."""

    if atom_count < 2 or atom_count > 12:
        raise ValueError("atom_count must be between 2 and 12")
    adjacency = [[0 for _ in range(atom_count)] for _ in range(atom_count)]
    for i in range(atom_count - 1):
        adjacency[i][i + 1] = 1
        adjacency[i + 1][i] = 1
    return adjacency


def solve_huckel(adjacency: list[list[int]], alpha: float = 0.0, beta: float = -1.0) -> HuckelResult:
    """Solve the Huckel eigenproblem for a supplied adjacency matrix."""

    matrix = np.array(adjacency, dtype=float)
    if matrix.ndim != 2 or matrix.shape[0] != matrix.shape[1]:
        raise ValueError("adjacency must be a square matrix")
    if matrix.shape[0] < 2 or matrix.shape[0] > 12:
        raise ValueError("adjacency size must be between 2 and 12")
    if not np.allclose(matrix, matrix.T):
        raise ValueError("adjacency must be symmetric")
    if not np.allclose(np.diag(matrix), np.zeros(matrix.shape[0])):
        raise ValueError("adjacency diagonal must be zero")

    hamiltonian = np.eye(matrix.shape[0]) * alpha + matrix * beta
    eigenvalues, eigenvectors = np.linalg.eigh(hamiltonian)
    return HuckelResult(
        alpha=alpha,
        beta=beta,
        adjacency=[[int(value) for value in row] for row in adjacency],
        eigenvalues=[float(value) for value in eigenvalues],
        eigenvectors=eigenvectors.T.tolist(),
    )


def solve_chain(atom_count: int, alpha: float = 0.0, beta: float = -1.0) -> HuckelResult:
    """Solve the Huckel model for a linear chain with one p orbital per atom."""

    return solve_huckel(chain_adjacency(atom_count), alpha=alpha, beta=beta)

