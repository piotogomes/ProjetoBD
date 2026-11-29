from servicos.database.manager import DatabaseManager


# Lista de alunos (tela da coordenação)
def listar_alunos(
    busca=None,
    escolaridade=None,
    ordenar_por="nome",   # "nome", "idade", "girassois", "media_notas", "atividades"
    ordem="asc"
):
    # Subconsultas escalares evitam a multiplicação de linhas que
    # aconteceria se fizéssemos JOIN com participação e matrícula juntas.
    query = """
        SELECT al.cpf,
               al.nome,
               al.data_nasc,
               DATE_PART('year', AGE(CURRENT_DATE, al.data_nasc))::INT AS idade,
               al.escolaridade,
               COALESCE((
                   SELECT SUM(p.girassol_recebido)
                   FROM participacao p
                   WHERE p.cpf_aluno = al.cpf
               ), 0) AS total_girassois,
               (
                   SELECT COUNT(DISTINCT p.cod_atividade)
                   FROM participacao p
                   WHERE p.cpf_aluno = al.cpf
               ) AS qtd_atividades,
               (
                   SELECT ROUND(AVG(m.nota_recebida), 2)
                   FROM matricula m
                   WHERE m.cpf_aluno = al.cpf
               ) AS media_notas,
               (
                   SELECT COUNT(*)
                   FROM aluno_necessidade an
                   WHERE an.cpf_aluno = al.cpf
               ) AS qtd_necessidades
        FROM aluno al
        WHERE 1 = 1
    """
    parametros = []

    if busca:
        query += " AND (al.nome ILIKE %s OR al.cpf ILIKE %s)"
        parametros.extend([f"%{busca}%", f"%{busca}%"])

    if escolaridade:
        query += " AND al.escolaridade = %s"
        parametros.append(escolaridade)

    colunas_ordenacao = {
        "nome": "al.nome",
        "idade": "idade",
        "girassois": "total_girassois",
        "media_notas": "media_notas",
        "atividades": "qtd_atividades",
    }
    coluna = colunas_ordenacao.get(ordenar_por, "al.nome")
    direcao = "DESC" if str(ordem).lower() == "desc" else "ASC"
    query += f" ORDER BY {coluna} {direcao} NULLS LAST, al.nome ASC"

    db = DatabaseManager()
    try:
        return db.execute_select_all(query, tuple(parametros))
    finally:
        db.close()


def listar_escolaridades():
    db = DatabaseManager()
    try:
        linhas = db.execute_select_all(
            """
            SELECT DISTINCT escolaridade
            FROM aluno
            WHERE escolaridade IS NOT NULL
            ORDER BY escolaridade
            """
        )
        return [linha["escolaridade"] for linha in linhas]
    finally:
        db.close()


