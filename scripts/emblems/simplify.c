/* Makes a mesh lighter: joins the two ends of an edge again and again, always where it changes the shape least.
 *   gcc -O3 -march=native simplify.c -lm -o simplify && ./simplify in.bin out.bin <triangles to keep>
 * File: int vertices, int triangles, float xyz for each vertex, int abc for each triangle. */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct { double q[10]; } Q;
typedef struct { double cost; int a, b, va, vb; float p[3]; } E;
static int nv, nt, *T, *ver, *head, *nxt; static float *P; static Q *K; static E *H; static long hn, hc;
static double err(const Q *q, double x, double y, double z) { const double *m = q->q; return m[0]*x*x + 2*m[1]*x*y + 2*m[2]*x*z + 2*m[3]*x + m[4]*y*y + 2*m[5]*y*z + 2*m[6]*y + m[7]*z*z + 2*m[8]*z + m[9]; }
static void push(E e) { if (hn == hc) H = realloc(H, sizeof(E) * (hc = hc * 2 + 1024)); long i = hn++; while (i && H[(i - 1) / 2].cost > e.cost) { H[i] = H[(i - 1) / 2]; i = (i - 1) / 2; } H[i] = e; }
static E pop(void) { E r = H[0], e = H[--hn]; long i = 0, c; while ((c = 2 * i + 1) < hn) { if (c + 1 < hn && H[c + 1].cost < H[c].cost) c++; if (H[c].cost >= e.cost) break; H[i] = H[c]; i = c; } H[i] = e; return r; }
static void edge(int a, int b) {
  Q q; for (int i = 0; i < 10; i++) q.q[i] = K[a].q[i] + K[b].q[i]; const double *m = q.q; E e = {0, a, b, ver[a], ver[b], {0, 0, 0}}; double best = 1e300, c[4][3]; int n = 3;
  for (int k = 0; k < 3; k++) { c[0][k] = P[a*3+k]; c[1][k] = P[b*3+k]; c[2][k] = (c[0][k] + c[1][k]) / 2; }
  double d = m[0]*(m[4]*m[7]-m[5]*m[5]) - m[1]*(m[1]*m[7]-m[5]*m[2]) + m[2]*(m[1]*m[5]-m[4]*m[2]);
  if (fabs(d) > 1e-9) { double x = -m[3], y = -m[6], z = -m[8];
    c[3][0] = (x*(m[4]*m[7]-m[5]*m[5]) - m[1]*(y*m[7]-m[5]*z) + m[2]*(y*m[5]-m[4]*z)) / d; c[3][1] = (m[0]*(y*m[7]-m[5]*z) - x*(m[1]*m[7]-m[5]*m[2]) + m[2]*(m[1]*z-y*m[2])) / d; c[3][2] = (m[0]*(m[4]*z-y*m[5]) - m[1]*(m[1]*z-y*m[2]) + x*(m[1]*m[5]-m[4]*m[2])) / d;
    if (hypot(hypot(c[3][0]-c[2][0], c[3][1]-c[2][1]), c[3][2]-c[2][2]) < .12) n = 4; }
  double l = 0; for (int k = 0; k < 3; k++) l += (c[0][k]-c[1][k]) * (c[0][k]-c[1][k]);
  for (int i = 0; i < n; i++) { double v = err(&q, c[i][0], c[i][1], c[i][2]); if (v < best) { best = v; for (int k = 0; k < 3; k++) e.p[k] = c[i][k]; } }
  e.cost = fabs(best) + 1e-9 * l; push(e); }
static void nrm(const float *a, const float *b, const float *c, double *n) { double u[3], w[3]; for (int k = 0; k < 3; k++) { u[k] = b[k]-a[k]; w[k] = c[k]-a[k]; } n[0] = u[1]*w[2]-u[2]*w[1]; n[1] = u[2]*w[0]-u[0]*w[2]; n[2] = u[0]*w[1]-u[1]*w[0]; }
static int flips(int v, int o, const float *p) {      /* would moving v to p turn a triangle over? */
  for (int c = head[v]; c >= 0; c = nxt[c]) { int *t = T + c / 3 * 3; if (t[0] < 0 || t[0] == o || t[1] == o || t[2] == o) continue; const float *q[3], *r[3]; for (int k = 0; k < 3; k++) { q[k] = P + t[k]*3; r[k] = t[k] == v ? p : q[k]; }
    double n[3], m[3]; nrm(q[0], q[1], q[2], n); nrm(r[0], r[1], r[2], m); double a = sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]), b = sqrt(m[0]*m[0]+m[1]*m[1]+m[2]*m[2]); if (b < 1e-12 || n[0]*m[0]+n[1]*m[1]+n[2]*m[2] < .2 * a * b) return 1; }
  return 0; }
