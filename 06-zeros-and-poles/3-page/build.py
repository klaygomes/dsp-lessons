import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "_kit"))
import page

shutil.copyfile(HERE.parent / "2-machine" / "fragment.html", HERE / "machine.html")

ok = page.build(HERE.parent)
sys.exit(0 if ok else 1)
