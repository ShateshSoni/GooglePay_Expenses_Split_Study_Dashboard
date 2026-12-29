"""Build the offline discovery index from the supplied research snapshot."""
import csv
import html
import json
import re
from pathlib import Path
import numpy as np
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import normalize

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist'
OUT.mkdir(exist_ok=True)
# Analyst-reviewed mappings to source IDs. A record may describe several barriers.
THEMES = [
 ('visibility','Finding an open split','An older group or pending request becomes hard to find.','368fdbd3 075aa2a3 6c752b9b 18089977 9af94756 5c0e997a 1e71567a 5992b865 dd805488 9d3b11df 0ade0342 a4e4b9e9 aa81a470 285f6b55 79132023 f58df79f 387d0ffd 8d37fc67 a83f676d 763ebe3d a740f1ea 19c51fc4 0fd4bcbe f0470106 ca1b2b7e 1ffdcc26 899cdeda 63d465bf 05c1083e 804d28f1 7d93eff8 edc74f45 c011923b 47d42c26 d08cb8ea 753d1866 d3db9307 14718520 14634648 14720580 11513917 14688765 14606034 14648327 14602516 14170977 11331309 14700787 11152230 14692015 14680698 14549974 1gmg3ny 1tfskgt'),
 ('access','Getting through the split flow','A missing request, frozen expense page or failed settle action interrupts the journey.','10273145 10267580 10278891 10282744 11406098 14438727 14083002 12523689 11275844 10274728 11122909 10283220 13853329 13584032 10283033 10263760 2d572074 900f6be2 285f6b55 eeef8079 37f757a2 cde86c95 e2a48faf 1e797666 e9681cb5 92ab0df0 47d42c26 a77d5093 2ae22f01 1nbt0pj 1vt76j1'),
 ('balance','Reconciling who owes what','Members piece together several expenses, payments or conflicting balances.','1b016fb5 182740a9 1eb0f4d2 e17fa021 6e9118bc c0f9adb2 28adba59 a740f1ea af777098 273ada7b 7d93eff8 5992b865 0fd4bcbe deb0bc85 d244eb5e 11152230 99147748 13911483 1tfskgt 1x3tdtb 1nhdw64 1rbn00e'),
 ('agreement','Agreeing on each share','The group must agree on who participated, what they consumed or whether a split needs editing.','1h8k3t4 1h5m7ja 1db7k79 1d61a3d4 bcbc1ce1 d3db9307 14265040 d08cb8ea'),
 ('cadence','Choosing when to settle','Some groups rotate the payer or carry small balances into later outings.','15khkgp 1ynzna4 1t4d0pu'),
 ('social','Asking friends to repay','A payer describes the social cost of asking for money back.','1db7k79 1ynzna4')]
EXCLUDE={'62154453','67158268','12734103','14172315','6e1fb789','96646583'}
def clean(value):
    s=html.unescape(value).strip()
    s=re.sub(r'https?://\S+|[\w.+-]+@[\w.-]+','[redacted]',s)
    return re.sub(r'(?<!\w)(?:\+?91[- ]?)?(?:\d[ ()-]?){10,}(?!\w)','[redacted]',s)
def load():
    rows=[]
    for src,suffix in [('Play Store','Play Store'),('App Store','Apple App Store'),('Reddit','Reddit conversations')]:
        with (ROOT/f'Google Pay India - {suffix}.csv').open(encoding='utf-8-sig',newline='') as f:
            for r in csv.DictReader(f):
                reddit=src=='Reddit'
                key=r['thread_id' if reddit else 'review_id']
                body=clean(r['discussion_summary' if reddit else 'review_text'])
                tags=r['topics'].split(' | ')
                themes=[t for t,_,__,ids in THEMES if any(key.startswith(prefix) for prefix in ids.split())]
                direct='Shared expenses and settlement' in tags and not any(key.startswith(x) for x in EXCLUDE)
                rows.append(dict(id=key,source=src,text=body,tags=tags,themes=themes,direct=direct,
                    rating=None if reddit else int(r['rating']),votes=None if reddit else int(r['helpful_votes'] or 0),
                    match=clean(r.get('matched_text','')),group=r.get('group_context',''),outcome=r.get('reported_outcome',''),
                    conclusion=r.get('research_conclusion',''),kind=r.get('evidence_type','Store review'),
                    url=r.get('source_url') or ('https://play.google.com/store/apps/details?id=com.google.android.apps.nbu.paisa.user&gl=IN&reviewId='+key if src=='Play Store' else 'https://apps.apple.com/in/app/id1193357041?see-all=reviews')))
    assert len({(r['source'],r['id']) for r in rows})==len(rows)
    for *_,ids in THEMES:
        for prefix in ids.split():
            assert sum(r['id'].startswith(prefix) and r['direct'] for r in rows)==1,prefix
    return rows
def save(name,var,obj):
    (OUT/name).write_text('window.'+var+'='+json.dumps(obj,ensure_ascii=False,separators=(',',':'))+';',encoding='utf-8')
if __name__=='__main__':
    rows=load()
    # Learn a latent semantic index from source text only. Labels and analyst conclusions are excluded.
    texts=[r['text']+' '+r['outcome'] for r in rows]
    vectorizer=TfidfVectorizer(token_pattern=r'(?u)\b[a-z]{2,}\b',stop_words='english',min_df=2,max_features=6000,sublinear_tf=True)
    x=vectorizer.fit_transform(texts)
    svd=TruncatedSVD(n_components=72,random_state=17,n_iter=8)
    documents=normalize(svd.fit_transform(x))
    save('data.js','RESEARCH',dict(rows=rows,themes=[dict(id=t,title=n,desc=d) for t,n,d,_ in THEMES]))
    import base64
    def pack(a):return base64.b64encode(np.rint(np.clip(a,-1,1)*127).astype(np.int8).tobytes()).decode('ascii')
    # Scale each latent dimension before quantization to preserve small term weights.
    weights=svd.components_.T
    scale=np.max(np.abs(weights),axis=0)
    save('index-data.js','SEARCH_INDEX',dict(vocab=vectorizer.get_feature_names_out().tolist(),idf=vectorizer.idf_.round(4).tolist(),
        dimensions=72,terms=pack(weights/scale),scale=scale.tolist(),docs=pack(documents)))
    print(len(rows),'records;',sum(r['direct'] for r in rows),'in scope')