static int shared(int a, int b) {                     /* neighbours of both ends: 2 on a clean surface */
  static int *mark, stamp; if (!mark) mark = calloc(nv, sizeof(int)); int n = 0; stamp += 2;
  for (int c = head[a]; c >= 0; c = nxt[c]) { int *t = T + c / 3 * 3; if (t[0] >= 0) for (int k = 0; k < 3; k++) mark[t[k]] = stamp; }
  for (int c = head[b]; c >= 0; c = nxt[c]) { int *t = T + c / 3 * 3; if (t[0] >= 0) for (int k = 0; k < 3; k++) if (t[k] != a && t[k] != b && mark[t[k]] == stamp) { mark[t[k]] = stamp + 1; n++; } }
  return n; }
int main(int c, char **a) {
  FILE *f = fopen(a[1], "rb"); int keep = atoi(a[3]); if (fread(&nv, 4, 1, f) + fread(&nt, 4, 1, f) != 2) return 1; P = malloc(nv * 12); T = malloc(nt * 12); if (fread(P, 12, nv, f) != (size_t)nv || fread(T, 12, nt, f) != (size_t)nt) return 1; fclose(f);
  K = calloc(nv, sizeof(Q)); ver = calloc(nv, 4); head = malloc(nv * 4); nxt = malloc(nt * 12); memset(head, -1, nv * 4);
  for (int i = 0; i < nt; i++) { double n[3]; nrm(P + T[i*3]*3, P + T[i*3+1]*3, P + T[i*3+2]*3, n); double l = sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]) + 1e-20, x = n[0]/l, y = n[1]/l, z = n[2]/l, d = -(x*P[T[i*3]*3] + y*P[T[i*3]*3+1] + z*P[T[i*3]*3+2]), w = l;
    double q[10] = {x*x, x*y, x*z, x*d, y*y, y*z, y*d, z*z, z*d, d*d}; for (int k = 0; k < 3; k++) { int v = T[i*3+k]; for (int j = 0; j < 10; j++) K[v].q[j] += q[j] * w; nxt[i*3+k] = head[v]; head[v] = i*3+k; } }
  for (int i = 0; i < nt; i++) for (int k = 0; k < 3; k++) { int x = T[i*3+k], y = T[i*3+(k+1)%3]; if (x < y) edge(x, y); }
  int left = nt; while (left > keep && hn) { E e = pop(); int x = e.a, y = e.b; if (ver[x] != e.va || ver[y] != e.vb) continue; if (shared(x, y) != 2 || flips(x, y, e.p) || flips(y, x, e.p)) continue;
    for (int k = 0; k < 3; k++) P[x*3+k] = e.p[k]; for (int k = 0; k < 10; k++) K[x].q[k] += K[y].q[k]; int last = -1;
    for (int q = head[y]; q >= 0; q = nxt[q]) { int *t = T + q / 3 * 3; last = q; if (t[0] < 0) continue; if (t[0] == x || t[1] == x || t[2] == x) { t[0] = t[1] = t[2] = -1; left--; } else T[q] = x; }
    if (last >= 0) { nxt[last] = head[x]; head[x] = head[y]; head[y] = -1; } ver[y] = -1; ver[x]++;
    int *prev = &head[x]; while (*prev >= 0) { if (T[*prev / 3 * 3] < 0) *prev = nxt[*prev]; else prev = &nxt[*prev]; }
    for (int q = head[x]; q >= 0; q = nxt[q]) { int *t = T + q / 3 * 3; for (int k = 0; k < 3; k++) if (t[k] != x) edge(x, t[k]); } }
  f = fopen(a[2], "wb"); int z = 0; fwrite(&nv, 4, 1, f); fwrite(&left, 4, 1, f); fwrite(P, 12, nv, f); for (int i = 0; i < nt; i++) if (T[i*3] >= 0) { fwrite(T + i*3, 12, 1, f); z++; } fclose(f); fprintf(stderr, "%d -> %d triangles\n", nt, z); return 0; }
