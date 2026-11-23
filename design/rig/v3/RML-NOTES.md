# RML notes: what the Rive CLI can do for the birds (Stage B)

Stage B of `PLAN.md`: can agents build the birds' rigs in Rive from text (RML) with the Rive CLI? Each capability
the birds need was proved in a tiny test in `spike/tests/`, built with the CLI signed out, and rendered headless.
Proof frames are in `spike/shots/`. Rive CLI **1.10.0**, web runtime **@rive-app/canvas 2.51.0**, 2026-11-23.

## How to run it

```sh
bash design/rig/v3/tools/setup-rive.sh     # once per container: installs the CLI and the GL it needs
source ~/.rive/env.sh                      # in each shell
cd design/rig/v3/spike
rive . --verify                            # compile everything (writes nothing)
rive inspect . --summary                   # what got built, and problems
rive . --artboard=T05_Bird --screenshot=shots/x.png --data=mood=1 --advance=30   # a frame, driven
```

Setup notes:

- The installer and binary come from `releases.rive.app`. It had to be added to the parlance environment, because
  `rive.app` alone doesn't cover it.
- The binary needs `libEGL.so.1` and `libGLESv2.so.2` even for `--version`. `--screenshot` renders through Mesa's EGL
  in software (llvmpipe) with `EGL_PLATFORM=surfaceless`, so it needs no display and no Xvfb.
- The script tries `apt-get install libegl1 libgles2`. When the Ubuntu archive is half-down (it returned 503s during
  Stage B), it falls back to unpacking matching Mesa .debs into `~/.rive/gl`. Both paths were run and work.
- No login was made. Everything below works signed out except writing a `.riv` (see "What needs a login").

## Rules for the agents that build the rigs

From the CLI's own `AGENTS.md` (`spike/AGENTS.md`, written by `rive create`) and the bundled docs (`rive docs`):

- **Write the `.rml` by hand. Don't keep a generator script.** Rerunning one drops ids and any edits made in the Rive
  Editor (`rive docs workflow`). Skin weights are the exception Rive itself allows: a script computes the vertices
  and weights once (`spike/tools/skin-wing.js`), and from then on the `.rml` is the source.
- Never guess a type or property: `rive schema <Type>` (`--animatable`, `--bindable`, `--all`) and `rive docs <topic>`.
  The topics that matter here are `rigging`, `easing`, `state-machines`, `data`, `format`, `gotchas` and `drawing`.
- After every edit: `rive . --verify`, then `rive inspect . --summary`, then screenshots. A clean build doesn't mean a
  correct file (a bind to the wrong property, or a transposed bind matrix, builds clean).
- Don't preview with `rive push`, which uploads to the account, or with an HTML page.

## The capabilities

| # | Capability | Verdict | Test | Proof |
|---|---|---|---|---|
| 1 | SVG paths as shapes, fills and strokes | **yes** | `tests/01-svg.rml` | `shots/01-svg.png` |
| 2 | Bones, a bone hierarchy, vertices bound to bones with weights | **yes** | `tests/02-skin.rml` | `shots/02-skin-f0.png`, `-f30.png` |
| 3 | Animated vertices and shapes (squash, cheeks), drawing swaps | **yes** | `tests/03-shape.rml` | `shots/03-shape-f0.png`, `-f20.png` |
| 4 | Eased keys, loops, layers that compose, blend states | **yes** (no additive mode; see below) | `tests/04-timelines.rml` | `shots/04-tl-a/b/c.png` |
| 5 | State machine: number, boolean and trigger inputs, layers, blends, look-at | **yes** | `tests/05-state-machine.rml` | `shots/05-*.png` |
| 6 | Nested artboards (an effect as its own artboard) | **yes** | `tests/06-nested.rml` | `shots/06-nested-f2.png`, `-f12.png` |
| 7 | Colors the app sets at runtime (tokens, dark mode) | **yes** | `tests/05-state-machine.rml` | `shots/05-g-colors.png` |
| 8 | Build and verify without a login | **partly**: verify, inspect and render yes; a `.riv` file no | — | see below |
| 9 | Rive splash on a published file | **unknown until Matt logs in**: no watermark on Cadet or higher | — | see below |

### 1. SVG import: yes

