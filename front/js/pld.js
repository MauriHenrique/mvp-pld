/* ANÁLISE PLD
   Lista as remessas (cotações aceitas) e pede ao back-end que o modelo
   classifique uma remessa como "normal" ou "suspeita". */

/* Só cotações aceitas viraram remessa de fato */
const STATUS_REMESSA = "ACEITA";

/* Guarda o último resultado de cada remessa (id -> resultado) */
const resultadosPld = {};

/* Ids das remessas listadas na tela (usado pelo "Analisar todas") */
let remessasPld = [];


/* Carrega a tela de Análise PLD */
const getListPld = async () => {

  const tbody = document.getElementById("pld-body");

  tbody.innerHTML = "";
  remessasPld = [];
  atualizarResumoPld();

  let url = `${API_URL}/buscar_cotacoes`;

  fetch(url, {
    method: 'GET'
  })
    .then((response) => response.json())
    .then((data) => {

      const remessas = data.cotacoes.filter(
        item => item.status === STATUS_REMESSA
      );

      if (remessas.length === 0) {
        insertListaVaziaPld();
        return;
      }

      remessasPld = remessas.map(item => item.id);

      remessas.forEach(insertListRemessa);

      atualizarResumoPld();
    })
    .catch((error) => {
      console.error('Error getListPld:', error);
    });
}


/* Mostra uma linha avisando que não há remessas */
const insertListaVaziaPld = () => {

  const row = document.getElementById("pld-body").insertRow();
  const cel = row.insertCell(0);

  cel.colSpan = 10;
  cel.className = "pld-vazio";
  cel.textContent = "Nenhuma remessa encontrada. Aceite uma cotação na tela Cotações.";
}


/* Insere uma remessa na tabela */
const insertListRemessa = (remessa) => {

  let item = [
    remessa.codigo,
    remessa.cliente,
    remessa.banco,
    remessa.moeda,
    remessa.tipo_operacao,
    textoOpcao(PAISES_EXTERIOR, remessa.pais_exterior),
    textoOpcao(TIPOS_PAGAMENTO, remessa.tipo_pagamento),
    formatarValor(remessa.valor_me)
  ];

  let row = document.getElementById("pld-body").insertRow();

  item.forEach((valor, i) => {
    row.insertCell(i).textContent = valor;
  });

  // Valor em moeda estrangeira (última coluna de dados) em negrito
  row.cells[item.length - 1].classList.add("valor-destaque");

  // Resultado da análise
  let celResultado = row.insertCell(-1);
  celResultado.id = `pld-resultado-${remessa.id}`;
  preencherResultadoPld(celResultado, resultadosPld[remessa.id]);

  // Ações
  let celAcoes = row.insertCell(-1);
  celAcoes.className = "acoes";

  let btnAnalisar = document.createElement("button");
  btnAnalisar.textContent = "Analisar";
  btnAnalisar.title = "Analisar remessa";
  btnAnalisar.className = "addBtn";
  btnAnalisar.onclick = () => analisarRemessa(remessa.id);

  celAcoes.appendChild(btnAnalisar);
}


/* Mostra o resultado como etiqueta colorida (ou "-" se não analisada) */
const preencherResultadoPld = (celula, resultado) => {

  celula.innerHTML = "";
  celula.className = "";

  if (!resultado) {
    celula.textContent = "-";
    return;
  }

  let span = document.createElement("span");
  span.textContent = resultado.toUpperCase();

  celula.className = "pld-" + resultado;
  celula.appendChild(span);
}


/* Pede ao back-end a classificação de uma remessa e devolve o resultado */
const requisitarAnalise = async (id) => {

  const response = await fetch(`${API_URL}/analisar_remessa?id=${id}`, {
    method: 'POST'
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erro ao analisar a remessa.");
  }

  resultadosPld[id] = data.resultado;

  preencherResultadoPld(
    document.getElementById(`pld-resultado-${id}`),
    data.resultado
  );

  return data.resultado;
}


/* Botão "Analisar" de cada linha */
const analisarRemessa = async (id) => {

  try {
    await requisitarAnalise(id);
    atualizarResumoPld();
  } catch (error) {
    alert(error.message);
    console.error('Error analisarRemessa:', error);
  }
}


/* Botão "Analisar todas": classifica todas as remessas da lista, uma por vez */
const analisarTodas = async () => {

  if (remessasPld.length === 0) {
    alert("Nenhuma remessa para analisar.");
    return;
  }

  const botao = document.getElementById("btnAnalisarTodas");
  botao.disabled = true;
  botao.textContent = "Analisando...";

  const erros = [];

  for (const id of remessasPld) {
    try {
      await requisitarAnalise(id);
    } catch (error) {
      erros.push(error.message);
      console.error('Error analisarTodas:', error);
    }
  }

  botao.disabled = false;
  botao.textContent = "Analisar todas";

  atualizarResumoPld();

  if (erros.length > 0) {
    alert(`${erros.length} remessa(s) não puderam ser analisadas:\n${erros.join("\n")}`);
  }
}


/* Mostra ao lado do botão quantas remessas saíram normais e suspeitas */
const atualizarResumoPld = () => {

  const resumo = document.getElementById("pld-resumo");

  const resultados = remessasPld
    .map(id => resultadosPld[id])
    .filter(Boolean);

  if (resultados.length === 0) {
    resumo.textContent = "";
    return;
  }

  const suspeitas = resultados.filter(r => r === "suspeita").length;
  const normais = resultados.length - suspeitas;

  resumo.textContent =
    `${resultados.length} de ${remessasPld.length} analisadas: ` +
    `${normais} normal(is) e ${suspeitas} suspeita(s)`;
}
