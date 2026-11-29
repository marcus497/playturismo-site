# Le a planilha de destinos (CSV publicado) e grava roteiro/destinos.json.
# Se algo der errado, sai sem mexer no arquivo: o site continua com a versao anterior.
import csv, io, json, os, re, sys, time, unicodedata, urllib.parse, urllib.request

BASE = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(BASE, "roteiro", "destinos.json")
FOTOS = os.path.join(BASE, "roteiro", "fotos")
CORES = ["#128C4B", "#02376B", "#B45309", "#7A3EA8", "#0E7C86", "#B42318", "#8A2C6B", "#5B6B00"]
DIAS = {"dom": 0, "seg": 1, "ter": 2, "qua": 3, "qui": 4, "sex": 5, "sab": 6}

def sem_acento(t):
    return "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn")

def chave(t):
    return re.sub(r"[^a-z0-9]+", "-", sem_acento(t.strip().lower())).strip("-")

def numero(t):
    try:
        return float(str(t).replace(",", ".").strip())
    except ValueError:
        return None

def baixa(url):
    req = urllib.request.Request(url, headers={"User-Agent": "playturismo-site roteiro"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read().decode("utf-8-sig")

def geocodifica(busca):
    url = "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + urllib.parse.quote(busca)
    try:
        dados = json.loads(baixa(url))
        time.sleep(1.2)
        if dados:
            return float(dados[0]["lat"]), float(dados[0]["lon"])
    except Exception as e:
        print("geocodificacao falhou:", busca, e)
    return None

def main():
    arq = os.path.join(BASE, "roteiro", "planilha.txt")
    endereco = open(arq, encoding="utf-8").read().strip() if os.path.exists(arq) else ""
    if not endereco:
        print("planilha.txt vazio: nada a fazer"); return
    try:
        texto = baixa(endereco)
    except Exception as e:
        print("nao consegui ler a planilha:", e); return
    if "<html" in texto[:300].lower():
        print("a planilha nao esta publica: veio pagina em vez de tabela"); return
    antigo = {}
    try:
        for d in json.load(open(SAIDA, encoding="utf-8"))["destinos"]:
            for l in d["lugares"]:
                antigo[(chave(d["nome"]), chave(l["nome"]))] = (l["lat"], l["lon"])
    except Exception:
        pass
    destinos, ordem = {}, []
    for linha in csv.DictReader(io.StringIO(texto)):
        linha = {(k or "").strip().lower(): (v or "").strip() for k, v in linha.items()}
        nome_d, nome_l = linha.get("destino", ""), linha.get("lugar", "")
        horas = numero(linha.get("horas", ""))
        if not nome_d or not nome_l or not horas:
            continue
        cd = chave(nome_d)
        if cd not in destinos:
            destinos[cd] = {"id": cd, "nome": nome_d, "sub": linha.get("descricao_destino", ""),
                            "sigla": (linha.get("sigla") or sem_acento(nome_d)[:2]).upper()[:3],
                            "cor": linha.get("cor") or CORES[len(ordem) % len(CORES)], "lugares": []}
            ordem.append(cd)
        d = destinos[cd]
        if not d["sub"] and linha.get("descricao_destino"):
            d["sub"] = linha["descricao_destino"]
        lat, lon = numero(linha.get("latitude", "")), numero(linha.get("longitude", ""))
        gps = linha.get("busca_gps", "")
        if lat is None or lon is None:
            if (cd, chave(nome_l)) in antigo:
                lat, lon = antigo[(cd, chave(nome_l))]
            else:
                achado = geocodifica(gps or (nome_l + ", " + nome_d))
                if not achado:
                    print("sem coordenada, fica de fora:", nome_d, "/", nome_l); continue
                lat, lon = achado
        fecha = sorted({DIAS[p] for p in re.findall(r"[a-z]+", sem_acento(linha.get("fecha", "").lower())) if p[:3] in DIAS for p in [p[:3]]})
        foto = chave(linha.get("foto", "").replace(".jpg", "")) or None
        if foto and not os.path.exists(os.path.join(FOTOS, foto + ".jpg")):
            print("foto nao encontrada na pasta, cartao fica sem imagem:", foto); foto = None
        d["lugares"].append({"nome": nome_l, "tipo": linha.get("tipo") or "Passeio", "horas": horas,
                             "lat": round(lat, 5), "lon": round(lon, 5), "descricao": linha.get("descricao", ""),
                             "fecha": fecha, "gps": gps, "foto": foto, "credito": linha.get("credito", "") if foto else ""})
    lista = [destinos[c] for c in ordem if len(destinos[c]["lugares"]) >= 3]
    if not lista:
        print("nenhum destino valido na planilha: mantenho o arquivo atual"); return
    novo = {"atualizado": time.strftime("%Y-%m-%d"), "destinos": lista}
    try:
        atual = json.load(open(SAIDA, encoding="utf-8"))
        if atual.get("destinos") == lista:
            print("sem mudancas"); return
    except Exception:
        pass
    json.dump(novo, open(SAIDA, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("gravado:", ", ".join(f'{d["nome"]} ({len(d["lugares"])})' for d in lista))

if __name__ == "__main__":
    main()