`rive svg <file.svg> --out=<file.rml> --artboard=<name> [--size=WxH]` turns paths into `Shape` + `PointsPath`
(cubic vertices), and `fill`/`stroke` into `Fill`/`Stroke` with `SolidColor`. It reverses draw order for you, since
Rive draws the first sibling on top. The test is Pip's folded left wing from `js/core/pip.js` (body fill, two ink
marks, gloss and the outline stroke), exported with its palette resolved to `spike/art/wingL.svg`:

```sh
rive svg art/wingL.svg --out=tests/01-svg.rml --artboard=T01_Svg --size=240x320
rive . --artboard=T01_Svg --screenshot=shots/01-svg.png
```

```xml
<Shape x="85.2192" y="172.334" name="path">
    <PointsPath isClosed="true" name="Path">
        <CubicDetachedVertex x="-2.42" y="-0.53" inRotation="2.287" inDistance="4.11" outRotation="-0.822" outDistance="1.91"/>
        …
    </PointsPath>
    <Fill name="Fill"><SolidColor colorValue="FF06777C" name="Color"/></Fill>
</Shape>
```

- **Caveat:** a `.svg` left in the project folder makes every build print "nothing references it". Stage C should keep
  source SVGs outside the Rive project, or convert them and delete them.

### 2. Bones and weights: yes

A `RootBone` → `Bone` → `Bone` chain (shoulder, elbow, tip) follows the folded wing. Of the 74 vertices, 35 have two bones and 39 have one. Each of the wing's 5 paths
carries a `Skin` with one `Tendon` per bone, and every vertex carries a `CubicWeight` (point, in-handle and
out-handle each weighted). The blend runs between neighbouring bones over ±0.35 of a bone length around each joint.
At rest, the skinned wing renders the same as the imported SVG. The flap bends fill, ink and outline together.

```xml
<RootBone x="162" y="44" rotation="1.992" length="84.748" name="wingL" id="0:11">
    <Bone length="84.748" name="wingL2" id="0:12">
        <Bone length="84.748" name="wingL3" id="0:13"/>
    </Bone>
</RootBone>
<Shape name="k-body" id="0:30">
    <PointsPath isClosed="true" name="Path">
        <CubicDetachedVertex x="65.6" y="198.4" inRotation="1.571" inDistance="1.6" outRotation="-1.571" outDistance="0.4">
            <!-- two bones: indices 770 = bytes 2,3 = tendons T2,T3; values 49725 = bytes 61,194 (total 255) -->
            <CubicWeight values="49725" indices="770" inValues="51765" inIndices="770" outValues="49215" outIndices="770"/>
        </CubicDetachedVertex>
        …
        <Skin name="Skin">   <!-- identity: the vertices are written in artboard space -->
            <Tendon boneId="0:11" xx="-0.409" xy="0.913" yx="-0.913" yy="-0.409" tx="162" ty="44" name="T1"/>
            <Tendon boneId="0:12" xx="-0.409" xy="0.913" yx="-0.913" yy="-0.409" tx="127.333" ty="121.333" name="T2"/>
            <Tendon boneId="0:13" xx="-0.409" xy="0.913" yx="-0.913" yy="-0.409" tx="92.667" ty="198.667" name="T3"/>
        </Skin>
    </PointsPath>
    <Fill name="Fill"><SolidColor colorValue="FF06777C" name="C"/></Fill>
</Shape>
```

```sh
node tools/skin-wing.js > tests/02-skin.rml      # once; the .rml is the source after that
rive . --artboard=T02_Skin --screenshot=shots/02-skin-f0.png --advance=0
rive . --artboard=T02_Skin --screenshot=shots/02-skin-f30.png --advance=30
```

What Stage D has to know (from `rive docs rigging`, all confirmed here):

- `Weight.indices` is **1-based** (tendon + 1) and packed one byte per slot. The `values` must total 255.
- A Tendon's matrix is `(xx, xy)` = the x axis and `(yx, yy)` = the y axis, at the bone's world transform when bound.
  Swapped, the wing draws mirrored with no error.
- Writing vertices in artboard space keeps the `Skin` at identity, which is the simplest way to get the bind right.
- **A skinned path ignores its Shape's transform.** Move the bones, or a node above them.
- The CLI has no auto-weights. A script computes weights from bone positions; the rigging doc's "Mesh craft" section
  gives the rules (rows at joints, blend widths, vertex budgets).
- The flap frame shows a small kink on the wing's leading edge. That's a weighting detail for Stage D (wider blend, a
  row of vertices at each joint), not a tool limit.
