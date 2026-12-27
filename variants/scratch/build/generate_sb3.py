#!/usr/bin/env python3
"""Generate session-1 starter .sb3 for the dragon game."""
import hashlib, json, zipfile, os

OUT_DIR = os.path.join(os.path.dirname(__file__), "output")
os.makedirs(OUT_DIR, exist_ok=True)

# ── SVG costumes ──────────────────────────────────────────────

FOREST_SVG = '''<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
  <rect width="480" height="360" fill="#5b8c3a"/>
  <ellipse cx="240" cy="380" rx="300" ry="60" fill="#4a7a30"/>
  <circle cx="80" cy="120" r="55" fill="#3a6b22"/>
  <circle cx="100" cy="100" r="40" fill="#4a7c2a"/>
  <rect x="72" y="120" width="16" height="50" fill="#5a3a1a"/>
  <circle cx="390" cy="140" r="60" fill="#3a6b22"/>
  <circle cx="410" cy="110" r="42" fill="#4a7c2a"/>
  <rect x="382" y="140" width="18" height="55" fill="#5a3a1a"/>
  <circle cx="220" cy="80" r="35" fill="#3a6b22"/>
  <rect x="212" y="80" width="12" height="35" fill="#5a3a1a"/>
  <ellipse cx="150" cy="330" rx="200" ry="25" fill="#6b9c4a" opacity="0.5"/>
</svg>'''

GIRL_SVG = '''<svg xmlns="http://www.w3.org/2000/svg" width="50" height="70" viewBox="0 0 50 70">
  <circle cx="25" cy="15" r="13" fill="#f4c896"/>
  <rect x="18" y="4" width="14" height="6" rx="3" fill="#4a3520"/>
  <rect x="16" y="28" width="18" height="28" rx="3" fill="#3366cc"/>
  <rect x="16" y="56" width="7" height="14" rx="2" fill="#3a2818"/>
  <rect x="27" y="56" width="7" height="14" rx="2" fill="#3a2818"/>
  <rect x="10" y="30" width="6" height="18" rx="3" fill="#3366cc"/>
  <rect x="34" y="30" width="6" height="18" rx="3" fill="#3366cc"/>
</svg>'''

EGG_SVG = '''<svg xmlns="http://www.w3.org/2000/svg" width="36" height="46" viewBox="0 0 36 46">
  <ellipse cx="18" cy="26" rx="14" ry="19" fill="#f0dca0" stroke="#c4a050" stroke-width="2"/>
  <ellipse cx="13" cy="18" rx="4" ry="6" fill="#fff5d0" opacity="0.7"/>
</svg>'''

GUIDEBOOK_SVG = '''<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220">
  <rect x="6" y="6" width="308" height="208" rx="12" fill="#f5ecd0" stroke="#8b5a2b" stroke-width="4"/>
  <rect x="6" y="6" width="308" height="32" rx="12" fill="#8b5a2b"/>
  <text x="160" y="28" text-anchor="middle" font-family="serif" font-size="17" font-weight="bold" fill="#f5ecd0">Dragon Guidebook</text>
  <text x="160" y="80" text-anchor="middle" font-family="serif" font-size="15" fill="#4a3018">Welcome, dragon raiser!</text>
  <text x="160" y="108" text-anchor="middle" font-family="serif" font-size="14" fill="#4a3018">Explore the forest and find</text>
  <text x="160" y="128" text-anchor="middle" font-family="serif" font-size="14" fill="#4a3018">a wood-dragon egg.</text>
  <text x="160" y="168" text-anchor="middle" font-family="serif" font-size="13" fill="#8b5a2b">Move with arrow keys.</text>
  <text x="160" y="195" text-anchor="middle" font-family="serif" font-size="14" font-weight="bold" fill="#8b5a2b">[ press SPACE to begin ]</text>
</svg>'''

# ── Block helpers ─────────────────────────────────────────────

