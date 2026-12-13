# Workflow: "Watch It Get Made" Process-Explainer Shorts

Reverse-engineered from a 60 s vertical reference video, *"Forging a Japanese Tanto from a Steel Strip."*

---

## 1. What the reference actually is (the teardown)

| Property | Observation |
|---|---|
| Format | 720×1280 (9:16), 30 fps, 60.4 s, AAC stereo |
| Visual style | Flat 2D vector "diorama" with heavy glow/bloom, spark particles, a dark brick workshop and a moonlit window as a recurring anchor |
| Editing | **No hard cuts.** Scene detection finds zero cuts above threshold. Every transition is a camera pan, zoom or object handoff inside one continuous world |
| Audio | A continuous bed with no silences. Loudness peaks land roughly every 2 s in the first 15 s, in sync with the press hits. I found no clear voiceover, and the on-screen captions carry the story |
| Text system | Two-line caption, always in the same place: **white setup line + orange/green payoff line**, uppercase heavy sans with an outline |
| Retention device #1 | A **live counter** (8 → 32 → 128 → 512 → 2,048 → 8,192 → 16,384 layers, then 600 → 820 °C, then a 10 → 1 min timer). There is always a number going up or a clock running down |
| Retention device #2 | A **reveal held back**: the diamond pattern stays hidden until the acid bath at about 40 s |
| Retention device #3 | A **question that never gets answered**: "How much is it worth?" works as comment bait |
| CTA | A "Follow ✓" pill with confetti at about 19 s, placed *between* two acts, not at the end |
| Ending | It **loops**: the final frame pans back to the opening press showing "8 LAYERS", so a rewatch feels continuous |

### Beat sheet (timestamps approximate)

| t (s) | Beat | Caption | Device |
|---|---|---|---|
| 0–4 | Hook: strip folds, already moving at frame 1 | FORGING A JAPANESE **TANTO** FROM A STEEL STRIP | Counter starts at 8 |
| 4–8 | Fold + press | FOLD IT TWICE, **CRUSH IT FLAT!** | Counter ×4, sparks on each hit |
| 8–10 | Rule explained | EVERY CRUSH: **×4 THE LAYERS** | Counter reaches 8,192 |
| 10–12 | Twist #1 | A ZIGZAG DIE **BITES IN** / FLAT AGAIN: **THE ZIGZAG STAYS** | Shape change |
| 12–16 | Twist #2 | CUT IN HALF, **FLIP IT OVER!** → MIRRORED LAYERS: **DIAMONDS!** | Pattern teased but not shown clearly |
| 16–18 | Camera pan to the anvil | (none) | Continuous move |
| 18–22 | Top-down shaping | SEEN FROM ABOVE: **HAMMER FORGED** | **Follow CTA** |
| 22–24 | Silhouette | ONE CUT: **THE TANTO TIP** | Recognizable shape appears |
| 24–28 | Heat | THROUGH THE FURNACE: **820 °C** | Temperature counter |
| 28–31 | Quench | INTO THE WATER: **IT BOILS!** | Steam and bubbles |
| 31–36 | Grind | THE BELT GRINDER **CUTS THE BEVEL** | Spark shower |
| 36–42 | Reveal | ACID BATH: **WATCH IT APPEAR...** | Countdown timer, pattern fades in |
| 42–44 | Payoff | THE DIAMONDS **COME OUT!** | |
| 44–48 | Assembly | COPPER COLLAR, **BRONZE GUARD** / SILK WRAP **ON RAYSKIN** | Parts snap into place |
| 48–52 | Hero shot | HOW MUCH **IS IT WORTH?** | God rays, spotlight |
| 52–56 | Proof of function | SLICED **IN MID-AIR!** | Pineapple slice |
| 56–60 | Loop | (none) | Returns to the opening frame |

**The skeleton in one line:** *Raw material → escalating transformation (number goes up) → twist → hidden reveal → assembly → hero → proof → loop.*

> **Analogy:** It's built like a magic trick. The pledge is "here's a plain strip". The turn is "fold it 16,384 times". The prestige is "the diamonds come out". The counter is the magician's patter, keeping your eyes busy while the reveal gets set up.

---

## 2. The workflow

### Phase 0: Pick a subject that passes the "transformation test" (≈30 min)
A topic works only if it has all four:
1. **A boring start state** (a strip, a log, a lump of clay, a raw bean)
2. **A quantity that escalates** (layers, temperature, pressure, RPM, count, time)
3. **A hidden property revealed late** (a pattern, a color, a cross-section)
4. **A satisfying proof at the end** (it cuts, it floats, it pours, it rings)

Good candidates: Damascus/pattern-welded steel, glassblowing, rolling croissant dough (also exponential layers), Japanese wagashi, pencil manufacturing, coin minting, vinyl pressing, chocolate tempering.

> **Fun fact:** Croissant lamination follows the same math as the video. Three "book folds" of 4 give 4³ = 64 butter layers. Same hook, different kitchen.

### Phase 1: Research and fact-check (≈1 h)
- Write down the real process steps with numbers (temperatures, durations, counts).
- **Decide on purpose where you take creative license**, and keep a list.
- Collect 3–5 reference photos per step for silhouettes.

### Phase 2: Beat sheet (≈45 min)
Use the template in §1. Rules:
- **2–4 s per beat**, 14–18 beats per 60 s.
- Something on screen must be **moving at frame 0**. No title card.
- Every beat needs **one changing number or one changing shape**.
- Put the reveal at **65–70 %** of the runtime.
- Put the CTA at **30–35 %**, after the first payoff and before the second act.
- The last frame must **match the first** so the video loops.

