"""Rebuild the bundled pixel font with Python 3 and fonttools. No runtime dependencies."""
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

# Each sprite occupies a 16x16 grid. Short rows are transparent on the right.
COLORS = {
    'k': '18121a', 'b': '713500', 'o': 'e58400', 'a': 'ffb717',
    'y': 'ffdd22', 'l': 'fff48b', 'w': 'ffffff', 'p': 'ff9168',
    'r': 'ed282d', 'd': '920827', 'n': '14346e', 'u': '2979d7',
    'c': '70dfff', 's': 'd2f5ff', 'g': '66738a', 'm': 'bdccdc',
    't': '145c3a', 'e': '48be43', 'v': 'aeef72', 'i': '7945b3',
}
sprites = {}


def sprite(chars, rows, base=None):
    pixels = dict(base or {})
    for y, row in enumerate(rows.strip().splitlines()):
        for x, color in enumerate(row.strip()):
            if color != '.':
                assert color in COLORS and max(x, y) < 16, (chars, row, color)
                pixels[x, y] = color
    if chars:
        sprites[chars] = pixels
    return pixels


def face(chars, eyes, mouth, extra=''):
    head = sprite('', """
    .....bbbbbb
    ...bblllllybb
    ..blwwlyyyyyab
    .blwlyyyyyyyyab
    .blyyyyyyyyyyab
    blyyyyyyyyyyyaob
    blyyyyyyyyyyyaob
    byyyyyyyyyyyyaob
    byyyyyyyyyyyyaob
    byyyyyyyyyyyaaob
    bayyyyyyyyyaaaob
    .bayyyyyyyaaaob
    .baayyyyaaaaoob
    ..boaaaaaaaoob
    ...bboooooobb
    .....bbbbbb
    """)
    head = sprite('', '.\n' * 4 + eyes, head)
    head = sprite('', '.\n' * 9 + mouth, head)
    sprite(chars, extra, head)


open_eyes = '.....k....k\n....kk....kk\n....kk....kk\n.....k....k'
happy = '....kk....kk\n...k..k..k..k\n...k..k..k..k'
smile = '...kk......kk\n....k......k\n.....k....k\n......kkkk'
grin = '...kkkkkkkkkk\n....kwwwwwwk\n....dkkkkkkd\n.....dprrpd\n......dddd'
blush = '.\n' * 7 + '..pp........pp\n..pp........pp'
drop = '.\n............n\n...........ncn\n..........nwcun\n..........nscun\n...........nun\n............n'
face('🙂☺', open_eyes, smile)
face('😊😌', happy, smile, blush)
face('😃😀', open_eyes, grin)
face('😄😆🤣', happy, grin)
face('😉', '..........k\n....kk....kk\n...kkkk...kk\n..........k', smile)
face('😎', '.kkkkkkkkkkkkkk\n..ksukkkkkksuk\n..kukkk..kukkk\n...kkk....kkk', smile)
face('😮😯😲', open_eyes, '.......kk\n......kkkk\n......kkkk\n.......kk')
face('😵', '...k..k..k..k\n....kk....kk\n....kk....kk\n...k..k..k..k', '.\n......kkkk\n.....k....k\n....k......k')
face('😅', happy, grin, drop)
face('😂', happy, grin, '.\n' * 6 + '..n..........n\n.ncn........ncn\nnwcun......nwcun\nnscun......nscun\n.nun........nun')
face('🤔', '...kkk\n..........kkk\n....kk...kk\n....kk...kk', '.\n.....kkkk\n....k',
     '.\n' * 10 + '..........bbbb\n.........blyyab\n........byaabbb\n.......blyyyab\n........baaab\n.........bbb')
face('😛😜🤪', '....kk....kk\n...kwsk..kwsk\n...kkuk..kukk\n....kk....kk', '...k.......k\n....kkkkkkk\n......dprrd\n......dprrd\n.......ddd')
face('🙁☹😞😔', open_eyes, '.\n......kkkk\n.....k....k\n....k......k')
face('😢😭', open_eyes, '......kkkk\n.....k....k\n..........k', '.\n'*8 + '...n\n..ncn\n.nwcun\n.nscun\n..nun')
face('😁', happy, '...kkkkkkkkkk\n...kwwwwwwwwk\n....kmmmmmmk\n.....kwwwwk\n......kkkk')
face('😍🥰', '.dddd.d..d.dddd\n.drprrd..dprrrd\n..drrd....drrd\n...dd......dd', smile)

# Additional icons are drawn in a plain text sheet. The first line of each
# block lists the Unicode characters sharing that sprite.
folder = Path(__file__).resolve().parent
for block in (folder / 'icons.txt').read_text(encoding='utf8').strip().split('\n\n'):
    chars, rows = block.split('\n', 1)
    sprite(chars, rows)


def outline(pixels):
    pen = TTGlyphPen(None)
    # Each 64-unit step corresponds to one screen pixel at 14px.
    for y in range(16):
        top = (13 - y) * 64
        for x in range(16):
            if (x, y) not in pixels or (x - 1, y) in pixels:
                continue
            left = (x + 1) * 64
            end = x + 1
            while (end, y) in pixels:
                end += 1
            right = (end + 1) * 64
            pen.moveTo((left, top))
            pen.lineTo((right, top))
            pen.lineTo((right, top - 64))
            pen.lineTo((left, top - 64))
            pen.closePath()
    return pen.glyph()


font = FontBuilder(14 * 64, isTTF=True)
glyphs = {'.notdef': outline({})}
layers, cmap = {}, {}
for chars, pixels in sprites.items():
    name = f'u{ord(chars[0]):04X}'
    for char in chars:
        assert ord(char) not in cmap, char
        cmap[ord(char)] = name
    glyphs[name] = outline(pixels)
    layers[name] = []
    for index, color in enumerate(COLORS):
        points = {xy for xy, c in pixels.items() if c == color}
        if points:
            layer = name + '.' + color
            glyphs[layer] = outline(points)
            layers[name].append((layer, index))

font.setupGlyphOrder(list(glyphs))
font.setupCharacterMap(cmap, uvs=[(code, 0xfe0f, name) for code, name in cmap.items()])
font.setupGlyf(glyphs)
font.setupHorizontalMetrics({n: (18 * 64, getattr(g, 'xMin', 0)) for n, g in glyphs.items()})
font.setupHorizontalHeader(ascent=832, descent=-192)
font.setupNameTable({'familyName': 'XP Emoticons', 'styleName': 'Regular',
                     'fullName': 'XP Emoticons', 'psName': 'XPEmoticons'})
font.setupOS2(sTypoAscender=832, sTypoDescender=-192, usWinAscent=832, usWinDescent=192)
font.setupPost()
font.setupCPAL([[tuple(v/255 for v in bytes.fromhex(rgb)) + (1,) for rgb in COLORS.values()]])
font.setupCOLR(layers, version=0)
font.font.flavor = 'woff'
font.save(folder.parent / 'public/xp/emoticons.woff')