def num(v):  return [1, [4, str(v)]]
def text(v): return [1, [10, str(v)]]
def broadcast(name, bid=None):
    return [1, [11, name, bid or name]]
def keyopt(name):
    return [1, [10, name]]
def touching(name):
    return [1, [10, name]]
def ref(b):  return [2, b]

def blk(opcode, inputs=None, fields=None, nxt=None, parent=None,
        top=False, x=0, y=0):
    b = {"opcode": opcode, "next": nxt, "parent": parent,
         "inputs": inputs or {}, "fields": fields or {},
         "shadow": False, "topLevel": top}
    if top:
        b["x"], b["y"] = x, y
    return b

# ── Asset hashing ─────────────────────────────────────────────

def asset_id(content):
    return hashlib.md5(content.encode()).hexdigest()

def make_costume(name, svg, rcx, rcy):
    aid = asset_id(svg)
    ext = f"{aid}.svg"
    return {
        "name": name, "dataFormat": "svg",
        "assetId": aid, "md5ext": ext,
        "rotationCenterX": rcx, "rotationCenterY": rcy,
    }, (ext, svg)

# ── Build blocks ──────────────────────────────────────────────

EGGS_VAR = "var_eggs"

# --- Stage blocks ---
s1 = blk("event_whenflagclicked", top=True, x=80, y=60)
s2 = blk("data_setvariableto",
         inputs={"VALUE": num(0)},
         fields={"VARIABLE": ["eggs", EGGS_VAR]},
         parent="s1")
s1["next"] = "s2"

stage_blocks = {"s1": s1, "s2": s2}

# --- Girl blocks ---
g1 = blk("event_whenbroadcastreceived",
         fields={"BROADCAST_OPTION": ["start", "start"]},
         top=True, x=60, y=60)
g2 = blk("motion_gotoxy",
         inputs={"X": num(0), "Y": num(-100)},
         parent="g1")
g3 = blk("control_forever",
         inputs={"SUBSTACK": ref("g4")},
         parent="g2")

# Four directional if-blocks inside the forever loop
g4 = blk("control_if",
         inputs={"CONDITION": ref("g5"), "SUBSTACK": ref("g6")},
         parent="g3")
g5 = blk("sensing_keypressed",
         inputs={"KEY_OPTION": keyopt("right arrow")},
         parent="g4")
g6 = blk("motion_changexby",
         inputs={"DX": num(4)}, parent="g4")

g7 = blk("control_if",
         inputs={"CONDITION": ref("g8"), "SUBSTACK": ref("g9")},
         parent="g3")
g8 = blk("sensing_keypressed",
         inputs={"KEY_OPTION": keyopt("left arrow")},
         parent="g7")
g9 = blk("motion_changexby",
         inputs={"DX": num(-4)}, parent="g7")

g10 = blk("control_if",
          inputs={"CONDITION": ref("g11"), "SUBSTACK": ref("g12")},
          parent="g3")
g11 = blk("sensing_keypressed",
          inputs={"KEY_OPTION": keyopt("up arrow")},
          parent="g10")
g12 = blk("motion_changeyby",
          inputs={"DY": num(4)}, parent="g10")

g13 = blk("control_if",
          inputs={"CONDITION": ref("g14"), "SUBSTACK": ref("g15")},
          parent="g3")
g14 = blk("sensing_keypressed",
          inputs={"KEY_OPTION": keyopt("down arrow")},
          parent="g13")
g15 = blk("motion_changeyby",
          inputs={"DY": num(-4)}, parent="g13")

g1["next"] = "g2"
g2["next"] = "g3"
g4["next"] = "g7"
g7["next"] = "g10"
g10["next"] = "g13"

girl_blocks = {
    "g1": g1, "g2": g2, "g3": g3,
    "g4": g4, "g5": g5, "g6": g6,
    "g7": g7, "g8": g8, "g9": g9,
    "g10": g10, "g11": g11, "g12": g12,
    "g13": g13, "g14": g14, "g15": g15,
}

