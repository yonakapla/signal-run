import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from build_portable import build


class PortableBuildTest(unittest.TestCase):
    def test_inlines_every_script_and_the_stylesheet(self):
        with tempfile.TemporaryDirectory() as folder:
            build(Path(folder))
            page = (Path(folder) / "Signal-Run.html").read_text()
        self.assertNotIn("<script src=", page)
        self.assertNotIn('rel="stylesheet"', page)
        self.assertIn("globalThis.embeddedPlaybook=", page)
        self.assertIn("globalThis.concepts = concepts", page)


if __name__ == "__main__":
    unittest.main()
