import json,csv,re
OUT={}
# ---------------- Army AFT ----------------
A=json.load(open('aft.json'))
ages=['17-21','22-26','27-31','32-36','37-41','42-46','47-51','52-56','57-61','62+']
def armyTab(ev):
    t={'M':{},'F':{}}
    for i,g in enumerate(ages):
        for s,off in (('M',0),('F',1)):
            t[s][g]=[[r[0],r[1+2*i+off]] for r in A[ev] if r[1+2*i+off] is not None]
    return t
OUT['army']={'name':'Army','test':'Army Fitness Test','short':'AFT','ages':ages,
 'src':{'label':'AFT Scoring Scales (effective 1 June 2025)','url':'https://www.army.mil/aft/'},
 'events':{'mdl':['3-rep max deadlift','lb','hi'],'hrp':['Hand-release push-ups (2 min)','reps','hi'],'sdc':['Sprint-drag-carry','time','lo'],'plk':['Plank','time','hi'],'run':['2-mile run','time','lo']},
 'slots':[['mdl',['mdl']],['hrp',['hrp']],['sdc',['sdc']],['plk',['plk']],['run',['run']]],
 'tables':{e:armyTab(e) for e in ['mdl','hrp','sdc','plk','run']},
 'stds':{'gen':{'name':'General standard','rule':'total','min':300,'each':60},'cbt':{'name':'Combat standard (combat MOS)','rule':'total','min':350,'each':60,'sexCol':'M'}},
 'tiers':[[300,'300 (pass)'],[350,'350 (combat pass)'],[400,'400'],[450,'450'],[500,'Max 500']],'max':500,'noCat':True}
# ---------------- Marine Corps PFT ----------------
R=list(csv.DictReader(open('/home/claude/dl/hsb/standards/tables/usmc_pft.csv')))
mages=['17-20','21-25','26-30','31-35','36-40','41-45','46-50','51+']
def usmcTab(ev,unit):
    t={'M':{},'F':{}}
    for s in 'MF':
        for g in mages:
            rows=[x for x in R if x['event']==ev and (x['sex']==s or x['sex']=='all') and (x['age_group']==g or x['age_group']=='all')]
            pts={}
            for x in rows:
                p=int(x['points']);v=int(float(x['raw']))
                # best (easiest) value that still earns p points
                if p not in pts: pts[p]=v
                else: pts[p]=min(pts[p],v) if unit=='hi' else max(pts[p],v)
            t[s][g]=sorted([[p,v] for p,v in pts.items()],key=lambda r:-r[0])
    return t
OUT['usmc']={'name':'Marine Corps','test':'Physical Fitness Test','short':'PFT','ages':mages,
 'src':{'label':'MCO 6100.13A (admin change 5) and MARADMIN 613/25','url':'https://www.fitness.marines.mil/'},
 'events':{'pull':['Pull-ups','reps','hi'],'push':['Push-ups (2 min)','reps','hi'],'plk':['Plank','time','hi'],'run':['3-mile run','time','lo'],'row':['5,000 m row','time','lo']},
 'slots':[['upper',['pull','push']],['plk',['plk']],['cardio',['run','row']]],
 'tables':{'pull':usmcTab('pullup','hi'),'push':usmcTab('pushup','hi'),'plk':usmcTab('plank','hi'),'run':usmcTab('run3mi','lo'),'row':usmcTab('row5k','lo')},
 'stds':{'gen':{'name':'All Marines','rule':'total','min':150,'each':'table'},'cbt':{'name':'Combat arms (sex-neutral)','rule':'total','min':210,'each':'table','sexCol':'M'}},
 'tiers':[[150,'3rd class (pass)'],[200,'2nd class'],[210,'Combat arms minimum'],[235,'1st class'],[300,'Max 300']],'max':300}
# ---------------- Navy / Air Force ----------------
NA=json.load(open('navy_af.json'))
N=NA['navy'];nages=list(N['M'].keys())
ncol={'pu':2,'plk':3,'run':4,'row':5,'swy':6,'swm':7}
OUT['navy']={'name':'Navy','test':'Physical Readiness Test','short':'PRT','ages':nages,
 'src':{'label':'Navy PRP Guide 5A, Table 4-1 (December 2025)','url':'https://www.mynavyhr.navy.mil/Support-Services/Culture-Resilience/Physical-Readiness/'},
 'events':{'pu':['Push-ups (2 min)','reps','hi'],'plk':['Forearm plank','time','hi'],'run':['1.5-mile run','time','lo'],'row':['2,000 m row','time','lo'],'swy':['500-yard swim','time','lo'],'swm':['450-meter swim','time','lo']},
 'slots':[['pu',['pu']],['plk',['plk']],['cardio',['run','row','swy','swm']]],
 'tables':{e:{s:{g:[[r[0],r[c]] for r in N[s][g]] for g in nages} for s in 'MF'} for e,c in ncol.items()},
 'levels':{str(r[0]):r[1] for r in N['M'][nages[0]]},
 'stds':{'gen':{'name':'All Sailors','rule':'each','each':45}},
 'tiers':[[45,'Probationary (pass)'],[60,'Good'],[75,'Excellent'],[90,'Outstanding'],[100,'Max']],'max':100,'avg':True}
AF=NA['af'];aages=['<25','25-29','30-34','35-39','40-44','45-49','50-54','55-59','60+']
def afTab(ev):
    rows=AF[ev]['rows']
    return {s:{g:[[r[0],r[1+2*i+(0 if s=='M' else 1)]] for r in rows] for i,g in enumerate(aages)} for s in 'MF'}
