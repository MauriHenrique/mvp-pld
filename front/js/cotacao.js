/* Opções aceitas pelo modelo de PLD (dataset SAML-D): [valor, texto exibido] */
const PAISES_EXTERIOR = [
  ["USA", "Estados Unidos"],
  ["UAE", "Emirados Árabes"],
  ["Albania", "Albânia"],
  ["Austria", "Áustria"],
  ["France", "França"],
  ["Germany", "Alemanha"],
  ["India", "Índia"],
  ["Italy", "Itália"],
  ["Japan", "Japão"],
  ["Mexico", "México"],
  ["Morocco", "Marrocos"],
  ["Netherlands", "Holanda"],
  ["Nigeria", "Nigéria"],
  ["Pakistan", "Paquistão"],
  ["Spain", "Espanha"],
  ["Switzerland", "Suíça"],
  ["Turkey", "Turquia"]
];

const TIPOS_PAGAMENTO = [
  ["Cross-border", "Transferência internacional"],
  ["ACH", "Transferência eletrônica (ACH)"],
  ["Cheque", "Cheque"],
  ["Credit card", "Cartão de crédito"],
  ["Debit card", "Cartão de débito"],
  ["Cash Deposit", "Depósito em espécie"],
  ["Cash Withdrawal", "Saque em espécie"]
];


/* Devolve o texto exibido de uma opção (ex.: "USA" -> "Estados Unidos") */
const textoOpcao = (opcoes, valor) => {

  const opcao = opcoes.find(([chave]) => chave === valor);

  return opcao ? opcao[1] : valor;
}


/* Preenche um combo com uma lista de [valor, texto] */
const preencherSelect = (idSelect, opcoes) => {

  const select = document.getElementById(idSelect);

  select.innerHTML = "";

  opcoes.forEach(([valor, texto]) => {

    const option = document.createElement("option");

    option.value = valor;
    option.textContent = texto;

    select.appendChild(option);
  });
}


/* Carrega a tela de cotações */
const getListCotacao = async () => {

  preencherSelect("cotPaisExterior", PAISES_EXTERIOR);
  preencherSelect("cotTipoPagamento", TIPOS_PAGAMENTO);
  carregarClientes();
  carregarBancos();
  carregarMoedas();
  carregarCotacoes();
}


/* Carrega clientes no combo */
const carregarClientes = async () => {

  let url = `${API_URL}/buscar_clientes`;

  fetch(url, {
    method: 'GET'
  })
    .then((response) => response.json())
    .then((data) => {

      const select = document.getElementById("cotCliente");

      select.innerHTML = '<option value="">Selecione o cliente</option>';

      data.clientes.forEach(item => {

        const option = document.createElement("option");

        option.value = item.id;
        option.textContent = item.nome;

        select.appendChild(option);
      });

    })
    .catch((error) => {
      console.error('Error carregarClientes:', error);
    });
}

/* Carrega bancos no combo */
const carregarBancos = async () => {

  let url = `${API_URL}/buscar_bancos`;

  fetch(url, {
    method: 'GET'
  })
    .then((response) => response.json())
    .then((data) => {

      const select = document.getElementById("cotBanco");

      select.innerHTML = '<option value="">Selecione o banco</option>';

      data.bancos.forEach(item => {

        const option = document.createElement("option");

        option.value = item.id;
        option.textContent = item.nome;

        select.appendChild(option);
      });

    })
    .catch((error) => {
      console.error('Error carregarBancos:', error);
    });
}

/* Carrega moedas no combo */
const carregarMoedas = async () => {

  let url = `${API_URL}/buscar_moedas`;

  fetch(url, {
    method: 'GET'
  })
    .then((response) => response.json())
    .then((data) => {

      const select = document.getElementById("cotMoeda");

      select.innerHTML = '<option value="">Selecione a moeda</option>';

      data.moedas.forEach(item => {

        const option = document.createElement("option");

        option.value = item.id;
        option.textContent = item.simbolo + " - " + item.descricao;

        select.appendChild(option);
      });

    })
    .catch((error) => {
      console.error('Error carregarMoedas:', error);
    });
}


/* Lista as cotações */
const carregarCotacoes = async () => {

  const tbody = document.getElementById("cotacoes-body");

  if (tbody) {
    tbody.innerHTML = "";
  }

  let url = `${API_URL}/buscar_cotacoes`;

  fetch(url, {
    method: 'GET'
  })
    .then((response) => response.json())
    .then((data) => {

      data.cotacoes.forEach(item => {

        insertListCotacao(
          item.id,
          item.codigo,
          item.cliente,
          item.banco,
          item.moeda,
          item.tipo_operacao,
          item.valor_me,
          item.taxa_oferecida,
          item.spread,
          item.valor_mn,
          item.status
        );

      });

    })
    .catch((error) => {
      console.error('Error carregarCotacoes:', error);
    });
}


