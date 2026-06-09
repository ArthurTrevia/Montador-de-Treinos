const letrasDosTreinos = ["A", "B", "C", "D", "E"];
const chaveDoTreinoSalvo = "fitplanner-treinos-v2";
const chaveAntigaDoTreinoSalvo = "fitplanner-treinos-v1";

let treinoAtual = "";
let planoDeTreino = carregarPlano();

const tela = {
    abasTreino: document.getElementById("abasTreino"),
    botaoAdicionarTreino: document.getElementById("adicionarTreino"),
    formulario: document.getElementById("formularioExercicio"),
    tituloFormulario: document.getElementById("tituloFormulario"),
    tituloLista: document.getElementById("tituloLista"),
    listaExercicios: document.getElementById("listaExercicios"),
    contadorExercicios: document.getElementById("contadorExercicios"),
    totalExercicios: document.getElementById("totalExercicios"),
    totalTreinos: document.getElementById("totalTreinos"),
    nomeTreinoAtivo: document.getElementById("nomeTreinoAtivo"),
    folhaPdf: document.getElementById("folhaPdf"),
    botaoLimparTreino: document.getElementById("limparTreino")
};

function carregarPlano() {
    const treinoSalvo = localStorage.getItem(chaveDoTreinoSalvo);
    const treinoAntigo = localStorage.getItem(chaveAntigaDoTreinoSalvo);

    if (treinoSalvo) {
        try {
            return organizarPlanoSalvo(JSON.parse(treinoSalvo));
        } catch {
            return criarPlanoVazio();
        }
    }

    if (treinoAntigo) {
        try {
            return organizarPlanoAntigo(JSON.parse(treinoAntigo));
        } catch {
            return criarPlanoVazio();
        }
    }

    return criarPlanoVazio();
}

function criarPlanoVazio() {
    return {
        treinosCriados: [],
        exercicios: { A: [], B: [], C: [], D: [], E: [] }
    };
}

function organizarPlanoSalvo(planoSalvo) {
    const planoOrganizado = criarPlanoVazio();
    const treinosCriados = Array.isArray(planoSalvo.treinosCriados) ? planoSalvo.treinosCriados : [];

    planoOrganizado.treinosCriados = treinosCriados.filter((treino) => letrasDosTreinos.includes(treino));

    letrasDosTreinos.forEach((treino) => {
        const exercicios = Array.isArray(planoSalvo.exercicios?.[treino]) ? planoSalvo.exercicios[treino] : [];
        planoOrganizado.exercicios[treino] = exercicios.map(normalizarExercicio);
    });

    return planoOrganizado;
}

function organizarPlanoAntigo(planoAntigo) {
    const planoOrganizado = criarPlanoVazio();

    letrasDosTreinos.forEach((treino) => {
        const exercicios = Array.isArray(planoAntigo[treino]) ? planoAntigo[treino] : [];
        planoOrganizado.exercicios[treino] = exercicios.map(normalizarExercicio);

        if (planoOrganizado.exercicios[treino].length) {
            planoOrganizado.treinosCriados.push(treino);
        }
    });

    return planoOrganizado;
}

function normalizarExercicio(exercicio) {
    return {
        id: exercicio.id || crypto.randomUUID(),
        musculo: exercicio.musculo || exercicio.muscle || "",
        nome: exercicio.nome || exercicio.name || "",
        series: exercicio.series || exercicio.sets || "",
        repeticoes: exercicio.repeticoes || exercicio.reps || "",
        carga: exercicio.carga || exercicio.load || "",
        descanso: exercicio.descanso || exercicio.rest || "",
        observacoes: exercicio.observacoes || exercicio.notes || ""
    };
}

function salvarPlano() {
    localStorage.setItem(chaveDoTreinoSalvo, JSON.stringify(planoDeTreino));
}

function adicionarTreino() {
    if (planoDeTreino.treinosCriados.length >= letrasDosTreinos.length) return;

    const proximoTreino = letrasDosTreinos.find((treino) => !planoDeTreino.treinosCriados.includes(treino));
    if (!proximoTreino) return;

    planoDeTreino.treinosCriados.push(proximoTreino);
    treinoAtual = proximoTreino;

    salvarPlano();
    atualizarTela();
    document.getElementById("nomeExercicio").focus();
}

