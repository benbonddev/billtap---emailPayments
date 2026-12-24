import collections
def load(v): return {l.split('\t')[0]:l.rstrip('\n').split('\t') for l in open(f'/tmp/r.{v}.tsv')}
a,b=load('v26'),load('v25b'); dep=lambda r:',' in r[2]
new=[r for k,r in a.items() if dep(r) and not dep(b[k])]
print(len(a),'dep new',sum(map(dep,a.values())),'dep built',sum(map(dep,b.values())),'new not built',len(new)); print(collections.Counter(r[1] for r in new).most_common(12)); [print(r[1:]) for r in sorted(new,key=lambda r:len(r[3]))[:5]]