### Phase 3: Caption script (≈20 min)
- Format: `SETUP LINE` (white) + `PAYOFF LINE` (accent color), **≤ 6 words total** where possible.
- Use the payoff line for verbs and exclamations: *CRUSH IT FLAT! / IT BOILS! / COME OUT!*
- Change the accent color when the chemistry changes (orange = heat, green = acid).

### Phase 4: Style frame and asset kit (≈3–6 h the first time, reusable after)
- **One world, one palette:** near-black background, warm emissive orange for hot metal, cool blue for the window and moon, and green reserved for one special moment.
- Assets as flat SVG layers: press, die, tongs, anvil, hammer, furnace, tank, grinder, display stand.
- **Effects library** (reusable across every video): spark burst, ember drift, steam, bubbles, god rays, radial speed lines, bloom.
- Keep the **recurring anchor** (the window) in every scene so the camera moves feel like one place.

### Phase 5: Build the animation programmatically (≈1–2 days)
Recommended: **Remotion (React → MP4)**. The format is mostly counters, synced text and reusable parametric scenes, which is a good match for code.

```
src/
  Root.tsx                 // <Composition width=720 height=1280 fps=30 durationInFrames=1812>
  world/Camera.tsx         // one big canvas; camera = translate/scale over time (no cuts)
  ui/Caption.tsx           // two-line caption w/ fade + scale-in
  ui/Counter.tsx           // interpolate() + easeOut, "pop" scale + ×4 badge on step
  ui/Timer.tsx             // radial countdown
  ui/FollowPill.tsx        // CTA w/ confetti
  fx/Sparks.tsx  fx/Steam.tsx  fx/GodRays.tsx  fx/Bubbles.tsx
  scenes/Press.tsx  scenes/Anvil.tsx  scenes/Furnace.tsx ...
  beats.ts                 // the beat sheet as data: {from, to, caption, counter, cameraTarget}
```
Key techniques:
- **Drive everything from `beats.ts`.** The beat sheet becomes the source of truth, and a new video means a new data file.
- **Counter "roll":** use `interpolate(frame, [a,b], [from,to])` with easing, and show the in-between values. The reference shows odd numbers like 321 and 1,950 for this reason, so it reads as counting rather than jumping.
- **Impact frames:** on each press hit, add 2–3 frames of camera shake, a spark burst, a counter pop (scale 1 → 1.25 → 1) and an SFX hit.
- **Glow:** stacked `drop-shadow`/blur layers or an SVG `feGaussianBlur` on emissive shapes.
- **Seamless loop:** render the last 2 s as a camera move back to the frame-0 state.

(Alternatives: After Effects + Duik if you prefer a timeline, or Rive or Cavalry for vector-heavy work. AI video generators currently can't keep the counter, captions and object continuity consistent across 60 s.)

### Phase 6: Sound (≈1–2 h)
- A driving music bed at about 120 BPM, so the 2 s beats land on bar lines.
- **Sync the big hits to the downbeat** (press, hammer, cut).
- An SFX layer: hiss for heat, bubbling for acid, a whoosh on every camera move, and a "ding" on each counter step.
- Captions carry the story, so the video must **work on mute**.

### Phase 7: Render and QA (≈1 h)
- Render with `npx remotion render` at 1080×1920 (upscale from the 720 reference) and H.264 at a high CRF quality.
- QA checklist:
  - [ ] Frame 0 is already in motion
  - [ ] No beat lasts longer than 4 s without change
  - [ ] Captions stay inside the platform safe zone (keep them clear of the bottom 20 % and right 15 % UI overlays)
  - [ ] It makes sense on mute
  - [ ] The loop point is invisible
  - [ ] Every creative liberty is deliberate (see §3)

### Phase 8: Publish and iterate
- Post the same file to Shorts, Reels and TikTok, and measure **average view duration and rewatch %**, not likes.
- Find the drop-off spike in retention graphs. That beat gets cut or sped up in the next video.

---

## 3. Sparring notes: where the reference is weak

1. **It isn't really a Japanese process.** Traditional Japanese blades are folded about 10–15 times and get their visual character from a **clay-tempered hamon**. Acid-etched diamond patterns from cutting, stacking and mirroring belong to Western **pattern-welded/"Damascus"** work. The title promises one craft and shows another. That probably *drives* comments ("that's not how katanas are made!"), but it's a brand risk if you want to be the trusted explainer channel. Decide whether you're building *engagement* or *authority*, because this format can do either and it's hard to do both.
2. **The layer math gets glossed over.** After 8,192 layers, the individual layers diffuse into each other in real steel, so they can't be seen at all. The visible pattern comes from the *zigzag die and mirroring*, not the layer count. The counter makes a big number feel like the cause when it isn't the cause of anything you see. It's a strong retention trick with weak causality.
3. **The CTA at 19 s interrupts the camera move.** It works, but it's the only moment where the UI covers the action. A test variant could put the follow prompt at the reveal (about 42 s), when viewer satisfaction peaks.
4. **"How much is it worth?" never gets answered.** That's good for comments and bad for trust if viewers feel baited. You could answer it in a pinned comment so you keep both.
5. **The format is easy to copy.** Its advantage is the *reusable kit*: the scenes, the effects and the beat-sheet engine. Your edge has to come from **topic selection and accuracy**, not from looks. Treat Phase 4–5 as a one-time investment and aim for 2–3 videos a week from the same kit.

---

## 4. A more ambitious option
Build the kit as a **template engine**: `beats.ts` plus a scene library makes a new topic mostly a data-entry job. Then:
- An LLM drafts the beat sheet and captions from a research brief (Phase 1–3).
- A human fact-checks the draft and keeps the creative-license list.
- Remotion renders. Swapping only `beats.ts` lets you A/B test hooks, CTA timing and caption wording.

At that point you're running a small production system, not making videos one at a time.
