"""Bağımlılıksız küçük QR üreteci (bayt kipi, hata düzeltme M, sürüm 1-6).

Salonun indirme kartındaki QR derleme sırasında SVG olarak gömülür; sayfa
çalışırken kütüphane indirmez. Algoritma ISO/IEC 18004 ve Nayuki'nin açık
uygulamasını izler.
"""

# sürüm → (hata düzeltme baytı / blok, blok sayısı, blok başına veri baytı)  [seviye M]
_M = {1: (10, 1, 16), 2: (16, 1, 28), 3: (26, 1, 44), 4: (18, 2, 32), 5: (24, 2, 43), 6: (16, 4, 27)}
_ALIGN = {1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34]}


def _mul(x, y):
    z = 0
    for i in range(7, -1, -1):
        z = (z << 1) ^ ((z >> 7) * 0x11D)
        z ^= ((y >> i) & 1) * x
    return z & 0xFF


def _divisor(degree):
    r = [0] * (degree - 1) + [1]
    root = 1
    for _ in range(degree):
        for j in range(degree):
            r[j] = _mul(r[j], root)
            if j + 1 < degree:
                r[j] ^= r[j + 1]
        root = _mul(root, 2)
    return r


def _remainder(data, div):
    r = [0] * len(div)
    for b in data:
        f = b ^ r.pop(0)
        r.append(0)
        for i, c in enumerate(div):
            r[i] ^= _mul(c, f)
    return r


def _codewords(text):
    raw = text.encode("utf-8")
    for ver, (ec, blocks, per) in _M.items():
        cap = blocks * per
        if 4 + 8 + len(raw) * 8 <= cap * 8:
            break
    else:
        raise ValueError("QR metni çok uzun")
    bits = [0, 1, 0, 0] + [(len(raw) >> i) & 1 for i in range(7, -1, -1)]
    for b in raw:
        bits += [(b >> i) & 1 for i in range(7, -1, -1)]
    bits += [0] * min(4, cap * 8 - len(bits))
    bits += [0] * (-len(bits) % 8)
    data = [int("".join(map(str, bits[i:i + 8])), 2) for i in range(0, len(bits), 8)]
    pad = 0xEC
    while len(data) < cap:
        data.append(pad)
        pad ^= 0xEC ^ 0x11
    div = _divisor(ec)
    chunks = [data[i * per:(i + 1) * per] for i in range(blocks)]
    eccs = [_remainder(c, div) for c in chunks]
    out = [c[i] for i in range(per) for c in chunks] + [e[i] for i in range(ec) for e in eccs]
    return ver, out


def _mask(m, x, y):
    return [(x + y) % 2 == 0, y % 2 == 0, x % 3 == 0, (x + y) % 3 == 0,
            (x // 3 + y // 2) % 2 == 0, x * y % 2 + x * y % 3 == 0,
            (x * y % 2 + x * y % 3) % 2 == 0, ((x + y) % 2 + x * y % 3) % 2 == 0][m]


def _penalty(g):
    n = len(g)
    score = 0
    lines = g + [list(col) for col in zip(*g)]
    for line in lines:
        run, prev = 0, None
        for v in line + [None]:
            if v == prev:
                run += 1
            else:
                if prev is not None and run >= 5:
                    score += 3 + run - 5
                run, prev = 1, v
        s = "".join("1" if v else "0" for v in line)
        score += 40 * (s.count("10111010000") + s.count("00001011101"))
    for y in range(n - 1):
        for x in range(n - 1):
            if g[y][x] == g[y][x + 1] == g[y + 1][x] == g[y + 1][x + 1]:
                score += 3
    dark = sum(map(sum, g))
    score += 10 * (abs(dark * 20 - n * n * 10) // (n * n))
    return score


def matrix(text):
    ver, data = _codewords(text)
    n = ver * 4 + 17
    g = [[False] * n for _ in range(n)]
    fn = [[False] * n for _ in range(n)]

    def put(x, y, v):
        g[y][x] = v
        fn[y][x] = True

    for i in range(n):
        put(6, i, i % 2 == 0)
        put(i, 6, i % 2 == 0)
    for cx, cy in ((3, 3), (n - 4, 3), (3, n - 4)):
        for dy in range(-4, 5):
            for dx in range(-4, 5):
                x, y = cx + dx, cy + dy
                if 0 <= x < n and 0 <= y < n:
                    d = max(abs(dx), abs(dy))
                    put(x, y, d not in (2, 4))
    pos = _ALIGN[ver]
    for i, ax in enumerate(pos):
        for j, ay in enumerate(pos):
            if (i == 0 and j == 0) or (i == 0 and j == len(pos) - 1) or (i == len(pos) - 1 and j == 0):
                continue
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    put(ax + dx, ay + dy, max(abs(dx), abs(dy)) != 1)
    # biçim bilgisi alanlarını ayır (değeri maskeden sonra yazılır)
    for i in range(9):
        fn[8][i] = fn[i][8] = True
    for i in range(8):
        fn[8][n - 1 - i] = fn[n - 1 - i][8] = True

    i = 0
    right = n - 1
    while right >= 1:
        if right == 6:
            right = 5
        for vert in range(n):
            for j in range(2):
                x = right - j
                up = ((right + 1) & 2) == 0
                y = n - 1 - vert if up else vert
                if not fn[y][x] and i < len(data) * 8:
                    g[y][x] = (data[i >> 3] >> (7 - (i & 7))) & 1 == 1
                    i += 1
        right -= 2

    def finish(m):
        h = [row[:] for row in g]
        for y in range(n):
            for x in range(n):
                if not fn[y][x] and _mask(m, x, y):
                    h[y][x] = not h[y][x]
        d = m  # seviye M = 00
        rem = d
        for _ in range(10):
            rem = (rem << 1) ^ ((rem >> 9) * 0x537)
        bits = ((d << 10) | rem) ^ 0x5412
        b = lambda k: (bits >> k) & 1 == 1
        for k in range(6):
            h[k][8] = b(k)
        h[7][8] = b(6); h[8][8] = b(7); h[8][7] = b(8)
        for k in range(9, 15):
            h[8][14 - k] = b(k)
        for k in range(8):
            h[8][n - 1 - k] = b(k)
        for k in range(8, 15):
            h[n - 15 + k][8] = b(k)
        h[n - 8][8] = True
        return h

    return min((finish(m) for m in range(8)), key=_penalty)


def svg(text, color="#27223D"):
    """Kenar boşluklu (4 modül) tek yollu SVG; boyutu CSS verir."""
    g = matrix(text)
    n = len(g)
    path = "".join(f"M{x + 4} {y + 4}h1v1h-1z" for y in range(n) for x in range(n) if g[y][x])
    s = n + 8
    return (f'<svg viewBox="0 0 {s} {s}" xmlns="http://www.w3.org/2000/svg" role="img" shape-rendering="crispEdges">'
            f'<rect width="{s}" height="{s}" fill="#fff"/><path d="{path}" fill="{color}"/></svg>')
