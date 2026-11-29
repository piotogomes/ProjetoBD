document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("form-alunos");
    const container = document.getElementById("lista-alunos");
    const countBadge = document.getElementById("count-alunos");
    const selectEscolaridade = document.getElementById("alunos-escolaridade");
    const resetBtn = document.getElementById("reset-alunos");

    function iniciais(nome) {
        return String(nome || "")
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((parte) => parte[0].toUpperCase())
            .join("");
    }

    function badgeNota(valor) {
        if (valor === null || valor === undefined) return '<span class="text-muted">Sem notas</span>';
        const num = Number(valor);
        const cls = num >= 8.5 ? "badge-green" : num >= 6 ? "badge-blue" : "badge-red";
        return `<span class="badge ${cls}">${formatNumber(num, 2)}</span>`;
    }

    function linkPerfil(cpf) {
        return `/alunos/${encodeURIComponent(cpf)}`;
    }

    function renderLista(alunos) {
        if (!alunos.length) {
            container.innerHTML = '<div class="state-box">Nenhum aluno encontrado para os filtros informados.</div>';
            return;
        }

        const linhas = alunos
            .map((al) => {
                const necessidades = Number(al.qtd_necessidades) > 0
                    ? `<span class="badge badge-red" title="Possui cuidados especiais">⚕ ${formatInt(al.qtd_necessidades)}</span>`
                    : "";
                return `
                <tr class="row-link" data-href="${linkPerfil(al.cpf)}" tabindex="0">
                    <td>
                        <a class="aluno-cell" href="${linkPerfil(al.cpf)}">
                            <span class="avatar">${escapeHtml(iniciais(al.nome))}</span>
                            <span>
                                <strong>${escapeHtml(al.nome)}</strong>
                                <small>${escapeHtml(al.cpf)}</small>
                            </span>
                        </a>
                    </td>
                    <td>${al.idade ?? "—"} anos</td>
                    <td>${escapeHtml(al.escolaridade || "—")}</td>
                    <td><span class="badge badge-gold">🌻 ${formatInt(al.total_girassois)}</span></td>
                    <td>${formatInt(al.qtd_atividades)}</td>
                    <td>${badgeNota(al.media_notas)}</td>
                    <td>${necessidades}</td>
                    <td class="cta-cell">Ver perfil →</td>
                </tr>`;
            })
            .join("");

        container.innerHTML = `
            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Aluno</th>
                            <th>Idade</th>
                            <th>Escolaridade</th>
                            <th>Girassóis</th>
                            <th>Atividades</th>
                            <th>Média</th>
                            <th>Cuidados</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>${linhas}</tbody>
                </table>
            </div>`;
    }

    // A linha inteira é clicável (e acessível pelo teclado com Enter)
    container.addEventListener("click", (e) => {
        const linha = e.target.closest(".row-link");
        if (linha && !e.target.closest("a")) window.location.href = linha.dataset.href;
    });
    container.addEventListener("keydown", (e) => {
        const linha = e.target.closest(".row-link");
        if (linha && e.key === "Enter") window.location.href = linha.dataset.href;
    });

    async function carregarEscolaridades() {
        try {
            const payload = await fetchConsulta("/api/alunos/escolaridades");
            (payload.dados || []).forEach((esc) => {
                const opt = document.createElement("option");
                opt.value = esc;
                opt.textContent = esc;
                selectEscolaridade.appendChild(opt);
            });
        } catch (err) {
            console.error(err);
        }
    }

    async function carregarAlunos() {
        container.innerHTML = '<div class="state-box">Carregando alunos...</div>';
        try {
            const payload = await fetchConsulta("/api/alunos", {
                busca: form.elements.busca.value,
                escolaridade: form.elements.escolaridade.value,
                ordenar_por: form.elements.ordenar_por.value,
                ordem: form.elements.ordem.value,
            });
            const dados = payload.dados || [];
            countBadge.textContent = `${dados.length} ${dados.length === 1 ? "aluno" : "alunos"}`;
            renderLista(dados);
        } catch (err) {
            countBadge.textContent = "Erro";
            container.innerHTML = `<div class="state-box error">${escapeHtml(err.message)}</div>`;
        }
    }

    // Busca enquanto digita, com um pequeno atraso
    let timer = null;
    form.elements.busca.addEventListener("input", () => {
        clearTimeout(timer);
        timer = setTimeout(carregarAlunos, 300);
    });
    ["escolaridade", "ordenar_por", "ordem"].forEach((nome) => {
        form.elements[nome].addEventListener("change", carregarAlunos);
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        carregarAlunos();
    });

    resetBtn.addEventListener("click", () => {
        form.reset();
        carregarAlunos();
    });

    carregarEscolaridades();
    carregarAlunos();
});
