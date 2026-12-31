#!/usr/bin/env python3
"""Calendar and safety checks for the Special Day agent. Standard library only."""
import argparse
import datetime as dt
import json
import re
import struct
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DHAKA = dt.timezone(dt.timedelta(hours=6))
STAGES = [(15, "verify"), (7, "draft"), (3, "design"), (1, "approve"), (0, "publish")]
FIELDS = ("id", "name_en", "name_bn", "date", "date_status", "recognition", "geography", "theme", "source_url",
          "verified_on", "category", "priority", "byline", "focus", "publish_at", "promotion_allowed", "note")
POST_FIELDS = ("occasion_id", "facebook", "short_caption", "community", "hashtags", "cta", "sources", "publish_at", "byline")
CURE = re.compile(r"(কর্ড ব্লাড|স্টেম সেল|cord blood|stem cell)[^।.\n]{0,80}(নিরাময়|আরোগ্য|সারিয়ে|ভালো হয়|\bcures?\b|\bheals?\b)", re.I)
DOSE = re.compile(r"[\d০-৯]+\s*(mg|ml|mcg|মি\.?গ্রা|মিলিগ্রাম|মাইক্রোগ্রাম|এমজি)", re.I)
PHONE = re.compile(r"(?:\+?৮৮|\+?88)?[0০][1১][\d০-৯\- ]{9,}")
SALES = re.compile(r"(প্যাকেজ|অফার|ছাড়|বুকিং|ব্যাংকিং সেবা|discount|offer|package)", re.I)


def load(path=ROOT / "occasion_calendar.json"):
    return json.loads(Path(path).read_text(encoding="utf-8"))["occasions"]


def validate(items):
    errors, seen = [], set()
    for o in items:
        i = o.get("id", "?")
        errors += [f"{i}: missing {f}" for f in FIELDS if f not in o]
        if i in seen:
            errors.append(f"{i}: duplicate id")
        seen.add(i)
        try:
            day = dt.date.fromisoformat(o["date"])
            pub = dt.datetime.fromisoformat(o["publish_at"])
        except (KeyError, ValueError) as e:
            errors.append(f"{i}: bad date ({e})")
            continue
        if pub.utcoffset() != dt.timedelta(hours=6):
            errors.append(f"{i}: publish_at is not Bangladesh time")
        if not 0 <= (day - pub.date()).days <= 1:
            errors.append(f"{i}: publish_at does not match the date")
        if o["date_status"] not in ("verified", "moon_dependent", "unverified"):
            errors.append(f"{i}: unknown date_status")
        if o["date_status"] == "verified" and o["recognition"] != "fixed" and not o["source_url"]:
            errors.append(f"{i}: verified without a source")
        if o["byline"] not in ("family", "md") or o["priority"] not in ("A", "B", "C"):
            errors.append(f"{i}: bad byline or priority")
        if o["category"] in ("national", "religious") and o["promotion_allowed"]:
            errors.append(f"{i}: promotion must be off")
    return errors


def due(items, today):
    """Work open today: from 15 days before publishing to 3 days after. A late start shows the stage it should have reached."""
    rows = []
    for o in items:
        left = (dt.datetime.fromisoformat(o["publish_at"]).date() - today).days
        if -3 <= left <= 15:
            stage = "review" if left < 0 else [s for d, s in STAGES if left <= d][-1]
            rows.append((left, stage, o))
    return sorted(rows, key=lambda r: (r[0], r[2]["priority"]))


def png_size(path):
    head = Path(path).read_bytes()[:24]
    return struct.unpack(">II", head[16:24]) if head[:8] == b"\x89PNG\r\n\x1a\n" else None


def check(folder, items):
    """Return (errors, warnings). Errors block the post; warnings must be told to the owner."""
    folder, errors, warnings = Path(folder), [], []
    post = json.loads((folder / "post.json").read_text(encoding="utf-8"))
    errors += [f"post.json: missing {f}" for f in POST_FIELDS if not post.get(f)]
    o = next((x for x in items if x["id"] == post.get("occasion_id")), None)
    if not o:
        return errors + ["occasion_id is not in the calendar"], warnings
    design = (folder / "design.html").read_text(encoding="utf-8")
    visible = re.sub(r"<style.*?</style>|<[^>]+>", " ", design, flags=re.S)
    text = "\n".join([visible] + [str(post.get(k, "")) for k in ("facebook", "short_caption", "community", "cta", "video")])
    if post.get("byline") != o["byline"]:
        errors.append(f"byline must be {o['byline']}")
    if o["byline"] == "family" and re.search("মোস্তাফিজুর|Mostafizur|ব্যবস্থাপনা পরিচালক", text):
        errors.append("a family post must not carry the Managing Director's name")
    if post.get("publish_at") != o["publish_at"]:
        errors.append("publish_at differs from the calendar")
    if CURE.search(text):
        errors.append("cure claim about cord blood or stem cells")
    if DOSE.search(text):
        errors.append("medicine dose")
    if not o["promotion_allowed"] and (PHONE.search(text) or SALES.search(text)):
        errors.append("phone number or sales words on a day without promotion")
    for s in post.get("sources") or []:
        if not (str(s.get("url", "")).startswith("https://") and s.get("supports")):
            errors.append("each source needs an https url and what it supports")
    for name, size in (("square.png", (1080, 1080)), ("vertical.png", (1080, 1920))):
        if not (folder / name).exists() or png_size(folder / name) != size:
            errors.append(f"{name} missing or not {size[0]}x{size[1]}")
    if o["recognition"] == "awareness_month":
        warnings.append("awareness month chosen by us, not an official day: do not call it one")
    elif o["date_status"] == "unverified":
        errors.append("date is unverified: confirm it on the official source first")
    if o["date_status"] == "moon_dependent":
        warnings.append("moon-dependent: publish only after the official announcement")
    if post.get("doctor_check"):
        warnings.append("doctor check needed")
    return errors, warnings


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("command", choices=("validate", "due", "check"))
    p.add_argument("folder", nargs="?")
    p.add_argument("--date", type=dt.date.fromisoformat, default=dt.datetime.now(DHAKA).date())
    a = p.parse_args(argv)
    items = load()
    if a.command == "validate":
        errors = validate(items)
        print("\n".join(errors) or f"{len(items)} occasions, no problems")
        return bool(errors)
    if a.command == "due":
        for left, stage, o in due(items, a.date):
            print(f"{left:+3d} days | {stage:7} | {o['priority']} | {o['id']} | {o['name_en']} | {o['date']} {o['date_status']} | signed: {o['byline']}")
        return 0
    if not a.folder:
        p.error("check needs a content folder")
    errors, warnings = check(a.folder, items)
    print("\n".join([f"ERROR {e}" for e in errors] + [f"TELL OWNER {w}" for w in warnings]) or "ok")
    return bool(errors)


if __name__ == "__main__":
    sys.exit(main())
