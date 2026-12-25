import re,collections
C=[];
for t in ('plain','und','lagmark','lagfp'):
    k=''
    for l in open('/tmp/s60.w.'+t):
        if 'fees=' in l: k=' '.join(l.split()[1:3]); continue
        m=re.match(r'\s+CAUSE true (\d+) fp (\d+) was (\d+) runs (\d+) od (\S+) now (\S+) right (\S+) varies (\S+) unmarked (\S+) rightunmarked (\S+) fee (\d+)@(\d+) (.*) h(\d+)',l)
        if m: C.append((t,k,*m.groups()))
wrong=('fixed 12000','fixed 5000'); runs=collections.Counter(); uniq=collections.Counter(); ex=collections.defaultdict(list); od=collections.Counter()
for t,k,tr,fp,was,rn,o,now,right,varies,un,run,fee,fd,ev,h in C:
    fp=int(fp)
    if fp==0: continue
    if k in wrong and right!='0': c='BillTap amount'
    else:
        u=run if k in wrong else un
        c='recorded late' if u!='0' else 'charge no email showed' if fee!='0' else 'other'
    runs[c]+=fp; uniq[c]+=1; ex[c].append((t,k,tr,'od',o,f'fp {fp}/{rn}','right',right,'fee',fee,fd,ev))
    if '/' in o: od[c]+=fp
print(dict(runs),dict(uniq),'order-dependent',dict(od),sum(runs.values()))
for c in ex:
    print('==',c)
    for e in ex[c]:
        if c!='BillTap amount' or '/' in e[4]: print('  ',*e)
print('---- the 499')
S=collections.Counter(); U=collections.Counter(); O=collections.Counter()
for t,k,tr,fp,was,rn,o,now,right,varies,un,run,fee,fd,ev,h in C:
    was=int(was)
    if was==0: continue
    if was<int(rn): O[(t,k)]+=was
    E=[(a,int(d),int(v)) for a,d,v in re.findall(r'(\S+?)@(-?\d+):(\d+)',ev)]
    notice=any(a[0]=='L' and v>0 for a,d,v in E); und0=t=='und' and any(a=='o0' and v==0 for a,d,v in E)
    ns=now.split(',')
    for n in ns:
        if n=='0':
            if k in wrong and right!='0': c='stays: BillTap amount'
            else:
                u=run if k in wrong else un
                c='stays: recorded late' if u!='0' else 'stays: charge no email showed'
        else:
            st='asks' if '..' in n else 'right' if n==tr else 'high'
            c=('notice' if notice else 'undated zero' if und0 else 'payment before the first statement')+(' (BillTap wrong)' if k in wrong else '')+' -> '+st
        S[c]+=1
    
for c,n in sorted(S.items()): print(n,c)
print(sum(S.values()),'order-dependent in v47',sum(O.values()))
print('---- groups'); G=collections.Counter(); X=collections.defaultdict(list)
for t,k,tr,fp,was,rn,o,now,right,varies,un,run,fee,fd,ev,h in C:
    if was=='0': continue
    E=[(a,int(d),int(v)) for a,d,v in re.findall(r'(\S+?)@(-?\d+):(\d+)',ev)]
    notice=any(a[0]=='L' and v>0 for a,d,v in E); und0=t=='und' and any(a=='o0' and v==0 for a,d,v in E)
    for n in now.split(','):
        st='paid' if n=='0' else 'asks' if '..' in n else 'right' if n==tr else 'high'
        if n=='0': g='2 BillTap amount' if k in wrong and right!='0' else '1 recorded late' if (run if k in wrong else un)!='0' else '1 unseen charge'
        elif int(was)<int(rn): g='4 order'
        elif notice: g='3 notice'
        elif und0: g='3 or 5, $0.00 dated by its email'
        else: g='5 payment before the first statement'
        G[(g,st)]+=1; X[g].append((t,k,tr,o,was+'/'+rn,'fee',fee,fd,ev))
for c,n in sorted(G.items()): print(n,c)
for g in ('4 order','3 or 5, $0.00 dated by its email'):
    print('==',g)
    for e in X[g][::6][:14]: print('  ',*e)
print('---- wrong amounts'); Z=collections.Counter()
for t,k,tr,fp,was,rn,o,now,right,varies,un,run,fee,fd,ev,h in C:
    fp=int(fp)
    if fp==0 or not(k in wrong and right!='0'): continue
    E=[(a,int(d),int(v)) for a,d,v in re.findall(r'(\S+?)@(-?\d+):(\d+)',ev)]
    big=max(v for a,d,v in E if a[0]=='p'); Z[(k,'a payment larger than BillTap has the bill' if big>int(k.split()[1]) else 'none larger','right amount gives '+('the figure' if right==tr else 'a question' if '..' in right else 'other '+right))]+=fp
for c,n in sorted(Z.items()): print(n,c)
