import sys, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
G = lambda f: os.path.join(HERE, "girdiler", f)
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter
import cairocffi as cairo

OUT = sys.argv[1]
# --kablosuz: kablolar ve kablo lejantı görsele çizilmez (uygulama kabloları SVG katmanı olarak çizer)
# --kablolar dosya.json: kablo güzergâhlarını (görsel piksel koordinatı) JSON olarak yazar
KABLOSUZ = "--kablosuz" in sys.argv
KJSON = sys.argv[sys.argv.index("--kablolar") + 1] if "--kablolar" in sys.argv else None
KAZAN = G("kazan-A0600-yan.jpg")
KOND = G("kimg-006.png")
PANEL = G("panel_flat.png")

OX, OY = 2450, 1000
W, H = OX + 2576, OY + 1537 + 60
BG = (73, 73, 73)
S = 2.46
KZ_X0, KZ_TOP, KZ_BOT = 380, 449, 1137
GROUND = OY + KZ_BOT

def km(x, y):      # kondenser çizimi -> ORİJİNAL (aynalanmamış) tuval
    return OX + KZ_X0 - (x - 628) * S, OY + KZ_TOP + (y - 129) * S
def F(x):          # orijinal -> aynalı x
    return W - x
def kf(x, y):      # kondenser çizimi -> SON (aynalı) tuval
    a, b = km(x, y); return F(a), b

# ---- baca geometrisi (orijinal koordinatlarda) ----
RP = 80
Xk, Yk = km(902.5, 75)
Rb = 170
Ye = OY + 210
Yte = Ye - Rb
CX, RC = OX - 1450, 150
BOT = GROUND - 150
TOPC = 150

# ================= RASTER =================
canvas = Image.new("RGB", (W, H), BG)
canvas.paste(Image.open(KAZAN).convert("RGB"), (OX, OY))

srcim = Image.open(KOND).convert("RGB")
cx0, cy0, cx1, cy1 = 629, 72, 972, 412
crop = np.array(srcim.crop((cx0, cy0, cx1, cy1))).astype(np.int32)
alpha = np.clip((745 - crop.sum(axis=2)) / 140.0, 0, 1)
alpha[(crop[..., 0] > 140) & (crop[..., 1] < 110)] = 0
yy, xx = np.mgrid[cy0:cy1, cx0:cx1]
alpha[(xx < 646) & (yy < 162)] = 0
alpha[(xx >= 771) & (xx <= 797) & (yy >= 318)] = 0
ci = Image.fromarray(np.dstack([crop.astype(np.uint8), (alpha * 255).astype(np.uint8)]), "RGBA")
ci = ci.transpose(Image.FLIP_LEFT_RIGHT)
nw, nh = int(round((cx1 - cx0) * S)), int(round((cy1 - cy0) * S))
ci = ci.resize((nw, nh), Image.LANCZOS)
px, py = map(lambda v: int(round(v)), km(cx1, cy0))

sh = Image.new("L", (W, H), 0)
d = ImageDraw.Draw(sh)
d.ellipse((px + 20, GROUND - 22, px + nw - 120, GROUND + 22), fill=150)
d.ellipse((CX - 230, GROUND - 25, CX + 230, GROUND + 25), fill=150)
sh = sh.filter(ImageFilter.GaussianBlur(18))
canvas = Image.composite(Image.new("RGB", (W, H), (35, 35, 35)), canvas, sh)
canvas.paste(ci, (px, py), ci)

# ---- AYNALA ----
canvas = canvas.transpose(Image.FLIP_LEFT_RIGHT)
A = np.array(canvas).astype(np.float32)

# ---- ENORPA logosunu düzelt (aynada ters okunmasın) ----
kz = np.array(Image.open(KAZAN).convert("RGB")).astype(np.float32)
lx0, lx1, ly0, ly1 = 822 - 8, 1516 + 8, 710 - 8, 851 + 8
# aynalı tuvalde logo kutusu
X0 = W - (OX + lx1); X1 = W - (OX + lx0)
Y0 = OY + ly0; Y1 = OY + ly1
top = A[Y0 - 3, X0:X1]; bot = A[Y1 + 3, X0:X1]
t = np.linspace(0, 1, Y1 - Y0)[:, None, None]
A[Y0:Y1, X0:X1] = top[None] * (1 - t) + bot[None] * t
patch = kz[ly0:ly1, lx0:lx1]
rb = patch[..., 0] - patch[..., 2]
la = np.clip((110 - rb) / 50.0, 0, 1)[..., None]
A[Y0:Y1, X0:X1] = patch * la + A[Y0:Y1, X0:X1] * (1 - la)
canvas = Image.fromarray(np.clip(A, 0, 255).astype(np.uint8))

