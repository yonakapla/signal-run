"""Bundle the static game for offline use. Only the Python standard library is needed."""
import argparse
import base64
import json
from pathlib import Path
import re

def build(destination):
    dist = Path(__file__).resolve().parent / "dist"
    destination.mkdir(parents=True, exist_ok=True)
    index = (dist / "index.html").read_text()
    picture = base64.b64encode((dist / "landscape.png").read_bytes()).decode("ascii")
    css = (dist / "style.css").read_text()
    # Declare the image once even though desktop and mobile use different gradients.
    css = css.replace("url('landscape.png')", "var(--orbital-landscape)")
    css = ":root{--orbital-landscape:url('data:image/png;base64," + picture + "')}\n" + css
    # A file:// page cannot install to the home screen, so the single-file build drops those links.
    index = re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>', "", index)
    index = re.sub(r'<link rel="stylesheet" href="style\.css(\?v=[^"]*)?">', lambda _: "<style>" + css + "</style>", index)
    playbook = (dist / "Semester-Game-Playbook.md").read_text()
    script = "<script>globalThis.embeddedPlaybook=" + json.dumps(playbook).replace("<", "\\u003c") + "</script>"
    index = re.sub(r'<script src="concepts\.js', lambda m: script + m[0], index, count=1)
    # The ?v= stamp only busts browser caches; the bundled copy reads the file itself.
    index = re.sub(r'<script src="([^"?]+)(\?v=[^"]*)?"></script>', lambda m: "<script>\n" + (dist / m[1]).read_text() + "\n</script>", index)
    (destination / "Signal-Run.html").write_text(index)
    (destination / "Semester-Game-Playbook.md").write_text(playbook)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    build(parser.parse_args().destination)
