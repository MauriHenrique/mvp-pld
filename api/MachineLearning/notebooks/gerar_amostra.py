"""Gera a amostra estratificada do SAML-D e um resumo da base completa (rodar uma vez, local).

Uso (na pasta MVP_2):  python gerar_amostra.py
Lê SAML-D.csv, grava saml_d_amostra.csv e resumo_base_completa.txt.
Mantém todas as lavagens e sorteia normais até a lavagem ser ~20% da amostra.
"""
import pandas as pd

ORIGEM, DESTINO, RESUMO = "SAML-D.csv", "saml_d_amostra.csv", "resumo_base_completa.txt"
PROPORCAO_LAVAGEM = 0.20
SEMENTE = 42

print("Lendo SAML-D.csv (leva 1 a 2 minutos)...")
df = pd.read_csv(ORIGEM)

# ---- resumo da base completa ----
linhas = [f"Linhas: {len(df):,}   Colunas: {df.shape[1]}",
          f"Período: {df['Date'].min()} a {df['Date'].max()}",
          f"Nulos por coluna:\n{df.isna().sum().to_string()}",
          f"\nLavagem (contagem):\n{df['Is_laundering'].value_counts().to_string()}",
          f"Lavagem (%): {df['Is_laundering'].mean()*100:.3f}%",
          f"\nAmount por classe:\n{df.groupby('Is_laundering')['Amount'].describe().round(2).to_string()}"]
df["troca_moeda"] = df["Payment_currency"] != df["Received_currency"]
df["outro_pais"] = df["Sender_bank_location"] != df["Receiver_bank_location"]
for c in ["Payment_type", "Payment_currency", "Received_currency",
          "Sender_bank_location", "Receiver_bank_location", "troca_moeda", "outro_pais"]:
    t = df.groupby(c)["Is_laundering"].agg(qtd="size", lavagens="sum", taxa_pct="mean")
    t["taxa_pct"] = (t["taxa_pct"] * 100).round(3)
    linhas.append(f"\n=== {c} ===\n{t.sort_values('taxa_pct', ascending=False).to_string()}")
open(RESUMO, "w", encoding="utf-8").write("\n".join(linhas))
df = df.drop(columns=["troca_moeda", "outro_pais"])

# ---- amostra ----
lav = df[df["Is_laundering"] == 1]
n_normais = int(len(lav) * (1 - PROPORCAO_LAVAGEM) / PROPORCAO_LAVAGEM)
norm = df[df["Is_laundering"] == 0].sample(n=n_normais, random_state=SEMENTE)
amostra = pd.concat([lav, norm]).sample(frac=1, random_state=SEMENTE)
amostra.to_csv(DESTINO, index=False)
print(f"Pronto: {len(amostra)} linhas, {amostra['Is_laundering'].mean():.1%} lavagem -> {DESTINO}; resumo -> {RESUMO}")
