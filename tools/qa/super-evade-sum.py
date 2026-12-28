# summary of super-evade.js outputs: python3 super-evade-sum.py DIR
import sys,glob
S={}
for f in sorted(glob.glob(sys.argv[1]+'/*.txt')):
  for l in open(f):
    c=l.rstrip('\n').split('\t')
    if len(c)<7: print(f,l); continue
    S.setdefault(c[0],[]).append(c)
bad=0
for i,R in S.items():
  st=[r[3].split('/')[1] for r in R]; an=[r[6].split()[1] for r in R]; fl=[]
  if len(set(st))>1 or '0' in st: fl.append('damage differs by distance')
  if any('THROUGH' in r[4]+r[5] for r in R): fl.append('through a guard: '+', '.join(sorted({r[4] for r in R if 'THROUGH' in r[4]}|{r[5] for r in R if 'THROUGH' in r[5]})))
  if any(a.startswith('0/') for a in an): fl.append('no answer')
  if fl: bad+=1; print(i,R[0][1],'dmg at 110/200/300/390',st,'answer',an,'|','; '.join(fl))
print(len(S),'supers,',bad,'to look at')
