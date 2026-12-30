# final-frames.py data                 writes FF / FF_PLAIN of js/final-frames.js from tools/qa/final-frames.json and empties FF_CAL
# final-frames.py cal DIR              corrects FF_CAL by what was measured in DIR (tools/qa/final-frames.sh)
# final-frames.py check DIR            lists every number that is not the one in the table
import sys,json,re,glob,os
J=json.load(open('tools/qa/final-frames.json')); F='js/final-frames.js'; s=open(F).read()
q=lambda k:k if k.isalpha() else f"'{k}'"
def put(tag,body): global s; s=re.sub(r'/\*'+tag+r'\*/.*?/\*END\*/',lambda _:'/*'+tag+'*/'+body+'}/*END*/',s,flags=re.S)
def dump(D): return '\n'+',\n'.join(f"  {q(k)}: {{"+', '.join(f"{json.dumps(l,ensure_ascii=False)}: {json.dumps(v)}" for l,v in r.items())+'}' for k,r in D.items())+' '
mode=sys.argv[1]
if mode=='data':
    put('FF',dump({k:{l:r[1:6] for l,r in v.items()} for k,v in J.items()})); put('CAL','')
    put('PLAIN',' '+', '.join(f"{q(k)}: {json.dumps(l)}" for k,v in J.items() for l,r in v.items() if 'P' in r[6])+' '); open(F,'w').write(s); sys.exit()
C={}
m=re.search(r'/\*CAL\*/(.*?)\}/\*END\*/',s,re.S).group(1)
for k,b in re.findall(r"^  '?([\w:]+)'?: (\{.*?\})[, ]?$",m,re.M): C[k]=json.loads(b)
bad=n=0; KIND={'j':'launch','b':'bounce','d':'kd'}
for k,v in J.items():
    rows=[json.loads(x) for x in json.load(open(f"{sys.argv[2]}/{k.replace(':','-')}.json"))]
    for x in rows:
        r=v.get(x['label']); 
        if not r or r[0]!=x['c']: continue
        n+=1; _,su,g,h,d,rec,t=r; c=C.setdefault(k,{}).setdefault(x['label'],[0,1,0,0]); G=(x.get('guard') or [[0,0,None]])[0][2]; on=x.get('on'); E=[]
        num=3 if h=='c' else h if isinstance(h,int) else None
        if x.get('su') is None: E.append('never hits')
        else:
            if x['su']!=su: E.append(f"start {x['su']} not {su}"); c[0]+=su-x['su']
            if G is None: E.append('guard none')
            elif G!=g: E.append(f'guard {G} not {g}'); c[2]+=g-G
            if num is not None:
                if on!=num: E.append(f'hit {on} not {num}'); c[3]+=num-on if isinstance(on,int) else 0
            elif on!=KIND[h]: E.append(f'hit {on} not {KIND[h]}')
            ct=x.get('ctr'); wc='launch' if h=='c' else None if num is None else num+(2 if num<=3 else 3 if num<10 else 4)
            if wc is not None and ct!=wc and not(h=='c' and ct=='bounce'): E.append(f'counter {ct} not {wc}')
            if x['dmg'] and abs(x['dmg']-d)>1: E.append(f"damage {x['dmg']} not {d}"); c[1]=round(c[1]*d/x['dmg'],4)
            if x['plan'][2]!=rec: E.append(f"recovery {x['plan'][2]} not {rec}")
        if E: bad+=1; print(k,x['c'],x['label'],'|',', '.join(E))
print('checked',n,'off',bad)
if mode=='cal': put('CAL',dump(C)); open(F,'w').write(s)
