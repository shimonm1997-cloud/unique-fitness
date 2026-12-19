"""Parametric flat-style avatar of Shimon -> SVG. Rendered to PNG with Playwright."""
import base64, math

SKIN = "#E2A887"; SKIN_SH = "#C98B6C"; SKIN_HI = "#EDBB9C"
HAIR = "#231a16"; HAIR_FADE = "#5b4a42"
BEARD = "#2a201c"; BEARD_SOFT = "#4a3a33"
LIP = "#B5705E"; EYE = "#3a2418"
SHIRT = "#1d1b1a"; GOLD = "#C8913A"

MARK = base64.b64encode(open(__import__("os").path.join(__import__("os").path.dirname(__file__), "../../public/brand/mark.png"), "rb").read()).decode()


def eye(cx, cy, state="open", look=0.0):
    if state == "closed":
        return (f'<path d="M{cx-20},{cy+1} Q{cx},{cy+9} {cx+20},{cy+1}" stroke="{EYE}" stroke-width="5" '
                f'fill="none" stroke-linecap="round"/>')
    if state == "happy":
        return (f'<path d="M{cx-19},{cy+5} Q{cx},{cy-10} {cx+19},{cy+5}" stroke="{EYE}" stroke-width="5.5" '
                f'fill="none" stroke-linecap="round"/>')
    ix = cx + look * 5
    return (f'<path d="M{cx-21},{cy} Q{cx-4},{cy-13} {cx+21},{cy-2} Q{cx+4},{cy+11} {cx-21},{cy} Z" fill="#fbf6f2"/>'
            f'<circle cx="{ix}" cy="{cy-1}" r="9.5" fill="#4b2c1d"/>'
            f'<circle cx="{ix}" cy="{cy-1}" r="5" fill="#150d09"/>'
            f'<circle cx="{ix+3}" cy="{cy-4}" r="2.6" fill="#fff"/>'
            f'<path d="M{cx-22},{cy} Q{cx-4},{cy-14} {cx+22},{cy-2}" stroke="#2a1a12" stroke-width="3.5" fill="none" stroke-linecap="round"/>')


def brow(cx, cy, side, raise_=0.0):
    # side: -1 left (viewer), +1 right
    y = cy - raise_
    inner, outer = cx - 30 * side, cx + 30 * side
    return (f'<path d="M{inner},{y+4} Q{cx},{y-8} {outer},{y-2} L{outer},{y+7} Q{cx},{y+3} {inner},{y+13} Z" '
            f'fill="{HAIR}"/>')


def mouth(kind="smile"):
    if kind == "grin":
        return (f'<path d="M226,338 Q256,368 286,338 Q256,348 226,338 Z" fill="#fff" stroke="{LIP}" stroke-width="4" '
                f'stroke-linejoin="round"/>')
    if kind == "open":
        return (f'<path d="M234,336 Q256,366 278,336 Q256,342 234,336 Z" fill="#5a2a22" stroke="{LIP}" stroke-width="4"/>')
    return (f'<path d="M230,338 Q256,354 282,338" stroke="{LIP}" stroke-width="6" fill="none" stroke-linecap="round"/>')


