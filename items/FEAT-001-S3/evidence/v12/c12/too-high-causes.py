import re,sys,collections
def one(v): return '..' not in v
C=collections.Counter(); rows=[]
for f in [a for a in sys.argv[1:] if a[0]!="-"]:
    k=None
    for l in open(f):
        m=re.match(r'\s+fees=(\w+) (\w+) (\d+) hist',l)
        if m: k=(m[2],m[3]); continue
        m=re.search(r'HI true (\d+) n (\d+)/(\d+) got (\S+) built (\S+) prev (\S+) right (\S+) varies (\S+) unmarked (\S+) quick (\S+) quickright (\S+) fee (\S+) first (\w+) (.*) (h\d+)',l)
        if not m: continue
        t,n=m[1],int(m[2]); right,var,unm,q,qr=m[7],m[8],m[9],m[10],m[11]
        good=lambda v: ('..' in v) or int(v)<=int(t)
        c='amount' if good(right) else 'late-mark' if good(unm) else 'posting' if good(q) else 'marks+posting' if good(qr) else 'OTHER'
        C[(f[5:],c)]+=n; rows.append((f[5:],c,k,m[0].strip()))
print(C); print(sum(C.values()))
for r in rows:
    if r[1]!='amount' or '-v' in sys.argv: print(r[0],r[1],*r[2],r[3][:330])
