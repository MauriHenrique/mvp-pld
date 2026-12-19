
## API - Cotação Eletrônica

API desenvolvida em Python para gerenciar cotações de operações de câmbio.


Este projeto foi desenvolvido como parte de um trabalho da pós-graduação.

### Tecnologias

- Python
- Flask
- Flask-OpenAPI3
- Flask-SQLAlchemy / SQLAlchemy
- Flask-CORS
- Pydantic
- SQLite
- Requests



#### Clientes

- Cadastrar clientes
- Listar clientes
- Pesquisar clientes pelo nome
- Editar clientes
- Excluir clientes

#### Bancos

- Cadastrar bancos
- Listar bancos
- Editar bancos
- Excluir bancos

#### Moedas

- Cadastrar moedas
- Listar moedas
- Excluir moedas

#### Cotações

- Cadastrar cotações
- Listar cotações
- Consultar a taxa de câmbio
- Aceitar cotações
- Cancelar cotações
- Excluir cotações
- Controlar a validade das cotações

As cotações podem apresentar os seguintes status:

- ATIVA
- ACEITA
- CANCELADA
- EXPIRADA (baseada no tempo, validade de 10min)

#### Análise PLD (MVP 2)

- Classificar uma remessa como **normal** ou **suspeita** de lavagem de dinheiro
- O modelo é uma **Árvore de Classificação** treinada no notebook `MachineLearning/notebooks/02_treino_modelos.ipynb` e exportada como pipeline (pré-processamento + modelo) em `MachineLearning/pipelines/modelo_pld.pkl`
- O pipeline é carregado com `joblib.load` uma única vez, quando a API sobe (`ml/classificador_pld.py`). Depois de trocar o `.pkl`, reinicie a API
- O valor enviado ao modelo é o valor em reais da operação convertido para libra com uma taxa **fixa e aproximada** (`TAXA_BRL_PARA_GBP`), para não depender de API externa na hora da análise
- A cotação guarda dois dados usados pelo modelo: o país do banco no exterior e o tipo de pagamento
- O modelo foi treinado com o dataset SAML-D (base do Reino Unido). Por isso o back-end trata o Brasil como "UK" e o real como "UK pounds" (país e moeda locais)
- Moedas aceitas na análise: USD, EUR, JPY, CHF, AED, MAD, MXN, TRY, NGN, INR, PKR e ALL. GBP não é aceita, pois no modelo a libra representa a moeda local

### Estrutura do projeto

```text
api/
├── database/              banco SQLite (criado na primeira execução)
├── log/
├── MachineLearning/
│   ├── notebooks/         exploração, treino e scripts das amostras
│   ├── pipelines/         modelo_pld.pkl
│   └── data/              dados_teste_pld.csv (usado no PyTest)
├── ml/                    classificador_pld.py e avaliador.py
├── model/
├── routes/
├── schemas/
├── app.py                 também serve o front-end (pasta ../front)
├── logger.py
├── conftest.py
├── test_api.py
├── test_modelos.py
├── requirements.txt
└── README.md
```

### Requisitos

- Python 3.14
- pip

### Instalação

#### 1. Baixar o projeto

Clone o repositório do GitHub ou baixe os arquivos para o computador.

#### 2. Criar o ambiente virtual

Abra o terminal na pasta `api` e execute:

```powershell
cd api
python -m venv mvp
```

#### 3. Ativar o ambiente virtual

No Windows:

```powershell
.\mvp\Scripts\Activate.ps1
ou 
deactivate  (para desativar)
```

#### 4. Instalar as dependências

Com o ambiente ativado, ainda na pasta `api`, instale as bibliotecas:

```powershell
pip install -r requirements.txt
```

Recria o banco quando apagado (para testes):

```powershell
python -c "import model"
```

#### Executar a API

Com o ambiente virtual ativado e o terminal na pasta `api`, execute:

```powershell
flask run --host 127.0.0.1 --port 5000
```

Abra http://127.0.0.1:5000 no navegador: a API redireciona para o front-end.

####  Swagger

A documentação interativa da API pode ser acessada em:

http://127.0.0.1:5000/openapi/swagger

O Swagger permite consultar as rotas, visualizar os parâmetros e testar as requisições.

#### Banco de dados

O projeto utiliza SQLite.

O banco de dados fica na pasta:

```text
database/db.sqlite3
```

As tabelas são criadas automaticamente pelo SQLAlchemy quando o projeto é inicializado, caso ainda não existam.

Na primeira vez que o banco é criado, ele já recebe dados de exemplo: moedas aceitas pelo modelo de PLD, bancos e clientes fictícios e **10 cotações de exemplo** (9 aceitas, prontas para a Análise PLD, e 1 cancelada). Esses dados ficam em `model/dados_iniciais.py`. Para recomeçar do zero, basta apagar o arquivo `database/db.sqlite3`.

### Testes automatizados (PyTest)

Com o ambiente ativado, na pasta `api`:

```powershell
pytest -v
```

- `test_modelos.py`: o modelo precisa atingir **recall ≥ 0,55** e **F1 ≥ 0,42** da classe lavagem no conjunto de teste. Se um modelo pior substituir o `.pkl`, o teste falha.
- `test_modelos.py` também confirma que um modelo ruim é barrado: o modelo "preguiçoso" que chuta sempre "normal" tem ~80% de acurácia, mas recall zero, e fica abaixo dos limites.
- `test_api.py`: testa as rotas, o fluxo cadastrar → aceitar → analisar e o resultado das cotações de exemplo, num banco temporário.

### Rotas

#### Clientes

| Método | Rota |
|---     |---|
| POST   | /cadastrar_cliente |
| GET    | /buscar_clientes |
| GET    | /buscar_cliente |
| PUT    | /editar_cliente |
| DELETE | /deletar_cliente |

#### Bancos

| Método | Rota |
|---     |---|
| POST   | /cadastrar_banco |
| GET    | /buscar_bancos |
| PUT    | /editar_banco |
| DELETE | /deletar_banco |

#### Moedas

| Método | Rota |
|---     |---|
| POST   | /cadastrar_moeda |
| GET    | /buscar_moedas |
| DELETE | /deletar_moeda |

#### Cotações

| Método | Rota |
|---     |---|
| POST   | /cadastrar_cotacao |
| GET    | /buscar_cotacoes |
| GET    | /buscar_taxa |
| PUT    |  /aceitar_cotacao |
| PUT    | /cancelar_cotacao |
| DELETE | /deletar_cotacao |

#### Análise PLD

| Método | Rota |
|---     |---|
| POST   | /analisar_remessa |

Os parâmetros e os formatos das requisições estão documentados no Swagger.

### ** ATENÇÃO **

#### Consulta de taxas externa

A consulta da taxa de referencia utiliza uma API pública externa (Frankfurter) para obter a cotação de uma moeda em relação ao real (R$).

Ela é feita por uma conexão HTTPS. O parâmetro `verify=False` desativa a validação do certificado SSL, caso haja problema na conexão (por exemplo, atrás de um proxy corporativo). Em produção, o ideal é manter a validação ativa.

***routes\cotacao.py***

    #response = requests.get(url, timeout=10)
    response = requests.get(url, timeout=10, verify=False)

Obs.: essa consulta é opcional, podendo ser inserida manualmente.