- `inspect --json` decodes every weight, for checking.

### 3. Shape changes: yes

Path vertices are animatable (`x`, `y`, and the handles' `inRotation`/`inDistance`/`outRotation`/`outDistance`).
Parametric shapes key their size. The test body squashes (top down, sides out), the cheek swells, and the eye swaps
from open to closed.

```xml
<CubicMirroredVertex x="0" y="-110" rotation="0" distance="52" name="top" id="0:151"/>
…
<KeyedObject objectId="0:151"><KeyedProperty property="y">
    <KeyFrameDouble frame="0" value="-110" interpolationType="cubic"><CubicEaseInterpolator x1="0.42" y1="0" x2="0.58" y2="1"/></KeyFrameDouble>
    <KeyFrameDouble frame="20" value="-88"/>
</KeyedProperty></KeyedObject>
```

**Drawing swaps** are how `bird.js` slots change attachment (blink, a leg tuck, a smear, the beak's visemes). They
work with a `Solo` keyed by id; the keyframe type must be `KeyFrameId` on property 296:

```xml
<Solo activeComponentId="0:131" name="eye" id="0:130"><Shape name="open" id="0:131">…</Shape><Shape name="closed" id="0:132">…</Shape></Solo>
<KeyedObject objectId="0:130"><KeyedProperty propertyKey="296">
    <KeyFrameId frame="0" value="0:131"/><KeyFrameId frame="18" value="0:132"/><KeyFrameId frame="26" value="0:131"/>
</KeyedProperty></KeyedObject>
```

`rive . --artboard=T03_Shape --screenshot=shots/03-shape-f20.png --advance=20`

### 4. Timelines: yes, with no additive mode

- **Eased keys:** `interpolationType="cubic"` plus a nested `CubicEaseInterpolator` (a `cubic` key without one
  eases nothing). Rotation is in radians, times are frames at `fps`, and transition durations are milliseconds.
- **Loops:** `loopValue="loop"` or `"pingPong"`. The default is `oneShot`. Keys are absolute.
- **Layers:** every `StateMachineLayer` runs at once. If two layers key the same property, **the later layer wins**;
  there is no additive blending. So the v2 "values are added to the pose" spec (`add: true`) maps to **one node per
  layer**. In the test the hop keys `root.y`, breathing keys `body.scaleY`, and lean keys `lean.rotation`, and they
  compose down the hierarchy. Stage D needs a small stack of nodes per bone that moods and moves both drive (for
  example `head` > `head.move` > `head.mood`).
- **Blend states:** `BlendState1DViewModel` mixes poses along a view model number (0–100, children in ascending
  order, every blended property keyed in every pose). **Found here:** the runtime mixes the poses one after another
  rather than averaging them. With poses only at 0 and 100, `lean=50` came out about 5° forward instead of upright.
  A neutral pose pinned at 50 fixes it. Stage D should put a neutral pose at the middle of every blend axis.

```xml
<BlendState1DViewModel x="200" y="0" id="0:213">
    <BindablePropertyNumber><DataBindContext sourcePathIds="0:290-0:292" propertyKey="636"/></BindablePropertyNumber>
    <BlendAnimation1D animationId="0:222" value="0"/>
    <BlendAnimation1D animationId="0:224" value="50"/>
    <BlendAnimation1D animationId="0:223" value="100"/>
</BlendState1DViewModel>
```

`rive . --artboard=T04_Timelines --screenshot=shots/04-tl-c.png --data=lean=100 --advance=22`

### 5. State machine: yes

The contract from `PLAN.md` Stage D, in miniature, on a view model `Bird`. Rive now calls state-machine inputs
"deprecated" and drives machines from **view model properties** instead. Those are the same properties the app sets
and the same ones bound into colors, so the contract is one view model:

| Contract | View model property | How the machine reads it | Proven by |
|---|---|---|---|
| `mood` 0…17 | `ViewModelPropertyNumber` | `AnyState` → one transition per mood, `TransitionViewModelCondition` equal n, 150 ms blend | `05-a/b/c` |
| triggers (`hop` …) | `ViewModelPropertyTrigger` | rest → move on the trigger, back with `enableExitTime` 100% | `05-d-hop` |
| `talking` | `ViewModelPropertyBoolean` | rest ⇄ talk loop (`enableEarlyExit` on the way back) | `05-e-talk` |
| `lookX`, `lookY` −1…1 | `ViewModelPropertyNumber` ×2 | a `Joystick` bound to both scrubs a look-x and a look-y pose timeline | `05-f-look` |
| blink, random timing | none | own layer: a `random="true"` state picks a 2 s or 3.5 s wait after each blink | `05-h-blink` |
| `viseme` 0–4 | number | not built; same pattern as `mood` (AnyState → Solo key per viseme) | — |

```xml
<AnyState x="0" y="-160">
    <StateTransition stateToId="0:313" duration="150">
        <TransitionViewModelCondition opValue="equal">
            <TransitionPropertyViewModelComparator><BindablePropertyNumber><DataBindContext sourcePathIds="0:390-0:392" propertyKey="636"/></BindablePropertyNumber></TransitionPropertyViewModelComparator>
            <TransitionValueNumberComparator value="1"/>
        </TransitionViewModelCondition>
    </StateTransition>
</AnyState>
<!-- trigger: BindablePropertyTrigger propertyKey 686 against <TransitionValueTriggerComparator/> -->
<Joystick posX="120" posY="160" width="2" height="2" xId="0:350" yId="0:351" name="look" id="0:325">
    <DataBindContext sourcePathIds="0:390-0:395" propertyKey="299"/>
    <DataBindContext sourcePathIds="0:390-0:396" propertyKey="300"/>
</Joystick>
```

```sh
rive . --artboard=T05_Bird --screenshot=shots/05-b-cheer.png --data=mood=1 --advance=30
rive . --artboard=T05_Bird --screenshot=shots/05-d-hop.png --advance=10 --data=hop=1 --advance=22
rive . --artboard=T05_Bird --screenshot=shots/05-f-look.png --data=lookX=1 --data=lookY=-1 --advance=2
```

- **Checked:** an `AnyState` transition to the state the layer is already in doesn't re-enter it. A mood's loop keeps
  playing (cheer at frames 21 and 31 differ; a minimal spin test advanced too). So 18 moods cost 18 transitions,
  not 18 × 17.
- **Trap from the docs, avoided here:** `BindablePropertyTrigger` and `BindablePropertyInteger` share
  `propertyKey` 686, and nothing checks the pairing. Match each bindable to its comparator by hand
  (`rive docs state-machines`, "Bindable properties").

### 6. Nested artboards: yes

A `Dust` artboard (`isComponent="true"` plus a root `<ComponentAsset>`) with its own state machine and puff
timeline is placed twice in the bird's artboard. The left copy plays its own machine. The parent's timeline scrubs
the right copy through `NestedRemapAnimation.time` (0–1 of the child's duration), which is how a move would key
"dust at frame 32".

```xml
<NestedArtboard artboardId="0:402" x="40" y="250" name="dustL"><NestedStateMachine animationId="0:407" name="Dust"/></NestedArtboard>
<NestedArtboard artboardId="0:402" x="120" y="250" name="dustR"><NestedRemapAnimation animationId="0:420" name="Scrub" id="0:462"/></NestedArtboard>
```

`rive . --artboard=T06_Nested --screenshot=shots/06-nested-f12.png --advance=12`

A parent can also set the child's inputs (`NestedBool`/`NestedNumber`/`NestedTrigger`) to fire a puff on demand.

### 7. Runtime colors: yes

One `ViewModelPropertyColor` per palette role, bound into each fill's `SolidColor` (`colorValue` is propertyKey 37).
The test sets `body`, `belly` and `beak` to other colors with `--data` and the bird redraws (`05-g-colors`).

```xml
<SolidColor colorValue="FF06777C" name="C"><DataBindContext sourcePathIds="0:390-0:397" propertyKey="37"/></SolidColor>
<ViewModelPropertyColor name="body" id="0:397"/>
```

- **Web runtime side:** @rive-app/canvas 2.51's typings expose `autoBind`, `rive.viewModelInstance` and
  `.color(path)` (with `.value` and `.argb(a, r, g, b)`), plus `.number()`, `.boolean()` and `.trigger()`. So
  `rivebird.js` can read the `--pip-*` tokens with `getComputedStyle` and set them, including on a theme change.
- **Alternative:** a *global* view model (`viewModelType="global"`) can hold the palette for every artboard at once;
  the runtime sets it with `setGlobalViewModelInstance`.
- **Note:** binds only apply while a state machine runs, so every bird artboard needs `defaultStateMachineId`.

### 8. Build and verify without a login: partly

| Command | Signed out |
|---|---|
| `rive . --verify` (compile, writes nothing) | yes |
| `rive inspect . --summary` / `--json` | yes |
| `rive . --screenshot`, `--data`, `--advance`, `--compare`, `--probe`, `--bench` | yes (headless, software GL) |
| `rive svg`, `rive schema`, `rive docs`, `rive create` | yes |
| **`rive . --publish`: the only way to write a `.riv` file** | **no**: "Not logged in. Run: rive login" (exit 3), even with no scripts |

`--verify` reports "not signed in, so no .riv file is saved". Screenshots build the file in memory (11,350 bytes for
all seven test artboards, the skinned wing included), but nothing writes it to disk. So the web runtime couldn't be
shown a CLI-built file in this session.

- **Ready for that step:** `spike/tools/web-proof.js` loads @rive-app/canvas in Chromium (WASM loaded in about
  50 ms), opens `build/spike.riv`, drives the `Bird` view model, and screenshots frames to `shots/web-*.png`. Run it
  once a `.riv` exists.
- I didn't pull the in-memory build out through the `--headless-serve` player protocol. That would sidestep a gate
  Rive put there on purpose.

### 9. The Rive splash

From Rive's docs (`rive docs publishing`, the monthly allowance page):

- `--publish` adds a watermark, the Rive splash screen, unless the workspace the publish counts against is on
  **Cadet or higher**.
- The Free plan allows 50 publishes and pushes a month; Cadet allows 500.
- A project with no scripts (the birds need none) is written unsigned and isn't sent to Rive's compile service, but it
  still needs the session.

Which plan Matt's account is on can only be seen after `rive login`.

## Sizes

| Package (2.51.0) | `rive.js` raw / gzip | `rive.wasm` raw / gzip | JS + WASM gzipped |
|---|---|---|---|
| `@rive-app/canvas` | 694,461 / 154,693 B | 2,304,240 / 957,166 B | **≈ 1.11 MB** |
| `@rive-app/canvas-lite` | 552,613 / 124,356 B | 891,795 / 366,458 B | **≈ 0.49 MB** |

- Each package also ships a `rive_fallback.wasm` of about the same size, loaded only when the main one can't run.
- canvas-lite drops Rive Text and Audio and keeps vector shapes, raster and mesh deformation. The birds use neither
  text nor audio, so **canvas-lite is the one to vendor in Stage F**. It is still about 0.5 MB gzipped, which joins
  the offline precache.
- A bird's own file is small: all seven test artboards together are 11 KB.
- Speed (`--bench=600`, software GL in the container, so render times are pessimistic): animation advance is
  0.02–0.03 ms a frame. Rendering is 1.9 ms (the contract bird) and 2.4 ms (the skinned wing) a frame on llvmpipe.
  Stage F measures on a phone against `design/rig/v2/baseline/perf.json`.

## Gate B verdict: GO, with one step for Matt

**Bones, weights, timelines and a state machine all work from RML, and runtime colors can be set.** All of it was
written as text, compiled by the CLI signed out, and checked in headless renders:

- SVG import
- bone chains with blended vertex weights on a real Pip part
- vertex and shape animation, and drawing swaps
- eased, looping, layered timelines and blend states
- the whole Stage D contract in miniature (`mood`, triggers, `talking`, `lookX`/`lookY`, random blinks)
- nested effect artboards
- view-model colors

What isn't proven yet, and what it needs:

1. **A `.riv` on disk, and the splash, need `rive login`.** This isn't a capability gap; it's an account step.
   Options:
   - **(a)** Matt runs `rive login` in a parlance session. It prints a URL and a code to approve in a browser on any
     device, once per container: the session is stored in `~/.config/rive`, and cloud containers are fresh each time.
   - **(b)** Agents author and verify in the cloud; Matt runs `rive . --publish` on his own machine for each release
     of the files.
   - **(c)** If the workspace is on the Free plan, published files carry the Rive splash. Cadet removes it.

   Then run `node tools/web-proof.js` to see the CLI-built file play in Chrome with @rive-app/canvas.
2. **Stage D design changes this spike found:**
   - one node per layer, since there is no additive mode
   - a neutral pose at the middle of every blend axis
   - a `Solo` per slot for swaps
   - view-model inputs instead of state-machine inputs
   - weights computed once by a script, then the `.rml` owned by hand

None of these needs the Rive Editor or a human animator.