# Perfil completo de um aluno
def obter_perfil_aluno(cpf):
    db = DatabaseManager()
    try:
        aluno = db.execute_select_one(
            """
            SELECT al.cpf,
                   al.nome,
                   al.data_nasc,
                   DATE_PART('year', AGE(CURRENT_DATE, al.data_nasc))::INT AS idade,
                   al.endereco,
                   al.escolaridade
            FROM aluno al
            WHERE al.cpf = %s
            """,
            (cpf,)
        )

        if not aluno:
            return None

        resumo = db.execute_select_one(
            """
            SELECT
                COALESCE((SELECT SUM(p.girassol_recebido)
                          FROM participacao p
                          WHERE p.cpf_aluno = %s), 0) AS total_girassois,
                (SELECT COUNT(*)
                 FROM participacao p
                 WHERE p.cpf_aluno = %s) AS qtd_participacoes,
                (SELECT ROUND(AVG(p.girassol_recebido), 2)
                 FROM participacao p
                 WHERE p.cpf_aluno = %s) AS media_girassois,
                (SELECT COUNT(*)
                 FROM matricula m
                 WHERE m.cpf_aluno = %s) AS qtd_disciplinas,
                (SELECT ROUND(AVG(m.nota_recebida), 2)
                 FROM matricula m
                 WHERE m.cpf_aluno = %s) AS media_notas
            """,
            (cpf, cpf, cpf, cpf, cpf)
        )

        responsaveis = db.execute_select_all(
            """
            SELECT r.cpf,
                   r.nome,
                   r.telefone,
                   r.endereco,
                   COALESCE(
                       STRING_AGG(DISTINCT c.motivo || ' (' || f.nome || ')', '; '),
                       ''
                   ) AS contatos
            FROM possui_resp_aluno pra
            JOIN responsavel r ON r.cpf = pra.cpf_responsavel
            LEFT JOIN contato c ON c.cpf_responsavel = r.cpf
            LEFT JOIN funcionario f ON f.cpf = c.cpf_coordenador
            WHERE pra.cpf_aluno = %s
            GROUP BY r.cpf, r.nome, r.telefone, r.endereco
            ORDER BY r.nome
            """,
            (cpf,)
        )

        interesses = db.execute_select_all(
            """
            SELECT interesse
            FROM aluno_interesse
            WHERE cpf_aluno = %s
            ORDER BY interesse
            """,
            (cpf,)
        )

        necessidades = db.execute_select_all(
            """
            SELECT cuidado_especial
            FROM aluno_necessidade
            WHERE cpf_aluno = %s
            ORDER BY cuidado_especial
            """,
            (cpf,)
        )

        # Nota do aluno comparada com a média da disciplina
        # (subconsulta correlacionada, como no domínio 2).
        disciplinas = db.execute_select_all(
            """
            SELECT d.cod,
                   d.nome AS disciplina,
                   m.nota_recebida,
                   ROUND((
                       SELECT AVG(m2.nota_recebida)
                       FROM matricula m2
                       WHERE m2.cod_disciplina = m.cod_disciplina
                   ), 2) AS media_disciplina
            FROM matricula m
            JOIN disciplina d ON d.cod = m.cod_disciplina
            WHERE m.cpf_aluno = %s
            ORDER BY d.nome
            """,
            (cpf,)
        )

        # Cada participação com o(s) recreador(es) que ministraram
        # a atividade naquele dia.
        participacoes = db.execute_select_all(
            """
            SELECT p.data_participacao,
                   a.cod AS cod_atividade,
                   a.nome AS atividade,
                   a.local_atividade,
                   p.girassol_recebido,
                   COALESCE(STRING_AGG(DISTINCT f.nome, ', '), '') AS recreadores
            FROM participacao p
            JOIN atividade a ON a.cod = p.cod_atividade
            LEFT JOIN ministra_atividade ma
                   ON ma.cod_atividade = p.cod_atividade
                  AND ma.data_atividade = p.data_participacao
            LEFT JOIN funcionario f ON f.cpf = ma.cpf_recreador
            WHERE p.cpf_aluno = %s
            GROUP BY p.data_participacao, a.cod, a.nome,
                     a.local_atividade, p.girassol_recebido
            ORDER BY p.data_participacao DESC
            """,
            (cpf,)
        )

        girassois_por_atividade = db.execute_select_all(
            """
            SELECT a.nome AS atividade,
                   SUM(p.girassol_recebido) AS total_girassois,
                   COUNT(*) AS qtd_participacoes
            FROM participacao p
            JOIN atividade a ON a.cod = p.cod_atividade
            WHERE p.cpf_aluno = %s
            GROUP BY a.cod, a.nome
            ORDER BY total_girassois DESC
            """,
            (cpf,)
        )

        return {
            "aluno": aluno,
            "resumo": resumo,
            "responsaveis": responsaveis,
            "interesses": [linha["interesse"] for linha in interesses],
            "necessidades": [linha["cuidado_especial"] for linha in necessidades],
            "disciplinas": disciplinas,
            "participacoes": participacoes,
            "girassois_por_atividade": girassois_por_atividade,
        }
    finally:
        db.close()
