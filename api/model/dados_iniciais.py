"""Dados iniciais (carga inicial) do banco de dados.

Quando o banco é criado do zero, ele já recebe algumas moedas, bancos,
clientes e cotações de exemplo, para não ser preciso cadastrar tudo
manualmente a cada teste. As cotações de exemplo já vêm ACEITAS, então
aparecem direto na tela Análise PLD, prontas para o botão "Analisar".
A carga só acontece se ainda não existir nenhuma moeda cadastrada, então
ela roda apenas na primeira vez.
"""

from model.banco import Banco
from model.cliente import Cliente
from model.moeda import Moeda
from model.cotacao import Cotacao
from datetime import datetime, timedelta

from logger import logger


# Somente moedas aceitas pelo modelo de PLD (dataset SAML-D)
MOEDAS = [
    ("USD", "Dólar americano"),
    ("EUR", "Euro"),
    ("JPY", "Iene japonês"),
    ("CHF", "Franco suíço"),
    ("MXN", "Peso mexicano"),
    ("AED", "Dirham dos Emirados"),
    ("TRY", "Lira turca"),
    ("INR", "Rúpia indiana")
]

BANCOS = [
    "BANCO DO BRASIL",
    "BANCO ITAU UNIBANCO",
    "BANCO BRADESCO",
    "BANCO SANTANDER"
]

# Clientes fictícios (dados de exemplo, não são empresas reais)
CLIENTES = [
    ("EMPRESA EXEMPLO LTDA", "12345678000199"),
    ("IMPORTADORA MODELO SA", "98765432000155")
]


# Cotações de exemplo para demonstrar a Análise PLD.
# (moeda, cliente, banco, operação, valor ME, taxa referência, taxa oferecida,
#  país do banco no exterior, tipo de pagamento, status, resultado esperado)
# O resultado esperado é o que o modelo atual devolve; serve de roteiro para
# a demonstração e é conferido no test_api.py.
COTACOES = [
    ("USD", 0, 0, "COMPRA", 50000.00, 5.4231, 5.4500, "USA", "Cross-border", "ACEITA", "normal"),
    ("USD", 0, 1, "COMPRA", 80000.00, 5.4231, 5.4500, "USA", "Cross-border", "ACEITA", "suspeita"),
    ("USD", 1, 2, "COMPRA", 5000.00, 5.4231, 5.4500, "Japan", "ACH", "ACEITA", "suspeita"),
    ("USD", 1, 3, "VENDA", 49000.00, 5.4231, 5.4000, "UAE", "Cross-border", "ACEITA", "normal"),
    ("EUR", 0, 0, "COMPRA", 20000.00, 6.2810, 6.3000, "Germany", "Cross-border", "ACEITA", "normal"),
    ("USD", 1, 1, "VENDA", 30000.00, 5.4231, 5.4000, "Nigeria", "Cash Deposit", "ACEITA", "suspeita"),
    ("CHF", 0, 2, "COMPRA", 15000.00, 6.6850, 6.7000, "Switzerland", "Cross-border", "ACEITA", "normal"),
    ("EUR", 1, 3, "VENDA", 120000.00, 6.2810, 6.2500, "France", "Cross-border", "ACEITA", "suspeita"),
    ("AED", 0, 0, "COMPRA", 40000.00, 1.4760, 1.4800, "UAE", "Cross-border", "ACEITA", "normal"),
    ("USD", 0, 1, "COMPRA", 25000.00, 5.4231, 5.4500, "Mexico", "Cross-border", "CANCELADA", None),
]

# Data fixa das cotações de exemplo (hora e mês também entram no modelo; com
# data fixa, os exemplos dão sempre o mesmo resultado na demonstração).
DATA_EXEMPLOS = datetime(2026, 12, 1, 10, 0)


def criar_cotacoes_exemplo(session, moedas, clientes, bancos):
    """Cria as cotações de exemplo a partir da lista COTACOES."""

    for i, (simbolo, i_cliente, i_banco, operacao, valor_me, taxa_ref, taxa_of,
            pais, pagamento, status, _) in enumerate(COTACOES, start=1):

        data = DATA_EXEMPLOS + timedelta(minutes=5 * i)

        cotacao = Cotacao(
            codigo=f"RL-EXEMPLO-{i:02d}",
            id_cliente=clientes[i_cliente].id,
            id_banco=bancos[i_banco].id,
            id_moeda=moedas[simbolo].id,
            tipo_operacao=operacao,
            valor_me=valor_me,
            taxa_referencia=taxa_ref,
            taxa_oferecida=taxa_of,
            spread=round((taxa_of - taxa_ref) / taxa_ref * 100, 4),
            valor_mn=round(valor_me * taxa_of, 2),
            pais_exterior=pais,
            tipo_pagamento=pagamento,
            data_expiracao=data + timedelta(minutes=10)
        )

        cotacao.data_criacao = data
        cotacao.status = status
        cotacao.data_status = data + timedelta(minutes=2)

        session.add(cotacao)


def carregar_dados_iniciais(session_factory):
    """Insere os dados iniciais se o banco ainda estiver vazio."""

    session = session_factory()

    try:
        if session.query(Moeda).first():
            return

        moedas = {simbolo: Moeda(simbolo=simbolo, descricao=descricao) for simbolo, descricao in MOEDAS}
        bancos = [Banco(nome=nome) for nome in BANCOS]
        clientes = [Cliente(nome=nome, documento=documento) for nome, documento in CLIENTES]

        session.add_all(list(moedas.values()) + bancos + clientes)

        # flush grava as moedas, bancos e clientes e gera os ids usados nas cotações
        session.flush()

        criar_cotacoes_exemplo(session, moedas, clientes, bancos)

        session.commit()

        logger.info("Dados iniciais carregados no banco de dados")

    except Exception as e:
        session.rollback()

        logger.error(f"Não foi possível carregar os dados iniciais. Erro: {str(e)}")

    finally:
        session.close()