# --- Egg blocks ---
e1 = blk("event_whenflagclicked", top=True, x=60, y=60)
e2 = blk("motion_gotoxy",
         inputs={"X": num(120), "Y": num(40)},
         parent="e1")
e3 = blk("looks_show", parent="e2")
e4 = blk("control_forever",
         inputs={"SUBSTACK": ref("e5")},
         parent="e3")
e5 = blk("control_if",
         inputs={"CONDITION": ref("e6"), "SUBSTACK": ref("e7")},
         parent="e4")
e6 = blk("sensing_touchingobject",
         inputs={"TOUCHINGOBJECTMENU": touching("Girl")},
         parent="e5")
e7 = blk("looks_hide", parent="e5")
e8 = blk("data_setvariableto",
         inputs={"VALUE": num(1)},
         fields={"VARIABLE": ["eggs", EGGS_VAR]},
         parent="e7")
e9 = blk("looks_sayforsecs",
         inputs={"MESSAGE": text("Found a wood dragon egg!"), "SECS": num(2)},
         parent="e8")

e1["next"] = "e2"
e2["next"] = "e3"
e3["next"] = "e4"
e7["next"] = "e8"
e8["next"] = "e9"

egg_blocks = {
    "e1": e1, "e2": e2, "e3": e3, "e4": e4,
    "e5": e5, "e6": e6, "e7": e7, "e8": e8, "e9": e9,
}

# --- Guidebook blocks ---
b1 = blk("event_whenflagclicked", top=True, x=60, y=60)
b2 = blk("looks_show", parent="b1")
b3 = blk("looks_gotofrontback",
         fields={"FRONT_BACK": ["front", None]},
         parent="b2")
b4 = blk("motion_gotoxy",
         inputs={"X": num(0), "Y": num(30)},
         parent="b3")
b5 = blk("control_wait_until",
         inputs={"CONDITION": ref("b6")},
         parent="b4")
b6 = blk("sensing_keypressed",
         inputs={"KEY_OPTION": keyopt("space")},
         parent="b5")
b7 = blk("looks_hide", parent="b5")
b8 = blk("event_broadcast",
         inputs={"BROADCAST_INPUT": broadcast("start")},
         parent="b7")

b1["next"] = "b2"
b2["next"] = "b3"
b3["next"] = "b4"
b4["next"] = "b5"
b5["next"] = "b7"
b7["next"] = "b8"

book_blocks = {
    "b1": b1, "b2": b2, "b3": b3, "b4": b4,
    "b5": b5, "b6": b6, "b7": b7, "b8": b8,
}

# ── Costumes ──────────────────────────────────────────────────

forest_costume, forest_asset = make_costume("forest", FOREST_SVG, 240, 180)
girl_costume, girl_asset = make_costume("girl", GIRL_SVG, 25, 35)
egg_costume, egg_asset = make_costume("egg", EGG_SVG, 18, 23)
book_costume, book_asset = make_costume("guidebook", GUIDEBOOK_SVG, 160, 110)

# ── Targets ────────────────────────────────────────────────────

stage = {
    "isStage": True,
    "name": "Stage",
    "variables": {EGGS_VAR: ["eggs", 0]},
    "lists": {},
    "broadcasts": {"start": "start"},
    "blocks": stage_blocks,
    "comments": {},
    "currentCostume": 0,
    "costumes": [forest_costume],
    "sounds": [],
    "layerOrder": 0,
    "volume": 100,
    "tempo": 60,
    "videoTransparency": 50,
    "videoState": "on",
    "textToSpeechLanguage": None,
}

girl = {
    "isStage": False,
    "name": "Girl",
    "variables": {},
    "lists": {},
    "broadcasts": {},
    "blocks": girl_blocks,
    "comments": {},
    "currentCostume": 0,
    "costumes": [girl_costume],
    "sounds": [],
    "layerOrder": 1,
    "volume": 100,
    "visible": True,
    "x": 0, "y": -100,
    "size": 100,
    "direction": 90,
    "draggable": False,
    "rotationStyle": "all around",
}

