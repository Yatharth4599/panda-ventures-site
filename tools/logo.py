"""Flat SVG logo files from the same trace: mark, and PANDA VENTURES lockup in outlined Montserrat."""
import json,re
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
M=json.loads(re.search(r'MARK=(.*);',open('site/js/mark-data.js').read()).group(1))
def poly(k,step=4):
    a,b=M[k]['a'],M[k]['b']; P=a[::step]+[a[-1]]+(b[::step]+[b[-1]])[::-1]
    return 'M'+'L'.join(f'{x:.0f} {y:.0f}' for x,y in P)+'Z'
defs='''<linearGradient id="c" gradientUnits="userSpaceOnUse" x1="560" y1="120" x2="1420" y2="700"><stop offset="0" stop-color="#e6dfd5"/><stop offset=".38" stop-color="#b9b2a7"/><stop offset=".75" stop-color="#4a4843"/><stop offset="1" stop-color="#5d5a53"/></linearGradient><linearGradient id="s" gradientUnits="userSpaceOnUse" x1="200" y1="1000" x2="960" y2="1150"><stop offset="0" stop-color="#cfc8bc"/><stop offset=".35" stop-color="#6a665e"/><stop offset="1" stop-color="#33312d"/></linearGradient>'''
g=f'<path d="{poly("sheet")}" fill="url(#s)"/><path d="{poly("canopy")}" fill="url(#c)"/><path d="{poly("curl")}" fill="#f3ece0"/><path d="{poly("blade")}" fill="#f3ece0"/>'
open('site/assets/mark.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 40 1510 1430"><defs>{defs}</defs>{g}</svg>')
open('site/assets/favicon.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -100 1870 1710"><defs>{defs}</defs><rect x="-160" y="-100" width="1870" height="1710" rx="380" fill="#080808"/>{g}</svg>')
def word(t,wght,cap,track,x0,base):
    f=instantiateVariableFont(TTFont('node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2'),{'wght':wght})
    gs=f.getGlyphSet(); cm=f.getBestCmap(); s=cap/f['OS/2'].sCapHeight; x=x0; out=[]
    for i,ch in enumerate(t):
        n=cm[ord(ch)]; lsb=f['hmtx'][n][1]
        if i==0: x-=lsb*s
        p=SVGPathPen(gs,ntos=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.')); gs[n].draw(TransformPen(p,(s,0,0,-s,x,base))); out.append(p.getCommands()); x+=f['hmtx'][n][0]*s+track
    return ''.join(out),x-track
# proportions measured from the approved lockup (cap 74 / 29, baselines 473 / 549, px of the reference)
p,w1=word('PANDA',570,74,33.4,0,74); v,w2=word('VENTURES',480,29,38.5,1,150)
print('widths',w1,w2,'(reference 530, 502)')
open('site/assets/word.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 532 151"><path fill="#e6dfd5" d="{p}"/><path fill="#d6d0c7" d="{v}"/></svg>')
open('site/assets/lockup.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1110 480" role="img" aria-label="Panda Ventures"><defs>{defs}</defs><g transform="translate(-14,-14) scale(.333)">{g}</g><g transform="translate(577,159)"><path fill="#e6dfd5" d="{p}"/><path fill="#d6d0c7" d="{v}"/></g></svg>')
open('agency/word-paths.json','w').write(json.dumps(dict(p=p,v=v,defs=defs,g=g)))
