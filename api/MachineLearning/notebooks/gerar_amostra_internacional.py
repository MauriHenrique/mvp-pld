"""Gera a amostra INTERNACIONAL do SAML-D (rodar uma vez, local).

Uso (na pasta onde está o SAML-D.csv):  python gerar_amostra_internacional.py
Lê SAML-D.csv e grava saml_d_internacional.csv e resumo_internacional.txt.

Por que só internacionais?
O sistema do MVP faz remessas de câmbio: toda operação tem moeda estrangeira
e banco em outro país. No SAML-D, quase todas as transações normais são
domésticas (libra, dentro do Reino Unido). Um modelo treinado com a base toda
aprende só "é internacional -> suspeita" e marca toda remessa do sistema.
Treinando só com as internacionais, o modelo aprende a separar lavagem de
remessa normal dentro do mesmo tipo de operação que o sistema faz.

Recorte: moeda paga diferente da recebida OU banco de origem em país diferente
do banco de destino. Mantém todas as lavagens desse recorte e sorteia normais
até a lavagem ser ~20% da amostra (mesma receita do gerar_amostra.py).
"""
import pandas as pd

ORIGEM, DESTINO, RESUMO = "SAML-D.csv", "saml_d_internacional.csv", "resumo_internacional.txt"
PROPORCAO_LAVAGEM = 0.20
SEMENTE = 42

print("Lendo SAML-D.csv (leva 1 a 2 minutos)...")
df = pd.read_csv(ORIGEM)

troca_moeda = df["Payment_currency"] != df["Received_currency"]
outro_pais = df["Sender_bank_location"] != df["Receiver_bank_location"]
inter = df[troca_moeda | outro_pais]

# ---- resumo do recorte internacional ----
linhas = [f"Base completa: {len(df):,} transações | {df['Is_laundering'].sum():,} lavagens ({df['Is_laundering'].mean()*100:.3f}%)",
          f"Internacionais (moeda diferente OU outro país): {len(inter):,} transações | "
          f"{inter['Is_laundering'].sum():,} lavagens ({inter['Is_laundering'].mean()*100:.3f}%)",
          f"\nAmount por classe (internacionais):\n{inter.groupby('Is_laundering')['Amount'].describe().round(2).to_string()}"]
for c in ["Payment_type", "Received_currency", "Receiver_bank_location", "Laundering_type"]:
    t = inter.groupby(c)["Is_laundering"].agg(qtd="size", lavagens="sum", taxa_pct="mean")
    t["taxa_pct"] = (t["taxa_pct"] * 100).round(3)
    linhas.append(f"\n=== {c} ===\n{t.sort_values('taxa_pct', ascending=False).to_string()}")
open(RESUMO, "w", encoding="utf-8").write("\n".join(linhas))

# ---- amostra ----
lav = inter[inter["Is_laundering"] == 1]
n_normais = int(len(lav) * (1 - PROPORCAO_LAVAGEM) / PROPORCAO_LAVAGEM)
norm = inter[inter["Is_laundering"] == 0].sample(n=n_normais, random_state=SEMENTE)
amostra = pd.concat([lav, norm]).sample(frac=1, random_state=SEMENTE)
amostra.to_csv(DESTINO, index=False)
print(f"Pronto: {len(amostra)} linhas, {amostra['Is_laundering'].mean():.1%} lavagem -> {DESTINO}; resumo -> {RESUMO}")
