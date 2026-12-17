import pdfplumber,json,sys
p=pdfplumber.open(sys.argv[1])
pages={0:'mdl',1:'hrp',2:'sdc',3:'sdc',4:'plk',5:'plk',6:'run',7:'run'}
T={}
for i,ev in pages.items():
    for line in p.pages[i].extract_text().split('\n'):
        t=line.split()
        if len(t)==22 and t[0].isdigit() and t[-1]==t[0]:
            T.setdefault(ev,[]).append([int(t[0])]+[None if v=='---' else v for v in t[1:21]])
# alternate events page
alt=p.pages[8].extract_text()
for k,v in T.items():
    pts=[r[0] for r in v];print(k,len(v),pts[:3],pts[-3:],len(set(pts))==len(pts))
json.dump(T,open('aft_raw.json','w'));print(alt[:1500])