function pegarDadosDoFormulario() {
    return {
        id: crypto.randomUUID(),
        musculo: document.getElementById("grupoMuscular").value,
        nome: document.getElementById("nomeExercicio").value.trim(),
        series: document.getElementById("series").value,
        repeticoes: document.getElementById("repeticoes").value.trim(),
        carga: document.getElementById("carga").value.trim(),
        descanso: document.getElementById("descanso").value.trim(),
        observacoes: document.getElementById("observacoes").value.trim()
    };
}

function atualizarTela() {
    if (!planoDeTreino.treinosCriados.includes(treinoAtual)) {
        treinoAtual = planoDeTreino.treinosCriados[0] || "";
    }

    criarAbasDosTreinos();

    const existeTreinoSelecionado = Boolean(treinoAtual);
    const exerciciosDoTreino = existeTreinoSelecionado ? planoDeTreino.exercicios[treinoAtual] : [];
    const totalDeExercicios = letrasDosTreinos.reduce((total, treino) => total + planoDeTreino.exercicios[treino].length, 0);

    tela.formulario.classList.toggle("bloqueado", !existeTreinoSelecionado);
    tela.formulario.querySelectorAll("input, select, textarea, button[type='submit']").forEach((campo) => {
        campo.disabled = !existeTreinoSelecionado;
    });

    tela.tituloFormulario.textContent = existeTreinoSelecionado ? `Adicionar no Treino ${treinoAtual}` : "Adicione um treino";
    tela.tituloLista.textContent = existeTreinoSelecionado ? `Treino ${treinoAtual}` : "Nenhum treino";
    tela.nomeTreinoAtivo.textContent = existeTreinoSelecionado ? `Treino ${treinoAtual}` : "Nenhum";
    tela.contadorExercicios.textContent = `${exerciciosDoTreino.length} exercicio${exerciciosDoTreino.length === 1 ? "" : "s"}`;
    tela.totalExercicios.textContent = totalDeExercicios;
    tela.totalTreinos.textContent = `${planoDeTreino.treinosCriados.length}/5`;
    tela.botaoAdicionarTreino.disabled = planoDeTreino.treinosCriados.length >= letrasDosTreinos.length;

    tela.listaExercicios.innerHTML = criarConteudoDaLista(existeTreinoSelecionado, exerciciosDoTreino);
    tela.folhaPdf.innerHTML = criarConteudoDoPdf();
}

function criarAbasDosTreinos() {
    tela.abasTreino.innerHTML = planoDeTreino.treinosCriados.map((treino) => `
        <button class="aba ${treino === treinoAtual ? "ativo" : ""}" type="button" data-treino="${treino}">
            ${treino}
        </button>
    `).join("");
}

function criarConteudoDaLista(existeTreinoSelecionado, exerciciosDoTreino) {
    if (!existeTreinoSelecionado) {
        return `<div class="vazio">Clique em adicionar treino para criar o Treino A.</div>`;
    }

    if (!exerciciosDoTreino.length) {
        return `<div class="vazio">Nenhum exercicio no Treino ${treinoAtual} ainda.</div>`;
    }

    return exerciciosDoTreino.map(criarCartaoExercicio).join("");
}

function criarConteudoDoPdf() {
    const treinosMontados = planoDeTreino.treinosCriados.filter((treino) => planoDeTreino.exercicios[treino].length);

    if (!treinosMontados.length) {
        return `<div class="sem-treino-pdf">Nenhum treino montado ainda.</div>`;
    }

    return treinosMontados.map(criarResumoDoTreino).join("");
}

