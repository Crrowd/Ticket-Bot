# Vergleicht die Wörter der neuen PDFs mit den Originalen in entwurf/pdf_original/.
import subprocess, collections, re, os
HIER = os.path.dirname(os.path.abspath(__file__)); W = os.path.dirname(os.path.dirname(HIER))
def woerter(pfad):
    t = subprocess.run(["pdftotext", pfad, "-"], capture_output=True, text=True).stdout
    t = t.replace("…", "...").replace("–", "–")
    t = re.sub(r"_+", " ", t)
    t = re.sub(r"(\w)-\n(\w)", r"\1-\2", t)          # Zeilenumbruch nach Bindestrich
    return [w for w in t.split() if w not in ("•", "ñ", "●", "▪")]
for name in ["Ferienplan_2026_27", "Medikamentenvereinbarung", "HortABC"]:
    a = collections.Counter(woerter(os.path.join(W, "entwurf/pdf_original", name + ".pdf")))
    b = collections.Counter(woerter(os.path.join(W, "downloads", name + ".pdf")))
    fehlt, extra = a - b, b - a
    print(f"{name}: Original {sum(a.values())} Wörter, neu {sum(b.values())}")
    print("  fehlt:      ", dict(fehlt) or "nichts")
    print("  zusätzlich: ", dict(extra) or "nichts")
