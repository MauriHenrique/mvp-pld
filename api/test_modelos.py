"""Teste automatizado do modelo de PLD.

Garante que o pipeline exportado (modelo_pld.pkl) continua atingindo o
desempenho mínimo no conjunto de teste antes de ser implantado. Se alguém
trocar o .pkl por um modelo pior, o teste falha.

Para rodar (dentro da pasta api):  pytest -v test_modelos.py

Por que recall e F1, e não acurácia?
Lavagem é a classe rara. Um modelo que responde sempre "normal" teria 80% de
acurácia nesta base (e 99,7% nas remessas internacionais reais) sem pegar nenhuma lavagem. Por
isso os limites usam o recall (quantas lavagens o modelo pega) e o F1
(equilíbrio entre pegar lavagem e não gerar alarme falso demais).
"""

from sklearn.dummy import DummyClassifier

from ml import carregar_modelo, Carregador, Avaliador


# Desempenho mínimo aceito (o modelo atual tem recall 0,597 e F1 0,473 no teste)
RECALL_MINIMO = 0.55
F1_MINIMO = 0.42

carregador = Carregador()
avaliador = Avaliador()

X, y = carregador.carregar_dados()


def test_modelo_pld_recall_e_f1():
    """O pipeline exportado precisa atingir o recall e o F1 mínimos."""

    modelo = carregar_modelo()

    metricas = avaliador.avaliar(modelo, X, y)

    assert metricas["recall"] >= RECALL_MINIMO
    assert metricas["f1"] >= F1_MINIMO


def test_modelo_ruim_e_barrado_pelos_limites():
    """Um modelo que não atinge o desempenho mínimo é barrado.

    O "modelo preguiçoso" (linha de base do notebook) responde sempre
    "normal". Ele tem ~80% de acurácia, mas não pega nenhuma lavagem.
    Este teste confirma que os limites de recall e F1 reprovam esse modelo,
    ou seja, um modelo assim nunca passaria no teste acima e não seria
    implantado.
    """

    preguicoso = DummyClassifier(strategy="most_frequent").fit(X, y)

    metricas = avaliador.avaliar(preguicoso, X, y)

    print(f"\nModelo preguiçoso: acurácia {metricas['acuracia']:.1%} | "
          f"recall {metricas['recall']:.1%} | F1 {metricas['f1']:.1%}")

    assert metricas["acuracia"] >= 0.75          # acurácia "boa", que engana...
    assert metricas["recall"] < RECALL_MINIMO    # ...mas não pega lavagem: reprovado
    assert metricas["f1"] < F1_MINIMO


def test_modelo_pld_responde_so_zero_ou_um():
    """A saída do modelo deve ser sempre 0 (normal) ou 1 (suspeita)."""

    modelo = carregar_modelo()

    previsoes = set(modelo.predict(X.head(500)))

    assert previsoes <= {0, 1}
