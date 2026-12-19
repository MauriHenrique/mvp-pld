from flask_openapi3 import APIBlueprint, Tag

from model import Session
from model.cotacao import Cotacao

from ml import classificar_remessa, MoedaNaoSuportadaError

from schemas import (
    CotacaoIdSchema,
    RemessaAnaliseViewSchema,
    ErrorSchema
)

from logger import logger


pld_tag = Tag(
    name="Análise PLD",
    description="Classificação de remessas para prevenção à lavagem de dinheiro"
)

pld_bp = APIBlueprint(
    "pld",
    __name__,
    abp_tags=[pld_tag]
)


@pld_bp.post(
    '/analisar_remessa',
    responses={
        "200": RemessaAnaliseViewSchema,
        "404": ErrorSchema,
        "400": ErrorSchema
    }
)
def analisar_remessa(query: CotacaoIdSchema):
    """Classifica uma remessa (cotação) como normal ou suspeita de lavagem."""

    session = Session()

    try:
        cotacao = session.query(Cotacao).filter(
            Cotacao.id == query.id
        ).first()

        if not cotacao:
            error_msg = "erro_cotacao"

            logger.warning(error_msg)

            return {"message": error_msg}, 404

        resultado = classificar_remessa(cotacao)

        logger.info(
            f"Remessa '{cotacao.codigo}' classificada como '{resultado}'"
        )

        return {
            "id": cotacao.id,
            "codigo": cotacao.codigo,
            "resultado": resultado
        }, 200

    except MoedaNaoSuportadaError as e:
        logger.warning(str(e))

        return {"message": str(e)}, 400

    except Exception as e:
        error_msg = "Não foi possível analisar a remessa."

        logger.error(
            f"{error_msg} Erro: {str(e)}"
        )

        return {"message": error_msg}, 400

    finally:
        session.close()
