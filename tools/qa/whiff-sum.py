import json,glob,sys
D=sys.argv[1];T=dict(l=[],v=[],b=[],s=[])
n=0
for f in sorted(glob.glob(D+'/*.txt')):
    for x in open(f):
        if x[0]!='{': print(f,x.strip()[:200]); continue
        r=json.loads(x);n+=1;h=[int(q.split('@')[0]) for q in r['hit']];mh=max(h or [0])
        L={int(g):v for g,v in r['lit'].items() if int(g)>mh}
        bad=[(g,v[0],v[1]) for g,v in L.items() if v[0]>=9 and v[1]>=12]
        hole=[g for g in [70,140,220,300,380] if g<mh and g not in h]
        t=(r['k'],r['c'],r.get('l','').replace(' Super',''),mh)
        if bad: T['l'].append((*t,bad))
        sp=[v[0] for g,v in r['v'].items() if v[0]>5]; mx=max([v[1] for v in r['v'].values()] or [0])
        if sp and (mx>15.2 or max(sp)-min(sp)>3 or max(sp)<11): T['v'].append((*t,{g:tuple(v) for g,v in r['v'].items() if v[1]>5}))
        if not r.get('box'): T['b'].append(t)
        if hole and mh: T['s'].append((*t,hole))
print(n,'moves')
for k,nm in (('l','LIGHT ON A TARGET IT CANNOT HIT'),('v','DASH SPEED ODD'),('b','NO BOX SEEN'),('s','HOLES IN REACH')):
    print('==',nm,len(T[k]))
    for r in T[k]: print('  ',*r)
