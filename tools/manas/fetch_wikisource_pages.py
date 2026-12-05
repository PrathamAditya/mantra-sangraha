# fetch Page: namespace pages of a Wikisource PDF index, 50 per request, slowly; save raw wikitext + quality + revid
import json,urllib.request,urllib.parse,time,sys,os
UA="TextResearchScript/1.0 (low-rate; contact via project)"
host, index, a, b, outdir = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
ns = {"hi.wikisource.org":"पृष्ठ","en.wikisource.org":"Page","sa.wikisource.org":"पुटम्"}[host]
os.makedirs(outdir, exist_ok=True)
nums=list(range(a,b+1))
for i in range(0,len(nums),50):
    chunk=nums[i:i+50]
    dev=(lambda n: str(n).translate(str.maketrans("0123456789","०१२३४५६७८९"))) if host.startswith("hi.") else str
    titles="|".join(f"{ns}:{index}/{dev(n)}" for n in chunk)
    q={"action":"query","prop":"revisions|proofread","rvprop":"content|ids","rvslots":"main","titles":titles,"format":"json","formatversion":"2"}
    for attempt in range(6):
        try:
            r=urllib.request.urlopen(urllib.request.Request(f"https://{host}/w/api.php",data=urllib.parse.urlencode(q).encode(),headers={"User-Agent":UA}),timeout=60)
            d=json.load(r); break
        except urllib.error.HTTPError as e:
            print("HTTP",e.code,"backing off"); time.sleep(30*(attempt+1))
    for p in d["query"]["pages"]:
        n=int(p["title"].split("/")[-1])
        if "revisions" not in p: print("missing",n); continue
        rev=p["revisions"][0]
        json.dump({"n":n,"revid":rev["revid"],"q":p.get("proofread",{}).get("quality"),"text":rev["slots"]["main"]["content"]},open(f"{outdir}/{n:04d}.json","w"),ensure_ascii=False)
    print("got",chunk[0],chunk[-1]); time.sleep(4)