def head(eyes=("open", "open"), brows=(0, 0), mouth_kind="smile", look=0.0):
    g = []
    # neck
    g.append(f'<path d="M212,360 L212,420 Q256,440 300,420 L300,360 Z" fill="{SKIN_SH}"/>')
    # ears
    for x, s in ((158, -1), (354, 1)):
        g.append(f'<ellipse cx="{x}" cy="262" rx="17" ry="28" fill="{SKIN}"/>'
                 f'<path d="M{x+6*s},{250} Q{x-2*s},{262} {x+5*s},{276}" stroke="{SKIN_SH}" stroke-width="4" fill="none" stroke-linecap="round"/>')
    # face
    g.append(f'<path d="M168,215 Q166,160 256,150 Q346,160 344,215 L342,300 Q336,372 256,392 Q176,372 170,300 Z" fill="{SKIN}"/>')
    g.append(f'<path d="M300,175 Q336,190 338,240 L336,300 Q330,350 290,378 Q320,330 318,260 Q316,205 300,175 Z" fill="{SKIN_SH}" opacity=".35"/>')
    # beard: short, close-cropped, follows the jaw
    g.append(f'<path d="M172,286 Q176,342 214,370 Q236,386 256,388 Q276,386 298,370 Q336,342 340,286 '
             f'Q333,312 318,322 Q302,314 288,316 Q256,308 224,316 Q210,314 194,322 Q179,312 172,286 Z" fill="{BEARD}" opacity=".9"/>')
    g.append(f'<path d="M172,286 Q170,262 173,246 L178,246 Q180,276 192,296 Z" fill="{BEARD_SOFT}" opacity=".75"/>'
             f'<path d="M340,286 Q342,262 339,246 L334,246 Q332,276 320,296 Z" fill="{BEARD_SOFT}" opacity=".75"/>')
    # mustache
    g.append(f'<path d="M224,328 Q238,314 256,319 Q274,314 288,328 Q272,323 256,326 Q240,323 224,328 Z" fill="{BEARD}" opacity=".95"/>')
    # mouth (on top of beard)
    g.append(mouth(mouth_kind))
    # nose
    g.append(f'<path d="M258,250 Q262,282 270,294 Q262,304 250,300" stroke="{SKIN_SH}" stroke-width="5" fill="none" stroke-linecap="round"/>')
    # eyes + brows
    g.append(eye(214, 252, eyes[0], look))
    g.append(eye(298, 252, eyes[1], look))
    g.append(brow(214, 222, -1, brows[0]))
    g.append(brow(298, 222, 1, brows[1]))
    # hair: short, faded sides, slight texture up front
    g.append(f'<path d="M164,232 Q156,150 214,124 Q256,108 302,122 Q356,142 348,232 L338,232 Q336,190 316,176 '
             f'Q262,186 206,174 Q178,190 174,232 Z" fill="{HAIR_FADE}"/>')
    g.append(f'<path d="M176,196 Q170,140 226,120 Q266,106 306,122 Q346,140 338,196 Q322,170 300,168 '
             f'Q262,176 214,166 Q190,172 176,196 Z" fill="{HAIR}"/>')
    g.append(f'<path d="M206,140 Q232,128 262,132 M238,126 Q270,118 300,132" stroke="#3a2c26" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>')
    return "\n".join(g)


def shirt():
    return (f'<path d="M96,512 Q100,440 160,414 Q200,400 222,396 Q256,430 290,396 Q312,400 352,414 Q412,440 416,512 Z" fill="{SHIRT}"/>'
            f'<path d="M222,396 Q256,436 290,396" stroke="#2e2b29" stroke-width="7" fill="none"/>'
            f'<image href="data:image/png;base64,{MARK}" x="318" y="444" width="44" height="44"/>')


def arm_flex():
    # shoulder -> horizontal upper arm with bicep peak -> vertical forearm -> fist
    return (f'<path d="M330,420 Q360,398 400,392 L452,388 Q470,388 470,370 L462,300 Q458,284 444,286 Q428,288 430,304 '
            f'L434,356 L400,360 Q362,364 336,392 Z" fill="{SKIN}"/>'
            f'<path d="M346,398 Q360,318 414,324 Q452,332 446,374 Q404,362 346,398 Z" fill="{SKIN}"/>'
            f'<path d="M362,380 Q378,338 414,336" stroke="{SKIN_HI}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>'
            f'<path d="M400,392 L452,388 Q466,386 468,372" stroke="{SKIN_SH}" stroke-width="4" fill="none" opacity=".6"/>'
            f'<rect x="424" y="256" width="46" height="44" rx="14" fill="{SKIN}"/>'
            f'<path d="M430,268 L462,268 M430,280 L462,280" stroke="{SKIN_SH}" stroke-width="3" stroke-linecap="round"/>'
            f'<path d="M318,412 Q342,388 372,382 L380,408 Q352,416 334,432 Z" fill="{SHIRT}"/>')


