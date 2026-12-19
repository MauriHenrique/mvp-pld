# MVP 2 · Cotação de Câmbio + Análise PLD com Machine Learning

Pós-graduação em Engenharia de Software (PUC-Rio) · Sprint de Qualidade de Software, Segurança e Sistemas Inteligentes.

O sistema de cotação de câmbio do MVP 1 ganhou a tela de **análise de PLD**. Depois que uma remessa é fechada (cotação aceita), um modelo de Machine Learning a classifica como **normal** ou **suspeita** para o compliance revisar.

## Atendimento aos requisitos do MVP

| # | Requisito | Onde está |
|---|---|---|
| 1 | Dataset de classificação diferente dos vistos na disciplina | **SAML-D** (Kaggle, prevenção à lavagem de dinheiro), só transações internacionais. Amostra carregada por URL do repositório [saml_d_amostra](https://github.com/MauriHenrique/saml_d_amostra) |
| 2 | Treino com holdout, normalização e padronização, KNN, Árvore, Naive Bayes e SVM, otimização, comparação e exportação (com cross-validation e pipelines) | Notebook, etapas 3 a 9 (holdout estratificado, `StandardScaler`/`MinMaxScaler` em pipeline, os 4 algoritmos com `StratifiedKFold`, `GridSearchCV`, avaliação no teste e export com `joblib`) |
| 3 | Notebook no Colab como relatório, em Python com Scikit-Learn | [Notebook no Colab](https://colab.research.google.com/drive/1Wl-IXkaSa1YePOtlM58iYRZX7MzJtpBs?usp=sharing) · cópia em `api/MachineLearning/notebooks/02_treino_modelos.ipynb` |
| 4 | Aplicação full stack com o modelo embarcado no back-end, entrada de novos dados no front e exibição da predição | Back: `api/ml/classificador_pld.py` carrega `modelo_pld.pkl`. Front: cadastro da remessa na tela **Cotações** e resultado (normal/suspeita) na tela **Análise PLD** |
| 5 | Teste com PyTest, métricas e thresholds que evitam implantar um modelo ruim | `api/test_modelos.py`: recall ≥ 0,55 e F1 ≥ 0,42 da classe lavagem; um modelo ruim (que chuta sempre "normal") é reprovado. Ver [Testes automatizados](#testes-automatizados) |
| 6 | Reflexão sobre Desenvolvimento de Software Seguro (anonimização) | Seção [Reflexão - Segurança e anonimização](#reflexão---segurança-e-anonimização) |

## Estrutura

```
mvp-pld/
├── api/                          Back-end (Flask) — também serve o front
│   ├── app.py
│   ├── ml/                       Uso do modelo pela API
│   │   ├── classificador_pld.py  carrega o pipeline e classifica a remessa
│   │   └── avaliador.py          métricas usadas no teste automatizado
│   ├── MachineLearning/
│   │   ├── notebooks/            exploração e treino (Colab)
│   │   ├── pipelines/            modelo_pld.pkl (pipeline treinado)
│   │   └── data/                 dados_teste_pld.csv (teste do PyTest)
│   ├── model/  routes/  schemas/
│   ├── test_modelos.py           PyTest do modelo (recall e F1 mínimos)
│   └── test_api.py               PyTest das rotas
└── front/                        HTML + CSS + JavaScript
```

## Como executar

```bash
cd api
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
flask run
```

Abra **http://127.0.0.1:5000**: a API redireciona para o front. 

O banco SQLite é criado na primeira execução e já vem com moedas, bancos e clientes de exemplo.

## Testes automatizados

```bash
cd api
pytest -v
```

- `test_modelos.py`: carrega o `modelo_pld.pkl`, prevê o conjunto de teste e exige **recall ≥ 0,55** e **F1 ≥ 0,42** da classe lavagem. Se o modelo for trocado por um pior, o teste falha e ele não deve ser implantado.
- `test_modelos.py` também confirma que um modelo ruim é barrado: o modelo "preguiçoso" que chuta sempre "normal" tem ~80% de acurácia, mas recall zero, e fica abaixo dos limites.
- `test_api.py`: testa as rotas (front, documentação, cadastro e aceite de cotação, análise PLD) num banco temporário.

## Modelo

- **Dataset:** SAML-D (*Synthetic Transaction Monitoring Dataset for AML*, Kaggle), **só transações internacionais** (moeda diferente OU banco em outro país), que é o tipo de operação do sistema. Amostra com as 3.696 lavagens internacionais + 14.784 normais (20% de lavagem), gerada por `gerar_amostra_internacional.py`.
- **Por que só internacionais:** uma primeira versão treinada com a base inteira aprendeu "é internacional, então é suspeita" (no SAML-D as normais são quase todas domésticas) e marcava praticamente toda remessa do sistema.
- **Notebook no Colab (executado, com as saídas):** [https://colab.research.google.com/drive/1Wl-IXkaSa1YePOtlM58iYRZX7MzJtpBs?usp=sharing](https://colab.research.google.com/drive/1Wl-IXkaSa1YePOtlM58iYRZX7MzJtpBs?usp=sharing)
- **Notebook no repositório:** `api/MachineLearning/notebooks/02_treino_modelos.ipynb` (carrega a amostra por URL).
- **Comparados:** KNN, Árvore de Classificação, Naive Bayes e SVM, com pipelines, cross-validation e GridSearch.
- **Escolhido:** Árvore de Classificação (`max_depth=8`). No teste: recall 59,7%, precisão 39,1%, F1 47,3%.

### Como a remessa vira entrada do modelo

| Coluna do modelo | Origem na cotação |
|---|---|
| `Amount` | `valor_mn` (reais) × 0,14, uma taxa **fixa e aproximada** para libra (GBP), sem depender de API externa |
| moedas | real ↔ moeda estrangeira (o real faz o papel de "UK pounds", a moeda local do SAML-D) |
| países | Brasil ↔ país do banco no exterior (o Brasil faz o papel de "UK") |
| `Payment_type` | tipo de pagamento informado na cotação |
| `hora` e `mes` | data de criação da cotação |

⚠️ O `.pkl` deve ser carregado com a **mesma versão do scikit-learn** que o gerou (fixada no `requirements.txt`). Só carregue `.pkl` de origem confiável: o formato pickle pode executar código ao ser aberto.

## Reflexão - Segurança e anonimização

O SAML-D é **sintético**, então este MVP não usa dados de pessoas reais. Em uma corretora de câmbio, o modelo seria treinado com remessas reais de clientes, que são dados pessoais e financeiros protegidos pela **LGPD** e pelo sigilo bancário. As boas práticas de Desenvolvimento de Software Seguro se aplicariam assim:

- **Minimização de dados:** o modelo usa só as 8 colunas necessárias (valor, moedas, países, forma de pagamento, hora e mês). Nome, CPF/CNPJ e número de conta **não entram no treino** nem no `.pkl`. Esse recorte já foi aplicado neste MVP.
- **Pseudonimização dos identificadores:** se for preciso cruzar o histórico de uma mesma conta (por exemplo, uma lista de contas já suspeitas), a conta é substituída por um **hash com chave secreta (HMAC-SHA256)**. A equipe de dados consegue relacionar as remessas da mesma conta sem saber de quem ela é, e a chave fica guardada fora do código, em um cofre de segredos.
- **Generalização:** a base de treino pode usar **faixas** em vez de valores exatos (faixas de valor, mês em vez de data completa) e agrupar países pouco frequentes, reduzindo o risco de reidentificar um cliente por uma operação muito específica (ideia de **k-anonimato**).
- **Separação de ambientes e acesso mínimo:** o treino roda com a base já anonimizada. Só o compliance, com perfil de acesso próprio, consegue ligar um alerta ao cliente real no sistema de produção.
- **Logs sem dados pessoais:** a API registra só o **código da remessa** e o resultado, nunca nome, documento ou conta do cliente.
- **Sigilo do alerta:** a Lei 9.613/1998 (lavagem de dinheiro) proíbe avisar o cliente de que a operação foi comunicada ao COAF. O resultado "suspeita" deve aparecer **só para o compliance**, nunca em telas ou e-mails do cliente.
- **Validação das entradas:** os schemas (Pydantic) só aceitam países, formas de pagamento e operações conhecidas, e o pré-processamento ignora categorias novas em vez de quebrar.
- **Integridade do modelo:** arquivos `.pkl` usam pickle, que pode executar código ao ser aberto. O modelo só é carregado da pasta do próprio projeto, a versão do scikit-learn é fixada no `requirements.txt` e o **PyTest** impede a implantação de um modelo que não atinja o desempenho mínimo. Em produção, valeria conferir também o hash (SHA-256) do arquivo antes de carregar.
- **Decisão humana:** o modelo é um **filtro de priorização** para o analista de compliance, não uma decisão automática sobre o cliente.
