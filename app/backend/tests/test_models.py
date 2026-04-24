import unittest

from qm_orbitals.huckel import solve_chain
from qm_orbitals.lcao import diatomic_lcao_value
from qm_orbitals.toy_functional import lda_exchange_energy_density


class ModelTests(unittest.TestCase):
    def test_ethylene_huckel_levels(self):
        result = solve_chain(2, alpha=0.0, beta=-1.0)
        self.assertAlmostEqual(result.eigenvalues[0], -1.0)
        self.assertAlmostEqual(result.eigenvalues[1], 1.0)
        self.assertEqual(result.homo_index, 0)
        self.assertEqual(result.lumo_index, 1)

    def test_lcao_antibonding_node_at_center(self):
        value = diatomic_lcao_value(0.0, 0.0, 0.0, distance=2.0, coefficient_a=1.0, coefficient_b=-1.0)
        self.assertAlmostEqual(value, 0.0, places=12)

    def test_toy_exchange_is_negative_for_positive_density(self):
        result = lda_exchange_energy_density(0.1)
        self.assertLess(result["epsilon_x"], 0.0)
        self.assertLess(result["energy_density"], 0.0)


if __name__ == "__main__":
    unittest.main()