def thumb():
    return (f'<path d="M150,512 Q140,470 112,420 L150,402 Q176,450 196,512 Z" fill="{SKIN}"/>'
            f'<path d="M120,512 Q126,470 112,440 L160,430 Q176,470 210,512 Z" fill="{SHIRT}"/>'
            f'<rect x="84" y="352" width="66" height="64" rx="18" fill="{SKIN}"/>'
            f'<path d="M98,356 Q94,314 112,302 Q130,300 126,332 L124,356 Z" fill="{SKIN}"/>'
            f'<path d="M92,374 L142,374 M92,392 L142,392" stroke="{SKIN_SH}" stroke-width="3" stroke-linecap="round" opacity=".8"/>')


def bubble(text, x, y, w=210, fs=40):
    return (f'<g><rect x="{x}" y="{y}" width="{w}" height="64" rx="32" fill="{GOLD}"/>'
            f'<text x="{x+w/2}" y="{y+44}" font-family="Heebo" font-weight="900" font-size="{fs}" fill="#1d1b1a" '
            f'text-anchor="middle" direction="rtl">{text}</text></g>')


def svg(content, bg=None, sticker=True):
    filt = ('<filter id="st" x="-10%" y="-10%" width="120%" height="120%">'
            '<feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d"/>'
            '<feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/>'
            '<feGaussianBlur in="d" stdDeviation="5" result="b"/><feOffset in="b" dy="4" result="o"/>'
            '<feFlood flood-color="#000" flood-opacity=".25"/><feComposite in2="o" operator="in" result="s"/>'
            '<feMerge><feMergeNode in="s"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')
    bgx = bg or ""
    grp = f'<g filter="url(#st)">{content}</g>' if sticker else content
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">'
            f'<defs>{filt}<clipPath id="c"><circle cx="256" cy="256" r="246"/></clipPath>'
            f'<radialGradient id="g" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#3a332e"/>'
            f'<stop offset="1" stop-color="#141211"/></radialGradient></defs>{bgx}{grp}</svg>')


def profile():
    bg = (f'<defs><radialGradient id="pg" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#F1D7A8"/><stop offset="1" stop-color="#C8913A"/></radialGradient></defs>'
          f'<circle cx="256" cy="256" r="256" fill="#1d1b1a"/><circle cx="256" cy="256" r="246" fill="url(#pg)"/>')
    body = f'<g clip-path="url(#c)"><g transform="translate(0,40)">{shirt()}{head(mouth_kind="smile")}</g></g>'
    return svg(body, bg, sticker=False)


def sticker(kind, frame=0):
    if kind == "smile":
        c = shirt() + head(mouth_kind="grin")
    elif kind == "flex":
        c = f'<g transform="translate(-20,0)">{shirt()}{head(brows=(4,4), mouth_kind="grin")}{arm_flex()}</g>' + bubble("התמדה", 40, 40, 200)
    elif kind == "thumb":
        c = f'<g transform="translate(24,0)">{shirt()}{head(eyes=("happy","happy"), mouth_kind="grin")}</g>{thumb()}' + bubble("יאללה לאימון", 230, 30, 260, 36)
    elif kind == "wink":
        c = shirt() + head(eyes=("closed", "open"), brows=(0, 8), mouth_kind="smile") + bubble("עוד חזרה", 290, 40, 200)
    elif kind == "anim":
        # 0..1 loop: blink + brow raise + head bob
        t = frame
        blink = "closed" if 0.42 < t < 0.5 else "open"
        wink = "closed" if 0.7 < t < 0.86 else blink
        br = 8 * max(0, math.sin(math.pi * min(1, max(0, (t - 0.62) / 0.3))))
        bob = 4 * math.sin(2 * math.pi * t)
        c = (f'{shirt()}<g transform="translate(0,{bob:.2f}) rotate({1.5*math.sin(2*math.pi*t):.2f} 256 300)">'
             f'{head(eyes=(wink, blink), brows=(0, br), mouth_kind="grin" if t > 0.62 else "smile")}</g>')
    return svg(c)