# ---- PANO fotoğrafı (kazan yan yüzü, logonun yanında) ----
pan = Image.open(PANEL).convert("RGB")
PW_ = 205
PH_ = int(PW_ * pan.height / pan.width)
pan = pan.resize((PW_, PH_), Image.LANCZOS)
pm = Image.new("L", (PW_, PH_), 0)
ImageDraw.Draw(pm).rounded_rectangle((3, 3, PW_ - 4, PH_ - 4), radius=16, fill=255)
PX = 781 - PW_ // 2
PY = 1728 - int(PW_ * 1120 / 840) // 2
shp = Image.new("L", (W, H), 0)
ImageDraw.Draw(shp).rounded_rectangle((PX + 10, PY + 14, PX + PW_ + 14, PY + PH_ + 18), radius=18, fill=170)
shp = shp.filter(ImageFilter.GaussianBlur(14))
canvas = Image.composite(Image.new("RGB", (W, H), (40, 12, 4)), canvas, shp)
# montaj braketleri
dd = ImageDraw.Draw(canvas)
for by_ in (PY + 25, PY + PH_ - 45):
    dd.rectangle((PX - 14, by_, PX + PW_ + 14, by_ + 18), fill=(38, 40, 44))
canvas.paste(pan, (PX, PY), pm)

# ================= CAIRO =================
arr = np.array(canvas.convert("RGBA"))
surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
np.frombuffer(surf.get_data(), np.uint8)[:] = arr[..., [2, 1, 0, 3]].copy().reshape(-1)
surf.mark_dirty()
c = cairo.Context(surf)

exec(open(os.path.join(HERE, "helpers.txt")).read())

# ---- baca (orijinal koordinatlarda çizilip aynalanır) ----
c.save(); c.translate(W, 0); c.scale(-1, 1)
exec("if True:\n" + open(os.path.join(HERE, "baca.txt")).read())
c.restore()

# ---- Kondenser ekipmanları ----
def manometre(x, y, r=30):
    c.set_source_rgb(0.72, 0.55, 0.2); c.rectangle(x - 6, y + r - 4, 12, 18); c.fill()
    c.set_source_rgb(0.1, 0.1, 0.11); c.arc(x, y, r, 0, 2 * math.pi); c.fill()
    c.set_source_rgb(0.97, 0.97, 0.95); c.arc(x, y, r - 6, 0, 2 * math.pi); c.fill()
    c.set_source_rgb(0.2, 0.2, 0.2); c.set_line_width(2)
    for k in range(9):
        a = math.radians(135 + k * 33.75)
        c.move_to(x + (r - 8) * math.cos(a), y + (r - 8) * math.sin(a))
        c.line_to(x + (r - 14) * math.cos(a), y + (r - 14) * math.sin(a)); c.stroke()
    c.set_source_rgb(0.85, 0.1, 0.1); c.set_line_width(3)
    a = math.radians(300)
    c.move_to(x, y); c.line_to(x + (r - 10) * math.cos(a), y + (r - 10) * math.sin(a)); c.stroke()
    c.set_source_rgb(0.1, 0.1, 0.1); c.arc(x, y, 3.5, 0, 2 * math.pi); c.fill()

def emniyet(x, y):
    g = cairo.LinearGradient(x - 18, 0, x + 18, 0)
    g.add_color_stop_rgb(0, 0.55, 0.4, 0.12); g.add_color_stop_rgb(0.45, 0.95, 0.78, 0.35); g.add_color_stop_rgb(1, 0.5, 0.36, 0.1)
    c.set_source(g); c.rectangle(x - 16, y - 22, 32, 44); c.fill()
    c.rectangle(x + 14, y - 2, 24, 20); c.fill()          # çıkış ağzı
    c.set_source_rgb(0.85, 0.12, 0.1); c.rectangle(x - 13, y - 46, 26, 26); c.fill()  # kırmızı başlık
    c.set_source_rgb(0.3, 0.2, 0.05); c.set_line_width(1.5)
    c.rectangle(x - 16, y - 22, 32, 44); c.stroke()

