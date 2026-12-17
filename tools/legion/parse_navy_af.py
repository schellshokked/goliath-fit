import pdfplumber,json,re
def sec(v):
    v=v.strip().lstrip('≥≤ ').rstrip('*')
    if ':' in v:
        m,s=v.split(':');return int(m or 0)*60+int(s)
    return float(v) if '.' in v else int(v)
# ---------- Navy Guide 5A Table 4-1 (< 5000 ft) ----------
p=pdfplumber.open('/home/claude/dl/hsb/standards/originals/us-navy-prt-5a-2025-12.pdf')
NAVY={}
cols=['pu','plk','run','row','swy','swm']
for i in range(20,31):
    txt=p.pages[i].extract_text()
    assert 'Table 4-1' in txt
    sex=None;age=None
    for line in txt.split('\n'):
        m=re.match(r'(Males|Females): Age (\d+)\s*(?:-\s*(\d+)|\+)',line)
        if m: sex='M' if m.group(1)=='Males' else 'F'; age=m.group(2)+('-'+m.group(3) if m.group(3) else '+'); NAVY.setdefault(sex,{})[age]=[];continue
        m=re.match(r'(Outstanding|Excellent|Good|Satisfactory|Probationary)\s*(High|Medium|Low)?\s+(\d+)\s+(.+)$',line)
        if m and sex:
            vals=m.group(4).split()
            assert len(vals)==6,(line)
            NAVY[sex][age].append([int(m.group(3)),(m.group(1)+' '+(m.group(2) or '')).strip()]+[sec(v) for v in vals])
for s in NAVY:
    for a in NAVY[s]: assert len(NAVY[s][a])==12,(s,a,len(NAVY[s][a]))
print('navy',{s:list(NAVY[s]) for s in NAVY})
# ---------- Air Force PFRA (eff 1 Mar 26) ----------
p=pdfplumber.open('/home/claude/dl/hsb/standards/originals/us-air-force-pfra-2026-03.pdf')
pages={0:'whtr',1:'pu',2:'hrpu',3:'su',4:'clrc',5:'plk',6:'run2',7:'hamr'}
AF={}
for i,ev in pages.items():
    rows=[];mins=None
    for line in p.pages[i].extract_text().split('\n'):
        t=line.replace('≥ ','≥').replace('≤ ','≤').split()
        if len(t)==20 and re.match(r'^\d+(\.\d)?$',t[0]) and t[-1]==t[0]:
            vals=t[1:19]
            if any(v.endswith('*') for v in vals): mins=float(t[0])
            rows.append([float(t[0])]+[sec(v) for v in vals])
    AF[ev]={'rows':rows,'min':mins}
    print('af',ev,len(rows),rows[0][:4],rows[-1][:4],'min',mins)
json.dump({'navy':NAVY,'af':AF},open('navy_af.json','w'),separators=(',',':'))
