import math
import unittest

from qm_orbitals.atomic import QuantumNumbers, allowed_quantum_numbers, orbital_point_cloud, orbital_value, radial_wavefunction


class AtomicOrbitalTests(unittest.TestCase):
    def test_quantum_number_nodes(self):
        qn = QuantumNumbers(n=3, l=1, m=0)
        qn.validate()
        self.assertEqual(qn.radial_nodes, 1)
        self.assertEqual(qn.angular_nodes, 1)
        self.assertEqual(qn.total_nodes, 2)

    def test_allowed_quantum_number_count(self):
        self.assertEqual(len(allowed_quantum_numbers(3)), 14)

    def test_1s_radial_at_origin(self):
        self.assertAlmostEqual(radial_wavefunction(1, 0, 0.0), 2.0, places=12)

    def test_2pz_has_zero_at_equatorial_point(self):
        value = orbital_value(2, 1, 0, 1.0, 0.0, 0.0)
        self.assertTrue(math.isclose(value, 0.0, abs_tol=1e-12))

    def test_invalid_quantum_numbers_fail(self):
        with self.assertRaises(ValueError):
            QuantumNumbers(n=2, l=2, m=0).validate()

    def test_two_electron_density_is_recorded(self):
        cloud = orbital_point_cloud(1, 0, 0, electron_count=2, grid_size=9, max_points=100)
        self.assertEqual(cloud["electron_count"], 2)
        self.assertIn("rho(r) = 2 |psi(r)|^2", cloud["electron_model"]["formula"])
        self.assertIn("density", cloud["points"][0])


if __name__ == "__main__":
    unittest.main()
