#!/usr/bin/env node
/* Stage B spike, test 02: skin Pip's folded left wing (js/core/pip.js) to a 3-bone chain.
   Rive's rigging doc: the CLI has no auto-weight step, so compute vertices and weights with a script and put
   them in the RML. This prints tests/02-skin.rml once; after that the .rml is the source (edit it, don't rerun).

   Space: artboard 240×320 = the wing's SVG box (56,150)-(116,230) × S. Vertices are written straight in
   artboard space, so each Skin is identity and each Tendon is its bone's world transform at rest.
   Usage: node tools/skin-wing.js > tests/02-skin.rml */
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
global.Bird = require(path.join(root, 'js/core/bird.js'));
const PIP = require(path.join(root, 'js/core/pip.js'));

const S = 4, OX = 56, OY = 150;
const W = ([x, y]) => [(x - OX) * S, (y - OY) * S];
const r = v => Math.round(v * 1000) / 1000;
const pal = PIP.palette, argb = h => 'FF' + h.slice(1).toUpperCase();

/* the bone chain: shoulder (wingL's pivot, 97,165 in setup space) to the wing tip, in three equal bones */
const A = W([96.5, 161]), B = W([70.5, 219]);
const L = Math.hypot(B[0] - A[0], B[1] - A[1]), th = Math.atan2(B[1] - A[1], B[0] - A[0]);
const dir = [Math.cos(th), Math.sin(th)], n = 3, bl = L / n;
const bones = [0, 1, 2].map(i => ({ x: A[0] + dir[0] * bl * i, y: A[1] + dir[1] * bl * i }));

/* weights: t along the chain in bone lengths; around each joint (1, 2) blend parent → child over ±0.35 bone
   (wings take a wide blend: rigging.md "0.5 to 1.3 for hair, cloth and wings" of the limb width). */
const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
function weights(p) {
  const t = ((p[0] - A[0]) * dir[0] + (p[1] - A[1]) * dir[1]) / bl, h = 0.35;
  for (let j = 1; j < n; j++) {
    if (t < j - h) return [[j - 1, 255]];
    if (t <= j + h) {
      const c = Math.round(smooth((t - (j - h)) / (2 * h)) * 255);
      return c === 0 ? [[j - 1, 255]] : c === 255 ? [[j, 255]] : [[j - 1, 255 - c], [j, c]];
    }
  }
  return [[n - 1, 255]];
}
const pack = ws => ({ i: ws.reduce((a, [b], k) => a | ((b + 1) << (8 * k)), 0), v: ws.reduce((a, [, w], k) => a | (w << (8 * k)), 0) });

/* SVG path (absolute M L C Z, as pip.js writes them) → Rive cubic vertices, with each handle's weight */
function vertices(d) {
  const toks = d.match(/[MLCZ]|-?[\d.]+/g); let i = 0, cur = null;
  const pts = [];          // {p, in, out}
  let closed = false;
  while (i < toks.length) {
    const c = toks[i++];
    const num = () => +toks[i++];
    if (c === 'M') { cur = [num(), num()]; pts.push({ p: cur, in: cur, out: cur }); }
    else if (c === 'L') { cur = [num(), num()]; pts.push({ p: cur, in: cur, out: cur }); }
    else if (c === 'C') {
      const c1 = [num(), num()], c2 = [num(), num()], e = [num(), num()];
      pts[pts.length - 1].out = c1; pts.push({ p: e, in: c2, out: e }); cur = e;
    } else if (c === 'Z') closed = true;
  }
  /* a closed path that returns to its start: merge the last point into the first */
  if (closed && pts.length > 1) {
    const a = pts[0], z = pts[pts.length - 1];
    if (Math.hypot(a.p[0] - z.p[0], a.p[1] - z.p[1]) < 0.01) { a.in = z.in; pts.pop(); }
  }
  return { closed, pts: pts.map(q => ({ p: W(q.p), in: W(q.in), out: W(q.out) })) };
}
const pol = (from, to) => [Math.atan2(to[1] - from[1], to[0] - from[0]), Math.hypot(to[0] - from[0], to[1] - from[1])];

function shapeXml(name, d, paint, id, ind) {
  const { closed, pts } = vertices(d), I = ' '.repeat(ind);
  const vx = pts.map(q => {
    const [ir, idist] = pol(q.p, q.in), [or, odist] = pol(q.p, q.out);
    const w = pack(weights(q.p)), wi = pack(weights(q.in)), wo = pack(weights(q.out));
    return I + '        <CubicDetachedVertex x="' + r(q.p[0]) + '" y="' + r(q.p[1]) + '" inRotation="' + r(ir) + '" inDistance="' + r(idist) +
      '" outRotation="' + r(or) + '" outDistance="' + r(odist) + '">\n' +
      I + '            <CubicWeight values="' + w.v + '" indices="' + w.i + '" inValues="' + wi.v + '" inIndices="' + wi.i +
      '" outValues="' + wo.v + '" outIndices="' + wo.i + '"/>\n' + I + '        </CubicDetachedVertex>';
  }).join('\n');
  const tend = bones.map((b, k) => I + '            <Tendon boneId="0:' + (11 + k) + '" xx="' + r(Math.cos(th)) + '" xy="' + r(Math.sin(th)) +
    '" yx="' + r(-Math.sin(th)) + '" yy="' + r(Math.cos(th)) + '" tx="' + r(b.x) + '" ty="' + r(b.y) + '" name="T' + (k + 1) + '"/>').join('\n');
  return I + '<Shape name="' + name + '" id="0:' + id + '">\n' +
    I + '    <PointsPath' + (closed ? ' isClosed="true"' : '') + ' name="Path">\n' + vx + '\n' +
    I + '        <Skin name="Skin">\n' + tend + '\n' + I + '        </Skin>\n' +
    I + '    </PointsPath>\n' + paint(I + '    ') + '\n' + I + '</Shape>';
}

