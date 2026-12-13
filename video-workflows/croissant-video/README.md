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

# Plane Short: "How does a 350-tonne jet stay in the air?" (59 s, narrated)

A second composition (`PlaneShort`) built from the same kit: the camera, captions, counter, effects and materials are
reused, and only `src/plane/` is new.

**Acts**
1. **Thrust.** The camera zooms from the jet's real engine into a turbofan cutaway: suck (≈1,600 kg/s), squeeze (×40),
   bang (1,500 °C+), blow (turbine drives the fan through the shaft). 90% of the air bypasses the core, giving ≈50 t of push per engine.
2. **Speed builds lift.** Take-off roll, with lift computed as 350 × (v / 300 km/h)², then lift-off.
3. **How a wing works.** A glowing slice through the climbing jet's wing zooms into a cross-section in the wind tunnel.
   A context panel shows the whole jet pitched at the same angle as the airfoil. Covers downwash, the busted
   equal-transit myth, speed², stall, and recovery with flaps.
4. **Cruise.** 35,000 ft at 900 km/h, then a loop back to the runway.

```bash
npx remotion render PlaneShort out/plane-short.mp4 --crf=18
# narration (open-weight Kokoro TTS: pip install kokoro-onnx; model files from the kokoro-onnx GitHub releases)
python tools/make_voiceover.py tools/voiceover_plane.json kokoro-v1.0.onnx voices-v1.0.bin vo/
python tools/make_plane_soundtrack.py public/plane-soundtrack.wav tools/voiceover_plane.json vo/
```

**Accuracy notes**
- 350 t with two engines matches the largest twin-engine airliners. Engine figures are GE90-class: about 52 t of thrust,
  about 1,600 kg/s of airflow, a pressure ratio of about 40, a bypass ratio of about 9.
- Lift ∝ speed²: the runway counter is computed, not animated.
- ≈330 t/s of air thrown down is a momentum-theory estimate (ρ × V × π b²/4 for a 65 m span at take-off), an order of magnitude only.
- The streamlines are an illustrative model built on real airfoil geometry (NACA 4-digit shape), not CFD. Inside the tunnel
  the air flows right to left, so the airfoil faces the same way as the jet.
- "1,500 °C+" and "≈10,000 RPM" are rounded figures for a big turbofan's combustor and core shaft.
