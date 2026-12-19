const mostrarPagina = (pagina) => {

    /* Esconde todas as páginas  */
    document.querySelectorAll(".pagina").forEach(section => {
        section.style.display = "none";
    });


    /* remove a classe active de todos os botões do menu */
    document.querySelectorAll("nav button").forEach(botao => {
        botao.classList.remove("active");
    });


    /* exibe a página selecionada */
    const paginaSelecionada = document.getElementById(pagina);

    if (paginaSelecionada) {
        paginaSelecionada.style.display = "block";
    }


    /* poe ativo  */
    const botaoSelecionado =
        document.querySelector(`nav button[data-page="${pagina}"]`);

    if (botaoSelecionado) {
        botaoSelecionado.classList.add("active");
    }





    /* Quando entra da pagina carrega a função */
    if (pagina === "moedas") {
        getList();
    }

    if (pagina === "clientes") {
        getListCliente();
    }

    if (pagina === "cotacoes") {
        getListCotacao();
    }

    if (pagina === "bancos") {
        getListBanco();
    }

    if (pagina === "pld") {
        getListPld();
    }
}


/* clique nos botões do menu */
document.querySelectorAll("nav button[data-page]").forEach(botao => {

    botao.addEventListener("click", function () {

        const pagina = this.dataset.page;

        mostrarPagina(pagina);
    });

});

mostrarPagina("cotacoes");