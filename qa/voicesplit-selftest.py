"""node-free selftest: python3 qa/voicesplit-selftest.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voicesplit import split_words as f
hit = [("The one out there is a Koo-roo-PEE-rah, darling.", "The one out there is a Kuru PEE Rad darling."), ("Nina, that's a Koo-roo-PEE-rah. Look at his feet.", "Nina, that's a Kuru PE rat. Look at his feet.")]
ok = [("The one out there is a Kurupeera, darling.", "The one out there is a Kurupira darling."), ("Nina, that's a Curupira. Look at his feet.", "Nina, that's a curapera. Look at his feet."),
      ("They had killed her father first.", "They had killed her father first."), ("Show me your feet!", "Show me your feet"), ("Goodnight. The black-eyed one", "Good night The black eyed one"), ("It's late, darling.", "It is late darling")]
bad = [t for t, h in hit if not f(t, h.split())] + [t for t, h in ok if f(t, h.split())]
print("voicesplit-selftest:", "FAIL " + " | ".join(bad) if bad else f"PASS ({len(hit)} split names found, {len(ok)} good takes left alone)"); sys.exit(1 if bad else 0)