egg = {
    "isStage": False,
    "name": "Egg",
    "variables": {},
    "lists": {},
    "broadcasts": {},
    "blocks": egg_blocks,
    "comments": {},
    "currentCostume": 0,
    "costumes": [egg_costume],
    "sounds": [],
    "layerOrder": 2,
    "volume": 100,
    "visible": True,
    "x": 120, "y": 40,
    "size": 100,
    "direction": 90,
    "draggable": False,
    "rotationStyle": "all around",
}

guidebook = {
    "isStage": False,
    "name": "Guidebook",
    "variables": {},
    "lists": {},
    "broadcasts": {},
    "blocks": book_blocks,
    "comments": {},
    "currentCostume": 0,
    "costumes": [book_costume],
    "sounds": [],
    "layerOrder": 3,
    "volume": 100,
    "visible": True,
    "x": 0, "y": 30,
    "size": 100,
    "direction": 90,
    "draggable": False,
    "rotationStyle": "all around",
}

# ── Monitor for eggs variable ─────────────────────────────────

eggs_monitor = {
    "id": EGGS_VAR,
    "mode": "default",
    "opcode": "data_variable",
    "params": {"VARIABLE": "eggs"},
    "spriteName": None,
    "value": 0,
    "width": 0, "height": 0,
    "x": 10, "y": 10,
    "visible": True,
    "sliderMin": 0, "sliderMax": 100,
    "isDiscrete": True,
}

# ── Project ───────────────────────────────────────────────────

project = {
    "targets": [stage, girl, egg, guidebook],
    "monitors": [eggs_monitor],
    "extensions": [],
    "meta": {"semver": "3.0.0", "vm": "0.2.0", "agent": "opencode-starter"},
}

# ── Write .sb3 ────────────────────────────────────────────────

out_path = os.path.join(OUT_DIR, "session1.sb3")
project_json = json.dumps(project, indent=2)

assets = [forest_asset, girl_asset, egg_asset, book_asset]

with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED) as zf:
    zf.writestr("project.json", project_json)
    for ext, svg in assets:
        zf.writestr(ext, svg)

print(f"Written: {out_path}")
print(f"Size: {os.path.getsize(out_path)} bytes")

# ── Validate ──────────────────────────────────────────────────

with zipfile.ZipFile(out_path, "r") as zf:
    names = zf.namelist()
    pj = json.loads(zf.read("project.json"))

    all_block_ids = set()
    for t in pj["targets"]:
        all_block_ids.update(t["blocks"].keys())

    # Check every block reference resolves
    dangling = 0
    for t in pj["targets"]:
        for bid, b in t["blocks"].items():
            if b["next"] and b["next"] not in all_block_ids:
                print(f"  DANGLING next: {bid} -> {b['next']}")
                dangling += 1
            if b["parent"] and b["parent"] not in all_block_ids:
                print(f"  DANGLING parent: {bid} -> {b['parent']}")
                dangling += 1
            for inp_name, inp in b["inputs"].items():
                if isinstance(inp[1], str) and inp[1] not in all_block_ids:
                    print(f"  DANGLING input {inp_name}: {bid} -> {inp[1]}")
                    dangling += 1

    # Check asset files exist in zip
    for t in pj["targets"]:
        for c in t["costumes"]:
            if c["md5ext"] not in names:
                print(f"  MISSING ASSET: {c['md5ext']}")
                dangling += 1

    if dangling == 0:
        print("Validation: OK — no dangling refs, all assets present")
    else:
        print(f"Validation: {dangling} problems found")

    print(f"Targets: {[t['name'] for t in pj['targets']]}")
    print(f"Total blocks: {sum(len(t['blocks']) for t in pj['targets'])}")
    print(f"Files in zip: {names}")
