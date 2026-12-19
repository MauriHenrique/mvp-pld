/*LIsta as moedas*/
const getList = async () => {
  const tbody = document.getElementById("moedas-body");

  if (tbody) {
    tbody.innerHTML = "";
  }

  let url = `${API_URL}/buscar_moedas`;

  fetch(url, {
    method: 'GET'
  })
    .then((response) => {

      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }

      return response.json();
    })
    .then((data) => {

      data.moedas.forEach(item =>
        insertList(item.id, item.simbolo, item.descricao)
      );
    })
    .catch((error) => {
      console.error("Error getList:", error);
    });
}


// getList();


/*Nova moeda*/
const postItem = async (inputSymbol, inputDescription) => {

  const formData = new FormData();

  formData.append('simbolo', inputSymbol);
  formData.append('descricao', inputDescription);

  let url = `${API_URL}/cadastrar_moeda`;

  fetch(url, {
    method: 'post',
    body: formData
  })
    .then(async (response) => {
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao cadastrar moeda.");
      }

      return data;
    })
    .then((data) => {

      insertList(
        data.id,
        data.simbolo,
        data.descricao
      );

      // alert("Moeda adicionada!");

    })
    .catch((error) => {
      alert(error.message);
      console.error('Error postItem:', error);
    });
}


/*cria o botão de apagar*/
const insertButton = (parent, id) => {
  let span = document.createElement("span");
  span.textContent = "✖";
  span.className = "close closeMoeda";
  span.dataset.id = id;
  parent.appendChild(span);
}


/*Remove o item da lista*/
const removeElement = () => {
  // let close = document.getElementsByClassName("close");
  let close = document.getElementsByClassName("closeMoeda");

  for (let i = 0; i < close.length; i++) {
    close[i].onclick = async function () {
      const idItem = this.dataset.id;
      let row = this.parentElement.parentElement;
      if (confirm("Você tem certeza?")) {
        const excluido = await deleteItem(idItem);
        if (excluido) {
          row.remove();
        }
      }
    }
  }
}


/*apaga moeda*/
const deleteItem = (id) => {
  let url = `${API_URL}/deletar_moeda?id=` + id;
  return fetch(url, {
    method: 'delete'
  })
    .then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Erro ao excluir moeda.");
      }
      return data;
    })
    .then((data) => {
      console.log(data);
      return true;
    })
    .catch((error) => {
      alert(error.message);
      console.error('Error deleteItem:', error);
      return false;
    });
}


/* add moeda*/
const newItem = (event) => {
  event.preventDefault();
  
  let inputSymbol = document.getElementById("newSymbol").value;
  let inputDescription = document.getElementById("newDescription").value;

  inputSymbol = inputSymbol.trim().toUpperCase();
  inputDescription = inputDescription.trim();

  if (inputSymbol === '') {
    alert("Escreva o símbolo de uma moeda!");

  } else if (inputDescription === '') {
    alert("Escreva a descrição da moeda!");

  } else {
    postItem(inputSymbol, inputDescription);
  }
}


/* coloca moeda da lista*/
const insertList = (id, symbol, description) => {
  var item = [symbol, description];
  var table = document.getElementById('moedas-body');
  var row = table.insertRow();

  for (var i = 0; i < item.length; i++) {
    var cel = row.insertCell(i);
    cel.textContent = item[i];
  }
  insertButton(row.insertCell(-1), id);
  document.getElementById("newSymbol").value = "";
  document.getElementById("newDescription").value = "";

  removeElement();
}
