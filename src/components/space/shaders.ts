/*
  The space's shaders: small programs that run on the graphics card, one
  pair for each kind of thing. A vertex shader places corners on the
  screen; a fragment shader colours the pixels between them.

  Depth of field without post-processing: each fragment knows how far it is
  from the plane in focus, so it reads its own texture through a disc of
  that size (`blur`). Smaller copies of the texture (mipmaps) do most of the
  averaging, which keeps a wide blur as cheap as a sharp screen.

  Colours are premultiplied (already multiplied by their opacity), so a line
  can shine through glass and blurred edges never pick up a dark rim.
*/

/** What every program knows about the frame; matches Engine.writeFrame. */
const FRAME = /* glsl */ `
layout(std140) uniform Frame {
  mat4 vp;
  mat4 vpBefore;  // the camera a moment ago, for streaks
  vec4 cam;       // position, time
  vec4 ahead;     // the way it looks, how fast it flies (0 to 1)
  vec4 lens;      // 1 / focus, blur for near things, for far things, limit (px)
  vec4 view;      // width, height, pixels per CSS pixel, height / 1080
  vec4 textA;     // the page's text, in pixels from the bottom left:
  vec4 textB;     // the opening's words, the sections, the last line
  vec4 textC;
  vec4 hush;      // brightness kept behind each of them, soft edge (px)
  vec4 textD;     // the home page's data, as dark as behind the words
};
`;

const LENS = /* glsl */ `
/** The radius, in pixels, that a point this far away is blurred to. */
float blurAt(float z) {
  float d = lens.x - 1. / max(z, .05);
  return min(d > 0. ? d * lens.z : -d * lens.y, lens.w);
}
`;

const HUSH = /* glsl */ `
float inside(vec4 box, vec2 p) {
  vec2 k = smoothstep(box.xy - hush.w, box.xy + hush.w * .4, p)
         * (1. - smoothstep(box.zw - hush.w * .4, box.zw + hush.w, p));
  return k.x * k.y;
}
/** The space dims behind the page's words, so they stay easy to read. */
float quiet(vec2 p) {
  return (1. - inside(textA, p) * (1. - hush.x))
       * (1. - inside(textD, p) * (1. - hush.x))
       * (1. - inside(textB, p) * (1. - hush.y))
       * (1. - inside(textC, p) * (1. - hush.z));
}
/** Dimming alone would leave a white screen readable through the words: near
 *  them nothing may be brighter than this. Dark things hardly change. */
const float CEIL = .18;
vec3 soften(vec3 c, float q) {
  return mix(c, c * CEIL / (c + CEIL), smoothstep(1., .6, q));
}
`;

const VERT = `#version 300 es
precision highp float;
${FRAME}${LENS}`;

/** One level of noise hides the steps a dark, smooth gradient would show. */
const GRAIN = /* glsl */ `
vec3 grain(vec2 at) {
  return vec3((fract(52.98292 * fract(dot(at, vec2(.0671106, .0058372)))) - .5) / 255.);
}
`;
/** The start of every fragment shader that knows the frame. */
export const FRAG = `#version 300 es
precision highp float;
${FRAME}${LENS}${HUSH}
out vec4 color;
float quiet() { return quiet(gl_FragCoord.xy); }
`;

/* --- The dark ------------------------------------------------------------ */

/** The haze is smooth, so it is worked out at a grid of points, not at every
 *  pixel: 48 by 28 cells of two triangles. */
export const DARK_VERTICES = 48 * 28 * 6;

export const darkVertex = `${VERT}${HUSH}
uniform vec4 uLight;   // place (0 to 1), radius, strength
out float vAir;
const ivec2 GRID = ivec2(48, 28);
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  int cell = gl_VertexID / 6;
  int corner = gl_VertexID % 6;
  ivec2 at = ivec2(cell % GRID.x, cell / GRID.x)
    + ivec2(corner == 1 || corner == 3 || corner == 4, corner == 2 || corner == 4 || corner == 5);
  vec2 uv = vec2(at) / vec2(GRID);
  gl_Position = vec4(uv * 2. - 1., 0., 1.);
  vec2 d = (uv - uLight.xy) * vec2(view.x / view.y, 1.) / uLight.z;
  // Haze that drifts slowly through the light, so the depth has air in it.
  vec2 h = uv * vec2(2.6, 1.7) + vec2(cam.w * .013, -cam.w * .006) + cam.xz * .02;
  float haze = noise(h) * .65 + noise(h * 2.3 + 4.) * .35;
  vAir = exp(-dot(d, d)) * uLight.w * (.45 + haze) * mix(quiet(uv * view.xy), 1., .25);
}`;

