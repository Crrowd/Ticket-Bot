# Erzeugt die QR-Codes für die Druckblätter (einmalig nötig; bei neuer Domain erneut ausführen).
# Aufruf im Ordner kinderhort-website:  python3 entwurf/qr_codes.py   (braucht: pip install segno)
import os, segno
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://kinderhort-grombuehl.de/"
CODES = {
    "qr-abo.svg": SITE + "downloads.html#abo",
    "qr-kontakt.svg": SITE + "downloads/kinderhort-grombuehl.vcf",
    "qr-kinderkrippe.svg": SITE + "kinderkrippe.html",
    "qr-kindergarten.svg": SITE + "kindergarten.html",
    "qr-kinderhort.svg": SITE + "kinderhort.html",
}
for name, url in CODES.items():
    segno.make(url, error="m").save(os.path.join(W, "img", name), kind="svg", scale=4, border=0, dark="#1E3B44", xmldecl=False)
    print(name, "→", url)
