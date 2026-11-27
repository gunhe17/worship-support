import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
STRICT = "--strict" in sys.argv
if any(arg not in {"--strict"} for arg in sys.argv[1:]):
    sys.exit("usage: python check/design_guard.py [--strict]")

COLOR_EXCEPTIONS = {
    ("features/auth/Login.tsx", "#4285F4"): "Google 로고 규정 색",
    ("features/auth/Login.tsx", "#34A853"): "Google 로고 규정 색",
    ("features/auth/Login.tsx", "#FBBC05"): "Google 로고 규정 색",
    ("features/auth/Login.tsx", "#EA4335"): "Google 로고 규정 색",
    ("app/layout.tsx", "#f6f8fb"): "주소창 색 메타는 CSS 변수를 읽지 못함",
    ("app/layout.tsx", "#0c121b"): "주소창 색 메타는 CSS 변수를 읽지 못함",
}
ARBITRARY_EXCEPTIONS: dict[tuple[str, str], str] = {}

OLD_NAMES = re.compile(r"--w-|(?<![\w-])(?:[a-z-]+:)*(?:text|bg|border|ring|divide)-(?:ink|secondary|surface|selected|selected-border|sidebar|page|accent-text|accent-tint|on-accent|line-strong|success-tint|danger-tint|warning|warning-tint|overlay|banner-ink)(?![\w-])|(?<![\w-])(?:text-(?:label|section|page-title|panel-title|number)|shadow-(?:soft|overlay)|font-bold)(?![\w-])")
RAW_COLOR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(")
RAW_SIZE = re.compile(r"(?<![\w.])\d+(?:\.\d+)?(?:px|rem|em)\b")
ARBITRARY = re.compile(r"(?<![\w-])(?:[a-z0-9\-\[\]&>:*]+:)*[a-z][a-z0-9-]*-\[[^\]\s]+\]")
TEXT_SIZE = re.compile(r"(?<![\w-])(?:[a-z-]+:)*text-(xs|sm|base|lg|xl|[2-9]xl)(?![\w-])")
ROUNDED = re.compile(r"(?<![\w-])(?:[a-z-]+:)*rounded(?:-[trblse]{1,2})?-([a-z0-9]+)(?![\w-])")
SHADOW = re.compile(r"(?<![\w-])(?:[a-z-]+:)*shadow-([a-z0-9-]+)(?![\w/-])")
ROUNDED_OK = {"xs", "sm", "md", "lg", "xl", "control", "small", "full", "none", "inherit"}
SHADOW_OK = {"resting", "floating", "floating-small", "floating-large", "button", "none"}

problems: list[str] = []
warnings: list[str] = []


def sources():
    for folder in ["app", "features", "ui", "lib"]:
        for path in sorted((ROOT / folder).rglob("*")):
            if path.suffix in {".tsx", ".ts", ".css"}:
                yield path, str(path.relative_to(ROOT))


for path, name in sources():
    text = path.read_text()
    for number, line in enumerate(text.splitlines(), 1):
        where = f"{name}:{number}"
        for match in OLD_NAMES.finditer(line):
            problems.append(f"{where} old name {match.group(0)}")
        if name != "app/tokens.css":
            for match in RAW_COLOR.finditer(line):
                value = match.group(0)
                if (name, value) not in COLOR_EXCEPTIONS:
                    problems.append(f"{where} color value outside tokens.css {value}")
        if path.suffix == ".css":
            continue
        for match in TEXT_SIZE.finditer(line):
            problems.append(f"{where} text size outside scale {match.group(0)}")
        for match in ROUNDED.finditer(line):
            if match.group(1) not in ROUNDED_OK:
                problems.append(f"{where} radius outside scale {match.group(0)}")
        for match in SHADOW.finditer(line):
            if match.group(1) not in SHADOW_OK:
                problems.append(f"{where} shadow outside tokens {match.group(0)}")
        for match in ARBITRARY.finditer(line):
            value = match.group(0)
            if (name, value) in ARBITRARY_EXCEPTIONS:
                continue
            if RAW_SIZE.search(value) or re.search(r"(?<![\w-])text-\[", value):
                problems.append(f"{where} new value outside tokens {value}")
            elif STRICT:
                warnings.append(f"{where} computed value {value}")

TEXT_PAIRS = [
    ("--fgColor-default", "--bgColor-default"), ("--fgColor-default", "--bgColor-muted"), ("--fgColor-default", "--bgColor-neutral-muted"),
    ("--fgColor-muted", "--bgColor-default"), ("--fgColor-muted", "--bgColor-muted"), ("--fgColor-muted", "--bgColor-neutral-muted"),
    ("--fgColor-accent", "--bgColor-default"), ("--fgColor-accent", "--bgColor-muted"), ("--fgColor-accent", "--bgColor-accent-muted"),
    ("--fgColor-success", "--bgColor-default"), ("--fgColor-success", "--bgColor-success-muted"),
    ("--fgColor-danger", "--bgColor-default"), ("--fgColor-danger", "--bgColor-danger-muted"),
    ("--fgColor-attention", "--bgColor-default"), ("--fgColor-attention", "--bgColor-attention-muted"),
    ("--fgColor-default", "--control-bgColor-rest"), ("--fgColor-default", "--control-bgColor-hover"), ("--button-danger-fgColor-rest", "--control-bgColor-rest"), ("--button-danger-fgColor-rest", "--control-bgColor-hover"),
    ("--fgColor-onEmphasis", "--button-danger-bgColor-hover"), ("--fgColor-default", "--bgColor-success-muted"), ("--fgColor-default", "--bgColor-danger-muted"),
    ("--fgColor-muted", "--bgColor-accent-muted"), ("--fgColor-muted", "--bgColor-success-muted"),
    ("--fgColor-onEmphasis", "--bgColor-accent-emphasis"), ("--fgColor-onEmphasis", "--button-primary-bgColor-hover"), ("--fgColor-onEmphasis", "--bgColor-danger-emphasis"),
    ("--brand-banner-fg", "--brand-banner"),
]
UI_PAIRS = [
    ("--borderColor-emphasis", "--bgColor-default", 3.0), ("--borderColor-accent-emphasis", "--bgColor-default", 3.0),
    ("--borderColor-success-emphasis", "--bgColor-default", 3.0), ("--borderColor-attention-emphasis", "--bgColor-default", 3.0), ("--focus-outlineColor", "--bgColor-default", 3.0), ("--focus-outlineColor", "--bgColor-muted", 3.0),
]
LINE_MIN = {"light": 1.4, "dark": 1.85}
SCOPE_PAIRS = [("--color-fg", "--color-canvas"), ("--color-fg-muted", "--color-canvas"), ("--color-fg-accent", "--color-canvas")]

PAGE = """<!doctype html><html><head><link rel="stylesheet" href="TOKENS"></head><body>
<div id="probe"></div><div class="night-scope" id="night"><div id="nightprobe"></div></div><div class="sidebar-scope" id="side"><div id="sideprobe"></div></div></body></html>"""
RESOLVE = """([pairs, scope]) => {
  const parse = (value) => { const m = value.match(/rgba?\\(([^)]+)\\)/); const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const probe = document.getElementById(scope);
  const color = (name, base) => { probe.style.color = `var(${name})`; const c = parse(getComputedStyle(probe).color); if (!base || c[3] === 1) return c; return [0, 1, 2].map((i) => c[i] * c[3] + base[i] * (1 - c[3])).concat(1); };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ground = color(scope === 'probe' ? '--bgColor-default' : '--color-canvas');
  return pairs.map(([fg, bg]) => { const back = color(bg, ground); const front = color(fg, back); const a = lum(front), b = lum(back); return [fg, bg, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)]; });
}"""

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="chrome")
    page = browser.new_page()
    html = ROOT / "check" / ".design_guard.html"
    html.write_text(PAGE.replace("TOKENS", (ROOT / "app" / "tokens.css").as_uri()))
    page.goto(html.as_uri())
    for theme in ["light", "dark"]:
        for tint in ["ours", "primer"]:
            page.evaluate("([theme, tint]) => { const r = document.documentElement; r.dataset.theme = theme; if (tint === 'primer') r.dataset.tint = 'primer'; else delete r.dataset.tint; }", [theme, tint])
            label = f"{theme}/{tint}"
            for fg, bg, ratio in page.evaluate(RESOLVE, [TEXT_PAIRS, "probe"]):
                if ratio < 4.5:
                    problems.append(f"contrast {label} {fg} on {bg} {ratio:.2f} < 4.5")
            for fg, bg, minimum in UI_PAIRS:
                ratio = page.evaluate(RESOLVE, [[[fg, bg]], "probe"])[0][2]
                if ratio < minimum:
                    problems.append(f"contrast {label} {fg} on {bg} {ratio:.2f} < {minimum}")
            ratio = page.evaluate(RESOLVE, [[["--borderColor-default", "--bgColor-default"]], "probe"])[0][2]
            if ratio < LINE_MIN[theme]:
                problems.append(f"contrast {label} --borderColor-default on --bgColor-default {ratio:.2f} < {LINE_MIN[theme]}")
            for scope in ["nightprobe", "sideprobe"]:
                for fg, bg, ratio in page.evaluate(RESOLVE, [SCOPE_PAIRS, scope]):
                    if ratio < 4.5:
                        problems.append(f"contrast {label} {scope} {fg} on {bg} {ratio:.2f} < 4.5")
    browser.close()
    html.unlink()

for line in warnings:
    print("WARN", line)
for line in problems:
    print("FAIL", line)
print(f"warnings {len(warnings)} problems {len(problems)}")
sys.exit(1 if problems else 0)