export const darkFragment = `${FRAG}${GRAIN}
in float vAir;
void main() {
  color = vec4(vec3(.0196) + vec3(.118, .122, .134) * vAir + grain(gl_FragCoord.xy), 1.);
}`;

/* --- A picture drawn smaller, brought up to size ------------------------- */

export const copyVertex = `#version 300 es
uniform vec2 uSpan;   // how much of the buffer was drawn on (0 to 1)
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p * uSpan;
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

export const copyFragment = `#version 300 es
precision highp float;
${GRAIN}
in vec2 vUv;
uniform sampler2D uMap;
uniform vec2 uLast;   // the middle of its last pixel: past it is old paint
out vec4 color;
void main() {
  color = vec4(texture(uMap, min(vUv, uLast)).rgb + grain(gl_FragCoord.xy), 1.);
}`;

/* --- Screens and pictures ------------------------------------------------ */

export const screenVertex = `${VERT}
uniform mat4 uModel;
uniform vec4 uQuad;   // width, height, bend, extra margin for the blur
uniform float uOpen;  // it unfolds from a line
out vec2 vUv;
out float vZ;
const float N = 10.;
void main() {
  vec2 q = vec2(float(gl_VertexID >> 1) / N, float(gl_VertexID & 1)) - .5;
  q *= 1. + 2. * uQuad.w;
  vUv = vec2(q.x + .5, .5 - q.y);
  vec2 p = q * uQuad.xy;
  p.y *= uOpen;
  vec3 at = vec3(p, 0.);
  if (abs(uQuad.z) > .001) {
    float r = uQuad.x / uQuad.z;
    float a = p.x / r;
    at = vec3(sin(a) * r, p.y, (1. - cos(a)) * r);
  }
  gl_Position = vp * uModel * vec4(at, 1.);
  vZ = gl_Position.w;
}`;

export const screenFragment = `${FRAG}
in vec2 vUv;
in float vZ;
uniform sampler2D uMap;
uniform vec4 uPart;   // x, y, width, height inside the texture
uniform vec4 uSize;   // the texture's width and height, 1 for a picture
uniform vec4 uBirth;  // lines, data, signal, heat
uniform vec4 uLook;   // level, opacity, phase, 0
const vec2 DISC[9] = vec2[9](
  vec2(0., 0.), vec2(.42, .16), vec2(-.35, .3), vec2(-.1, -.46), vec2(.36, -.32),
  vec2(.2, .84), vec2(-.86, .05), vec2(.88, -.1), vec2(-.38, -.82));
vec3 INK = vec3(.985, .98, .962);
vec3 DATA = vec3(.80, .80, .79);
vec3 SIGNAL = vec3(1., .235, .2);
float hash(float n) { return fract(sin(n) * 43758.5453); }
vec4 look(vec2 uv, float lod) { return textureLod(uMap, uPart.xy + clamp(uv, 0., 1.) * uPart.zw, lod); }
bool empty(vec4 t) { return max(t.r, max(t.g, t.b)) <= 0.; }

