"""Chair's own boards: three hero and three layer directions. IMG placeholders are swapped for uploaded urls."""
import sys,json
U=json.load(open(sys.argv[1])) if len(sys.argv)>1 else {'front':'../../site/assets/mark-front.webp','apart':'../../site/assets/mark-apart.webp','turn':'../../site/assets/mark-turn.webp','lockup':'../../site/assets/lockup.svg'}
def board(name,title,body):
    open(f'boards/project/{name}.dc.html','w').write(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@400..700&family=Red+Hat+Text:wght@400..600&display=swap" rel="stylesheet">
<style>
body{{margin:0}}
a{{color:#e6dfd5}}a:hover{{color:#fff8ec}}
</style>
</helmet>
<div style="width: 1280px; height: 800px; box-sizing: border-box; background: #080808; color: #e6dfd5; font-family: 'Red Hat Text', sans-serif; position: relative; overflow: hidden">{body}</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1280,"height":800}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script>
</body>
</html>
''')
def img(k,st): return f'<img src="{U[k]}" alt="" style="position: absolute; mix-blend-mode: lighten; {st}">'
nav=f'<img src="{U["lockup"]}" alt="Panda Ventures" style="position: absolute; left: 64px; top: 12px; height: 62px"><a href="#close" style="position: absolute; right: 64px; top: 22px; padding: 12px 20px; border-radius: 999px; background: #e6dfd5; color: #12110f; text-decoration: none; font-size: 15px; font-weight: 560">Get in touch</a>'
H=lambda t,st:f'<h1 style="margin: 0; position: absolute; font-family: \'Red Hat Display\', sans-serif; font-weight: 440; letter-spacing: -0.034em; {st}">{t}</h1>'
P=lambda t,st:f'<p style="margin: 0; position: absolute; color: #cfc8bd; line-height: 1.5; {st}">{t}</p>'
btn='<div style="position: absolute; {st}; display: flex; gap: 12px"><a href="#layers" style="padding: 15px 24px; border-radius: 999px; background: #e6dfd5; color: #12110f; text-decoration: none; font-weight: 560">See the thesis</a><a href="#close" style="padding: 14px 24px; border-radius: 999px; border: 1px solid #6a665e; text-decoration: none; font-weight: 560">For founders</a></div>'
T='Investing in the infrastructure of an autonomous economy'; L='Software is starting to decide, act and pay. Panda Ventures is a research-led firm for the companies building what that takes.'
board('Main','Hero A: the living mark',img('front','right: 30px; top: 52px; width: 720px')+nav+H(T,'left: 64px; bottom: 122px; width: 900px; font-size: 80px; line-height: 0.98')+P(L,'left: 64px; bottom: 44px; width: 560px; font-size: 19px')+btn.format(st='right: 64px; bottom: 44px'))
board('Hero-B','Hero B: inside the light',img('turn','left: 90px; top: -330px; width: 1560px')+nav+H(T,'left: 64px; bottom: 60px; width: 620px; font-size: 60px; line-height: 1.02')+P(L,'right: 64px; bottom: 118px; width: 400px; font-size: 18px')+btn.format(st='right: 170px; bottom: 44px'))
blade='<svg aria-hidden="true" viewBox="0 0 1280 60" style="position: absolute; left: 0; top: 452px; width: 1280px; height: 60px"><path d="M0 38 C300 26 800 16 1280 0 L1280 22 C800 36 300 41 0 39 Z" fill="#fff4e2"/></svg>'
board('Hero-C','Hero C: the blade as horizon',img('front','right: 64px; top: 84px; width: 330px')+nav+blade+H('An autonomous economy','left: 64px; top: 330px; width: 1000px; font-size: 92px; line-height: 1')+H('needs infrastructure','left: 64px; top: 520px; width: 1100px; font-size: 92px; line-height: 1; color: #8f897f')+P(L,'left: 64px; bottom: 44px; width: 560px; font-size: 18px')+btn.format(st='right: 64px; bottom: 44px'))
row=lambda a,b,c,y,x=700:f'<div style="position: absolute; left: {x}px; top: {y}px; width: 500px"><h2 style="margin: 0; font-family: \'Red Hat Display\', sans-serif; font-weight: 460; font-size: 34px; letter-spacing: -0.02em">{a}</h2><p style="margin: 8px 0 0; font-size: 18px; line-height: 1.45; color: #cfc8bd">{b}</p><p style="margin: 8px 0 0; font-size: 15px; line-height: 1.5; color: #8f897f">{c}</p></div>'
R=[('Intelligence decides','The agent reads demand, weighs its suppliers and picks one.','AI-native companies, agentic systems, AI infrastructure, vertical AI'),('Execution acts','It places the order and sends a robot to clear the bay.','Autonomous software, robotics, advanced hardware, enterprise transformation'),('Coordination settles','It proves who it works for, pays within its limit and leaves a record.','AI × Web3, programmable finance, confidentiality, information markets')]
board('Layers-A','Layers A: the mark comes apart',img('apart','left: -20px; top: 20px; width: 790px')+H('The mark is the thesis: three layers, one economy','left: 700px; top: 64px; width: 520px; font-size: 40px; line-height: 1.06; letter-spacing: -0.02em')+row(*R[0],210)+row(*R[1],390)+row(*R[2],570))
line='<svg aria-hidden="true" viewBox="0 0 1280 800" style="position: absolute; inset: 0; width: 1280px; height: 800px"><path d="M64 214 L1216 206 L1216 209 L64 215 Z" fill="#8f897f"/><path d="M64 414 C500 402 900 396 1216 384 L1216 408 C900 414 500 416 64 415 Z" fill="#fff4e2"/><path d="M64 614 L1216 606 L1216 609 L64 615 Z" fill="#8f897f"/></svg>'
big=lambda t,y,c:f'<h2 style="margin: 0; position: absolute; left: 64px; top: {y}px; font-family: \'Red Hat Display\', sans-serif; font-weight: 440; font-size: 104px; line-height: 1; letter-spacing: -0.035em; color: {c}">{t}</h2>'
sm=lambda t,y:f'<p style="margin: 0; position: absolute; right: 64px; top: {y}px; width: 330px; font-size: 17px; line-height: 1.5; color: #cfc8bd">{t}</p>'
board('Layers-B','Layers B: three words, one line',line+big('Decide',96,'#b9b2a7')+big('Act',292,'#fff8ec')+big('Settle',492,'#b9b2a7')+sm('Intelligence. '+R[0][1],116)+sm('Execution. '+R[1][1],306)+sm('Coordination. '+R[2][1],512)+P('One agent, one job, three layers. We invest in all three.','left: 64px; top: 690px; width: 700px; font-size: 21px'))
def dot(x,y,t,s): return f'<div style="position: absolute; left: {x}px; top: {y}px; width: 250px"><h2 style="margin: 0; font-family: \'Red Hat Display\', sans-serif; font-weight: 520; font-size: 22px">{t}</h2><p style="margin: 6px 0 0; font-size: 16px; line-height: 1.45; color: #cfc8bd">{s}</p></div>'
board('Layers-C','Layers C: one journey round the P',img('front','left: 270px; top: 60px; width: 740px')+H('One job travels the whole mark','left: 64px; top: 56px; width: 330px; font-size: 40px; line-height: 1.06; letter-spacing: -0.02em')+dot(980,190,'Intelligence decides',R[0][1])+dot(64,360,'Execution acts',R[1][1])+dot(760,600,'Coordination settles',R[2][1]))
