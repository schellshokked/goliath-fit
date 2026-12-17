# Quick build (today's workout / quick program) and the tidier Build editor. Usage: patch_qb.py page.html qb.js
import sys,re
p,js=sys.argv[1],sys.argv[2];s=open(p).read();J=open(js).read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
R('function renderBuildTab(){','function renderBuildTabOld(){')
R('function customCtx(){','function customCtx0(){')
R('function renderPicker(C){',J+'\nfunction customCtx(){const C=customCtx0();if(!QB_EQ)return C;return Object.assign({},C,{equip:new Set(QB_EQ)});}\nfunction renderPicker(C){')
# shuffle: pick among the few best fits instead of always the first
m=re.search(r'function autoPick\(g,kind,used\)\{[\s\S]*?\)\[0\];\n\}',s);assert m
f=m.group(0);f2=f[:-len(')[0];\n}')]+')[QB_ROLL?((QB_ROLL*7+g.length*3+used.size)%Math.min(4,L.length)):0];\n}'
s=s.replace(f,f2)
R("['Build','Make your own workouts and programs. The coach suggests what to add and warns before you overload a muscle.']","['Build','Make today\\'s workout in a few taps, or a whole program from a few questions. Every detail stays editable.']")
R("toast('Every exercise follows the default rep range. Untick any that should keep its own reps.')","toast('Every exercise follows the reps plan. Open an exercise and untick it to give it its own reps.')")
CSS='''
/* quick build */
.qb{max-width:640px;margin-inline:auto;display:grid;gap:16px}
.qb h1{font-size:40px}
.qb-big{text-align:left;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:18px;padding:18px;display:grid;gap:4px}
.qb-big b{font-size:19px}.qb-big span{font-size:14px;color:var(--muted);line-height:1.4}
.qb-big.pri{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}.qb-big.pri span{color:var(--on-accent);opacity:.85}
.qb-sec{display:grid;gap:8px}.qb-lbl{font-size:13px;color:var(--muted);font-weight:600}
.qb-again,.qb-row{display:flex;align-items:center;gap:8px;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:10px 12px;text-align:left;color:var(--ink);width:100%}
.qb-again>span,.qb-row>span:first-child{flex:1;min-width:0;display:grid;gap:2px}.qb-again small,.qb-row small{color:var(--muted);font-size:12.5px}
.qb-row i{font-style:normal;color:var(--muted);font-size:20px}
.qb-top{display:flex;align-items:center;gap:10px}.qb-top .ib{width:44px;height:44px;font-size:20px}
.qb .chips .chip{min-height:44px}
.qb-list{background:var(--surface);border:1px solid var(--line);border-radius:16px;overflow:hidden}
.qb-lh{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line)}
.qb-it{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 14px;border-top:1px solid var(--line)}.qb-lh+.qb-it{border-top:0}
.qb-it span{display:grid;gap:2px;min-width:0}.qb-it small{font-family:var(--f-mono);font-size:12.5px;color:var(--muted)}
.qb-sum{display:grid;gap:10px}.qb-sum .tl .tw.dl{background:repeating-linear-gradient(135deg,var(--accent-soft) 0 5px,var(--surface) 5px 10px)}
.qb-bar,.b2-bar{position:sticky;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:6;display:flex;gap:8px;padding:10px 0;background:linear-gradient(to top,var(--bg) 75%,transparent)}
.qb-bar .btn,.b2-bar .btn{flex:1}.qb-bar .btn.ghost{flex:0 0 auto;width:auto;padding-inline:18px}
/* tidier editor */
.ed2{max-width:720px;margin-inline:auto;display:grid;gap:12px}
.b2-head{display:flex;align-items:center;gap:10px}.b2-head .ib{width:44px;height:44px;font-size:20px;flex:none}
.b2-title{flex:1;min-width:0;display:grid}.b2-title small{font-size:12px;color:var(--muted)}
.b2-title input{font-family:var(--f-display);font-weight:800;font-size:26px;text-transform:uppercase;background:none;border:0;border-bottom:1px dashed transparent;border-radius:0;padding:0;color:var(--ink);width:100%;min-width:0}
.b2-title input:focus{border-bottom-color:var(--accent);outline:none}
.b2-menu{display:grid;gap:2px;background:var(--surface-2);border:1px solid var(--line);border-radius:14px;padding:6px}
.b2-menu>button{text-align:left;background:none;border:0;padding:12px;border-radius:10px;font-size:15px;color:var(--ink)}.b2-menu>button:hover{background:var(--surface)}
.b2-menu>button.red{color:var(--red)}.b2-menu .seg{margin:4px 4px 8px}
.b2-set{display:flex;align-items:center;gap:12px;text-align:left;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px 16px;color:var(--ink);width:100%}
.b2-set>span{flex:1;min-width:0;display:grid;gap:4px;font-size:15px;line-height:1.35}.b2-set>span>small{font-size:12px;color:var(--muted);font-weight:600}
.b2-set b{font-family:var(--f-mono);font-size:14px}.b2-set b small{font-family:var(--f-body);font-weight:500;color:var(--muted)}
.b2-set>i{font-style:normal;color:var(--accent);font-weight:650;font-size:14px}
.b2-sheet{position:fixed;inset:0;z-index:30;background:rgba(5,8,12,.6);display:flex;align-items:flex-end;justify-content:center}
.b2-sh{background:var(--bg);border-top:1px solid var(--line);border-radius:22px 22px 0 0;width:100%;max-width:720px;max-height:88vh;overflow-y:auto;padding:16px 16px calc(24px + env(safe-area-inset-bottom,0px));display:grid;gap:16px}
html.b2-lock,html.b2-lock body{overflow:hidden}
.b2-sh-h{display:flex;justify-content:space-between;align-items:center}.b2-sh-h h2{font-size:26px;margin:0}
.b2-inline{display:grid;gap:16px}
.rps{display:grid;gap:8px}
.rp{border:1px solid var(--line);background:var(--surface);border-radius:14px;padding:12px 14px;display:grid;gap:12px}.rp.on{border:1.5px solid var(--accent)}
.rp-h{display:flex;gap:12px;align-items:flex-start;text-align:left;background:none;border:0;padding:0;color:var(--ink);width:100%}
.rp-h i{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid var(--muted);box-sizing:border-box;margin-top:1px}.rp.on .rp-h i{border:6px solid var(--accent)}
.rp-h span{display:grid;gap:3px}.rp-h small{color:var(--muted);font-size:13px;line-height:1.4}
.rp-in{display:grid;gap:12px}.rp-in.wr{padding:0;border:0;background:none}
.b2-tabs{display:flex;gap:8px;align-items:center;overflow-x:auto;scrollbar-width:none}.b2-tabs::-webkit-scrollbar{display:none}
.b2-tabs .daytab{min-height:44px;font-weight:650;font-size:14px;white-space:nowrap}.b2-tabs .daytab.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.b2-tabs .daytab.add{border-style:dashed;min-width:44px;text-align:center;color:var(--muted);font-size:18px}
.b2-ph select{min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-weight:650;padding:0 10px}
.b2-div{width:1px;height:26px;background:var(--line);flex:none}
.b2-cov{display:grid;gap:10px;padding:12px 14px}
.b2-cov-h{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;text-align:left;background:none;border:0;padding:0;color:var(--ink);width:100%}
.b2-cov-h>span{display:grid;gap:3px;font-size:13.5px;line-height:1.4}.b2-cov-h .warn{color:var(--red)}.b2-cov-h .ok{color:var(--green)}.b2-cov-h>span>span{color:var(--muted)}.b2-cov-h>span>span.warn{color:var(--red)}.b2-cov-h>span>span.ok{color:var(--green)}
.b2-cov-h i{font-style:normal;color:var(--accent);font-weight:650;font-size:14px}
.b2-dh{display:flex;align-items:center;gap:10px;padding:10px 14px 0}.b2-dh input{flex:1;min-width:0;background:var(--surface-2);border:1px solid var(--line);border-radius:10px;padding:9px 12px;color:var(--ink);font:inherit;font-weight:650;font-size:15px}.b2-min{font-family:var(--f-mono);font-size:12.5px;color:var(--muted);white-space:nowrap}
.ed2 .bit.b2-it{padding:0;gap:0}
.b2-row{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:none;border:0;padding:12px 14px;color:var(--ink);min-height:56px}
.b2-row{flex-wrap:wrap}.b2-n{font-weight:650;font-size:15.5px;width:100%}.b2-n em{font-style:normal;font-family:var(--f-mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);margin-right:6px}
.b2-d{display:flex;flex-wrap:wrap;gap:6px;align-items:center;width:100%}.b2-d .mono{font-family:var(--f-mono);font-size:13px;color:var(--muted)}
.b2-row{position:relative;padding-right:40px}.b2-row>i{font-style:normal;color:var(--muted);position:absolute;right:16px;top:50%;transform:translateY(-50%)}
.btag{font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:6px;background:var(--accent-soft);color:var(--accent)}
.btag.ss{background:var(--yellow-soft);color:var(--yellow)}.btag.dr{background:var(--red-soft);color:var(--red)}.btag.ps{background:var(--surface-2);color:var(--ink)}.btag.warn{background:var(--red-soft);color:var(--red)}
.b2-body{display:grid;gap:12px;padding:0 14px 16px}.b2-meta{color:var(--muted);font-size:12.5px}
.b2-mv{display:flex;flex-wrap:wrap;gap:6px}.b2-mv .del{color:var(--red)}
.b2-add{display:flex;gap:8px;padding:12px 14px}.b2-add .btn{flex:1}.b2-add .btn.ghost{flex:0 0 auto;width:auto;padding-inline:18px}
'''
i=s.index("</style>");s=s[:i]+CSS+s[i:]
open(p,'w').write(s)
print('ok')
