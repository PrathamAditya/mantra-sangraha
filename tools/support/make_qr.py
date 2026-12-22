"""Make the UPI QR codes for /support/ (assets/support/). Run once when a UPI ID changes:
    python3 -m venv /tmp/qr && /tmp/qr/bin/pip install segno==1.6.1 && /tmp/qr/bin/python tools/support/make_qr.py
The SVG is drawn in currentColor so it follows the page's ink; the PNG has a white quiet zone, for saving and paying from
the gallery in GPay or PhonePe. No amount is fixed (no am=), so the payer types what they wish."""
import os
import segno

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "assets", "support")
os.makedirs(OUT, exist_ok=True)
URI = "upi://pay?pa=prathamadityasalhotra-1@oksbi&pn=Mantra%20Sangraha&cu=INR&tn=Mantra%20Sangraha"
q = segno.make(URI, error="m", micro=False)
svg = os.path.join(OUT, "upi-qr.svg")
q.save(svg, scale=1, border=2, dark="#000", light=None, xmldecl=False, svgns=True)
# draw in the page's ink (segno only takes literal colours)
t = open(svg, encoding="utf-8").read().replace('stroke="#000"', 'stroke="currentColor"')
open(svg, "w", encoding="utf-8").write(t)
q.save(os.path.join(OUT, "upi-qr.png"), scale=10, border=4, dark="#1c1713", light="#ffffff")
print("version", q.version, "->", OUT)