/* the wing's drawings, in SVG order (last on top); Rive draws the first sibling on top, so reverse */
const src = PIP.parts.wingL.folded;
const parts = [...src.matchAll(/<path class="([^"]+)" d="([^"]+)"/g)].map(m => ({ k: m[1], d: m[2] }));
const fill = c => I => I + '<Fill name="Fill"><SolidColor colorValue="' + argb(c) + '" name="C"/></Fill>';
const stroke = c => I => I + '<Stroke thickness="' + r(2.6 * S) + '" cap="round" join="round" name="Line"><SolidColor colorValue="' + argb(c) + '" name="C"/></Stroke>';
const shapes = parts.map((q, k) => {
  const paint = q.k === 'ol' ? stroke(pal.ink) : fill(pal[q.k.replace(/^k-/, '')]);
  return shapeXml(q.k, q.d, paint, 30 + k, 8);
}).reverse().join('\n');

const deg = v => r(v * Math.PI / 180);
console.log(`<Rive version="1" kind="fragment">
    <!-- Test 02: bones, a bone hierarchy, and Pip's wing (js/core/pip.js wingL "folded") skinned to them with
         blended weights. Written once by tools/skin-wing.js; edit this file, don't regenerate it. -->
    <Artboard defaultStateMachineId="0:7" width="240" height="320" name="T02_Skin" id="0:2">
        <Fill name="Background"><SolidColor colorValue="FFF6F1E4" name="C"/></Fill>
        <StateMachine name="Bird" id="0:7">
            <StateMachineLayer name="Flap" id="0:8">
                <AnyState x="400" y="-120"/>
                <ExitState x="600" y="-120"/>
                <EntryState x="0" y="0"><StateTransition stateToId="0:9"/></EntryState>
                <AnimationState x="200" y="0" animationId="0:20" id="0:9"/>
            </StateMachineLayer>
        </StateMachine>
        <!-- the chain: shoulder → elbow → tip, ${r(bl)} units each, at rest along the folded wing -->
        <RootBone x="${r(A[0])}" y="${r(A[1])}" rotation="${r(th)}" length="${r(bl)}" name="wingL" id="0:11">
            <Bone length="${r(bl)}" name="wingL2" id="0:12">
                <Bone length="${r(bl)}" name="wingL3" id="0:13"/>
            </Bone>
        </RootBone>
${shapes}
        <!-- a flap: the shoulder swings the wing out while the elbow and tip curl back and drag behind -->
        <LinearAnimation loopValue="loop" fps="60" duration="60" name="flap" id="0:20">
            <KeyedObject objectId="0:11">
                <KeyedProperty property="rotation">
                    <KeyFrameDouble frame="0" value="${r(th)}" interpolationType="cubic"><CubicEaseInterpolator x1="0.42" y1="0" x2="0.58" y2="1"/></KeyFrameDouble>
                    <KeyFrameDouble frame="30" value="${r(th + deg(-40))}" interpolationType="cubic"><CubicEaseInterpolator x1="0.42" y1="0" x2="0.58" y2="1"/></KeyFrameDouble>
                    <KeyFrameDouble frame="60" value="${r(th)}"/>
                </KeyedProperty>
            </KeyedObject>
            <KeyedObject objectId="0:12">
                <KeyedProperty property="rotation">
                    <KeyFrameDouble frame="0" value="0" interpolationType="cubic"><CubicEaseInterpolator x1="0.42" y1="0" x2="0.58" y2="1"/></KeyFrameDouble>
                    <KeyFrameDouble frame="33" value="${deg(28)}" interpolationType="cubic"><CubicEaseInterpolator x1="0.42" y1="0" x2="0.58" y2="1"/></KeyFrameDouble>
                    <KeyFrameDouble frame="60" value="0"/>
                </KeyedProperty>
            </KeyedObject>
            <KeyedObject objectId="0:13">
                <KeyedProperty property="rotation">
                    <KeyFrameDouble frame="0" value="0" interpolationType="cubic"><CubicEaseInterpolator x1="0.42" y1="0" x2="0.58" y2="1"/></KeyFrameDouble>
                    <KeyFrameDouble frame="36" value="${deg(35)}" interpolationType="cubic"><CubicEaseInterpolator x1="0.42" y1="0" x2="0.58" y2="1"/></KeyFrameDouble>
                    <KeyFrameDouble frame="60" value="0"/>
                </KeyedProperty>
            </KeyedObject>
        </LinearAnimation>
    </Artboard>
</Rive>`);