void main() {
  float hushed = quiet();
  float fade = uLook.y * hushed;
  if (fade < .003) discard;
  float r = blurAt(vZ);
  vec2 dx = dFdx(vUv), dy = dFdy(vUv);
  vec2 texels = uSize.xy * uPart.zw;
  float per = max(length(dx * texels), length(dy * texels));  // texels in a pixel
  float size = log2(max(per, 1.));

  // Most of a screen is empty glass. One look at a much smaller copy, where
  // a texel covers more than the blur does, tells whether anything is near;
  // where nothing is, only the glass is left to draw.
  vec4 halo = vec4(0.);
  if (uSize.z < .5) {
    float reach = log2(max(r, 1.)) + 1.6;
    halo = look(vUv, size + max(4.6, reach));
    if (empty(halo) || empty(look(vUv, size + max(3., reach)))) {
      float glass = look(vUv, size + log2(max(r * .5, 1.))).a * smoothstep(0., .4, uBirth.x);
      float line = smoothstep(0., .08, uBirth.x * 1.1 - abs(vUv.x - .5) * 2.);
      vec3 glow = (INK * halo.r * line * .2 + SIGNAL * halo.b * uBirth.z * 1.1) * (1. + uBirth.w * 2.);
      if (glass + glow.r < .003) discard;
      color = vec4(soften(glow * uLook.x, hushed), glass) * fade;
      return;
    }
  }

  vec4 t = vec4(0.);
  if (r < .75) {
    t = textureGrad(uMap, uPart.xy + clamp(vUv, 0., 1.) * uPart.zw, dx * uPart.zw, dy * uPart.zw);
  } else {
    float lod = log2(max(per * max(r * .5, .8), 1.));
    int n = r < 2.5 ? 5 : 9;
    for (int i = 0; i < n; i++) {
      vec2 d = DISC[i] * r;
      t += look(vUv + dx * d.x + dy * d.y, lod);
    }
    t /= float(n);
  }

  float y = clamp(vUv.y, 0., 1.);
  // The sides of a picture soften with its blur.
  vec2 side = (.5 - abs(vUv - .5)) / max(fwidth(vUv) * max(r, .5) * 2., 1e-5) + .5;
  float box = clamp(side.x, 0., 1.) * clamp(side.y, 0., 1.);

  vec3 c;
  float a;
  if (uSize.z > .5) {
    // A picture comes up under a bright line.
    float lead = uBirth.x * 1.12 - y;
    float shown = smoothstep(0., .05, lead);
    float edge = exp(-pow(lead * 26., 2.)) * step(.001, 1. - uBirth.x);
    c = t.rgb * box * shown * (1. + uBirth.w * .8) + INK * edge * box * .8;
    a = box * shown;
  } else {
    // The lines draw outwards from the middle, hot, and cool down.
    float line = smoothstep(0., .08, uBirth.x * 1.1 - abs(vUv.x - .5) * 2.);
    // The data comes in row by row, unevenly, behind a bright edge.
    float row = floor(y * 34.);
    float lead = uBirth.y * 1.5 - y - hash(row + uLook.z * 91.) * .4;
    float data = smoothstep(0., .03, lead);
    // A slow pass of light keeps a resting screen alive.
    float pass = fract(cam.w * .085 + uLook.z) * 1.7 - .35;
    float band = exp(-pow((y - pass) * 11., 2.));
    c = INK * t.r * line * (1. + uBirth.w * 1.2 + band * .22)
      + DATA * t.g * data * (1. + band * .75 + smoothstep(.09, 0., lead) * 1.4)
      + SIGNAL * t.b * uBirth.z * 1.12;
    c += (INK * halo.r * line * .2 + SIGNAL * halo.b * uBirth.z * 1.1) * (1. + uBirth.w * 2.);
    a = t.a * smoothstep(0., .4, uBirth.x);
  }
  color = vec4(soften(c * uLook.x, hushed), a) * fade;
}`;

/* --- Lines between the screens ------------------------------------------- */

export const lineVertex = `${VERT}
layout(location = 0) in vec3 aFrom;
layout(location = 1) in vec3 aTo;
layout(location = 2) in vec4 aRun;    // distance along the line at both ends, thickness (world), signal
layout(location = 3) in vec2 aLife;   // birth time, level
uniform vec2 uFade;                   // opacity, 0
out vec4 vAt;      // along, across (px), half width, softness
out vec3 vLife;    // drawn length, signal, level
void main() {
  vec4 a = vp * vec4(aFrom, 1.);
  vec4 b = vp * vec4(aTo, 1.);
  // Cut the part behind the lens, or it would fold over the screen.
  const float NEAR = .3;
  if (a.w < NEAR && b.w < NEAR) { gl_Position = vec4(2., 2., 2., 1.); return; }
  if (a.w < NEAR) a = mix(a, b, (NEAR - a.w) / (b.w - a.w));
  if (b.w < NEAR) b = mix(b, a, (NEAR - b.w) / (a.w - b.w));
  vec2 pa = a.xy / a.w * view.xy * .5, pb = b.xy / b.w * view.xy * .5;
  vec2 d = pb - pa;
  float l = max(length(d), 1e-4);
  d /= l;
  float end = float(gl_VertexID >> 1);
  float side = float(gl_VertexID & 1) * 2. - 1.;
  vec4 at = end < .5 ? a : b;
  float soft = blurAt(at.w);
  float half_ = .75 * view.z + aRun.z * view.y * 1.635 / at.w;
  float reach = half_ + soft + 1.;
  vec2 p = (end < .5 ? pa : pb) + d * (end * 2. - 1.) * (soft + 1.) * step(.0001, aRun.z)
         + vec2(-d.y, d.x) * side * reach;
  gl_Position = vec4(p / (view.xy * .5) * at.w, 0., at.w);
  vAt = vec4(mix(aRun.x, aRun.y, end), side * reach, half_, soft);
  vLife = vec3((cam.w - aLife.x) * 3.2, aRun.w, aLife.y * uFade.x);
}`;

export const lineFragment = `${FRAG}
in vec4 vAt;
in vec3 vLife;
void main() {
  float edge = vAt.w + .7;
  float cover = clamp((vAt.z + edge * .5 - abs(vAt.y)) / edge, 0., 1.) * vAt.z / (vAt.z + vAt.w * .8);
  float drawn = smoothstep(0., .12, vLife.x - vAt.x);
  float tip = exp(-pow((vLife.x - vAt.x) * 5., 2.));
  float run = fract(vAt.x * .16 - cam.w * .22);
  float pulse = vLife.y * smoothstep(.93, .985, run) * step(run, .985);
  vec3 c = mix(vec3(.86, .86, .85), vec3(1., .25, .21) * 1.5, pulse) * (.72 + tip * 1.4 + pulse);
  float a = cover * drawn * vLife.z * quiet();
  color = vec4(c * a, a * .6);
}`;

/* --- The lattice of + marks ---------------------------------------------- */

export const latticeVertex = `${VERT}
out vec4 vMark;   // size (px), arm (px), softness, opacity
const ivec3 N = ivec3(13, 7, 10);
const vec3 STEP = vec3(4.4, 4.4, 4.6);
void main() {
  vec3 cell = vec3(gl_VertexID % N.x, (gl_VertexID / N.x) % N.y, gl_VertexID / (N.x * N.y)) - vec3(N / 2);
  vec3 centre = cam.xyz + ahead.xyz * 20.;
  vec3 p = (floor(centre / STEP + .5) + cell) * STEP;
  gl_Position = vp * vec4(p, 1.);
  float z = gl_Position.w;
  vec3 away = abs(p - centre) / (vec3(N) * STEP * .5);
  float edge = 1. - smoothstep(.7, .98, max(away.x, max(away.y, away.z)));
  float soft = blurAt(z);
  float arm = clamp(.075 * view.y * 1.635 / z, 2. * view.z, 26.);
  vMark = vec4(0., arm, soft, edge * smoothstep(1.2, 3., z) * (1. - smoothstep(30., 42., z)));
  vMark.x = (arm + soft) * 2. + 3.;
  gl_PointSize = z < .4 ? 0. : vMark.x;
  if (z < .4) gl_Position = vec4(2., 2., 2., 1.);
}`;

export const latticeFragment = `${FRAG}
in vec4 vMark;
void main() {
  vec2 d = abs(gl_PointCoord - .5) * vMark.x;
  float s = vMark.z + .8;
  float w = .55 * view.z;
  vec2 along = clamp((vMark.y + s * .5 - d) / s, 0., 1.);
  vec2 across = clamp((w + s * .5 - d) / s, 0., 1.);
  float plus = max(along.x * across.y, along.y * across.x) * w / (w + vMark.z * .7);
  float a = plus * vMark.w * .5 * quiet();
  color = vec4(vec3(.7, .7, .71) * a, a * .5);
}`;

/* --- Dust ---------------------------------------------------------------- */

export const dustVertex = `${VERT}
layout(location = 0) in vec4 aSeed;   // place in the box, size
out vec3 vAt;     // along and across (in half widths), length
out float vLight;
const vec3 BOX = vec3(30., 18., 34.);
void main() {
  vec3 centre = cam.xyz + ahead.xyz * 13.;
  vec3 p = aSeed.xyz * BOX + vec3(cam.w * .06, sin(cam.w * .1 + aSeed.w * 40.) * .3, 0.);
  p = mod(p - centre + BOX * .5, BOX) - BOX * .5 + centre;
  vec4 a = vp * vec4(p, 1.);
  vec4 b = vpBefore * vec4(p, 1.);
  if (a.w < .5 || b.w < .5) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec2 pa = a.xy / a.w * view.xy * .5, pb = b.xy / b.w * view.xy * .5;
  vec2 d = pb - pa;
  float l = min(length(d), view.x * .3);
  d = l > .01 ? normalize(d) : vec2(1., 0.);
  float dot_ = (.35 + aSeed.w) * .9 * view.z;
  float r = dot_ + min(blurAt(a.w), 26. * view.z);
  vec2 q = vec2(float(gl_VertexID >> 1), float(gl_VertexID & 1) * 2. - 1.);
  float along = mix(-r, l + r, q.x);
  gl_Position = vec4((pa + d * along + vec2(-d.y, d.x) * q.y * r) / (view.xy * .5) * a.w, 0., a.w);
  vAt = vec3(along / r, q.y, l / r);
  // The same light, spread over whatever area the speck covers.
  float area = dot_ * dot_ / (r * r) * (2. / (2. + l / r));
  vec3 away = abs(p - centre) / (BOX * .5);
  vLight = clamp(area * 2.4, 0., 1.) * (1. - smoothstep(.75, 1., max(away.x, max(away.y, away.z))))
         * (.35 + .65 * aSeed.w) * smoothstep(.6, 2.2, a.w) * (1. + ahead.w * 3.);
}`;

export const dustFragment = `${FRAG}
in vec3 vAt;
in float vLight;
void main() {
  float x = max(max(-vAt.x, vAt.x - vAt.z), 0.);
  float d = length(vec2(x, vAt.y));
  float a = (1. - smoothstep(.72, 1., d)) * vLight * quiet() * .8;
  color = vec4(vec3(.86, .87, .9) * a, 0.);
}`;