def termostat(x, y):
    w_, h_ = 84, 58
    c.set_source_rgb(0.1, 0.1, 0.1); c.rectangle(x - 6, y + h_ / 2 - 2, 12, 14); c.fill()
    c.set_source_rgb(0.98, 0.45, 0.08)
    c.rectangle(x - w_ / 2, y - h_ / 2, w_, h_); c.fill()
    c.set_source_rgb(1.0, 0.6, 0.25); c.arc(x - 10, y, 20, 0, 2 * math.pi); c.fill()
    c.set_source_rgb(0.5, 0.2, 0.02); c.set_line_width(2)
    c.arc(x - 10, y, 20, 0, 2 * math.pi); c.stroke()
    c.move_to(x - 10, y); c.line_to(x - 10, y - 16); c.stroke()
    c.set_source_rgb(0.15, 0.15, 0.15); c.rectangle(x + w_ / 2, y - 10, 12, 20); c.fill()  # rakor
    c.set_source_rgb(0.4, 0.15, 0.02); c.set_line_width(2); c.rectangle(x - w_ / 2, y - h_ / 2, w_, h_); c.stroke()

def havalik(x, y):
    g = cairo.LinearGradient(x - 14, 0, x + 14, 0)
    g.add_color_stop_rgb(0, 0.55, 0.4, 0.12); g.add_color_stop_rgb(0.45, 0.95, 0.8, 0.4); g.add_color_stop_rgb(1, 0.5, 0.36, 0.1)
    c.set_source(g); c.rectangle(x - 13, y - 44, 26, 44); c.fill()
    c.set_source_rgb(0.25, 0.25, 0.27); c.rectangle(x - 6, y - 56, 12, 12); c.fill()

EV = kf(861.5, 143); M1 = kf(943, 143); M2 = kf(861.5, 236.5); TM = kf(943, 236.5)
HV = kf(901.5, 121); FG = kf(901.5, 143); FC = kf(901.5, 236.5)
TK = kf(888.5, 283.5); KT = kf(888, 395)
emniyet(*EV); manometre(*M1); manometre(*M2); termostat(*TM); havalik(*HV)

# ================= POMPA HATTI + POMPA =================
def pil2surf(im):
    im = im.convert("RGBA"); a = np.array(im)
    sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, im.width, im.height)
    np.frombuffer(sf.get_data(), np.uint8)[:] = a[..., [2, 1, 0, 3]].copy().reshape(-1)
    sf.mark_dirty(); return sf

PR = 22
fgx, fgy = FG
PXP = 3180
pipe_y = fgy + 80
def vpipe(x, y0, y1):
    c.set_source(steel_lin(x - PR, 0, x + PR, 0)); c.rectangle(x - PR, y0, 2 * PR, y1 - y0); c.fill_preserve(); outline(1.5)
def hpipe(x0, x1, y):
    c.set_source(steel_lin(0, y + PR, 0, y - PR)); c.rectangle(x0, y - PR, x1 - x0, 2 * PR); c.fill_preserve(); outline(1.5)
vpipe(fgx, fgy, pipe_y + PR)
hpipe(fgx - PR, PXP + PR, pipe_y)
vpipe(PXP, pipe_y - PR, GROUND - 30)
# akış oku (yukarı)
c.set_source_rgb(0.3, 0.7, 1.0)
for ay in (GROUND - 150, pipe_y + 160):
    c.move_to(PXP, ay - 26); c.line_to(PXP - 14, ay); c.line_to(PXP + 14, ay); c.close_path(); c.fill()
# pompa
PCY = OY + 1010
c.set_source_rgb(0.16, 0.36, 0.62); c.arc(PXP, PCY, 46, 0, 2 * math.pi); c.fill_preserve(); outline(2)
c.set_source_rgb(0.12, 0.28, 0.5); c.rectangle(PXP - 40, PCY - 58, 80, 14); c.fill(); c.rectangle(PXP - 40, PCY + 44, 80, 14); c.fill()
g = cairo.LinearGradient(0, PCY - 34, 0, PCY + 34)
g.add_color_stop_rgb(0, 0.3, 0.55, 0.85); g.add_color_stop_rgb(0.5, 0.5, 0.75, 1.0); g.add_color_stop_rgb(1, 0.15, 0.32, 0.6)
c.set_source(g); c.rectangle(PXP - 150, PCY - 34, 110, 68); c.fill_preserve(); outline(2)
c.set_source_rgb(0.2, 0.2, 0.22)
for k in range(5):
    c.rectangle(PXP - 130 + k * 18, PCY - 34, 4, 68); c.fill()
c.set_source_rgb(0.25, 0.27, 0.3); c.rectangle(PXP - 126, PCY - 64, 56, 30); c.fill_preserve(); outline(1.5)
PUMP_TB = (PXP - 98, PCY + 34)

