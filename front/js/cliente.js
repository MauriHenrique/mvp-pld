/* Lista os clientes */
const getListCliente = async () => {
  const tbody = document.getElementById("clientes-body");

  if (tbody) {
    tbody.innerHTML = "";
  }

  let url = `${API_URL}/buscar_clientes`;

  fetch(url, {
    method: 'GET'
  })
    .then((response) => response.json())
    .then((data) => {
      data.clientes.forEach(item =>
        insertListCliente(item.id, item.nome, item.documento)
      );
    })
    .catch((error) => {
      console.error('Error getListCliente:', error);
    });
}


/* Cadastra novo cliente */
const postItemCliente = async (inputName, inputDocument) => {

  const formData = new FormData();

  formData.append('nome', inputName);
  formData.append('documento', inputDocument);

  let url = `${API_URL}/cadastrar_cliente`;

  fetch(url, {
    method: 'POST',
    body: formData
  })
    .then(async (response) => {

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao cadastrar cliente.");
      }

      return data;
    })
    .then((data) => {

      insertListCliente(
        data.id,
        data.nome,
        data.documento
      );

      // alert("Cliente adicionado!");

      document.getElementById("newClient").value = "";
      document.getElementById("newDoc").value = "";
    })
    .catch((error) => {
      alert(error.message);
      console.error('Error postItemCliente:', error);
    });
}



/* Cria os botões de editar e apagar */
const insertButtonCliente = (parent, id, nome, documento) => {

  let editar = document.createElement("span");
  editar.textContent = "✎";
  editar.className = "edit editCliente";
  editar.title = "Editar cliente";

  editar.onclick = function () {
    editarCliente(id, nome, documento);
  };

  parent.appendChild(editar);


  let excluir = document.createElement("span");
  excluir.textContent = "✖";
  excluir.className = "close closeCliente";
  excluir.dataset.id = id;
  excluir.title = "Excluir cliente";

  parent.appendChild(excluir);
}


/* Configura o botão de remover */
const removeElementCliente = () => {
  // let close = document.getElementsByClassName("close");
  let close = document.getElementsByClassName("closeCliente");

  for (let i = 0; i < close.length; i++) {

    close[i].onclick = async function () {

      const idItem = this.dataset.id;
      let row = this.parentElement.parentElement;

      if (confirm("Você tem certeza?")) {
        const excluido = await deleteItemCliente(idItem);
        if (excluido) {
          row.remove();
        }
      }
    }
  }
}


/* Apaga cliente */
const deleteItemCliente = (id) => {

  let url = `${API_URL}/deletar_cliente?id=` + id;

  return fetch(url, {
    method: 'DELETE'
  })
    .then(async (response) => {

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao excluir cliente.");
      }

      return data;
    })
    .then((data) => {
      console.log(data);
      return true;
    })
    .catch((error) => {
      alert(error.message);
      console.error('Error deleteItemCliente:', error);
      return false;
    });
}

let clienteEditando = null;


/* Prepara o cliente para edição */
const editarCliente = (id, nome, documento) => {

  clienteEditando = id;

  document.getElementById("newClient").value = nome;
  document.getElementById("newDoc").value = documento;
  
  document.getElementById("btnCliente").textContent = "Atualizar";
  document.getElementById("btnCancelarCliente").style.display = "inline-block";
}

/* Cancela a edição do cliente */
const cancelarEdicaoCliente = (event) => {

  event.preventDefault();

  clienteEditando = null;

  document.getElementById("newClient").value = "";
  document.getElementById("newDoc").value = "";

  document.getElementById("btnCliente").textContent = "Adicionar";
  document.getElementById("btnCancelarCliente").style.display = "none";
}

/* Adiciona cliente */
const newItemCliente = (event) => {

  event.preventDefault();

  let inputName = document.getElementById("newClient").value;
  let inputDocument = document.getElementById("newDoc").value;

  inputName = inputName.trim();
  inputDocument = inputDocument.trim();

  if (inputName === '') {
    alert("Escreva o nome do cliente!");
  }
  else if (inputDocument === '') {
    alert("Escreva o CPF ou CNPJ do cliente!");
  }
  else {

    if (clienteEditando === null) {
      postItemCliente(inputName, inputDocument);
    }
    else {
      putItemCliente(
        clienteEditando,
        inputName,
        inputDocument
      );
    }

  }
}

/* Edita um cliente */
const putItemCliente = async (id, nome, documento) => {

  const formData = new FormData();

  formData.append('id', id);
  formData.append('nome', nome);
  formData.append('documento', documento);

  let url = `${API_URL}/editar_cliente`;

  fetch(url, {
    method: 'PUT',
    body: formData
  })
  .then(async response => {

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Erro ao editar cliente."
      );
    }

    return data;

  })
  .then(data => {

    // alert("Cliente editado com sucesso!");

    clienteEditando = null;

    document.getElementById("newClient").value = "";
    document.getElementById("newDoc").value = "";

    document.getElementById("btnCliente").textContent = "Adicionar";
    document.getElementById("btnCancelarCliente").style.display = "none";

    getListCliente();

  })
  .catch(error => {

    alert(error.message);

    console.error(
      'Error putItemCliente:',
      error
    );

  });
}


/* Coloca cliente na lista */
const insertListCliente = (id, name, documento) => {

  var item = [name, documento];
  var table = document.getElementById("clientes-body");
  var row = table.insertRow();

  for (var i = 0; i < item.length; i++) {

    var cel = row.insertCell(i);
    cel.textContent = item[i];
  }

  insertButtonCliente(
    row.insertCell(-1),
    id,
    name,
    documento
  );

  // document.getElementById("newClient").value = "";
  // document.getElementById("newDoc").value = "";

  removeElementCliente();
}

/* Busca clientes pelo nome */
const buscarCliente = async () => {

  let nome = document.getElementById("buscarCliente").value.trim();

  if (nome === "") {
    alert("Digite o nome do cliente!");
    return;
  }

  let url = `${API_URL}/buscar_cliente?nome=${encodeURIComponent(nome)}`;

  fetch(url, {
    method: 'GET'
  })
    .then(async response => {

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao buscar cliente.");
      }

      return data;
    })
    .then(data => {

      const tbody = document.getElementById("clientes-body");
      tbody.innerHTML = "";

      data.clientes.forEach(item =>
        insertListCliente(
          item.id,
          item.nome,
          item.documento
        )
      );

    })
    .catch(error => {
      alert(error.message);
      console.error('Error buscarCliente:', error);
    });
}


/* Limpa a pesquisa e mostra todos */
const limparBuscaCliente = () => {

  document.getElementById("buscarCliente").value = "";

  getListCliente();
}
