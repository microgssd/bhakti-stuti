"""Shared helpers and gradient defs for the Ramayana scenes."""
import math, random

W, H = 1200, 700

def f(x):
    """Compact number formatting."""
    return f"{x:.1f}".rstrip("0").rstrip(".")

def pts(points):
    return " ".join(f"{f(x)} {f(y)}" for x, y in points)

DEFS = """<defs>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE38A"/><stop offset=".5" stop-color="#E2A92B"/><stop offset="1" stop-color="#A9711A"/></linearGradient>
<linearGradient id="goldh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A9711A"/><stop offset=".5" stop-color="#FFE38A"/><stop offset="1" stop-color="#A9711A"/></linearGradient>
<linearGradient id="sk-rama" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5A9BD8"/><stop offset="1" stop-color="#1F5196"/></linearGradient>
<linearGradient id="sk-fair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6D2AE"/><stop offset="1" stop-color="#CF9466"/></linearGradient>
<linearGradient id="sk-wheat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EBC08E"/><stop offset="1" stop-color="#B57A48"/></linearGradient>
<linearGradient id="sk-dusk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B98058"/><stop offset="1" stop-color="#7C4A2A"/></linearGradient>
<linearGradient id="sk-vanara" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9984A"/><stop offset="1" stop-color="#A9561E"/></linearGradient>
<linearGradient id="sk-vanara2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C9A06A"/><stop offset="1" stop-color="#7E5A30"/></linearGradient>
<linearGradient id="sk-bear" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5A4636"/><stop offset="1" stop-color="#2A1E16"/></linearGradient>
<linearGradient id="sk-raks" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5E8E6A"/><stop offset="1" stop-color="#22432E"/></linearGradient>
<linearGradient id="sk-raks2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C5C9A"/><stop offset="1" stop-color="#3A2452"/></linearGradient>
<linearGradient id="sk-ravana" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6E5A7E"/><stop offset="1" stop-color="#2C2038"/></linearGradient>
<linearGradient id="cloth-y" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F2B90C"/><stop offset=".5" stop-color="#FFE066"/><stop offset="1" stop-color="#D89A00"/></linearGradient>
<linearGradient id="cloth-r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A81E18"/><stop offset=".5" stop-color="#E0402F"/><stop offset="1" stop-color="#8E1712"/></linearGradient>
<linearGradient id="cloth-o" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D9640E"/><stop offset=".5" stop-color="#FFA43A"/><stop offset="1" stop-color="#C2540A"/></linearGradient>
<linearGradient id="cloth-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1F6E4A"/><stop offset=".5" stop-color="#3FA674"/><stop offset="1" stop-color="#185A3C"/></linearGradient>
<linearGradient id="cloth-p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9C2A6A"/><stop offset=".5" stop-color="#D2508F"/><stop offset="1" stop-color="#7E1E54"/></linearGradient>
<linearGradient id="cloth-b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#23407E"/><stop offset=".5" stop-color="#4A72C2"/><stop offset="1" stop-color="#1A3266"/></linearGradient>
<linearGradient id="cloth-w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D9D2C2"/><stop offset=".5" stop-color="#FFFDF6"/><stop offset="1" stop-color="#C8BFAD"/></linearGradient>
<linearGradient id="cloth-bark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7A5230"/><stop offset=".5" stop-color="#A9784A"/><stop offset="1" stop-color="#6A4426"/></linearGradient>
<linearGradient id="cloth-k" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1E1424"/><stop offset=".5" stop-color="#4A2E52"/><stop offset="1" stop-color="#160E1A"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C3A1E"/><stop offset="1" stop-color="#5E1E10"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FA8C8"/><stop offset="1" stop-color="#1E5A7E"/></linearGradient>
<linearGradient id="fire" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#C4211A"/><stop offset=".5" stop-color="#F08A24"/><stop offset="1" stop-color="#FFE38A"/></linearGradient>
<linearGradient id="horse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D8CFBF"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#FFE7A0" stop-opacity=".85"/><stop offset="1" stop-color="#FFB050" stop-opacity="0"/></radialGradient>
<radialGradient id="moonglow"><stop offset="0" stop-color="#F4F1FF" stop-opacity=".7"/><stop offset="1" stop-color="#8E86C8" stop-opacity="0"/></radialGradient>
<radialGradient id="sun"><stop offset="0" stop-color="#FFF6C8"/><stop offset=".55" stop-color="#FFD15A"/><stop offset="1" stop-color="#F59A2A"/></radialGradient>
<pattern id="scales" width="10" height="8" patternUnits="userSpaceOnUse"><path d="M0 8 Q5 0 10 8" fill="none" stroke="#8A5A10" stroke-width="1.2"/></pattern>
<pattern id="lattice" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#7A2614"/><path d="M8 0 L16 8 L8 16 L0 8Z" fill="none" stroke="#E2A92B" stroke-width="1.4"/><circle cx="8" cy="8" r="2" fill="#FFE38A"/></pattern>
<pattern id="tiles" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#E9D8B8"/><path d="M0 10 L20 0 L40 10 L20 20Z" fill="#D8C29A"/><circle cx="20" cy="10" r="2" fill="#B3261E"/></pattern>
<pattern id="fur" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8 q2 -5 4 0 q2 -5 4 0" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="1"/></pattern>
<clipPath id="frame"><rect x="18" y="18" width="1164" height="664" rx="6"/></clipPath>
</defs>"""

# Time-of-day palettes: sky stops top→horizon, ground stops, ambient tone for distant shapes.
TOD = {
    "dawn":  {"sky": ["#3A2A5E", "#B0486E", "#F08A4A", "#FFD99A"], "far": "#9C5A78", "near": "#7E4560", "ground": ["#D9A066", "#8A5428"], "sun": "low"},
    "day":   {"sky": ["#5FA8D8", "#8CC4E6", "#BFE0F0", "#FFF1D0"], "far": "#8FB0A0", "near": "#6E9478", "ground": ["#B9C27A", "#6F8A3E"], "sun": "high"},
    "dusk":  {"sky": ["#2A1B4D", "#7A2F6B", "#E0604A", "#F7A43D"], "far": "#8E4E6E", "near": "#6A3A56", "ground": ["#C98A50", "#7A4420"], "sun": "low"},
    "night": {"sky": ["#0B0E2A", "#1C1E4A", "#2E2F66", "#4A4686"], "far": "#2A2A54", "near": "#1E1E40", "ground": ["#3A3A5E", "#1C1C34"], "sun": "moon"},
}

def sky_grad(gid, stops):
    n = len(stops)
    s = "".join(f'<stop offset="{i/(n-1):.2f}" stop-color="{c}"/>' for i, c in enumerate(stops))
    return f'<linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1">{s}</linearGradient>'

class Rng(random.Random):
    pass
