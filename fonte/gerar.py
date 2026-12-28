# Gera as versões autônomas (HTML único e PWA) a partir de index.html, app.js, dados.js, corpo.js e img/
import re,base64,glob,os,sys,json,hashlib
B=os.path.dirname(os.path.abspath(__file__));F=sys.argv[1];OUT=sys.argv[2]
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
rd=lambda n:open(f'{B}/{n}',encoding='utf-8').read()
h=rd('index.html')
fonts=''.join(f"@font-face{{font-family:'{n}';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b64(F+'/'+p)}) format('woff2')}}\n" for n,w,p in
 [('Barlow',w,f'barlow/package/files/barlow-latin-{w}-normal.woff2') for w in (400,500,600,700)]+[('Big Shoulders Display',800,'big-shoulders-display/package/files/big-shoulders-display-latin-800-normal.woff2')])
h=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]+>\n','',h)
# light-dark() não existe em navegadores mais antigos: vira variável com media query
L=[]
def f(m): L.append((m[1],m[2]));return f'var(--c{len(L)})'
h=re.sub(r'light-dark\((#\w+),(#\w+)\)',f,h);assert 'light-dark' not in h
var=':root{'+''.join(f'--c{i+1}:{a};' for i,(a,b) in enumerate(L))+'}\n@media(prefers-color-scheme:dark){:root{'+''.join(f'--c{i+1}:{b};' for i,(a,b) in enumerate(L))+'}}\n'
h=h.replace('<style>\n','<style>\n'+fonts+var,1)
imgs={os.path.basename(p)[:-5]:'data:image/webp;base64,'+b64(p) for p in sorted(glob.glob(B+'/img/*.webp'))}
js='window.ANILHA_LOCAL=1;window.ANILHA_IMG='+json.dumps(imgs)+';\n'
for n in('corpo.js','dados.js','app.js'):
    c=rd(n);assert '</script' not in c
    h=h.replace(f'<script src="{n}"></script>',lambda m='':'' ) if 0 else h.replace(f'<script src="{n}"></script>','<script>\n'+(js if n=='corpo.js' else '')+c+'</script>')
h=h.replace('licença MIT, © 2022 ELABBASSI Hicham.','licença MIT, © 2022 ELABBASSI Hicham. Fontes Barlow e Big Shoulders Display, licença OFL 1.1.')
icon=b64(OUT+'/icon-192.png')
h=h.replace('<style>',f'<link rel="icon" href="data:image/png;base64,{icon}">\n<meta name="theme-color" content="#c4151c">\n<style>',1)
open(OUT+'/Anilha.html','w',encoding='utf-8').write(h)
p=h.replace('<style>','<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Anilha">\n<style>',1).replace('</body>',"<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.storage?.persist?.();</script>\n</body>")
W=OUT+'/anilha-site';os.makedirs(W,exist_ok=True)
open(W+'/index.html','w',encoding='utf-8').write(p)
json.dump({'name':'Anilha: treinos de hipertrofia','short_name':'Anilha','lang':'pt-BR','start_url':'./','scope':'./','display':'standalone','background_color':'#c4151c','theme_color':'#c4151c','icons':[{'src':f'icon-{s}.png','sizes':f'{s}x{s}','type':'image/png','purpose':u} for s in(192,512) for u in('any','maskable')]},open(W+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
v=hashlib.sha1(p.encode()).hexdigest()[:8]
open(W+'/sw.js','w').write(f"""const C='anilha-{v}',A=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('anilha-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(caches.match(e.request.mode==='navigate'?'./':e.request).then(r=>r||fetch(e.request)))}});
""")
for s in(180,192,512): open(f'{W}/icon-{s}.png','wb').write(open(f'{OUT}/icon-{s}.png','rb').read())
