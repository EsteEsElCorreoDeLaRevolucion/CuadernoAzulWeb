# Fondo de la versión horizontal (1920×1080): gris azulado muy claro, sombra suave bajo el Reel
# (562×1000 en 679,40) y la sombra de las láminas (lienzo 680×820, lámina 560×700 en 60,60).
from PIL import Image, ImageDraw, ImageFilter
W, H = 1920, 1080; BG = (243, 244, 248)
RW, RH = 562, 1000; RX, RY = (W - RW) // 2, (H - RH) // 2
bg = Image.new('RGB', (W, H), BG)
sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).rectangle([RX, RY + 8, RX + RW, RY + RH + 8], fill=70)
sh = sh.filter(ImageFilter.GaussianBlur(22))
bg = Image.composite(Image.new('RGB', (W, H), (30, 36, 80)), bg, sh)
ImageDraw.Draw(bg).rectangle([RX - 1, RY - 1, RX + RW, RY + RH], outline=(222, 224, 234))
bg.save('horiz/bg.png')
m = Image.new('L', (680, 820), 0); ImageDraw.Draw(m).rectangle([60, 68, 620, 768], fill=80); m = m.filter(ImageFilter.GaussianBlur(20))
c = Image.new('RGBA', (680, 820), (30, 36, 80, 0)); c.putalpha(m); c.save('horiz/card_shadow.png')
