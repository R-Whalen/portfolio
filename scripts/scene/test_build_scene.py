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


if __name__ == "__main__":
    unittest.main()
