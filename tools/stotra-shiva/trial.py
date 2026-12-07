import sys; sys.path.insert(0,".")
from core import *
def show(name, raw, **kw):
    try:
        V,n,an,tail=build_verses(raw,name,**kw)
    except SystemExit as e:
        print("!!",name,e); return
    print("=====",name,n,"verses; anomalies",an,"; tail:",tail[:80].replace("\n"," / "))
    for i,v in enumerate(V): print(i,v.get("k"),v.get("sp",""),"|",v["x"].replace("\n"," ⏎ "))
which=sys.argv[1:]
T={
"jyot":lambda: show("jyot",bsr_text(254,257,["^द्वादशज्योति"]),headdrop=["^द्वादशज्योति"],expect=13),
"raksha":lambda: show("raksha",bsr_text(423,424),expect=12),
"mangala":lambda: show("mangala",bsr_text(480,481),expect=9),
"vishv":lambda: show("vishv",bsr_text(370,371),expect=9),
"daridrya":lambda: show("daridrya",bsr_text(359,360),expect=8),
}
T["chandra"]=lambda: show("chandra",bsr_text(223,225),expect=8)
T["chandra2"]=lambda: show("chandra2",clean(rec("श्रीचन्द्रशेखराष्टकम्")["wikitext"]),expect=10)
def P(t): return clean(rec(t)["wikitext"])
for k,t,e in [("gashtaka","गणेशाष्टकम्",8),("gbhuj","गणेशभुजङ्गम्",9),("rina","ॠणमोचनमहागणपतिस्तोत्रम्",10),("haramba","हेरम्बस्तोत्रं गौरिकृतम्",14),("gstotra","श्रीगणपतिस्तोत्रम्",8),
 ("vibh","विभीषणकृतं हनुमत्स्तोत्रम्",None),("stavaraja","हनुमत्स्तवराजः",13),("dvadasha","हनूमत्स्तुतिः",4),("ekadasha","एकादशमुखहनुमत्कवचम्",27),("anjaneya108","श्रीमदाञ्जनेयाष्टोत्तरशतनामस्तोत्रम् कालिकारहस्यतः",22),
 ("aditya","महामहिमान्वितं आदित्यस्तोत्रम्",14),("shani","शनिस्तोत्रम्",11),("shanivajra","शनिवज्रपंजरकवचम्",12),("angaraka","अङ्गारकस्तोत्रम्",7),("dattavajra","दत्तात्रेयवज्रकवचम्",None),
 ("dattanarada","दत्तात्रेयस्तोत्रम् (नारदपुराणम्)",None),("dattastava","श्रीदत्तस्तवस्तोत्रम्",9),("shankara","शंकरस्तोत्रम्",9),("subr","सुब्रह्मण्यभुजङ्गम्",33),("subr2","श्री सुब्रह्मण्य भुजङ्गम्",33),
 ("ardha","अर्धनारीश्वरस्तोत्रम्",9),("bhairava","भैरवस्तवम्",None),("surya","सूर्यशतकम्",None)]:
    T[k]=(lambda k=k,t=t,e=e: show(k,P(t),expect=e,renumber=True))
for w in which: T[w]()