/* Calcula spread e valor em reais */
const calcularCotacao = () => {

  let valorME = parseFloat(
    document.getElementById("cotValorME").value
  );

  let taxaReferencia = parseFloat(
    document.getElementById("cotTaxaReferencia").value
  );

  let taxaOferecida = parseFloat(
    document.getElementById("cotTaxaOferecida").value
  );

  if (
    isNaN(valorME) ||
    isNaN(taxaReferencia) ||
    isNaN(taxaOferecida)
  ) {
    return;
  }

  let spread =
    ((taxaOferecida - taxaReferencia) / taxaReferencia) * 100;

  let valorMN =
    valorME * taxaOferecida;


  document.getElementById("cotSpread").value =
    spread.toFixed(4);

  document.getElementById("cotValorMN").value =
    valorMN.toFixed(2);
}


/* Eventos para recalcular */
document.getElementById("cotValorME")
  ?.addEventListener("input", calcularCotacao);

document.getElementById("cotTaxaReferencia")
  ?.addEventListener("input", calcularCotacao);

document.getElementById("cotTaxaOferecida")
  ?.addEventListener("input", calcularCotacao);


/* Cadastra cotação */
const postItemCotacao = async () => {

  let cliente = document.getElementById("cotCliente").value;
  let banco = document.getElementById("cotBanco").value;
  let moeda = document.getElementById("cotMoeda").value;
  let operacao = document.getElementById("cotOperacao").value;
  let valorME = document.getElementById("cotValorME").value;
  let taxaReferencia = document.getElementById("cotTaxaReferencia").value;
  let taxaOferecida = document.getElementById("cotTaxaOferecida").value;
  let paisExterior = document.getElementById("cotPaisExterior").value;
  let tipoPagamento = document.getElementById("cotTipoPagamento").value;


  if (cliente === '') {
    alert("Selecione o cliente!");
    return;
  }

  if (banco === '') {
    alert("Selecione o banco!");
    return;
  }

  if (moeda === '') {
    alert("Selecione a moeda!");
    return;
  }

  if (valorME === '') {

    alert("Informe o valor da moeda estrangeira!");
    return;
  }

  if (taxaReferencia === '') {
    alert("Informe a taxa de referência!");
    return;
  }

  if (taxaOferecida === '') {
    alert("Informe a taxa oferecida!");
    return;
  }


  const formData = new FormData();

  formData.append('id_cliente', cliente);
  formData.append('id_banco', banco);
  formData.append('id_moeda', moeda);
  formData.append('tipo_operacao', operacao);
  formData.append('valor_me', valorME);
  formData.append('taxa_referencia', taxaReferencia);
  formData.append('taxa_oferecida', taxaOferecida);
  formData.append('pais_exterior', paisExterior);
  formData.append('tipo_pagamento', tipoPagamento);


  let url = `${API_URL}/cadastrar_cotacao`;

  fetch(url, {
    method: 'POST',
    body: formData
  })
    .then(async (response) => {

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Erro ao cadastrar cotação."
        );
      }

      return data;
    })
    .then((data) => {

      // alert("Cotação cadastrada!");

      limparCotacao();

      carregarCotacoes();

    })
    .catch((error) => {

      alert(error.message);

      console.error(
        'Error postItemCotacao:',
        error
      );

    });
}


/* Limpa os campos */
const limparCotacao = () => {

  document.getElementById("cotCliente").value = "";
  document.getElementById("cotBanco").value = "";
  document.getElementById("cotMoeda").value = "";
  document.getElementById("cotOperacao").value = "COMPRA";
  document.getElementById("cotPaisExterior").value = PAISES_EXTERIOR[0][0];
  document.getElementById("cotTipoPagamento").value = TIPOS_PAGAMENTO[0][0];

  document.getElementById("cotValorME").value = "";
  document.getElementById("cotTaxaReferencia").value = "";
  document.getElementById("cotTaxaOferecida").value = "";

  document.getElementById("cotSpread").value = "0,00";
  document.getElementById("cotValorMN").value = "0,00";
}


