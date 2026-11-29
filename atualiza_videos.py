"""Le o canal Dutra pelo mundo e atualiza videos.json. Se a consulta falhar, mantem o arquivo."""
import json, re, sys, urllib.request, xml.etree.ElementTree as ET

CANAL = "UCMVg6G_ijy6MiJgpaKkRGNA"
FORA = set()  # ids de videos que nao devem aparecer no site
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}

try:
    antigos = json.load(open("videos.json", encoding="utf-8"))
except Exception:
    antigos = []

def consulta(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    return urllib.request.urlopen(req, timeout=30).read()

novos = []
try:
    raiz = ET.fromstring(consulta("https://www.youtube.com/feeds/videos.xml?channel_id=" + CANAL))
    for e in raiz.findall("a:entry", NS):
        vid = (e.findtext("yt:videoId", "", NS) or "").strip()
        if not re.fullmatch(r"[\w-]{6,20}", vid):
            continue
        link = e.find("a:link", NS)
        href = link.get("href", "") if link is not None else ""
        novos.append({
            "id": vid,
            "titulo": (e.findtext("a:title", "", NS) or "").strip()[:120],
            "data": (e.findtext("a:published", "", NS) or "")[:10],
            "curto": "/shorts/" in href,
        })
except Exception as erro:
    print("Consulta falhou, arquivo mantido:", erro)
    sys.exit(0)

juntos = {v["id"]: v for v in antigos if isinstance(v, dict) and v.get("id")}
for v in novos:
    juntos[v["id"]] = v
lista = sorted((v for v in juntos.values() if v["id"] not in FORA), key=lambda v: v.get("data", ""), reverse=True)
json.dump(lista, open("videos.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(lista), "videos no arquivo")