OUT['af']={'name':'Air Force','test':'Physical Fitness Readiness Assessment','short':'PFRA','ages':aages,
 'src':{'label':'USAF PFRA scoring charts (effective 1 March 2026; scored for record from 1 July 2026)','url':'https://www.afpc.af.mil/Career-Management/Fitness-Program/'},
 'events':{'run2':['2-mile run','time','lo'],'hamr':['20 m HAMR','shuttles','hi'],'pu':['Push-ups (1 min)','reps','hi'],'hrpu':['Hand-release push-ups (2 min)','reps','hi'],'su':['Sit-ups (1 min)','reps','hi'],'clrc':['Cross-leg reverse crunch (2 min)','reps','hi'],'plk':['Forearm plank','time','hi'],'whtr':['Waist-to-height ratio','ratio','lo']},
 'slots':[['cardio',['run2','hamr']],['strength',['pu','hrpu']],['core',['su','clrc','plk']],['whtr',['whtr']]],
 'tables':{e:afTab(e) for e in AF},
 'mins':{'cardio':35,'strength':2.5,'core':2.5,'whtr':0},
 'stds':{'gen':{'name':'All Airmen','rule':'total','min':75,'each':'slotmin'}},
 'tiers':[[75,'Satisfactory (pass)'],[90,'Excellent'],[100,'Max 100']],'max':100}
# ---------------- Coast Guard (COMDTINST 6100.1, 16 Jun 2026) ----------------
ts=open('/home/claude/dl/gz/website/src/data/tools/fitness/coast-guard.ts').read()
cages=['17-19','20-24','25-29','30-34','35-39','40-44','45-49','50-54','55-59','60-64','65+']
def cgBlock(name):
    i=ts.index('const '+name);j=ts.index('];',i);blk=ts[i:j]
    t={'M':{},'F':{}}
    for m in re.finditer(r"sex: '(female|male)', ageMin: (\d+), ageMax: (\d+), points: (\[\[.*?\]\])",blk):
        s='F' if m.group(1)=='female' else 'M';lo=int(m.group(2))
        g=[x for x in cages if x.startswith(str(lo))][0]
        t[s][g]=[[p,v] for v,p in json.loads(m.group(4))]
    assert all(len(t[s])==11 for s in t),name
    return t
OUT['cg']={'name':'Coast Guard','test':'Physical Fitness Test','short':'PFT','ages':cages,
 'src':{'label':'COMDTINST 6100.1, Physical Readiness Program (16 June 2026)','url':'https://media.defense.gov/2026/Jun/16/2003949424/-1/-1/0/CI_6100_1.PDF'},
 'events':{'pu':['Push-ups (1 min)','reps','hi'],'plk':['Forearm plank','time','hi'],'run':['1.5-mile run/walk','time','lo'],'row':['2,000 m row','time','lo'],'swy':['500-yard swim','time','lo'],'swm':['450-meter swim','time','lo']},
 'slots':[['pu',['pu']],['plk',['plk']],['cardio',['run','row','swy','swm']]],
 'tables':{'pu':cgBlock('pushUps'),'plk':cgBlock('forearmPlank'),'run':cgBlock('run15Mile'),'row':cgBlock('row2000m'),'swy':cgBlock('swim500yd'),'swm':cgBlock('swim450m')},
 'stds':{'gen':{'name':'All members','rule':'each','each':45}},
 'tiers':[[45,'Average (pass)'],[60,'Above average'],[75,'Excellent'],[90,'Superior'],[100,'Max']],'max':100,'avg':True}
# ---------------- Space Force (charts not published) ----------------
OUT['sf']={'name':'Space Force','test':'Human Performance Assessment','short':'HPA','ages':[],
 'src':{'label':'SPFMAN 36-2905, Human Performance and Readiness','url':'https://www.spaceforce.mil/'},
 'events':{'run2':['2-mile run','time','lo'],'hamr':['20 m HAMR','shuttles','hi'],'pu':['Push-ups (1 min)','reps','hi'],'hrpu':['Hand-release push-ups (2 min)','reps','hi'],'su':['Sit-ups (1 min)','reps','hi'],'clrc':['Cross-leg reverse crunch (2 min)','reps','hi'],'plk':['Forearm plank','time','hi']},
 'slots':[['cardio',['run2','hamr']],['strength',['pu','hrpu']],['core',['su','clrc','plk']]],
 'tables':None,'noCharts':'The Space Force keeps its HPA point charts in myFitness and has not published them, so Goliath tracks your numbers and builds your training without scoring them. Cardio is 60 points, strength 20 and core 20; 75 overall passes.',
 'stds':{'gen':{'name':'All Guardians','rule':'none'}},'tiers':[],'max':100}
js='// Military fitness test standards for Legion Mode. Generated by legion/build_data.py from the official tables; do not edit by hand.\nconst LEGION_DATA='+json.dumps(OUT,separators=(',',':'))+';\n'
open('legion-data.js','w').write(js);print(len(js))
# sanity
print(OUT['usmc']['tables']['pull']['M']['21-25'][:3],OUT['usmc']['tables']['pull']['M']['21-25'][-2:])
print(OUT['usmc']['tables']['push']['M']['31-35'][:2],OUT['usmc']['tables']['plk']['F']['17-20'][:2])
print(OUT['army']['tables']['run']['M']['32-36'][:2],OUT['army']['tables']['run']['M']['32-36'][-2:])
print(OUT['cg']['tables']['run']['M']['30-34'][:2])
