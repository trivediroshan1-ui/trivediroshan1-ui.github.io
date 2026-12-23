/* Draws the site's 3D emblems. A small path tracer over signed distance fields: every shape is a formula in map(),
 * so the artwork is original and can be redrawn at any size.
 *   gcc -O3 -march=native -ffast-math -fopenmp render.c -lm -o render && ./render <id> <size> <samples> out.ppm out.pgm
 * scripts/build-emblems.py builds it, runs it for each emblem and writes assets/emblems/. Scenes 30 to 36 are the parts
 * of the vault clock on the home page, seen from the front; scripts/build-clock.py writes those to assets/clock/.
 * Scene 37 is the whole clock and 38 is the results board, both for models/. A turn in degrees can follow the file names.
 *   ./render <id> mesh <n> out.bin   writes n x n x n distances instead of a picture, so scripts/build-models.py can
 *                                    make a solid model from the same formulas. */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float x, y, z; } V;
static inline V v(float x, float y, float z) { V a = {x, y, z}; return a; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float k) { return v(a.x * k, a.y * k, a.z * k); }
static inline V had(V a, V b) { return v(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline float len(V a) { return sqrtf(dot(a, a)); }
static inline V norm(V a) { return mul(a, 1.f / (len(a) + 1e-9f)); }
static inline V cross(V a, V b) { return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline float mx(float a, float b) { return a > b ? a : b; }
static inline float mn(float a, float b) { return a < b ? a : b; }
static inline float cl(float a, float l, float h) { return a < l ? l : a > h ? h : a; }

static int ID; static V ACC, ACC1, ACD;                    /* emblem, accent colour, darker accent */
static float TURN; static unsigned char PIN[32][26]; static int ROWS;   /* degrees turned; the results board: 0 no pin, 1 to 4 the lab, plus 8 when the guess was wrong */
static const V OTHER[7] = {{0, 0, 0}, {.42f, .26f, .95f}, {.55f, .32f, 1.f}, {.06f, .66f, .86f}, {.12f, .42f, 1.f}, {.04f, .62f, .40f}, {.95f, .07f, .13f}};   /* more accents, for scenes with several colours: material + 16 times the row */
enum { WHITE = 1, ACCENT, DARK, GLOW, BASE, GOLD, PAPER, INK };
typedef struct { float d; int m; } H;
static inline H un(H a, float d, int m) { if (d < a.d) { a.d = d; a.m = m; } return a; }
static inline float box(V p, V b, float r) { V q = v(fabsf(p.x) - b.x + r, fabsf(p.y) - b.y + r, fabsf(p.z) - b.z + r); return len(v(mx(q.x, 0), mx(q.y, 0), mx(q.z, 0))) + mn(mx(q.x, mx(q.y, q.z)), 0) - r; }
static inline float cylY(V p, float R, float h, float r) { float a = sqrtf(p.x * p.x + p.z * p.z) - R + r, b = fabsf(p.y) - h + r; return mn(mx(a, b), 0) + sqrtf(mx(a, 0) * mx(a, 0) + mx(b, 0) * mx(b, 0)) - r; }
static inline float cylZ(V p, float R, float h, float r) { return cylY(v(p.x, p.z, p.y), R, h, r); }
static inline float torZ(V p, float R, float r) { float a = sqrtf(p.x * p.x + p.y * p.y) - R; return sqrtf(a * a + p.z * p.z) - r; }
static inline float torY(V p, float R, float r) { return torZ(v(p.x, p.z, p.y), R, r); }
static inline float cap(V p, V a, V b, float r) { V pa = sub(p, a), ba = sub(b, a); float h = cl(dot(pa, ba) / dot(ba, ba), 0, 1); return len(sub(pa, mul(ba, h))) - r; }
static inline float sph(V p, float r) { return len(p) - r; }
static inline V rx(V p, float a) { float c = cosf(a), s = sinf(a); return v(p.x, p.y * c - p.z * s, p.y * s + p.z * c); }
static inline V ry(V p, float a) { float c = cosf(a), s = sinf(a); return v(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
static inline V rz(V p, float a) { float c = cosf(a), s = sinf(a); return v(p.x * c - p.y * s, p.x * s + p.y * c, p.z); }
static inline float smin(float a, float b, float k) { float h = mx(k - fabsf(a - b), 0) / k; return mn(a, b) - h * h * k * .25f; }

static H base(V p) {                                  /* the plinth every emblem stands on */
  H h = { cylY(sub(p, v(0, -1.02f, 0)), 1.16f, .13f, .06f), BASE };
  h = un(h, torY(sub(p, v(0, -.885f, 0)), 1.03f, .018f), GLOW);
  return h;
}
static float bust(V p, float k) {                     /* head and shoulders */
  p = mul(p, 1 / k); float d = sph(sub(p, v(0, .56f, 0)), .27f);
  float s = len(v(p.x / .56f, (p.y + .12f) / .40f, p.z / .36f)); s = (s - 1) * .34f; s = mx(s, -(p.y + .10f)); s = mx(s - .02f, -(p.y + .12f));
  return mn(d, s) * k;
}
static H scene(V p, int ID) {
  H h; int i; if (ID >= 30) { h.d = 1e3f; h.m = WHITE; } else h = base(p);
  switch (ID) {
  case 0: {                                           /* sign-in: a gate, and someone in it */
    float w = box(sub(p, v(0, -.08f, 0)), v(.86f, .82f, .24f), .07f), o = mx(fabsf(p.x) - .42f, p.y - .10f); V q = sub(p, v(0, .10f, 0)); o = mn(o, sqrtf(q.x * q.x + q.y * q.y) - .42f);
    h = un(h, mx(w, -(o - .03f)), WHITE);
    float r = q.y > 0 ? fabsf(sqrtf(q.x * q.x + q.y * q.y) - .50f) : fabsf(fabsf(q.x) - .50f); r = sqrtf(r * r + (p.z - .24f) * (p.z - .24f)) - .032f; h = un(h, mx(r, -p.y - .88f), GLOW);
    h = un(h, box(sub(p, v(0, .80f, 0)), v(.98f, .07f, .32f), .05f), ACCENT);
    h = un(h, bust(sub(p, v(0, -.78f, .06f)), .72f), ACCENT);
    break; }
  case 1: {                                           /* machine: three servers and their lights */
    for (i = 0; i < 3; i++) {
      V q = sub(p, v(0, -.60f + i * .50f, 0)); h = un(h, box(q, v(.84f, .205f, .60f), .08f), i == 1 ? ACCENT : WHITE);
      h = un(h, box(sub(q, v(0, 0, .585f)), v(.74f, .125f, .03f), .03f), DARK);
      h = un(h, box(sub(q, v(-.42f, 0, .615f)), v(.20f, .035f, .02f), .02f), GLOW);
      float x = q.x - .30f; x -= .15f * cl(roundf(x / .15f), 0, 2); h = un(h, sph(v(x, q.y, q.z - .615f), .038f), GLOW);
    }
    h = un(h, box(sub(p, v(0, .74f, 0)), v(.30f, .05f, .30f), .03f), DARK); h = un(h, sph(sub(p, v(0, .88f, 0)), .10f), GLOW);
    break; }
  case 2: {                                           /* privileged access: a vault door */
    V q = sub(p, v(0, .06f, 0)); h = un(h, cylZ(q, .96f, .22f, .06f), WHITE); h = un(h, torZ(sub(q, v(0, 0, .20f)), .80f, .035f), GLOW);
    h = un(h, cylZ(sub(q, v(0, 0, .16f)), .70f, .14f, .05f), ACCENT);
    float a = atan2f(q.y, q.x), s = 6.28318f / 10; V t = ry(q, 0); float b = a - s * roundf(a / s), r = sqrtf(q.x * q.x + q.y * q.y); t = v(r * cosf(b) - .575f, r * sinf(b), q.z - .30f); h = un(h, sph(t, .055f), WHITE);
    h = un(h, torZ(sub(q, v(0, 0, .46f)), .36f, .055f), DARK); s = 6.28318f / 5; a = atan2f(q.x, q.y); b = a - s * roundf(a / s); t = v(r * sinf(b), r * cosf(b), q.z);
    h = un(h, cap(t, v(0, .05f, .44f), v(0, .50f, .46f), .045f), DARK); h = un(h, sph(sub(t, v(0, .52f, .46f)), .075f), DARK); h = un(h, cylZ(sub(q, v(0, 0, .40f)), .13f, .16f, .04f), GLOW);
    h = un(h, box(sub(p, v(0, -.84f, 0)), v(.62f, .10f, .34f), .05f), DARK);
    break; }
  case 3: {                                           /* approval gate: a person above the crossing */
    float x = fabsf(p.x); h = un(h, box(v(x - .70f, p.y + .46f, p.z), v(.17f, .46f, .26f), .05f), WHITE); h = un(h, box(sub(p, v(0, .08f, 0)), v(.98f, .12f, .36f), .06f), ACCENT);
    h = un(h, box(sub(p, v(0, -.055f, .0f)), v(.52f, .02f, .30f), .015f), GLOW);
    h = un(h, bust(sub(p, v(0, .30f, 0)), .98f), GOLD);
    h = un(h, cap(p, v(-.50f, -.42f, .02f), v(.42f, -.42f, .02f), .055f), ACCENT); h = un(h, sph(sub(p, v(.50f, -.42f, .02f)), .085f), GLOW);
    break; }
  case 4: {                                           /* governance: a core and the ring of record */
    V q = sub(p, v(0, .10f, 0)); h = un(h, sph(q, .50f), WHITE); h = un(h, torY(q, .505f, .022f), GLOW);
    V t = rx(rz(q, -.34f), .30f); float r = sqrtf(t.x * t.x + t.z * t.z), d = sqrtf((r - .98f) * (r - .98f) + 0); d = mx(fabsf(r - .96f) - .07f, fabsf(t.y) - .05f); h = un(h, d - .015f, ACCENT);
    float s = 6.28318f / 8, a = atan2f(t.z, t.x), b = a - s * roundf(a / s); V k = v(r * cosf(b) - .96f, t.y, r * sinf(b)); h = un(h, box(k, v(.115f, .11f, .10f), .035f), ((int)roundf(a / s) & 1) ? WHITE : GLOW);
    h = un(h, cylY(sub(p, v(0, -.66f, 0)), .10f, .28f, .03f), DARK); h = un(h, cylY(sub(p, v(0, -.88f, 0)), .42f, .05f, .03f), DARK);
    break; }
  case 5: {                                           /* RT: the monogram on its tile */
    h.d = 1e3f; V q = p; h = un(h, box(q, v(1.02f, 1.02f, .24f), .22f), BASE);
    float d = 1e3f; V a = sub(q, v(-.37f, 0, .0f));
    d = mn(d, box(sub(a, v(-.21f, 0, 0)), v(.09f, .50f, 1), .02f));
    { float ox = a.x - .02f, oy = a.y - .215f, w = .082f, R0 = .203f; d = mn(d, ox > 0 ? fabsf(sqrtf(ox * ox + oy * oy) - R0) - w : mx(fabsf(fabsf(oy) - R0) - w, -ox - .24f)); }
    { float ax = a.x - .0f, ay = a.y + .04f, bx = .235f, by = -.52f, h1 = cl((ax * bx + ay * by) / (bx * bx + by * by), 0, 1.2f), dx = ax - bx * h1, dy = ay - by * h1; d = mn(d, mx(sqrtf(dx * dx + dy * dy) - .088f, mx(-(a.y + .50f), a.y + .02f))); }
    V b = sub(q, v(.41f, 0, 0)); d = mn(d, box(sub(b, v(0, .405f, 0)), v(.31f, .09f, 1), .03f)); d = mn(d, box(b, v(.09f, .50f, 1), .02f));
    float e = mx(d, fabsf(q.z - .30f) - .13f); h = un(h, e - .012f, WHITE); break; }
  case 6: {                                           /* a book, standing */
    V q = ry(sub(p, v(0, .02f, 0)), -.42f); h = un(h, mx(box(q, v(.70f, .90f, .20f), .05f), -box(sub(q, v(.10f, 0, 0)), v(.72f, .84f, .145f), .01f)), ACCENT);
    h = un(h, box(sub(q, v(.02f, 0, 0)), v(.64f, .84f, .14f), .02f), PAPER); h = un(h, box(sub(q, v(.02f, .30f, .205f)), v(.40f, .10f, .015f), .01f), GLOW); h = un(h, box(sub(q, v(-.08f, .08f, .205f)), v(.30f, .035f, .012f), .01f), WHITE);
    h = un(h, box(sub(q, v(.36f, .55f, .12f)), v(.07f, .42f, .018f), .01f), GOLD); break; }
  case 7: {                                           /* writing: a pencil over a page */
    V q = rx(sub(p, v(0, -.80f, .05f)), 0); h = un(h, box(q, v(.80f, .05f, .62f), .03f), PAPER); for (i = 0; i < 3; i++) h = un(h, box(sub(q, v(-.20f, .055f, -.30f + i * .24f)), v(.46f, .010f, .035f), .008f), DARK);
    V a = v(-.20f, -.72f, .26f), b = v(.42f, .80f, -.18f), ba = norm(sub(b, a)), pa = sub(p, a); float t = dot(pa, ba), r = len(sub(pa, mul(ba, t)));
    float body = mx(r - .15f, mx(.34f - t, t - 1.45f)), tip = mx(r - .15f * cl(t / .34f, 0, 1) , mx(-t, t - .34f)) * .85f; h = un(h, body - .01f, ACCENT); h = un(h, tip, t < .12f ? DARK : PAPER); h = un(h, mx(r - .165f, mx(1.45f - t, t - 1.55f)) - .01f, GLOW); h = un(h, mx(r - .15f, mx(1.55f - t, t - 1.72f)) - .02f, GOLD); break; }
  case 8: {                                           /* a sealed paper */
    V q = ry(sub(p, v(0, .02f, 0)), -.30f); h = un(h, box(q, v(.66f, .88f, .08f), .06f), PAPER); for (i = 0; i < 4; i++) h = un(h, box(sub(q, v(i == 3 ? -.18f : 0, .52f - i * .24f, .085f)), v(i == 3 ? .26f : .44f, .035f, .012f), .01f), DARK);
    V s = sub(q, v(.34f, -.50f, .14f)); h = un(h, cylZ(s, .27f, .07f, .03f), ACCENT); h = un(h, torZ(sub(s, v(0, 0, .07f)), .17f, .022f), GLOW); h = un(h, box(rz(sub(s, v(-.09f, -.34f, -.03f)), -.2f), v(.07f, .20f, .02f), .01f), ACCENT); h = un(h, box(rz(sub(s, v(.09f, -.34f, -.03f)), .2f), v(.07f, .20f, .02f), .01f), ACCENT); break; }
  case 9: {                                           /* case studies: layers that slide apart */
    for (i = 0; i < 3; i++) { V q = ry(sub(p, v(0, -.52f + i * .46f, 0)), .785f); h = un(h, box(q, v(.66f, .075f, .66f), .05f), i == 0 ? DARK : i == 1 ? ACCENT : WHITE); h = un(h, box(sub(q, v(0, .076f, 0)), v(.40f, .012f, .40f), .01f), i == 2 ? GLOW : i == 1 ? WHITE : GLOW); }
    break; }
  case 10: h = un(h, bust(sub(p, v(0, -.62f, 0)), 1.42f), ACCENT); break;     /* about */
  case 11: {                                          /* chat: a speech bubble */
    h.d = 1e3f; V q = sub(p, v(0, .08f, 0)); float b = box(q, v(1.00f, .74f, .34f), .30f), t = cap(q, v(-.46f, -.56f, 0), v(-.66f, -.98f, 0), .12f); h = un(h, smin(b, t, .22f), ACCENT);
    float x = q.x; x -= .42f * cl(roundf(x / .42f), -1, 1); h = un(h, sph(v(x, q.y, q.z - .33f), .135f), WHITE); break; }
  case 12: {                                          /* start: a signpost */
    h = un(h, cylY(sub(p, v(0, 0, 0)), .075f, .95f, .03f), DARK); h = un(h, sph(sub(p, v(0, .98f, 0)), .11f), GLOW);
    { V q = ry(sub(p, v(.10f, .56f, 0)), .25f); float a = box(q, v(.62f, .19f, .09f), .03f); a = mx(a, (q.x - .62f) + fabsf(q.y) * 1.1f); h = un(h, a, ACCENT); }
    { V q = ry(sub(p, v(-.10f, .06f, 0)), -.22f); float a = box(q, v(.58f, .19f, .09f), .03f); a = mx(a, (-q.x - .58f) + fabsf(q.y) * 1.1f); h = un(h, a, WHITE); }
    break; }
  case 13: {                                          /* method: guesses are locked first */
    V q = sub(p, v(0, -.26f, 0)); h = un(h, box(q, v(.66f, .52f, .30f), .12f), ACCENT); V s = sub(p, v(0, .26f, 0)); float r = s.y > .22f ? sqrtf(s.x * s.x + (s.y - .22f) * (s.y - .22f)) - .40f : fabsf(s.x) - .40f; r = sqrtf(r * r + s.z * s.z) - .095f; h = un(h, mx(r, -s.y - .12f), WHITE);
    h = un(h, cylZ(sub(q, v(0, .08f, .30f)), .13f, .04f, .02f), DARK); h = un(h, box(sub(q, v(0, -.12f, .30f)), v(.05f, .16f, .04f), .02f), DARK); h = un(h, torZ(sub(q, v(0, .08f, .32f)), .19f, .022f), GLOW); break; }
  case 14: {                                          /* privacy: a shield */
    V q = sub(p, v(0, .06f, 0)); float x = fabsf(q.x), y = q.y, e = y > .1f ? x - .70f : sqrtf((x + .62f) * (x + .62f) + (y - .1f) * (y - .1f)) - 1.32f; e = mx(e, y - .80f + .22f * (1 - cl(1 - x / .7f, 0, 1))); float d = mx(e * .8f, fabsf(q.z) - .15f); h = un(h, d - .05f, ACCENT);
    float d2 = mx((e + .16f) * .8f, fabsf(q.z - .16f) - .05f); h = un(h, d2 - .02f, WHITE); h = un(h, cap(q, v(-.24f, -.02f, .25f), v(-.06f, -.22f, .25f), .06f), GLOW); h = un(h, cap(q, v(-.06f, -.22f, .25f), v(.30f, .24f, .25f), .06f), GLOW); break; }
  case 15: {                                          /* speaking: a microphone */
    h = un(h, cap(p, v(0, .30f, 0), v(0, .62f, 0), .34f), ACCENT); V r = sub(p, v(0, .30f, 0)); float k = fabsf(fmodf(r.y + 4.f, .14f) - .07f); h = un(h, mx(sqrtf(r.x * r.x + r.z * r.z) - .355f, mx(k - .018f, fabsf(r.y - .12f) - .30f)), WHITE);
    float u = r.y < 0 ? sqrtf(r.x * r.x + r.y * r.y) - .52f : fabsf(r.x) - .52f; u = sqrtf(u * u + r.z * r.z) - .05f; h = un(h, mx(u, r.y - .22f), DARK); h = un(h, cylY(sub(p, v(0, -.52f, 0)), .055f, .32f, .02f), DARK); h = un(h, cylY(sub(p, v(0, -.84f, 0)), .42f, .06f, .04f), WHITE); h = un(h, torY(sub(p, v(0, -.78f, 0)), .30f, .018f), GLOW); break; }
  case 16: {                                          /* now: a clock */
    V q = sub(p, v(0, .06f, 0)); h = un(h, cylZ(q, .90f, .17f, .06f), ACCENT); h = un(h, cylZ(sub(q, v(0, 0, .12f)), .74f, .08f, .02f), WHITE); float a = atan2f(q.y, q.x), s = 6.28318f / 12, b = a - s * roundf(a / s), r = sqrtf(q.x * q.x + q.y * q.y);
    h = un(h, box(v(r * cosf(b) - .60f, r * sinf(b), q.z - .21f), v(.06f, .02f, .015f), .01f), DARK); h = un(h, cap(q, v(0, 0, .25f), v(0, .46f, .25f), .04f), DARK); h = un(h, cap(q, v(0, 0, .28f), v(.32f, -.14f, .28f), .045f), GLOW); h = un(h, cylZ(sub(q, v(0, 0, .25f)), .08f, .06f, .02f), DARK); h = un(h, box(sub(p, v(0, -.85f, 0)), v(.50f, .07f, .30f), .04f), DARK); break; }
  case 17: {                                          /* search: a lens over the pages */
    V q = sub(p, v(-.14f, .20f, .10f)); h = un(h, torZ(q, .54f, .095f), ACCENT); h = un(h, cylZ(q, .50f, .03f, .02f), PAPER); h = un(h, cap(q, v(.44f, -.44f, 0), v(.86f, -.92f, 0), .115f), DARK); h = un(h, cap(q, v(.40f, -.40f, 0), v(.50f, -.50f, 0), .13f), GLOW); for (i = 0; i < 3; i++) h = un(h, box(sub(q, v(i == 2 ? -.10f : 0, .18f - i * .18f, .04f)), v(i == 2 ? .18f : .28f, .035f, .015f), .01f), i ? DARK : GLOW); break; }
  case 18: {                                          /* topics: labels on a ring */
    float R[3] = {-.36f, .02f, .42f}; int M3[3] = {DARK, WHITE, ACCENT}; for (i = 0; i < 3; i++) { V q = rz(sub(p, v(0, .46f, -.16f + i * .17f)), R[i]); V k = sub(q, v(0, -.62f, 0)); float d = box(k, v(.33f, .62f, .045f), .04f); d = mx(d, fabsf(k.x) + k.y - .80f); d = mx(d, -(sqrtf(k.x * k.x + (k.y - .44f) * (k.y - .44f)) - .075f)); h = un(h, d, M3[i]); h = un(h, box(sub(k, v(0, -.10f, .05f)), v(.18f, .03f, .012f), .01f), i == 1 ? DARK : GLOW); }
    h = un(h, torY(v(p.x, p.z + .0f, p.y - .48f), .16f, .03f), GLOW); break; }
  case 19: {                                          /* library: books in a row */
    float X[5] = {-.66f, -.36f, -.06f, .24f, .60f}, W[5] = {.12f, .15f, .12f, .15f, .13f}, T[5] = {.70f, .84f, .62f, .78f, .74f}; int MM[5] = {ACCENT, WHITE, DARK, ACCENT, WHITE};
    for (i = 0; i < 5; i++) { V q = sub(p, v(X[i], -.88f + T[i], 0)); if (i == 4) q = rz(sub(q, v(.02f, .02f, 0)), -.24f); h = un(h, box(q, v(W[i], T[i], .44f), .035f), MM[i]); h = un(h, box(sub(q, v(0, T[i] * .55f, .445f)), v(W[i] * .55f, .05f, .012f), .01f), i == 1 || i == 4 ? DARK : GLOW); } break; }
  case 20: {                                          /* glossary: an open book */
    V q = rx(sub(p, v(0, -.28f, 0)), -.62f); float x = fabsf(q.x), c = .10f * sinf(cl(x / .92f, 0, 1) * 3.1f); h = un(h, box(v(x - .47f, q.y + .02f, q.z), v(.52f, .045f, .66f), .03f), ACCENT); h = un(h, box(v(x - .45f, q.y - .08f - c, q.z), v(.44f, .06f, .60f), .03f) * .7f, PAPER);
    for (i = 0; i < 4; i++) h = un(h, box(v(x - .46f, q.y - .15f - c, q.z + .36f - i * .22f), v(.28f, .012f, .03f), .008f) * .7f, i ? DARK : GLOW); h = un(h, box(v(q.x - .05f, q.y - .12f, q.z - .30f), v(.035f, .03f, .46f), .01f), GOLD); break; }
  case 21: {                                          /* what I got wrong: a tick and a cross */
    V a = ry(sub(p, v(-.40f, .28f, -.18f)), .1f), b = ry(sub(p, v(.40f, -.34f, .26f)), -.1f); h = un(h, box(a, v(.44f, .44f, .12f), .10f), WHITE); h = un(h, cap(a, v(-.20f, -.02f, .15f), v(-.04f, -.18f, .15f), .055f), DARK); h = un(h, cap(a, v(-.04f, -.18f, .15f), v(.22f, .18f, .15f), .055f), DARK);
    h = un(h, box(b, v(.44f, .44f, .12f), .10f), ACCENT); h = un(h, cap(b, v(-.18f, -.18f, .15f), v(.18f, .18f, .15f), .06f), WHITE); h = un(h, cap(b, v(-.18f, .18f, .15f), v(.18f, -.18f, .15f), .06f), WHITE); break; }
  case 22: {                                          /* roadmap: steps going up to a flag */
    for (i = 0; i < 4; i++) h = un(h, box(sub(p, v(-.63f + i * .42f, -.88f + .16f * (i + 1), 0)), v(.19f, .16f * (i + 1), .42f), .04f), i == 3 ? ACCENT : i == 1 ? DARK : WHITE); h = un(h, cylY(sub(p, v(.56f, .74f, 0)), .035f, .36f, .01f), DARK); { V q = sub(p, v(.36f, .92f, 0)); h = un(h, mx(box(q, v(.20f, .14f, .035f), .01f), -(q.x + .20f) + fabsf(q.y) * .6f - .06f + .0f), GLOW); } break; }
  case 23: {                                          /* putting it to work: a building */
    h = un(h, box(sub(p, v(-.28f, -.04f, 0)), v(.46f, .86f, .42f), .05f), WHITE); h = un(h, box(sub(p, v(.48f, -.38f, .06f)), v(.36f, .52f, .40f), .05f), ACCENT); { V q = sub(p, v(-.28f, .06f, .425f)); int cx = (int)cl(roundf(q.x / .28f), -1, 1), cy = (int)cl(roundf(q.y / .28f), -1, 2); q.x -= .28f * cx; q.y -= .28f * cy; h = un(h, box(q, v(.075f, .08f, .015f), .01f), ((cx + 4) * 5 + (cy + 4) * 3) % 4 < 2 ? GLOW : DARK); }
    h = un(h, box(sub(p, v(.48f, -.64f, .47f)), v(.12f, .22f, .015f), .01f), DARK); h = un(h, box(sub(p, v(-.28f, .84f, 0)), v(.36f, .05f, .32f), .02f), DARK); break; }
  case 30: {                                          /* the vault door: frame, face, hours */
    float r = sqrtf(p.x * p.x + p.y * p.y), a = atan2f(p.y, p.x);
    float f = cylZ(p, 1.12f, .24f, .07f); f = mx(f, -cylZ(sub(p, v(0, 0, .30f)), .92f, .285f, .03f)); h = un(h, f, WHITE); h = un(h, torZ(sub(p, v(0, 0, .225f)), .955f, .020f), ACCENT);
    h = un(h, cylZ(p, .95f, .05f, .01f), DARK); h = un(h, torZ(sub(p, v(0, 0, .055f)), .885f, .016f), GLOW);
    float s = 6.28318f / 12, k = roundf(a / s), b = a - s * k; V q = v(r * cosf(b), r * sinf(b), p.z); int n = ((int)k + 24) % 3;
    if (n == 0 && (int)k != 0) h = un(h, box(sub(q, v(.70f, 0, .08f)), v(.115f, .036f, .05f), .018f), ACCENT); else if (n) h = un(h, box(sub(q, v(.75f, 0, .075f)), v(.062f, .020f, .035f), .012f), WHITE);
    s = 6.28318f / 60; b = a - s * roundf(a / s); h = un(h, box(v(r * cosf(b) - .835f, r * sinf(b), p.z - .055f), v(.014f, .0055f, .012f), .004f), PAPER);
    s = 6.28318f / 12; b = a - s * (floorf(a / s) + .5f); q = v(r * cosf(b), r * sinf(b), p.z); h = un(h, cylZ(sub(q, v(1.02f, 0, .235f)), .047f, .035f, .015f), DARK); h = un(h, box(sub(q, v(1.02f, 0, .275f)), v(.030f, .007f, .008f), .003f), WHITE);
    { V w = sub(p, v(.655f, 0, .075f)); float o = box(w, v(.172f, .122f, .045f), .030f); o = mx(o, -box(sub(w, v(0, 0, .05f)), v(.140f, .090f, .055f), .015f)); h = un(h, o, GOLD); h = un(h, box(sub(p, v(.655f, 0, .062f)), v(.145f, .095f, .010f), .004f), PAPER); }
    h = un(h, fabsf(r - .40f) - .012f > fabsf(p.z - .05f) - .012f ? fabsf(r - .40f) - .012f : fabsf(p.z - .05f) - .012f, ACCENT);
    break; }
  case 31: {                                          /* the ring of record */
    float r = sqrtf(p.x * p.x + p.y * p.y), d = mx(fabsf(r - 1.31f) - .028f, fabsf(p.z) - .045f); h = un(h, d - .012f, ACCENT);
    float s = 6.28318f / 12, a = atan2f(p.y, p.x), k = roundf(a / s), b = a - s * k; V q = v(r * cosf(b) - 1.31f, r * sinf(b), p.z); h = un(h, box(q, v(.056f, .070f, .080f), .022f), WHITE);
    break; }
  case 32: {                                          /* hour hand: a key */
    V q = sub(p, v(0, 0, .17f)); h = un(h, torZ(q, .150f, .034f), GOLD); h = un(h, cap(q, v(0, .17f, 0), v(0, .56f, 0), .030f), GOLD);
    h = un(h, box(sub(q, v(.062f, .52f, 0)), v(.056f, .024f, .022f), .010f), GOLD); h = un(h, box(sub(q, v(.050f, .43f, 0)), v(.044f, .020f, .022f), .010f), GOLD); h = un(h, torZ(sub(q, v(0, .215f, 0)), .036f, .014f), GOLD);
    break; }
  case 33: {                                          /* minute hand: a beam */
    V q = sub(p, v(0, 0, .25f)); float w = .034f - .018f * cl((q.y - .1f) / .7f, 0, 1); h = un(h, mx(mx(fabsf(q.x) - w, fabsf(q.z) - .020f), fabsf(q.y - .34f) - .44f) - .006f, WHITE);
    h = un(h, box(sub(q, v(0, .46f, .024f)), v(.008f, .27f, .006f), .004f), GLOW); h = un(h, sph(sub(q, v(0, .775f, 0)), .026f), GLOW);
    break; }
  case 34: {                                          /* the hub: a keyhole */
    V q = sub(p, v(0, 0, .30f)); h = un(h, cylZ(q, .098f, .055f, .022f), DARK); h = un(h, torZ(sub(q, v(0, 0, .050f)), .080f, .007f), GOLD);
    h = un(h, cylZ(sub(q, v(0, .018f, .052f)), .026f, .008f, .003f), GLOW); { V k = sub(q, v(0, -.026f, .052f)); float w = .010f + .010f * cl(-(k.y - .03f) / .06f, 0, 1); h = un(h, mx(mx(fabsf(k.x) - w, fabsf(k.y) - .032f), fabsf(k.z) - .008f), GLOW); }
    break; }
  case 36: h = un(h, box(sub(p, v(0, 1.31f, .02f)), v(.092f, .074f, .095f), .028f), GLOW); break;   /* the month that is lit */
  case 35: {                                          /* the desk plate for the time and the date */
    float f = box(p, v(1.36f, .92f, .20f), .12f); f = mx(f, -box(sub(p, v(0, 0, .26f)), v(1.20f, .76f, .16f), .06f)); h = un(h, f, WHITE);
    h = un(h, box(sub(p, v(0, 0, .04f)), v(1.24f, .80f, .08f), .03f), DARK); h = un(h, box(sub(p, v(0, -.66f, .124f)), v(1.02f, .010f, .010f), .004f), GLOW);
    { V q = v(fabsf(p.x) - 1.28f, fabsf(p.y) - .84f, p.z - .195f); h = un(h, cylZ(q, .030f, .016f, .008f), DARK); }
    break; }
  }
  return h;
}
static H part(H h, V p, int id, int other) { H k = scene(p, id); if (k.d < h.d) { h.d = k.d; h.m = k.m + 16 * other; } return h; }
static H board(V p) {                                 /* one pin for each lab result, a tall red one where the guess was wrong */
  const float S = 2.94f / 26; H h = {box(sub(p, v(0, -.34f, 0)), v(1.55f, .085f, S * ROWS / 2 + .08f), .05f), WHITE};
  h = un(h, box(sub(p, v(0, -.255f, 0)), v(1.50f, .012f, S * ROWS / 2 + .03f), .01f), DARK); float far = box(sub(p, v(0, 0, 0)), v(1.5f, .30f, S * ROWS / 2), 0); if (far > .12f) { h = un(h, far, DARK); return h; }
  float gx = p.x / S + 12.5f, gz = p.z / S + (ROWS - 1) * .5f; int cx = (int)roundf(gx), cz = (int)roundf(gz); h = un(h, S, WHITE);
  for (int j = cz - 1; j <= cz + 1; j++) for (int i = cx - 1; i <= cx + 1; i++) if (i >= 0 && i < 26 && j >= 0 && j < ROWS && PIN[j][i]) {
    int k = PIN[j][i], bad = k & 8; V q = v((gx - i) * S, p.y + .25f, (gz - j) * S); static const int COL[5] = {0, 0, 4, 5, 1};
    float d = bad ? cap(q, v(0, 0, 0), v(0, .46f, 0), .040f) : cap(q, v(0, 0, 0), v(0, .035f, 0), .036f); h = un(h, d, ACCENT + 16 * (bad ? 6 : COL[k & 7])); }
  return h; }
static H map(V p) {
  if (TURN) p = ry(p, TURN); if (ID == 38) return board(p); if (ID != 37) return scene(p, ID);
  H h = {1e3f, WHITE}; h = part(h, p, 30, 0); h = part(h, p, 31, 1); h = part(h, p, 36, 2); h = part(h, rz(p, 5.3233f), 32, 0); h = part(h, rz(p, 1.0472f), 33, 3); return part(h, p, 34, 0); }   /* ten past ten */
static V nrm(V p) { float e = .0012f; V k1 = v(1, -1, -1), k2 = v(-1, -1, 1), k3 = v(-1, 1, -1), k4 = v(1, 1, 1);
  return norm(add(add(mul(k1, map(add(p, mul(k1, e))).d), mul(k2, map(add(p, mul(k2, e))).d)), add(mul(k3, map(add(p, mul(k3, e))).d), mul(k4, map(add(p, mul(k4, e))).d)))); }
static int hit(V o, V d, float tmax, float *T, int *M) {
  float t = 0; for (int i = 0; i < 160 && t < tmax; i++) { V p = add(o, mul(d, t)); float b = len(p) - 2.1f; if (b > .3f) { if (dot(p, d) > 0) return 0; t += b * .95f; continue; } H h = map(p); if (h.d < .0006f * (1 + t * .2f)) { *T = t; *M = h.m; return 1; } t += h.d * .86f; }
  return 0; }
static inline float rnd(unsigned *s) { *s ^= *s << 13; *s ^= *s >> 17; *s ^= *s << 5; return (*s & 0xffffff) / 16777216.f; }
static V sky(V d) {                                   /* a photo studio: a soft room, a big key light, a cool strip */
  float y = d.y * .5f + .5f; V c = v(.62f + .34f * y, .66f + .36f * y, .78f + .42f * y); c = mul(c, .62f);
  V k = norm(v(-.62f, .72f, .52f)); float a = dot(d, k); if (a > .84f) c = add(c, mul(v(1.0f, .95f, .88f), 7.5f * cl((a - .84f) / .05f, 0, 1)));
  V r = norm(v(.92f, .28f, -.10f)); a = dot(d, r); if (a > .90f) c = add(c, mul(add(mul(ACC, .7f), v(.35f, .35f, .4f)), 3.4f * cl((a - .90f) / .04f, 0, 1)));
  return c; }
static void mat(int m, V p, V *al, float *spec, float *rough, V *em) {
  V ACC = m < 16 ? ACC1 : OTHER[m >> 4]; m &= 15;
  *em = v(0, 0, 0); *spec = .05f; *rough = .22f;
  switch (m) { case WHITE: *al = v(.86f, .88f, .93f); break; case ACCENT: *al = ACC; *spec = .06f; *rough = .12f; break; case DARK: *al = v(.10f, .12f, .20f); *spec = .08f; *rough = .18f; break;
    case GLOW: *al = mul(ACC, .5f); *em = add(mul(ACC, 2.1f), v(.22f, .22f, .22f)); break; case GOLD: *al = v(1.f, .44f, .05f); *spec = .06f; *rough = .16f; break; case PAPER: *al = v(.93f, .93f, .95f); *spec = .03f; *rough = .5f; break;
    case BASE: if (ID == 5) { float k = cl((p.x - p.y) * .25f + .5f, 0, 1); *al = v(.10f + .32f * k, .62f - .36f * k, .92f + .04f * k); *spec = .06f; *rough = .10f; } else { *al = ACD; *spec = .07f; *rough = .14f; } break; default: *al = v(.5f, .5f, .5f); } }
int main(int c, char **a) {
  ID = atoi(a[1]); int S = atoi(a[2]), N = atoi(a[3]);
  static const float A[24][3] = {{.12f, .42f, 1.f}, {.04f, .62f, .40f}, {1.f, .40f, .02f}, {.06f, .66f, .86f}, {.42f, .26f, .95f}, {.4f, .5f, 1.f}, {.86f, .16f, .30f}, {.95f, .36f, .10f}, {.10f, .52f, .30f}, {.36f, .30f, .95f}, {.10f, .55f, .80f}, {.05f, .62f, .84f}, {.42f, .26f, .95f}, {1.f, .40f, .02f}, {.12f, .42f, 1.f}, {.86f, .16f, .30f}, {.05f, .62f, .84f}, {.42f, .26f, .95f}, {.95f, .36f, .10f}, {.12f, .42f, 1.f}, {.04f, .62f, .40f}, {.92f, .10f, .20f}, {.42f, .26f, .95f}, {.05f, .62f, .84f}};
  static const float A2[9][3] = {{1.f, .40f, .02f}, {.42f, .26f, .95f}, {1.f, .40f, .02f}, {.06f, .66f, .86f}, {1.f, .52f, .10f}, {.42f, .26f, .95f}, {.55f, .32f, 1.f}, {1.f, .40f, .02f}, {1.f, .40f, .02f}};
  if (ID >= 30) ACC = v(A2[ID - 30][0], A2[ID - 30][1], A2[ID - 30][2]); else ACC = v(A[ID][0], A[ID][1], A[ID][2]); ACD = v(.06f + ACC.x * .16f, .07f + ACC.y * .16f, .14f + ACC.z * .20f);
  ACC1 = ACC; int grid = !strcmp(a[2], "mesh");
  if (ID == 38) { int k; FILE *f = fopen(getenv("PINS"), "r"); if (!f) return 1; for (int i = 0; i < 26 * 32 && fscanf(f, "%d", &k) == 1; i++) { PIN[i / 26][i % 26] = k; ROWS = i / 26 + 1; } fclose(f); }
  if (grid) { float *D = malloc(sizeof(float) * N * N * N);
#pragma omp parallel for
    for (int z = 0; z < N; z++) for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) D[((size_t)z * N + y) * N + x] = map(v(-1.6f + 3.2f * x / (N - 1), -1.6f + 3.2f * y / (N - 1), -1.6f + 3.2f * z / (N - 1))).d;
    FILE *f = fopen(a[4], "wb"); fwrite(D, sizeof(float), (size_t)N * N * N, f); fclose(f); return 0; }
  if (c > 6) TURN = atof(a[6]) * 3.14159265f / 180;
  float *I = calloc(S * S * 4, sizeof(float));
  V ta = v(0, ID == 5 ? 0 : ID == 11 ? -.02f : -.16f, 0), ro = ID == 5 ? v(-1.9f, 1.35f, 6.6f) : ID == 11 ? v(1.5f, 1.2f, 6.8f) : v(2.35f, 2.05f, 6.1f); if (ID >= 30) { ta = v(0, 0, 0); ro = v(0, 0, 7.5f); } float fov = ID >= 30 ? 7.5f / 1.46f : ID == 5 ? 4.9f : ID == 11 ? 5.2f : 4.5f;
  if (ID == 37) { ro = v(1.9f, 1.25f, 6.6f); fov = 4.55f; } if (ID == 38) { ta = v(0, -.12f, 0); ro = v(-.7f, 4.0f, 5.5f); fov = 3.95f; }
  V w = norm(sub(ta, ro)), u = norm(cross(w, v(0, 1, 0))), q = cross(u, w);
#pragma omp parallel for schedule(dynamic, 4)
  for (int y = 0; y < S; y++) for (int x = 0; x < S; x++) {
    unsigned s = (y * S + x) * 2654435761u + 12345u; if (!s) s = 1; for (int k = 0; k < 6; k++) rnd(&s);
    float R = 0, G = 0, B = 0, Al = 0; int n = N;
    for (int k = 0; k < n; k++) {
      float px = (2 * (x + rnd(&s)) / S - 1), py = 1 - 2 * (y + rnd(&s)) / S; V d = norm(add(mul(w, fov), add(mul(u, px), mul(q, py)))), o = ro; V th = v(1, 1, 1), L = v(0, 0, 0); int got = 0;
      for (int b = 0; b < 4; b++) {
        float t; int m; if (!hit(o, d, 14, &t, &m)) { if (b) L = add(L, had(th, sky(d))); break; }
        got = 1; V p = add(o, mul(d, t)), nn = nrm(p), al, em; float sp, ro2; mat(m, p, &al, &sp, &ro2, &em); L = add(L, had(th, em)); if ((m & 15) == GLOW && b) break;
        float cs = mx(-dot(d, nn), 0), F = sp + (1 - sp) * powf(1 - cs, 5) * .8f; V rd = v(rnd(&s) * 2 - 1, rnd(&s) * 2 - 1, rnd(&s) * 2 - 1); while (dot(rd, rd) > 1) rd = v(rnd(&s) * 2 - 1, rnd(&s) * 2 - 1, rnd(&s) * 2 - 1);
        if (rnd(&s) < F) { V rf = sub(d, mul(nn, 2 * dot(d, nn))); d = norm(add(rf, mul(rd, ro2))); if (dot(d, nn) < 0) break; } else { d = norm(add(nn, norm(rd))); th = had(th, al); }
        o = add(p, mul(nn, .004f));
      }
      if (!got) { if (k == 15 && Al == 0) { n = 16; break; } continue; }
      Al += 1; R += mn(L.x, 6); G += mn(L.y, 6); B += mn(L.z, 6);
    }
    float *P = I + (y * S + x) * 4; if (Al > 0) { P[0] = R / Al; P[1] = G / Al; P[2] = B / Al; } P[3] = Al / n;
  }
  FILE *f = fopen(a[4], "wb"); fprintf(f, "P6\n%d %d\n255\n", S, S);
  FILE *g = fopen(a[5], "wb"); fprintf(g, "P5\n%d %d\n255\n", S, S);
  for (int i = 0; i < S * S; i++) { unsigned char o3[3]; for (int k = 0; k < 3; k++) { float z = I[i * 4 + k] * .50f; z = z * (2.51f * z + .03f) / (z * (2.43f * z + .59f) + .14f); o3[k] = (unsigned char)(255 * powf(cl(z, 0, 1), 1 / 2.2f) + .5f); } fwrite(o3, 1, 3, f); fputc((int)(255 * I[i * 4 + 3] + .5f), g); }
  fclose(f); fclose(g); return 0; }
