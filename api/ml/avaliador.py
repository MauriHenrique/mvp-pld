"""Carga dos dados de teste e cálculo das métricas do modelo de PLD.

Usado pelo teste automatizado (test_modelos.py) para conferir se o modelo
continua atingindo o desempenho mínimo antes de ser implantado.
"""

import os

import pandas as pd
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score

from ml.classificador_pld import PASTA_API


CAMINHO_DADOS_TESTE = os.path.join(PASTA_API, "MachineLearning", "data", "dados_teste_pld.csv")
ALVO = "Is_laundering"


class Carregador:
    """Lê o CSV de teste exportado pelo notebook."""

    def carregar_dados(self, caminho=CAMINHO_DADOS_TESTE):
        """Retorna (X, y): entradas do modelo e resposta esperada."""

        dados = pd.read_csv(caminho)
        y = dados.pop(ALVO)
        return dados, y


class Avaliador:
    """Faz a predição e calcula as métricas da classe lavagem (1)."""

    def avaliar(self, modelo, X, y):
        previsto = modelo.predict(X)

        return {
            "acuracia": accuracy_score(y, previsto),
            "recall": recall_score(y, previsto),
            "precisao": precision_score(y, previsto, zero_division=0),
            "f1": f1_score(y, previsto, zero_division=0)
        }
