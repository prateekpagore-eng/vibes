# Croissant Short: "Watch It Get Made" process video

A 36-second, 1080×1920 vertical short built with [Remotion](https://remotion.dev). It applies the workflow in
[`../process-explainer-shorts.md`](../process-explainer-shorts.md) to an original subject: laminating a croissant.

**Beats:** butter lock-in → roll & letter-fold ×3 (1 → 3 → 9 → 27 butter layers) → fridge rest → top-down cut →
roll from the base → proof → oven (20 → 200 °C) → slice → honeycomb crumb → hero shot → seamless loop back to frame 0.

## Run it

```bash
npm i
npx remotion studio                       # preview & scrub
npx remotion render CroissantShort out/croissant-short.mp4 --crf=18
python3 tools/make_soundtrack.py public/soundtrack.wav   # regenerate the synthesized soundtrack
```

In a sandbox without Chrome downloads, add `--browser-executable=<path to chrome-headless-shell>`.

## Where things live

| File | What it does |
|---|---|
| `src/beats.ts` | The beat sheet: every caption with its frame range. Edit this to re-script. |
| `src/lib.ts` | Timing constants, camera pan track (`camX`), zoom track (`zoomAt`), impact shake |
| `src/World.tsx` | One continuous world: fridge \| bench \| oven \| table, with the moonlit window as a recurring anchor |
| `src/Dough.tsx` | Laminated slab (stripes = 2n+1), fold physics (flaps rotate about hinges), top-view cut/roll, croissant, honeycomb |
| `src/Fx.tsx` | Flour bursts, frost/steam emitters, god rays, sparkles |
| `src/Ui.tsx` | Captions (setup + payoff line), layer/temperature counter, radial timer, follow pill |
| `src/Video.tsx` | Puts it all together: counter model, croissant path, camera, audio |
| `tools/make_soundtrack.py` | Original music bed at 120 BPM + SFX synced to the impact frames (numpy) |

## Accuracy notes (deliberate choices)

- Layer math is real: one butter block locked in, then three letter folds give 3³ = 27 butter layers.
- Times are compressed on screen. The fridge rest happens between *each* fold in practice, and the "3 days" counts
  the overnight dough rest and the overnight chill.
- Font: Montserrat (SIL Open Font License), bundled in `public/`.

---

# Plane Short: "How does a 400-tonne jet stay in the air?"

A second composition (`PlaneShort`) built from the same kit: the camera, captions, counter, effects and materials are
reused, and only `src/plane/` is new.

**Beats:** take-off roll (lift climbs as v², 8 → 400 t) → lift-off → wind tunnel (≈350 t of air thrown down per second) →
"equal transit" myth busted → double the speed, ×4 the lift → stall (flow separates) → nose down, flaps out → cruise at
35,000 ft and 900 km/h → loop.

```bash
npx remotion render PlaneShort out/plane-short.mp4 --crf=18
python3 tools/make_plane_soundtrack.py public/plane-soundtrack.wav
```

**Accuracy notes**
- Lift ∝ speed²: the runway counter is computed as 400 × (v / 290 km/h)².
- ≈350 t/s is a momentum-theory estimate for a 747-sized jet at take-off (ρ × V × π b²/4). It's an order of magnitude, not a spec.
- The streamlines are an illustrative model built on real airfoil geometry (NACA 4-digit shape), not CFD.
- The cruise caption simplifies things: lift ∝ ρv², and at altitude the wing also flies at a different angle and without flaps.
