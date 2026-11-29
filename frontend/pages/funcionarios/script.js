document.addEventListener("DOMContentLoaded", () => {
    function formatGradeBadge(v) {
        if (v === null || v === undefined) return "—";
        const num = Number(v);
        const cls = num >= 8.5 ? "badge-green" : num >= 7 ? "badge-blue" : "badge-red";
        return `<span class="badge ${cls}">${formatNumber(num, 2)}</span>`;
    }

    const controllers = {
        recreadores: setupDomainController({
            formId: "form-recreadores",
            endpoint: "/api/consultas/recreadores",
            tableContainerId: "table-recreadores",
            countBadgeId: "count-recreadores",
            presetsSelector: ".preset-recreadores",
            resetBtnId: "reset-recreadores",
            getParams: (form) => ({
                top_girassois: form.elements.top_girassois.value,
                ordenar_por: form.elements.ordenar_por.value,
                ordem: form.elements.ordem.value,
                limite: form.elements.limite.value,
            }),
            columns: [
                { key: "nome_recreador", label: "Recreador" },
                {
                    key: "media_notas",
                    label: "Média das Notas",
                    render: formatGradeBadge,
                },
                {
                    key: "maior_nota",
                    label: "Maior Nota",
                    render: formatGradeBadge,
                },
                {
                    key: "menor_nota",
                    label: "Menor Nota",
                    render: formatGradeBadge,
                },
            ],
        }),

        professores: setupDomainController({
            formId: "form-professores",
            endpoint: "/api/consultas/professores",
            tableContainerId: "table-professores",
            countBadgeId: "count-professores",
            presetsSelector: ".preset-professores",
            resetBtnId: "reset-professores",
            getParams: (form) => ({
                ordenar_por: form.elements.ordenar_por.value,
                ordem: form.elements.ordem.value,
                limite: form.elements.limite.value,
            }),
            columns: [
                { key: "nome_professor", label: "Professor" },
                {
                    key: "media_notas_coordenador",
                    label: "Média (Coordenador)",
                    render: formatGradeBadge,
                },
                {
                    key: "maior_nota_coordenador",
                    label: "Maior Nota (Coordenador)",
                    render: formatGradeBadge,
                },
                {
                    key: "media_notas_alunos",
                    label: "Média dos Alunos",
                    render: formatGradeBadge,
                },
            ],
        }),

        coordenadores: setupDomainController({
            formId: "form-coordenadores",
            endpoint: "/api/consultas/coordenadores",
            tableContainerId: "table-coordenadores",
            countBadgeId: "count-coordenadores",
            presetsSelector: ".preset-coordenadores",
            resetBtnId: "reset-coordenadores",
            getParams: (form) => ({
                coordenador: form.elements.coordenador.value,
                ultimos_meses: normalizeUltimosMeses(form.elements.ultimos_meses.value),
                ordenar_por: form.elements.ordenar_por.value,
                ordem: form.elements.ordem.value,
                limite: form.elements.limite.value,
            }),
            columns: [
                { key: "nome_coordenador", label: "Coordenador" },
                {
                    key: "media_notas_professores",
                    label: "Média (Professores)",
                    render: formatGradeBadge,
                },
                {
                    key: "media_notas_recreadores",
                    label: "Média (Recreadores)",
                    render: formatGradeBadge,
                },
                {
                    key: "total_avaliacoes",
                    label: "Total de Avaliações",
                    render: (v) => formatInt(v),
                },
                {
                    key: "qtd_contatos",
                    label: "Contatos com Responsáveis",
                    render: (v) => `<span class="badge badge-gold">${formatInt(v)}</span>`,
                },
            ],
        }),

        carga: setupDomainController({
            formId: "form-carga",
            endpoint: "/api/consultas/carga-trabalho",
            tableContainerId: "table-carga",
            countBadgeId: "count-carga",
            presetsSelector: ".preset-carga",
            resetBtnId: "reset-carga",
            getParams: (form) => ({
                ultimos_meses: normalizeUltimosMeses(form.elements.ultimos_meses.value),
                perfil: form.elements.perfil.value,
                ordenar_por: form.elements.ordenar_por.value,
                ordem: form.elements.ordem.value,
                limite: form.elements.limite.value,
            }),
            columns: [
                { key: "nome_funcionario", label: "Funcionário" },
                {
                    key: "qtd_atividades",
                    label: "Atividades",
                    render: (v) => formatInt(v),
                },
                {
                    key: "qtd_oferecimentos",
                    label: "Oferecimentos",
                    render: (v) => formatInt(v),
                },
                {
                    key: "disponibilidades",
                    label: "Disponibilidades",
                    render: (v) => renderTagList(v, ["Nenhuma"], "badge-blue"),
                },
            ],
        }),
    };

    const tabs = initDomainTabs((tabId) => {
        if (controllers[tabId]) {
            controllers[tabId].ensureLoaded();
        }
    });

    tabs.activate("recreadores");
});
