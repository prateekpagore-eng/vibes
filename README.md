# vibes

Vibe coding projects.

---

## ORYZO AI — recreation

A faithful, self-contained recreation of the **oryzo.ai** experience: a dark,
cinematic, single-page "AI product launch" for ORYZO-1 — an open-weight 3D model
of a cork coaster — with a live WebGL render and all the scroll/pointer
interactions of the original.

> The original is a self-initiated satire project by the studio **Lusion**
> (Awwwards SOTD / CSS Design Awards). This is an independent rebuild for
> learning purposes — copy and 3D geometry are original, matched to the
> original's design system.

### Run

No build step. Serve over HTTP (ES modules + importmap need it):

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

### Deploy (Vercel)

The site is the repo root, so no Root Directory setting is needed.

- **Dashboard:** import the repo, Framework Preset = "Other", leave build/output empty, Deploy.
- **CLI:** `npx vercel` (preview) / `npx vercel --prod` (production).

`vercel.json` provides clean URLs and cache headers; no build step runs.

### Design system (matched to the original)

| Token      | Value     |
| ---------- | --------- |
| Background | `#100904` |
| Cream text | `#ffedd7` |
| Accent     | `#dc5000` |
| Type       | halyard-display → Hanken Grotesk fallback |

### What's recreated

- **Live WebGL coaster** (Three.js) — loads the released `ORYZO-1` OBJ mesh
  (procedural cork texture, with in-engine lathe geometry as a fallback if the
  file can't be fetched), idle inertia spin, **drag to rotate** with momentum,
  scroll-driven framing/float.
- **Preloader** with animated weight-loading counter.
- **Custom cursor** with blend mode, hover/drag states, magnetic buttons.
- **Split-text** headline reveals, word-by-word lit manifesto, scroll reveals.
- **Sections**: hero, manifesto, marquee, capabilities/specs, stat counters,
  WoodenBench results table with animated bars, open-research terminal,
  download CTA, footer.
- Hide-on-scroll nav, mobile menu, reduced-motion support, responsive layout.

### The 3D model

`ORYZO-1` is a real OBJ mesh, generated as a surface of revolution rather than
sculpted by hand, so the geometry is reproducible from source.

| Variant               | Verts | Faces | Raw     | Gzipped |
| --------------------- | ----- | ----- | ------- | ------- |
| `oryzo-1.obj`         | 1,826 | 1,920 | 244 KB  | 46 KB   |
| `oryzo-1-q4.obj`      | 322   | 352   | 40 KB   | 8 KB    |

The meridian profile carries a filleted outer edge, a flat top rim, and an eased
dish into the well floor. Scale is normalised so the outer radius is 1.0 unit
(= 47 mm, giving a 94 mm diameter and 8 mm profile height). Positions, UVs and
vertex normals are all written out; tangent-continuous joins share averaged
normals, so the mesh shades smoothly without a separate smoothing pass.

Regenerate and verify:

```bash
python3 tools/make_coaster.py assets                       # write the OBJ + MTL
python3 tools/check_obj.py assets/oryzo-1.obj assets/oryzo-1-q4.obj
```

`check_obj.py` re-parses the written file and asserts what a loader cares about:
every face index resolves, no zero-area faces, unit-length normals, UVs in
[0,1], a closed 2-manifold surface (every edge shared by exactly two faces), and
outward winding via a positive signed volume.

### Files

- `index.html` — structure
- `styles.css` — design system + layout + animations
- `app.js` — Three.js scene + all interactions
- `assets/oryzo-1.obj`, `oryzo-1-q4.obj`, `oryzo-1.mtl` — the released model
- `tools/make_coaster.py` — mesh generator
- `tools/check_obj.py` — mesh validator
- `preview-hero.svg` — static design mockup of the hero
- `vercel.json` — static deploy config

---

## Game dev

Game prototypes live in [`game-dev/`](game-dev/). Currently: **Ember Road**, an
isometric camper-van survival game in 3D (with a pixel-art mode) plus the original 2D prototype. See
[`game-dev/README.md`](game-dev/README.md).

---

## 500 Tons Steel Coil — `coil-run/`

A procedural three.js re-staging of a viral physics-sim clip: a 500-ton steel
coil rolls down a giant concrete half-pipe, flattens eight vehicles, launches
off the lip and tumbles through a pine forest past a bullseye pond.

- Everything is generated in code: terrain, ramp, vehicles, trees, textures.
  There are no asset files.
- The physics is a deterministic scripted sim (rolling cylinder on the ramp,
  ballistic flight, terrain bounces, crushable vehicle meshes, debris, falling
  trees), with slow-motion on the big hits.
- `coil-run/index.html` plays live in the browser. `?record` exposes
  `window.renderAt(seconds)` and `window.VIDEO` (duration, event log), which
  are used to export a frame-exact MP4 and to synthesize the sound design.

---

## Brick Fox — `brick-fox/`

An 18-second brick-by-brick build animation in the style of a toy-brick build
reel: a fox is assembled piece by piece on a felt build mat. The body and legs
go first, then the head is built off to the side and flies in, then the ears
drop on, then the tail is built separately and swings into place, ending on a
hero orbit with a tail wag.

- Every piece is procedural: rounded-edge bricks with studs, slopes, curved
  slopes, round bricks, and tiles turned to face forward for the eyes and nose.
- Depth of field (BokehPass) and a warm key light give it the tabletop-miniature
  look. There are no brand logos on the studs.
- `?record` exposes `renderAt(seconds)` and `window.VIDEO` (an event log for
  the snap and whoosh sounds), the same as `coil-run/`.

---

## Taj Mahal: Rising from the Riverbank — `taj-build/`

A 34-second construction time-lapse of the Taj Mahal, built entirely in code
with no models or photos. Each stage is dated and comes with a fun fact:

1. Foundations, then the plinth with its blind arcade.
2. The mausoleum: a brick core rises with the white-marble skin chasing it.
   This is done with per-material clipping planes plus a moving "work surface"
   cap. The facades have real pishtaq arch openings and procedurally drawn
   calligraphy bands.
3. The great dome inside a brick scaffold, which is then torn down (the
   "vanished overnight" legend).
4. The gilded finial and the four chhatris.
5. Four minarets, each leaning about 1.5° outward.
6. The mosque, guest house, gate and charbagh garden, then the pool fills. It
   is a real reflection, so the closing shot gets the upside-down dome.

The sun sweeps around during the build to show time passing, then settles
into golden hour. `?record` exposes `renderAt(seconds)` and `window.VIDEO`
for video export and the synthesized soundtrack (tanpura drone, bansuri in
Raag Bhupali, chisel taps, the scaffold collapse).

The dates are approximate. The main tomb was largely complete by about 1643
and the whole complex by about 1653.
