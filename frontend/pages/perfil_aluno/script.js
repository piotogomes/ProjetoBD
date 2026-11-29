document.addEventListener("DOMContentLoaded", () => {
    const root = document.getElementById("perfil-root");
    const conteudo = document.getElementById("perfil-conteudo");
    const cpf = root.dataset.cpf;

    function iniciais(nome) {
        return String(nome || "")
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((parte) => parte[0].toUpperCase())
            .join("");
    }

    function badgeNota(valor) {
        if (valor === null || valor === undefined) return '<span class="text-muted">Não lançada</span>';
        const num = Number(valor);
        const cls = num >= 8.5 ? "badge-green" : num >= 6 ? "badge-blue" : "badge-red";
        return `<span class="badge ${cls}">${formatNumber(num, 2)}</span>`;
    }

    function badges(lista, classe, vazio) {
        if (!lista || !lista.length) return `<span class="text-muted">${escapeHtml(vazio)}</span>`;
        return `<div class="tag-list">${lista
            .map((item) => `<span class="badge ${classe}">${escapeHtml(item)}</span>`)
            .join("")}</div>`;
    }

    function resumoItem(rotulo, valor) {
        return `
            <div class="summary-item">
                <div class="summary-label">${escapeHtml(rotulo)}</div>
                <div class="summary-value">${valor}</div>
            </div>`;
    }

    function renderHero(aluno) {
        return `
            <section class="card perfil-hero">
                <span class="avatar avatar-lg">${escapeHtml(iniciais(aluno.nome))}</span>
                <div class="perfil-hero-info">
                    <h1>${escapeHtml(aluno.nome)}</h1>
                    <p class="perfil-sub">
                        ${aluno.idade ?? "—"} anos · ${escapeHtml(aluno.escolaridade || "Escolaridade não informada")}
                    </p>
                    <dl class="perfil-dados">
                        <div><dt>CPF</dt><dd>${escapeHtml(aluno.cpf)}</dd></div>
                        <div><dt>Nascimento</dt><dd>${formatDateBR(aluno.data_nasc)}</dd></div>
                        <div><dt>Endereço</dt><dd>${escapeHtml(aluno.endereco || "—")}</dd></div>
                    </dl>
                </div>
            </section>`;
    }

    function renderResumo(resumo) {
        return `
            <div class="summary-strip">
                ${resumoItem("Girassóis acumulados", `🌻 ${formatInt(resumo.total_girassois)}`)}
                ${resumoItem("Participações", formatInt(resumo.qtd_participacoes))}
                ${resumoItem("Média por participação", formatNumber(resumo.media_girassois, 2))}
                ${resumoItem("Disciplinas", formatInt(resumo.qtd_disciplinas))}
                ${resumoItem("Média das notas", formatNumber(resumo.media_notas, 2))}
            </div>`;
    }

    function renderResponsaveis(responsaveis) {
        if (!responsaveis.length) {
            return '<div class="state-box">Nenhum responsável vinculado.</div>';
        }
        return responsaveis
            .map((r) => {
                const contatos = r.contatos
                    ? `<ul class="contatos">${r.contatos
                          .split("; ")
                          .map((c) => `<li>${escapeHtml(c)}</li>`)
                          .join("")}</ul>`
                    : '<p class="text-muted">Nenhum contato registrado com a coordenação.</p>';
                return `
                    <div class="resp-card">
                        <strong>${escapeHtml(r.nome)}</strong>
                        <p class="text-muted">📞 ${escapeHtml(r.telefone || "—")}</p>
                        <p class="text-muted">📍 ${escapeHtml(r.endereco || "—")}</p>
                        <p class="mini-label">Contatos com a coordenação</p>
                        ${contatos}
                    </div>`;
            })
            .join("");
    }

    function renderDisciplinas(disciplinas) {
        if (!disciplinas.length) {
            return '<div class="state-box">O aluno ainda não está matriculado em disciplinas.</div>';
        }
        const linhas = disciplinas
            .map((d) => {
                let situacao = '<span class="text-muted">—</span>';
                if (d.nota_recebida !== null && d.media_disciplina !== null) {
                    const acima = Number(d.nota_recebida) >= Number(d.media_disciplina);
                    situacao = acima
                        ? '<span class="badge badge-green">Acima da média</span>'
                        : '<span class="badge badge-red">Abaixo da média</span>';
                }
                return `
                    <tr>
                        <td>${escapeHtml(d.disciplina)}</td>
                        <td>${badgeNota(d.nota_recebida)}</td>
                        <td>${formatNumber(d.media_disciplina, 2)}</td>
                        <td>${situacao}</td>
                    </tr>`;
            })
            .join("");
        return `
            <div class="table-wrapper">
                <table>
                    <thead><tr><th>Disciplina</th><th>Nota</th><th>Média da disciplina</th><th>Situação</th></tr></thead>
                    <tbody>${linhas}</tbody>
                </table>
            </div>`;
    }

    function renderGirassoisPorAtividade(lista) {
        if (!lista.length) {
            return '<div class="state-box">Nenhuma participação em atividades.</div>';
        }
        const maior = Math.max(...lista.map((i) => Number(i.total_girassois) || 0), 1);
        return `<div class="bars">${lista
            .map((i) => {
                const pct = Math.round(((Number(i.total_girassois) || 0) / maior) * 100);
                return `
                    <div class="bar-row">
                        <span class="bar-label">${escapeHtml(i.atividade)}</span>
                        <span class="bar-track"><span class="bar-fill" style="width:${pct}%"></span></span>
                        <span class="bar-value">🌻 ${formatInt(i.total_girassois)}</span>
                    </div>`;
            })
            .join("")}</div>`;
    }

    function renderParticipacoes(participacoes) {
        if (!participacoes.length) {
            return '<div class="state-box">Nenhuma participação registrada.</div>';
        }
        const linhas = participacoes
            .map(
                (p) => `
                <tr>
                    <td>${formatDateBR(p.data_participacao)}</td>
                    <td>${escapeHtml(p.atividade)}</td>
                    <td>${escapeHtml(p.local_atividade || "—")}</td>
                    <td>${p.recreadores ? escapeHtml(p.recreadores) : '<span class="text-muted">—</span>'}</td>
                    <td><span class="badge badge-gold">🌻 ${formatInt(p.girassol_recebido)}</span></td>
                </tr>`
            )
            .join("");
        return `
            <div class="table-wrapper">
                <table>
                    <thead><tr><th>Data</th><th>Atividade</th><th>Local</th><th>Recreador(es)</th><th>Girassóis</th></tr></thead>
                    <tbody>${linhas}</tbody>
                </table>
            </div>`;
    }

    function renderPerfil(perfil) {
        document.title = `${perfil.aluno.nome} - Projeto Girassol`;
        conteudo.innerHTML = `
            ${renderHero(perfil.aluno)}
            ${renderResumo(perfil.resumo)}

            <div class="perfil-grid">
                <section class="card">
                    <div class="card-title-row"><h2>Responsáveis</h2></div>
                    <div class="resp-list">${renderResponsaveis(perfil.responsaveis)}</div>
                </section>

                <section class="card">
                    <div class="card-title-row"><h2>Interesses</h2></div>
                    ${badges(perfil.interesses, "badge-blue", "Nenhum interesse cadastrado.")}
                    <div class="card-title-row espaco-topo"><h2>Cuidados especiais</h2></div>
                    ${badges(perfil.necessidades, "badge-red", "Nenhum cuidado especial cadastrado.")}
                </section>
            </div>

            <section class="card">
                <div class="card-title-row"><h2>Desempenho nas disciplinas</h2></div>
                ${renderDisciplinas(perfil.disciplinas)}
            </section>

            <section class="card">
                <div class="card-title-row"><h2>Girassóis por atividade</h2></div>
                ${renderGirassoisPorAtividade(perfil.girassois_por_atividade)}
            </section>

            <section class="card">
                <div class="card-title-row"><h2>Histórico de participações</h2></div>
                ${renderParticipacoes(perfil.participacoes)}
            </section>`;
    }

    async function carregarPerfil() {
        try {
            const perfil = await fetchConsulta(`/api/alunos/${encodeURIComponent(cpf)}`);
            renderPerfil(perfil);
        } catch (err) {
            conteudo.innerHTML = `<div class="card"><div class="state-box error">${escapeHtml(err.message)}</div></div>`;
        }
    }

    carregarPerfil();
});
