# 데모 5 그림 층 키프레임 생성 (zoom.js 의 layer() 와 같은 계산)
K = 5
SEG = [(8, 30), (38, 60), (68, 90)]
def sm(t): return t * t * (3 - 2 * t)
def cl(v): return max(0.0, min(1.0, v))
def layer(i, P):
    s, o = 1.0, 1.0
    if i > 0:
        a, b = SEG[i - 1]
        if P < a: return 1 / K, 0
        if P < b:
            t = sm((P - a) / (b - a)); s = K ** (t - 1); o = cl((t - .55) / .3)
    if i < 3:
        a, b = SEG[i]
        if P >= b: return K, 0
        if P > a:
            t = sm((P - a) / (b - a)); s = K ** t; o = cl((1 - t) / .2)
    return s, o
out = []
for i in range(4):
    out.append('@keyframes zl%d {' % i)
    for P in range(0, 101, 2):
        s, o = layer(i, P)
        out.append(' %d%% { transform: scale(%.4f); opacity: %.3g; }' % (P, s, o))
    out.append('}')
# 결과를 assets/zoom.css 맨 아래 @keyframes zl0–zl3 자리에 붙여 넣음 (assets/zoom5.js 의 계산과 같음)
open('zl-keyframes.css', 'w').write('\n'.join(out) + '\n')
