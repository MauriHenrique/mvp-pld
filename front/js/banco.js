/* Lista os bancos */
const getListBanco = async () => {
  const tbody = document.getElementById("bancos-body");

  if (tbody) {
    tbody.innerHTML = "";
  }

  let url = `${API_URL}/buscar_bancos`;

  fetch(url, {
    method: 'GET'
  })
    .then((response) => response.json())
    .then((data) => {
      data.bancos.forEach(item =>
        insertListBanco(item.id, item.nome)
      );
    })
    .catch((error) => {
      console.error('Error getListBanco:', error);
    });
}


/* Cadastra novo banco */
const postItemBanco = async (inputName) => {

  const formData = new FormData();

  formData.append('nome', inputName);

  let url = `${API_URL}/cadastrar_banco`;

  fetch(url, {
    method: 'POST',
    body: formData
  })
    .then(async (response) => {

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao cadastrar banco.");
      }

      return data;
    })
    .then((data) => {

      insertListBanco(
        data.id,
        data.nome
      );

      // alert("Banco adicionado!");

      document.getElementById("newBanco").value = "";
    })
    .catch((error) => {
      alert(error.message);
      console.error('Error postItemBanco:', error);
    });
}

let bancoEditando = null;


/* Prepara o banco para edição */
const editarBanco = (id, nome) => {

  bancoEditando = id;

  document.getElementById("newBanco").value = nome;

  document.getElementById("btnBanco").textContent = "Atualizar";
  document.getElementById("btnCancelarBanco").style.display = "inline-block";
}

/* Edita um banco */
const putItemBanco = async (id, nome) => {

  const formData = new FormData();

  formData.append('id', id);
  formData.append('nome', nome);

  let url = `${API_URL}/editar_banco`;

  fetch(url, {
    method: 'PUT',
    body: formData
  })
  .then(async response => {

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Erro ao editar banco."
      );
    }

    return data;
  })
  .then(data => {

    // alert("Banco editado com sucesso!");

    bancoEditando = null;

    document.getElementById("newBanco").value = "";
    document.getElementById("btnBanco").textContent = "Adicionar";
    document.getElementById("btnCancelarBanco").style.display = "none";

    getListBanco();
  })
  .catch(error => {

    alert(error.message);
    console.error('Error putItemBanco:', error);

  });
}

/* Cria o botão de apagar */
const insertButtonBanco = (parent, id, nome) => {

  let editar = document.createElement("span");

  editar.textContent = "✎";
  editar.className = "edit editBanco";
  editar.title = "Editar banco";

  editar.onclick = function () {
    editarBanco(id, nome);
  };

  parent.appendChild(editar);


  let excluir = document.createElement("span");

  excluir.textContent = "✖";
  excluir.className = "close closeBanco";
  excluir.dataset.id = id;
  excluir.title = "Excluir banco";

  parent.appendChild(excluir);
}


/* Configura o botão de remover */
const removeElementBanco = () => {
  let close = document.getElementsByClassName("closeBanco");

  for (let i = 0; i < close.length; i++) {

    close[i].onclick = async function () {

      const idItem = this.dataset.id;
      let row = this.parentElement.parentElement;

      if (confirm("Você tem certeza?")) {
        const excluido = await deleteItemBanco(idItem);
        if (excluido) {
          row.remove();
        }
      }
    }
  }
}


/* Apaga banco */
const deleteItemBanco = (id) => {

  let url = `${API_URL}/deletar_banco?id=` + id;

  return fetch(url, {
    method: 'DELETE'
  })
    .then(async (response) => {

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erro ao excluir banco.");
      }

      return data;
    })
    .then((data) => {
      console.log(data);
      return true;
    })
    .catch((error) => {
      alert(error.message);
      console.error('Error deleteItemBanco:', error);
      return false;
    });
}


/* Adiciona banco */
const newItemBanco = (event) => {
  event.preventDefault();

  let inputName = document.getElementById("newBanco").value;

  inputName = inputName.trim();

  if (inputName === '') {

    alert("Escreva o nome do banco!");

  } else {
    if (bancoEditando === null) {
      postItemBanco(inputName);
    }
    else {
      putItemBanco(
        bancoEditando,
        inputName
      );
    }
  }
}

const cancelarEdicaoBanco = (event) => {

  event.preventDefault();

  bancoEditando = null;

  document.getElementById("newBanco").value = "";

  document.getElementById("btnBanco").textContent = "Adicionar";
  document.getElementById("btnCancelarBanco").style.display = "none";
}

/* Coloca banco na lista */
const insertListBanco = (id, name) => {

  var item = [name];
  var table = document.getElementById("bancos-body");
  var row = table.insertRow();

  for (var i = 0; i < item.length; i++) {

    var cel = row.insertCell(i);
    cel.textContent = item[i];
  }

  insertButtonBanco(
    row.insertCell(-1),
    id,
    name
  );

  // document.getElementById("newBanco").value = "";

  removeElementBanco();
}