# ================= KAZAN ÜSTÜ SENSÖRLER =================
KTOP = OY + KZ_TOP
SX_T, SX_E, SX_P = 1820, 1700, 1580
c.set_source_rgb(0.12, 0.12, 0.13); c.rectangle(1530, KTOP - 8, 370, 10); c.fill()
# 3) mekanik termostat (IMIT)
c.set_source_rgb(0.98, 0.45, 0.08); c.rectangle(SX_T - 48, KTOP - 64, 96, 56); c.fill_preserve(); outline(2, (0.4, 0.15, 0.02))
c.set_source_rgb(1, 0.62, 0.28); c.arc(SX_T - 14, KTOP - 36, 20, 0, 2 * math.pi); c.fill_preserve(); outline(1.5, (0.5, 0.2, 0.02))
c.set_source_rgb(0.12, 0.12, 0.12); c.rectangle(SX_T + 48, KTOP - 46, 14, 20); c.fill()
# 2) sıvı seviye elektrodu
c.set_source_rgb(0.7, 0.7, 0.72); c.rectangle(SX_E - 12, KTOP - 30, 24, 24); c.fill()
c.set_source_rgb(0.15, 0.4, 0.85); c.rectangle(SX_E - 15, KTOP - 66, 30, 38); c.fill_preserve(); outline(1.5)
c.set_source_rgb(0.85, 0.85, 0.87); c.rectangle(SX_E - 4, KTOP - 86, 8, 22); c.fill()
# 1) PT100 (Tecon)
c.set_source_rgb(0.75, 0.62, 0.35); c.rectangle(SX_P - 16, KTOP - 30, 32, 24); c.fill_preserve(); outline(1.5)
c.set_source_rgb(0.8, 0.8, 0.82); c.rectangle(SX_P - 7, KTOP - 70, 14, 42); c.fill()
c.set_source_rgb(0.85, 0.15, 0.15); c.set_line_width(2)
for k in range(8):
    c.move_to(SX_P - 7, KTOP - 68 + k * 5); c.line_to(SX_P + 7, KTOP - 66 + k * 5); c.stroke()

def badge(x, y, n, r=20):
    c.set_source_rgb(*ORANGE); c.arc(x, y, r, 0, 2 * math.pi); c.fill()
    text(x, y + r * 0.45, str(n), r * 1.25, (1, 1, 1), True, "c")

# ================= KABLOLAR =================
COL = {
 "pt": (1.0, 0.82, 0.2), "sv": (0.25, 0.62, 1.0), "tm": (0.25, 0.85, 0.5),
 "bb": (1.0, 0.3, 0.3), "tt": (0.3, 0.9, 0.95), "pm": (0.78, 0.5, 1.0), "kt": (1.0, 0.45, 0.75)}
CABLES = []
def cable(pts, col, w=7, legend=False):
    if not legend:
        key = next(k for k, v in COL.items() if v == col)
        CABLES.append({"key": key, "color": "#%02x%02x%02x" % tuple(round(x * 255) for x in col), "pts": [[round(x), round(y)] for x, y in pts]})
    if KABLOSUZ:
        return
    c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.set_source_rgb(0.08, 0.08, 0.08); c.set_line_width(w + 5); c.stroke_preserve()
    c.set_source_rgb(*col); c.set_line_width(w); c.stroke()
PB = PY + PH_  # pano alt
BRx, BRy = 575, OY + 850  # brülör bağlantı noktası
cable([(SX_P + 7, KTOP - 50), (SX_P + 30, KTOP - 50), (SX_P + 30, KTOP - 100), (660, KTOP - 100), (640, KTOP + 40), (BRx + 20, BRy)], COL["pt"])
cable([(SX_E, KTOP - 86), (SX_E, KTOP - 120), (915, KTOP - 120), (915, PB + 30), (815, PB + 30), (815, PB + 4)], COL["sv"])
cable([(SX_T + 62, KTOP - 36), (SX_T + 80, KTOP - 36), (SX_T + 80, KTOP - 140), (940, KTOP - 140), (940, PB + 50), (790, PB + 50), (790, PB + 4)], COL["tm"])
cable([(720, PB + 4), (720, PB + 40), (BRx + 10, PB + 40), (BRx + 10, BRy + 40)], COL["bb"])
cable([(745, PB + 4), (745, PB + 62), (BRx - 12, PB + 62), (BRx - 12, BRy + 40)], COL["tt"])
cable([(860, PB + 4), (860, GROUND - 22), (PUMP_TB[0], GROUND - 22), (PUMP_TB[0], PUMP_TB[1])], COL["pm"])
cable([(TM[0] + 20, TM[1] + 29), (TM[0] + 20, GROUND - 44), (885, GROUND - 44), (885, PB + 4)], COL["kt"])
c.set_source_rgb(0.15, 0.15, 0.16)
for gx in (720, 745, 790, 815, 860, 885):
    c.rectangle(gx - 9, PB - 2, 18, 12); c.fill()
