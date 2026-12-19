from pydantic import BaseModel


# Valores aceitos pelo modelo: são os mesmos que existem no dataset SAML-D.
TIPOS_PAGAMENTO = [
    "Cross-border",
    "ACH",
    "Cheque",
    "Credit card",
    "Debit card",
    "Cash Deposit",
    "Cash Withdrawal"
]

# O Reino Unido (UK) fica de fora: no modelo ele representa o país local,
# que no nosso caso é o Brasil (ver ml/classificador_pld.py).
PAISES_EXTERIOR = [
    "USA", "UAE", "Albania", "Austria", "France", "Germany",
    "India", "Italy", "Japan", "Mexico", "Morocco", "Netherlands",
    "Nigeria", "Pakistan", "Spain", "Switzerland", "Turkey"
]


class RemessaAnaliseViewSchema(BaseModel):
    """Define como o resultado da análise PLD será retornado."""

    id: int = 1
    codigo: str = "RL-20261129-120000"
    resultado: str = "normal"
