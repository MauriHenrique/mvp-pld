from flask import redirect
from flask_openapi3 import OpenAPI, Info, Tag
from flask_cors import CORS

from routes import (cliente_bp, moeda_bp, cotacao_bp, banco_bp, pld_bp)

info = Info(title="Cotação Eletrônica + Análise PLD API", version="2.0.0")

# A própria API serve o front-end (pasta ../front), então basta subir a API
# e abrir http://127.0.0.1:5000 no navegador.
app = OpenAPI(
    __name__,
    info=info,
    static_folder="../front",
    static_url_path="/front"
)

CORS(app)

home_tag = Tag(
    name="Documentação",
    description="Front-end e documentação da API (Swagger, Redoc ou RapiDoc)"
)


@app.get("/", tags=[home_tag])
def home():
    """Redireciona para a tela inicial do front-end."""
    return redirect("/front/index.html")


@app.get("/docs", tags=[home_tag])
def docs():
    """Redireciona para /openapi, onde se escolhe o estilo de documentação."""
    return redirect("/openapi")


app.register_api(cliente_bp)
app.register_api(moeda_bp)
app.register_api(cotacao_bp)
app.register_api(banco_bp)
app.register_api(pld_bp)


if __name__ == "__main__":
    app.run(debug=True)
