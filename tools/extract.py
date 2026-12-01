import re,sys,json
def clean(raw, poem_only=False):
    if poem_only:
        raw="\n".join(re.findall(r'<poem>(.*?)</poem>', raw, re.S))
    raw=re.sub(r'\{\{header.*?\n\}\}', '', raw, flags=re.S)
    raw=re.sub(r'<ref>.*?</ref>', '', raw, flags=re.S)
    raw=re.sub(r'\[\[[^\]]*\]\]', '', raw)
    raw=re.sub(r'\[https?://\S+ ([^\]]*)\]', '', raw)
    raw=re.sub(r'</?poem>|<br\s*/?>|</br>|\'\'\'|‍', '', raw)
    raw=re.sub(r'==[^=\n]*==', '', raw)
    raw=re.sub(r'\{\{[^}]*\}\}', '', raw)
    return raw
def verses(txt):
    # split after verse-number markers like ॥१॥ ॥ १२ ॥ ॥१२- १॥ ।।१।।
    parts=re.split(r'((?:॥|।।|\|\|)\s*[०-९0-9\-\s\.]+\s*(?:॥|।।|\|\|))', txt)
    out=[];buf=''
    for p in parts:
        buf+=p
        if re.fullmatch(r'(?:॥|।।|\|\|)\s*[०-९0-9\-\s\.]+\s*(?:॥|।।|\|\|)', p):
            out.append(buf.strip()); buf=''
    if buf.strip(): out.append(buf.strip())
    return [re.sub(r'\n\s*\n+','\n',v) for v in out]
if __name__=='__main__':
    f=sys.argv[1]; po=len(sys.argv)>2
    vs=verses(clean(open(f,encoding='utf-8').read(),po))
    for i,v in enumerate(vs): print(f"[{i}] {v}")
