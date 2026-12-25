# Cuts two open-licence fonts down to the letters the games use. Needs fonttools and brotli.
#   python tools/popups/fonts.py <folder with onest-latin.woff2 and noto-sans-thai.woff2>
import glob, os, sys
from fontTools import subset

here = os.path.dirname(os.path.abspath(__file__))
used = set("".join(open(f, encoding="utf8").read() for f in glob.glob(here + "/src/*.*js")))
os.makedirs(here + "/art/fonts", exist_ok=True)
for name, source, letters in [
    ("onest", "onest-latin.woff2", {chr(c) for c in range(32, 127)} | {"\u00d7"}),
    ("thai", "noto-sans-thai.woff2", {c for c in used if "\u0e00" <= c <= "\u0e7f"} | {" ", "\u0e4d"}),
]:
    options = subset.Options(flavor="woff2", layout_features=["*"])
    font = subset.load_font(os.path.join(sys.argv[1], source), options)
    cutter = subset.Subsetter(options)
    cutter.populate(text="".join(letters))
    cutter.subset(font)
    out = f"{here}/art/fonts/{name}.woff2"
    subset.save_font(font, out, options)
    print(name, os.path.getsize(out), "bytes")
