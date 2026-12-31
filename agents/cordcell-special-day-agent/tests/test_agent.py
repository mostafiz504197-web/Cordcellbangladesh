import copy
import datetime as dt
import json
import struct
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import agent  # noqa: E402

ITEMS = agent.load()


def make(occ, **change):
    o = next(x for x in ITEMS if x["id"] == occ)
    d = Path(tempfile.mkdtemp())
    post = dict(occasion_id=occ, facebook="সচেতন হোন", short_caption="সচেতন হোন", community="সচেতন হোন", hashtags=["#x"], cta="শেয়ার করুন",
                sources=[{"url": "https://www.who.int/campaigns", "supports": "date"}], publish_at=o["publish_at"], byline=o["byline"])
    post.update(change)
    (d / "post.json").write_text(json.dumps(post), encoding="utf-8")
    (d / "design.html").write_text("<p>সচেতন হোন</p>", encoding="utf-8")
    for n, h in (("square", 1080), ("vertical", 1920)):
        (d / f"{n}.png").write_bytes(b"\x89PNG\r\n\x1a\n" + b"\0" * 8 + struct.pack(">II", 1080, h))
    return agent.check(d, ITEMS)


class Calendar(unittest.TestCase):
    def test_real_calendar_is_valid(self):
        self.assertEqual(agent.validate(ITEMS), [])

    def test_duplicate_id_is_caught(self):
        self.assertTrue(any("duplicate" in e for e in agent.validate(ITEMS + [ITEMS[0]])))

    def test_verified_needs_source(self):
        bad = copy.deepcopy(next(o for o in ITEMS if o["id"] == "SD-2027-WCD"))
        bad["source_url"] = None
        self.assertTrue(agent.validate([bad]))

    def test_md_signs_only_a_few(self):
        self.assertEqual({o["id"] for o in ITEMS if o["byline"] == "md"},
                         {"SD-2027-EKUSHEY", "SD-2027-FITR", "SD-2027-INDEP", "SD-2027-ADHA", "SD-2027-VICTORY", "SD-2028-NY2028"})

    def test_stages(self):
        def stage(day):
            return {o["id"]: s for _, s, o in agent.due(ITEMS, dt.date.fromisoformat(day))}.get("SD-2027-WCD")
        self.assertEqual([stage(d) for d in ("2027-01-19", "2027-01-20", "2027-01-28", "2027-02-01", "2027-02-03", "2027-02-04", "2027-02-05", "2027-02-08")],
                         [None, "verify", "draft", "design", "approve", "publish", "review", None])


class Post(unittest.TestCase):
    def test_good_post(self):
        self.assertEqual(make("SD-2027-WCD"), ([], []))

    def test_blocks(self):
        for occ, change in (("SD-2027-WCD", {"byline": "md"}),
                            ("SD-2027-WCD", {"facebook": "মুহাম্মদ মোস্তাফিজুর রহমান"}),
                            ("SD-2027-WCD", {"facebook": "কর্ড ব্লাড দিয়ে ক্যান্সার নিরাময় হয়"}),
                            ("SD-2027-WCD", {"facebook": "প্রতিদিন ৫০০ mg খান"}),
                            ("SD-2027-WCD", {"sources": []}),
                            ("SD-2027-EKUSHEY", {"facebook": "কল করুন 01312178913"}),
                            ("SD-2027-EKUSHEY", {"facebook": "কল করুন ০১৩১২১৭৮৯১৩"}),
                            ("SD-2027-MOTHER", {})):
            with self.subTest(occ=occ, change=change):
                self.assertTrue(make(occ, **change)[0])

    def test_own_date_is_allowed_with_a_warning(self):
        errors, warnings = make("SD-2027-CCAM")
        self.assertEqual(errors, [])
        self.assertTrue(warnings)

    def test_moon_dependent_warns(self):
        errors, warnings = make("SD-2027-FITR")
        self.assertEqual(errors, [])
        self.assertTrue(warnings)


if __name__ == "__main__":
    unittest.main()
