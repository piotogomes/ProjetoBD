from flask import Blueprint, request, jsonify, session
from servicos.alunos import (
    listar_alunos,
    listar_escolaridades,
    obter_perfil_aluno,
)

alunos_bp = Blueprint("alunos_api", __name__, url_prefix="/api/alunos")


def _apenas_coordenador():
    """Retorna uma resposta de erro se quem chamou não for coordenador."""
    if "user_id" not in session:
        return jsonify({"erro": "Sessão expirada. Faça login novamente."}), 401
    if session.get("perfil") != "COORDENADOR":
        return jsonify({"erro": "Acesso restrito a coordenadores."}), 403
    return None


# Lista de alunos com busca, filtro e ordenação
@alunos_bp.route("", methods=["GET"])
def rota_listar_alunos():
    bloqueio = _apenas_coordenador()
    if bloqueio:
        return bloqueio

    dados = listar_alunos(
        busca=request.args.get("busca"),
        escolaridade=request.args.get("escolaridade"),
        ordenar_por=request.args.get("ordenar_por", default="nome"),
        ordem=request.args.get("ordem", default="asc"),
    )
    return jsonify({"total": len(dados), "dados": dados}), 200


@alunos_bp.route("/escolaridades", methods=["GET"])
def rota_escolaridades():
    bloqueio = _apenas_coordenador()
    if bloqueio:
        return bloqueio

    dados = listar_escolaridades()
    return jsonify({"total": len(dados), "dados": dados}), 200


# Perfil completo de um aluno
@alunos_bp.route("/<cpf>", methods=["GET"])
def rota_perfil_aluno(cpf):
    bloqueio = _apenas_coordenador()
    if bloqueio:
        return bloqueio

    perfil = obter_perfil_aluno(cpf)
    if perfil is None:
        return jsonify({"erro": "Aluno não encontrado."}), 404
    return jsonify(perfil), 200
