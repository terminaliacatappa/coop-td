"""Bundle a standalone offline demo, sharing the branch's actual solo rules."""
from pathlib import Path
import subprocess, hashlib
d=Path(__file__).resolve().parent
src=d.parent/'src'
page=(src/'index.src.html').read_text()
def section(a,b):
    start=page.index(a)
    return page[start:page.index(b,start)]
engine='const Q=new URLSearchParams();\n'+section('/* ---------- tuning','/* ---------- what this player owns')+"""
const hostP=0,me=0,links=[],listing=false,waitFor=false,mode='solo';
const grown=k=>PLANT[k],loadout=()=>[...FIRST,kOf('a_theket')],save={load:0},potsOf=()=>({});
"""+section('const row=t=>grown','/* ---------- Seeds:')+section('/* ---------- simulation','/* ---------- progress:')
engine=engine.replace('/*WORLDS*/',(src/'worlds.js').read_text().split('function fieldState()')[0])
if __name__=='__main__':
    html=(d/'shell.html').read_text()
    js=engine+'\n'+(d/'garden.js').read_text()
    out=subprocess.run([str(d/'node_modules/.bin/esbuild'),'--bundle','--minify','--format=iife'],cwd=d,input=js,text=True,stdout=subprocess.PIPE,check=True).stdout
    html=html.replace('/*GAME*/',out).replace('/*LICENSE*/',(d/'node_modules/three/LICENSE').read_text())
    (d/'Catappa-3D.html').write_text(html.replace('/*BUILD*/',hashlib.sha256(html.encode()).hexdigest()[:4]))
