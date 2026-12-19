"""Configuração do PyTest.

Antes de importar a API, aponta o banco para uma pasta temporária. Assim os
testes não mexem no banco de desenvolvimento (database/db.sqlite3).
"""

import os
import tempfile

os.environ["DB_PATH"] = tempfile.mkdtemp(prefix="pld_teste_") + "/"