c.set_source_rgb(0.15, 0.15, 0.16); c.rectangle(BRx - 30, BRy + 30, 60, 26); c.fill()  # brülör klemens/fiş


# ---- zemin çizgisi ----
c.set_source_rgba(1, 1, 1, 0.25); c.set_line_width(2)
c.move_to(60, GROUND + 2); c.line_to(W - 60, GROUND + 2); c.stroke()

# ================= ETİKETLER (son koordinatlar) =================
G1, G2 = GROUND + 90, GROUND + 190
# kazan tarafı
label(455, OY + 930, 330, G1, "BRÜLÖR", "l")
label(1075, OY + 1010, 1000, G1, "KAZAN", "l", "ENORPA A0600")
label(PX + 6, PY + 60, 560, OY + 560, "KONTROL PANOSU", "r", "Kazan yan yüzeyi – brülör tarafı")
kb = kf(634, 200)
label(kb[0], kb[1], 2120, G2, "Kazan Bağlantısı", "r", "Duman çıkış flanşı")
ak = kf(700, 245)
label(ak[0], ak[1], 2300, G1, "ARA KANAL", "l")
kd = kf(779, 300)
label(kd[0], kd[1], 2560, G2, "Kondenser Bağlantısı", "l")
label(KT[0], KT[1], 3000, G1, "Kondensat Tahliye", "l")
kc = kf(948, 118)
label(kc[0], kc[1], 3290, OY + 280, "BACA GAZI KONDENSERİ", "l")

# kondenser ekipmanları – sol grup
label(HV[0] - 4, HV[1] - 50, 2640, OY + 160, "Havalık", "r", "Otomatik hava atma")
label(EV[0] - 16, EV[1] - 10, 2640, OY + 270, "Emniyet Ventili", "r")
label(M2[0] - 26, M2[1], 2640, OY + 380, "Manometre", "r")
# sağ grup
label(M1[0] + 26, M1[1], 3290, OY + 400, "Manometre", "l")
label(FG[0] + 40, FG[1] + 30, 3290, OY + 530, "Pompa Giriş Flanşı", "l")
label(TM[0] + 42, TM[1], 3290, OY + 660, "Mekanik Termostat", "l", "Kondenser sıcaklık emniyeti – kablo PANOYA")
label(FC[0] + 40, FC[1] + 30, 3290, OY + 800, "Pompa Çıkış Flanşı", "l")
label(TK[0] + 60, TK[1] + 10, 3290, OY + 920, "Temizleme Kapağı", "l")

# baca
label(F(Xk - 10), Ye - 60, F(Xk + 120), Ye - 180, "Baca Bağlantı Borusu", "r", "Kondenser çıkışı → Te (90°)")
LX = F(CX - RC - 180)
by = TOPC + 470
clamp_ys = [TOPC + 330, (TOPC + 330 + Yte) / 2 + 40]
Ytm = Yte + 330; Ykp = BOT - 70
label(F(CX - RC + 30), TOPC + 80, LX, TOPC + 80, "Terminal", "l")
label(F(CX - RC + 40), clamp_ys[0] + 13, LX, clamp_ys[0] + 13, "Duvar Kelepçesi", "l")
label(F(CX - RC + 40), by + 120, LX, by + 120, "Düz Parça", "l", "H: 10 m (ölçeksiz gösterim)")
label(F(CX - RC + 40), Yte, LX, Yte, "Te (90°)", "l")
label(F(CX - RC - 117), Ytm + 60, LX, Ytm + 150, "Temizleme Kapaklı Modül", "l")
label(F(CX - RC + 40), Ykp, LX, Ykp + 60, "Kondens Parçası", "l")
label(F(CX + 60), BOT + 115, LX, GROUND + 60, "Sifon", "l")