function criarCartaoExercicio(exercicio, posicao) {
    return `
        <article class="cartao-exercicio">
            <div>
                <span class="musculo">${escaparHtml(exercicio.musculo)}</span>
                <h4>${escaparHtml(exercicio.nome)}</h4>
            </div>
            <div class="detalhes-exercicio">
                <span>${escaparHtml(exercicio.series)} series</span>
                <span>${escaparHtml(exercicio.repeticoes)} reps</span>
                <span>${escaparHtml(exercicio.carga || "Carga livre")}</span>
                <span>${escaparHtml(exercicio.descanso || "Sem descanso")}</span>
            </div>
            ${exercicio.observacoes ? `<p>${escaparHtml(exercicio.observacoes)}</p>` : ""}
            <div class="acoes-cartao">
                <button type="button" data-mover="subir" data-posicao="${posicao}">Subir</button>
                <button type="button" data-mover="descer" data-posicao="${posicao}">Descer</button>
                <button type="button" data-remover="${exercicio.id}">Remover</button>
            </div>
        </article>
    `;
}

function criarResumoDoTreino(treino) {
    const linhas = planoDeTreino.exercicios[treino].map((exercicio) => `
        <tr>
            <td>${escaparHtml(exercicio.musculo)}</td>
            <td>${escaparHtml(exercicio.nome)}</td>
            <td>${escaparHtml(exercicio.series)}</td>
            <td>${escaparHtml(exercicio.repeticoes)}</td>
            <td>${escaparHtml(exercicio.carga || "-")}</td>
            <td>${escaparHtml(exercicio.descanso || "-")}</td>
            <td>${escaparHtml(exercicio.observacoes || "-")}</td>
        </tr>
    `).join("");

    return `
        <article class="bloco-resumo">
            <h3>Treino ${treino}</h3>
            <table>
                <thead>
                    <tr>
                        <th>Grupo</th>
                        <th>Exercicio</th>
                        <th>Series</th>
                        <th>Reps</th>
                        <th>Carga</th>
                        <th>Descanso</th>
                        <th>Obs.</th>
                    </tr>
                </thead>
                <tbody>${linhas}</tbody>
            </table>
        </article>
    `;
}

function escaparHtml(valor) {
    return String(valor).replace(/[&<>"']/g, (caractere) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[caractere]));
}

tela.botaoAdicionarTreino.addEventListener("click", adicionarTreino);

tela.abasTreino.addEventListener("click", (evento) => {
    const treinoEscolhido = evento.target.dataset.treino;
    if (!treinoEscolhido) return;

    treinoAtual = treinoEscolhido;
    atualizarTela();
});

tela.formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!treinoAtual) return;

    const exercicio = pegarDadosDoFormulario();
    if (!exercicio.nome) return;

    planoDeTreino.exercicios[treinoAtual].push(exercicio);
    salvarPlano();

    tela.formulario.reset();
    document.getElementById("series").value = 3;
    document.getElementById("repeticoes").value = "10-12";
    document.getElementById("descanso").value = "60s";

    atualizarTela();
    document.getElementById("nomeExercicio").focus();
});

tela.listaExercicios.addEventListener("click", (evento) => {
    if (!treinoAtual) return;

    const idParaRemover = evento.target.dataset.remover;
    const direcaoMovimento = evento.target.dataset.mover;
    const posicaoAtual = Number(evento.target.dataset.posicao);

    if (idParaRemover) {
        planoDeTreino.exercicios[treinoAtual] = planoDeTreino.exercicios[treinoAtual].filter((exercicio) => exercicio.id !== idParaRemover);
    }

    if (direcaoMovimento) {
        const novaPosicao = direcaoMovimento === "subir" ? posicaoAtual - 1 : posicaoAtual + 1;

        if (novaPosicao >= 0 && novaPosicao < planoDeTreino.exercicios[treinoAtual].length) {
            const lista = planoDeTreino.exercicios[treinoAtual];
            [lista[posicaoAtual], lista[novaPosicao]] = [lista[novaPosicao], lista[posicaoAtual]];
        }
    }

    salvarPlano();
    atualizarTela();
});

tela.botaoLimparTreino.addEventListener("click", () => {
    if (!treinoAtual || !planoDeTreino.exercicios[treinoAtual].length) return;

    const podeLimpar = confirm(`Limpar todos os exercicios do Treino ${treinoAtual}?`);
    if (!podeLimpar) return;

    planoDeTreino.exercicios[treinoAtual] = [];
    salvarPlano();
    atualizarTela();
});

document.querySelectorAll("[data-acao='imprimir']").forEach((botao) => {
    botao.addEventListener("click", () => window.print());
});

atualizarTela();
