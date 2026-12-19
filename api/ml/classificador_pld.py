"""Ponto único de acesso ao modelo de classificação PLD.

As rotas da API só conversam com este módulo (função classificar_remessa).
O modelo é o pipeline exportado pelo notebook de treino
(MachineLearning/notebooks/02_treino_modelos.ipynb): pré-processamento
(log, padronização e one-hot) + Árvore de Classificação, salvo com joblib.
"""

import os

import joblib
import pandas as pd


# Caminho do pipeline, relativo a este arquivo (funciona de qualquer pasta)
PASTA_API = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAMINHO_MODELO = os.path.join(PASTA_API, "MachineLearning", "pipelines", "modelo_pld.pkl")

CLASSES = {
    0: "normal",
    1: "suspeita"
}

# O SAML-D é uma base do Reino Unido: lá, "UK" e "UK pounds" significam o
# país e a moeda locais. No nosso sistema o local é o Brasil, então o
# Brasil vira "UK" e o real vira "UK pounds" antes de chamar o modelo.
PAIS_LOCAL = "UK"

# Código da moeda no sistema -> nome da moeda no SAML-D
MOEDAS_SAML_D = {
    "BRL": "UK pounds",
    "USD": "US dollar",
    "EUR": "Euro",
    "JPY": "Yen",
    "CHF": "Swiss franc",
    "AED": "Dirham",
    "MAD": "Moroccan dirham",
    "MXN": "Mexican Peso",
    "TRY": "Turkish lira",
    "NGN": "Naira",
    "INR": "Indian rupee",
    "PKR": "Pakistani rupee",
    "ALL": "Albanian lek"
}

MOEDA_NACIONAL = "BRL"

# O modelo foi treinado com valores na escala da libra esterlina (GBP).
# Para não depender de uma API externa na hora da análise, o valor em reais
# da operação (valor_mn) é convertido para GBP com uma taxa FIXA e
# aproximada. Para o modelo basta a ordem de grandeza do valor.
TAXA_BRL_PARA_GBP = 0.14  # 1 BRL ~ 0,14 GBP (aproximado, estático)

# Ordem das colunas usada no treino
COLUNAS_MODELO = [
    "Amount", "hora",
    "Payment_currency", "Received_currency",
    "Sender_bank_location", "Receiver_bank_location",
    "Payment_type", "mes"
]


class MoedaNaoSuportadaError(ValueError):
    """A moeda da cotação não existe no dataset usado pelo modelo."""


def carregar_modelo(caminho=CAMINHO_MODELO):
    """Carrega o pipeline treinado.

    Atenção: o arquivo foi salvo com joblib, então deve ser lido com
    joblib.load (e com a mesma versão do scikit-learn do requirements.txt).
    Só carregue arquivos .pkl de origem confiável: o formato pickle pode
    executar código ao ser aberto.
    """

    return joblib.load(caminho)


# O modelo é carregado uma única vez, quando a API sobe (modelo embarcado).
modelo = carregar_modelo()


def converter_moeda(simbolo):
    """Converte o código da moeda (ex.: USD) para o nome usado no SAML-D."""

    if simbolo not in MOEDAS_SAML_D:
        raise MoedaNaoSuportadaError(
            f"A moeda {simbolo} não é aceita pelo modelo de PLD."
        )

    return MOEDAS_SAML_D[simbolo]


def preparar_entrada(cotacao):
    """Monta a remessa com as colunas do SAML-D a partir de uma cotação.

    Na COMPRA o cliente paga em reais e envia a moeda estrangeira para o
    exterior. Na VENDA ele recebe do exterior em moeda estrangeira e fica
    com reais. A hora e o mês vêm da data de criação da cotação.
    """

    moeda_estrangeira = converter_moeda(cotacao.moeda.simbolo)
    moeda_nacional = converter_moeda(MOEDA_NACIONAL)

    if cotacao.tipo_operacao == "COMPRA":
        moeda_paga, moeda_recebida = moeda_nacional, moeda_estrangeira
        pais_remetente, pais_destinatario = PAIS_LOCAL, cotacao.pais_exterior
    else:
        moeda_paga, moeda_recebida = moeda_estrangeira, moeda_nacional
        pais_remetente, pais_destinatario = cotacao.pais_exterior, PAIS_LOCAL

    entrada = pd.DataFrame([{
        "Amount": float(cotacao.valor_mn) * TAXA_BRL_PARA_GBP,
        "hora": cotacao.data_criacao.hour,
        "Payment_currency": moeda_paga,
        "Received_currency": moeda_recebida,
        "Sender_bank_location": pais_remetente,
        "Receiver_bank_location": pais_destinatario,
        "Payment_type": cotacao.tipo_pagamento,
        "mes": cotacao.data_criacao.month
    }])

    return entrada[COLUNAS_MODELO]


def classificar_remessa(cotacao):
    """Retorna "normal" ou "suspeita" para uma cotação aceita."""

    entrada = preparar_entrada(cotacao)

    classe = modelo.predict(entrada)[0]

    return CLASSES[int(classe)]
