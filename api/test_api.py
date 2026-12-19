"""Testes automatizados das rotas da API.

Usam o cliente de testes do Flask e um banco temporário (ver conftest.py).

Para rodar (dentro da pasta api):  pytest -v test_api.py
"""

import pytest

from app import app


@pytest.fixture
def client():
    """Cliente de teste da aplicação Flask."""
    app.config["TESTING"] = True
    with app.test_client() as client:
        yield client


@pytest.fixture
def remessa():
    """Dados de uma cotação de exemplo (enviados como formulário, igual ao front)."""
    return {
        "id_cliente": 1,
        "id_moeda": 1,
        "id_banco": 1,
        "tipo_operacao": "COMPRA",
        "valor_me": 10000.00,
        "taxa_referencia": 5.40,
        "taxa_oferecida": 5.45,
        "validade": 10,
        "pais_exterior": "USA",
        "tipo_pagamento": "Cross-border"
    }


def cadastrar_e_aceitar(client, dados):
    """Cadastra uma cotação, aceita e devolve o id (vira uma remessa)."""
    resposta = client.post("/cadastrar_cotacao", data=dados)
    assert resposta.status_code == 200
    id_cotacao = resposta.get_json()["id"]

    resposta = client.put(f"/aceitar_cotacao?id={id_cotacao}")
    assert resposta.status_code == 200
    assert resposta.get_json()["status"] == "ACEITA"

    return id_cotacao


def test_home_redireciona_para_o_front(client):
    resposta = client.get("/")
    assert resposta.status_code == 302
    assert "/front/index.html" in resposta.location


def test_front_e_servido_pela_api(client):
    resposta = client.get("/front/index.html")
    assert resposta.status_code == 200


def test_docs_redireciona_para_openapi(client):
    resposta = client.get("/docs")
    assert resposta.status_code == 302
    assert "/openapi" in resposta.location


def test_dados_iniciais_carregados(client):
    """O banco já nasce com moedas, bancos e clientes para facilitar o teste."""
    assert len(client.get("/buscar_moedas").get_json()["moedas"]) > 0
    assert len(client.get("/buscar_bancos").get_json()["bancos"]) > 0
    assert len(client.get("/buscar_clientes").get_json()["clientes"]) > 0


def test_cotacoes_de_exemplo(client):
    """As remessas de exemplo vêm aceitas e o modelo dá o resultado esperado."""
    from model.dados_iniciais import COTACOES

    cotacoes = {c["codigo"]: c for c in client.get("/buscar_cotacoes").get_json()["cotacoes"]}

    for i, exemplo in enumerate(COTACOES, start=1):
        cotacao = cotacoes[f"RL-EXEMPLO-{i:02d}"]
        status, esperado = exemplo[9], exemplo[10]
        assert cotacao["status"] == status

        if status == "ACEITA":
            resposta = client.post(f"/analisar_remessa?id={cotacao['id']}")
            assert resposta.status_code == 200
            assert resposta.get_json()["resultado"] == esperado


def test_cadastrar_cotacao(client, remessa):
    resposta = client.post("/cadastrar_cotacao", data=remessa)
    assert resposta.status_code == 200

    dados = resposta.get_json()
    assert dados["status"] == "ATIVA"
    assert dados["valor_me"] == remessa["valor_me"]
    assert dados["valor_mn"] == pytest.approx(remessa["valor_me"] * remessa["taxa_oferecida"])


def test_cadastrar_cotacao_com_pais_invalido(client, remessa):
    remessa["pais_exterior"] = "Atlantida"
    resposta = client.post("/cadastrar_cotacao", data=remessa)
    assert resposta.status_code == 422


def test_analisar_remessa(client, remessa):
    """Fluxo completo: cadastra, aceita e o modelo classifica a remessa."""
    id_cotacao = cadastrar_e_aceitar(client, remessa)

    resposta = client.post(f"/analisar_remessa?id={id_cotacao}")
    assert resposta.status_code == 200

    dados = resposta.get_json()
    assert dados["id"] == id_cotacao
    assert dados["resultado"] in ("normal", "suspeita")


def test_analisar_remessa_inexistente(client):
    resposta = client.post("/analisar_remessa?id=999999")
    assert resposta.status_code == 404