/* Insere cotação na tabela */
const insertListCotacao = (
  id,
  codigo,
  cliente,
  banco,
  moeda,
  operacao,
  valorME,
  taxa,
  spread,
  valorMN,
  status
) => {

  let item = [
    codigo,
    cliente,
    banco,
    moeda,
    operacao,
    formatarValor(valorME),
    formatarTaxa(taxa),
    formatarTaxa(spread) + "%",
    formatarValor(valorMN),
    status
  ];

  let table = document.getElementById("cotacoes-body");

  let row = table.insertRow();

  for (let i = 0; i < item.length; i++) {
    let cel = row.insertCell(i);
      // cel.textContent = item[i];

    if (i === item.length - 1) {
      let span = document.createElement("span");
      span.textContent = item[i];
      cel.className = "status-" + status.toLowerCase();
      cel.appendChild(span);
    } else {
      cel.textContent = item[i];
    }

    // Valor em moeda estrangeira em negrito, para destacar o valor da remessa
    if (i === 5) {
      cel.classList.add("valor-destaque");
    }
  }

  // Ações
  let celAcoes = row.insertCell(-1);
  celAcoes.className = "acoes";

  if (status === "ATIVA") {

    let btnAceitar = document.createElement("button");
    btnAceitar.textContent = "✓";
    btnAceitar.title = "Aceitar cotação";
    btnAceitar.className = "btnAcao btnAceitar";
    btnAceitar.onclick = () => aceitarCotacao(id);

    let btnCancelar = document.createElement("button");
    btnCancelar.textContent = "⊘";
    btnCancelar.title = "Cancelar cotação";
    btnCancelar.className = "btnAcao btnCancelar";
    btnCancelar.onclick = () => cancelarCotacao(id);

    celAcoes.appendChild(btnAceitar);
    celAcoes.appendChild(btnCancelar);
  }

  let btnExcluir = document.createElement("button");
  btnExcluir.textContent = "✕";
  btnExcluir.title = "Excluir cotação";
  btnExcluir.className = "btnAcao btnExcluir";
  btnExcluir.onclick = () => deletarCotacao(id);

  celAcoes.appendChild(btnExcluir);
}


/* Busca a taxa da moeda */
const buscarTaxa = async () => {

  const selectMoeda = document.getElementById("cotMoeda");
  const idMoeda = selectMoeda.value;

  if (idMoeda === '') {
    alert("Selecione uma moeda!");
    return;
  }

  // Pega o texto selecionado. Ex: "USD - Dólar"
  const textoMoeda =
    selectMoeda.options[selectMoeda.selectedIndex].text;

  // Pega somente o símbolo. Ex: "USD"
  const simbolo = textoMoeda.split(" - ")[0].trim();

  let url =
    `${API_URL}/buscar_taxa?simbolo=${simbolo}`;

  fetch(url, {
    method: 'GET'
  })
    .then(async (response) => {

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Erro ao buscar taxa."
        );
      }

      return data;
    })
    .then((data) => {
      document.getElementById("cotTaxaReferencia").value = Number(data.taxa).toFixed(4);
      calcularCotacao();
    })
    .catch((error) => {
      alert(error.message);

      console.error(
        'Error buscarTaxa:',
        error
      );
    });
}


/* Aceita uma cotação */
const aceitarCotacao = async (id) => {

  let url = `${API_URL}/aceitar_cotacao?id=${id}`;

  fetch(url, {
    method: 'PUT'
  })
    .then(async (response) => {

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Erro ao aceitar cotação."
        );
      }

      return data;
    })
    .then(() => {

      // alert("Cotação aceita!");

      carregarCotacoes();
    })
    .catch((error) => {

      alert(error.message);

      console.error(
        'Error aceitarCotacao:',
        error
      );
    });
}


/* Cancela uma cotação */
const cancelarCotacao = async (id) => {

  let url = `${API_URL}/cancelar_cotacao?id=${id}`;

  fetch(url, {
    method: 'PUT'
  })
    .then(async (response) => {

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Erro ao cancelar cotação."
        );
      }

      return data;
    })
    .then(() => {

      // alert("Cotação cancelada!");

      carregarCotacoes();
    })
    .catch((error) => {

      alert(error.message);

      console.error(
        'Error cancelarCotacao:',
        error
      );
    });
}

/* Exclui uma cotação */
const deletarCotacao = async (id) => {

  if (!confirm("Deseja realmente excluir esta cotação?")) {
    return;
  }

  let url = `${API_URL}/deletar_cotacao?id=${id}`;

  fetch(url, {
    method: 'DELETE'
  })
    .then(async (response) => {

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Erro ao excluir cotação."
        );
      }

      return data;
    })
    .then(() => {

      // alert("Cotação excluída!");

      carregarCotacoes();
    })
    .catch((error) => {

      alert(error.message);

      console.error(
        'Error deletarCotacao:',
        error
      );
    });
}


/* Formata valores com 2 casas decimais */
const formatarValor = (valor) => {
  return Number(valor).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}


/* Formata taxas com 4 casas decimais */
const formatarTaxa = (valor) => {
  return Number(valor).toLocaleString("pt-BR", {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4
  });
}


/* Copia a taxa de referência para a taxa oferecida */
document.getElementById("btnIgualarTaxa")
  ?.addEventListener("click", () => {
    const referencia = document.getElementById("cotTaxaReferencia").value;

    if (referencia === "") {
      alert("Informe a taxa de referência primeiro!");
      return;
    }

    document.getElementById("cotTaxaOferecida").value = (parseFloat(referencia) + 0.02).toFixed(4);

    calcularCotacao();
  });


/* Botão salvar */
document.getElementById("btnSalvarCotacao")
  ?.addEventListener("click", postItemCotacao);

document.getElementById("btnBuscarTaxa")
  ?.addEventListener("click", buscarTaxa);

