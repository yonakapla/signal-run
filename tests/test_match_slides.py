import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools"))
from match_slides import anchor, best_slide, build_map, slides_from_html, top_slides

PAGE = """
<section id="slide-001"><figcaption><p>Welcome to the course.</p></figcaption></section>
<section id="slide-002"><figcaption><p>The ELBO and the evidence gap.</p></figcaption></section>
"""


class MatchSlidesTest(unittest.TestCase):
    def test_slides_from_html_splits_on_anchor_ids(self):
        slides = slides_from_html(PAGE)
        self.assertEqual([number for number, _ in slides], [1, 2])
        self.assertIn("ELBO", slides[1][1])

    def test_best_slide_prefers_shared_rare_words(self):
        slides = [(1, "the model the data the loss the model"), (2, "the evidence gap between ELBO and log evidence")]
        number, _ = best_slide("How large is the evidence gap of the ELBO?", slides)
        self.assertEqual(number, 2)

    def test_top_slides_ranks_best_first(self):
        slides = [(1, "welcome"), (2, "ELBO evidence gap"), (3, "the ELBO")]
        self.assertEqual([n for n, _ in top_slides("ELBO evidence gap", slides, 2)], [2, 3])

    def test_low_score_gets_no_anchor(self):
        questions = [{"id": "c-x", "text": "completely unrelated words here", "source": "s"}]
        result = build_map(questions, {"s": ("html", [(1, "ELBO evidence gap")])}, {}, threshold=0.2)
        self.assertNotIn("c-x", result)

    def test_anchor_format(self):
        self.assertEqual(anchor("html", 7), "#slide-007")
        self.assertEqual(anchor("pdf", 7), "#page=7")

    def test_override_wins(self):
        questions = [{"id": "c-x", "text": "ELBO evidence gap", "source": "s"}]
        result = build_map(questions, {"s": ("html", [(1, "ELBO evidence gap")])}, {"c-x": "#slide-010"}, threshold=0.0)
        self.assertEqual(result["c-x"], "#slide-010")


if __name__ == "__main__":
    unittest.main()
