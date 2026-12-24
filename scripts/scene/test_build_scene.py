import contextlib
import io
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import build_scene  # noqa: E402

PLATE_FILES = ("DesktopPlates.tsx", "CompactPlates.tsx", "MobilePlates.tsx", "StarField.tsx")


def read_lf(path):
    # Normalised because Windows checkouts may convert the committed files to CRLF.
    with open(path, "rb") as fh:
        return fh.read().replace(b"\r\n", b"\n")


class CommittedPlates(unittest.TestCase):
    def test_regeneration_matches_committed_plates(self):
        with tempfile.TemporaryDirectory() as out:
            with contextlib.redirect_stdout(io.StringIO()):
                build_scene.main(out)
            for name in PLATE_FILES:
                with self.subTest(plate=name):
                    self.assertEqual(
                        read_lf(os.path.join(out, name)),
                        read_lf(os.path.join(build_scene.OUT, name)),
                        f"{name} differs from the builder output: edit build_scene.py and regenerate, never hand-edit",
                    )


class Helpers(unittest.TestCase):
    def test_n_rounds_to_one_decimal_and_drops_trailing_zero(self):
        self.assertEqual(build_scene.n(12.0), "12")
        self.assertEqual(build_scene.n(12.34), "12.3")

    def test_n_never_emits_negative_zero(self):
        self.assertEqual(build_scene.n(-0.04), "0")
        self.assertEqual(build_scene.n(-0.0), "0")

    def test_lcg_is_deterministic_and_in_unit_range(self):
        first, second = build_scene.lcg(41), build_scene.lcg(41)
        a = [next(first) for _ in range(5)]
        self.assertEqual(a, [next(second) for _ in range(5)])
        self.assertTrue(all(0 <= v <= 1 for v in a))
        self.assertNotEqual(a, [next(build_scene.lcg(42)) for _ in range(5)])


if __name__ == "__main__":
    unittest.main()
