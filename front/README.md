
## Frontend - Cotação Eletrônica

Página desenvolvida em HTML, CSS e JavaScript para consumir a API do Sistema de Cotação.

Este projeto foi desenvolvido como parte de um trabalho da pós-graduação.

### Tecnologias

- HTML
- CSS
- JavaScript
- Fetch API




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

- Cadastrar Cotação
- Excluir cotação
- Consultar a taxa de referencia (opcional)

- Selecionar cliente, banco e moeda
- Informar o tipo de operação
- Aceitar cotações
- Cancelar cotações
- Excluir cotações

#### Análise PLD

- Informar na cotação o país do banco no exterior e o tipo de pagamento
- Listar as remessas (cotações aceitas)
- Analisar uma remessa (botão **Analisar** de cada linha) ou todas de uma vez (botão **Analisar todas**), exibindo o resultado do modelo: normal ou suspeita
- Resumo com quantas remessas saíram normais e suspeitas
- Valor em moeda estrangeira em negrito nas telas de Cotações e Análise PLD


### Estrutura do projeto

```text
front/
├── css/
│   └── style.css
├── js/
│   ├── api.js
│   ├── app.js
│   ├── banco.js
│   ├── cliente.js
│   ├── cotacao.js
│   ├── moeda.js
│   └── pld.js
├── index.html
└── README.md
```

### Como executar

O frontend não precisa de instalação, servidor web ou bibliotecas adicionais.

A própria API serve o front-end. Inicie a API (veja `api/README.md`) e abra:

http://127.0.0.1:5000

Também funciona abrindo o `index.html` direto no navegador, com a API rodando.

### Configuração da API

O endereço da API está configurado no arquivo:

```text
js/api.js
```

Quando o front é aberto pela própria API, ele usa o mesmo endereço da página. Se o `index.html` for aberto direto do disco, usa `http://127.0.0.1:5000`. Se a API estiver em outro endereço ou porta, altere essa configuração.



### Status das cotações

As cotações são identificadas visualmente pelos seguintes status:

- ATIVA: cotação disponível para aceite ou cancelamento.
- ACEITA: cotação aceita.
- CANCELADA: cotação cancelada.
- EXPIRADA: cotação que ultrapassou seu prazo de validade (10min).

### Requisitos

- Navegador atualizado
- API Flask em execução
- Conexão com a internet apenas para o botão de consultar taxa de referência (opcional)