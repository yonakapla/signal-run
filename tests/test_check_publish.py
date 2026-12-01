import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools"))
import json
import tempfile

from check_publish import find_leaks, private_file_texts

PRIVATE = ["The violet kettle sings whenever the moon rises."]


class FindLeaksTest(unittest.TestCase):
    def test_shared_phrase_is_refused(self):
        published = {"dist/a.js": "x the violet kettle sings whenever the moon y"}
        problems = find_leaks(published, PRIVATE, [])
        self.assertEqual(len(problems), 1)
        self.assertIn("dist/a.js", problems[0])

    def test_short_overlap_is_allowed(self):
        published = {"dist/a.js": "the violet kettle sings loudly"}
        self.assertEqual(find_leaks(published, PRIVATE, []), [])

    def test_identifier_is_refused(self):
        published = {"dist/a.js": "made by Jane Placeholder"}
        self.assertEqual(len(find_leaks(published, [], ["placeholder"])), 1)

    def test_forbidden_extension_is_refused(self):
        self.assertEqual(len(find_leaks({"dist/x.pdf": ""}, [], [])), 1)

    def test_notebook_markdown_is_private(self):
        notebook = {"cells": [{"cell_type": "markdown", "source": ["The violet kettle ", "sings whenever the moon rises."]},
                              {"cell_type": "code", "source": ["import numpy as np"]}]}
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "q.ipynb"
            path.write_text(json.dumps(notebook))
            texts = private_file_texts([path], Path(folder) / "cache")
        self.assertEqual(len(find_leaks({"dist/a.js": "the violet kettle sings whenever the moon"}, texts, [])), 1)
        self.assertNotIn("numpy", " ".join(texts))


if __name__ == "__main__":
    unittest.main()