# baca bilgi kutusu
bx, byy = 2380, 70
c.set_source_rgba(0, 0, 0, 0.35); c.rectangle(bx, byy, 560, 300); c.fill()
c.set_source_rgb(*ORANGE); c.rectangle(bx, byy, 8, 300); c.fill()
text(bx + 30, byy + 50, "BİNA DIŞINDA BACA", 32, (1, 1, 1), True)
for i, s in enumerate(["H: 10 m", "Baca çapı: Ø1100", "İç cidar: 1 mm AISI 316L",
                       "Yalıtım: 30 mm taşyünü", "Dış cidar: paslanmaz"]):
    text(bx + 30, byy + 100 + i * 42, s, 27, (0.85, 0.85, 0.85))

# başlık
text(150, 130, "ENORPA A0600", 64, (1, 1, 1), True)
text(150, 190, "Kazan  →  Ara Kanal  →  Baca Gazı Kondenseri  →  Baca", 36, ORANGE, True)
text(150, 240, "Bağlantı ve kablo şeması – yan görünüş", 28, (0.8, 0.8, 0.8))

# ---- sensör etiketleri ----
label(SX_P, KTOP - 72, 1480, 1160, "3  PT100 (Tecon)", "r", "Kablo direkt BRÜLÖRE")
label(SX_E, KTOP - 90, 1480, 1080, "2  Sıvı Seviye Elektrodu", "r", "Kablo ELEKTRİK PANOSUNA")
label(SX_T - 20, KTOP - 64, 1480, 1000, "1  Mekanik Termostat (IMIT)", "r", "Kazan çıkış suyuna yakın – kablo PANOYA")
label(PXP + 46, PCY, 3290, OY + 1030, "Kondenser Pompası", "l", "Pompa giriş hattı üzerinde")
label(PXP + 22, GROUND - 70, 3290, G2, "Giriş Hattı", "l", "Tesisattan kondensere")
label(BRx, BRy + 43, 330, G1 + 110, "Brülör Klemens / Fiş", "l")

# ---- saha fotoğrafı ----
ph = Image.open(G("sensor-yuvasi.jpg")).convert("RGB").crop((175, 0, 1455, 2270))
IW = 420; IH = int(IW * ph.height / ph.width); ph = ph.resize((IW, IH), Image.LANCZOS)
IX, IY = 1660, 300
c.set_source_rgb(1, 1, 1); c.rectangle(IX - 6, IY - 6, IW + 12, IH + 12); c.fill()
c.set_source_surface(pil2surf(ph), IX, IY); c.paint()
sc = IW / 1280
for (bx_, by_), n in [((582, 210), 1), ((710, 1176), 2), ((815, 1980), 3)]:
    badge(IX + (bx_ - 175) * sc + 60, IY + by_ * sc, n, 24)
text(IX, IY - 22, "Kazan üstü sensör yuvası – saha fotoğrafı", 28, (1, 1, 1), True)
c.set_source_rgba(1, 1, 1, 0.5); c.set_line_width(2); c.set_dash([10, 8])
c.move_to(IX + IW / 2, IY + IH + 6); c.line_to(1700, KTOP - 190); c.stroke(); c.set_dash([])

# ---- kablo lejantı ----
if KABLOSUZ:
    items = []
LXg, LYg = 150, 330
items = [("pt", "PT100 → Brülör (direkt)"), ("sv", "Sıvı seviye elektrodu → Pano"),
         ("tm", "Mekanik termostat → Pano"), ("bb", "Pano → Brülör besleme"),
         ("tt", "Pano → Brülör T1–T2"), ("pm", "Pano → Kondenser pompası (4 kablo)"), ("kt", "Kondenser mek. termostatı → Pano")]
if items:
    c.set_source_rgba(0, 0, 0, 0.35); c.rectangle(LXg, LYg, 700, 90 + len(items) * 56); c.fill()
    c.set_source_rgb(*ORANGE); c.rectangle(LXg, LYg, 8, 90 + len(items) * 56); c.fill()
    text(LXg + 30, LYg + 52, "KABLO GÜZERGÂHLARI", 32, (1, 1, 1), True)
for i, (k, s_) in enumerate(items):
    yy_ = LYg + 105 + i * 56
    cable([(LXg + 32, yy_ - 10), (LXg + 110, yy_ - 10)], COL[k], legend=True)
    text(LXg + 135, yy_, s_, 28, (0.92, 0.92, 0.92))
if KJSON:
    import json
    with open(KJSON, "w", encoding="utf-8") as f:
        json.dump(CABLES, f, ensure_ascii=False, indent=1)

surf.write_to_png(OUT)
print("ok", W, H, "logo", X0, X1, "panel", PX, PY, PW_, PH_)
