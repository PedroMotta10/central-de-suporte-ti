let chamados = JSON.parse(localStorage.getItem("chamados")) || [
  {
    usuario: "Maria",
    problema: "Sem acesso à internet",
    status: "Aberto",
    prioridade: "Alta",
    data: "26/05/2026 09:00"
  },

  {
    usuario: "João",
    problema: "Impressora não imprime",
    status: "Em andamento",
    prioridade: "Média",
    data: "26/05/2026 09:30"
  },

  {
    usuario: "Ana",
    problema: "Sistema travando",
    status: "Finalizado",
    prioridade: "Baixa",
    data: "26/05/2026 10:00"
  },

  {
    usuario: "Carlos",
    problema: "Erro no sistema",
    status: "Aberto",
    prioridade: "Alta",
    data: "26/05/2026 10:20"
  }
];

// CARDS

function atualizarCards() {

  const chamadosFinalizados = chamados.filter(
    chamado => chamado.status === "Finalizado"
  ).length;

  const totalChamados = chamados.length;

  const chamadosCriticos = chamados.filter(
    chamado => chamado.prioridade === "Alta"
  ).length;

  animarContador("total-chamados", totalChamados);

  animarContador("chamados-criticos", chamadosCriticos);

  animarContador("chamados-finalizados", chamadosFinalizados);

  const percentualFinalizados =
    totalChamados > 0
      ? ((chamadosFinalizados / totalChamados) * 100).toFixed(1)
      : 0;

  document.getElementById("estatistica-finalizados").textContent =
    `${percentualFinalizados}% dos chamados foram finalizados`;
}

atualizarCards();

// TABELA

const tabelaChamados = document.getElementById("tabela-chamados");

function renderizarChamados(listaChamados) {

  tabelaChamados.innerHTML = "";

  const listaChamadosOrdenados = [...listaChamados].sort((a, b) => {

    const prioridades = {
      "Alta": 1,
      "Média": 2,
      "Baixa": 3
    };

    return prioridades[a.prioridade] - prioridades[b.prioridade];
  });

  if (listaChamados.length === 0) {

    tabelaChamados.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center;">
          Nenhum chamado encontrado
        </td>
      </tr>
    `;

    return;
  }

  listaChamadosOrdenados.forEach((chamado, index) => {

    const linha = document.createElement("tr");

    if (chamado.prioridade === "Alta") {
      linha.classList.add("linha-critica");
    }

    if (chamado.status === "Finalizado") {
      linha.classList.add("linha-finalizada");
    }

    linha.innerHTML = `
      <td>${chamado.usuario}</td>

      <td>${chamado.problema}</td>

      <td>
        <span class="status ${definirClasseStatus(chamado.status)}">
          ${chamado.status}
        </span>
      </td>

      <td>
        <span class="prioridade ${definirClassePrioridade(chamado.prioridade)}">
          ${chamado.prioridade}
        </span>
      </td>

      <td>${chamado.data || "-"}</td>

      <td>
        <button class="btn-editar" onclick="editarChamado(${index})">
          Editar
        </button>

        <button class="btn-excluir" onclick="excluirChamado(${index})">
          Excluir
        </button>
      </td>
    `;

    tabelaChamados.appendChild(linha);
  });
}

renderizarChamados(chamados);

// STATUS E PRIORIDADE

function definirClasseStatus(status) {

  if (status === "Aberto") {
    return "aberto";
  }

  if (status === "Em andamento") {
    return "andamento";
  }

  if (status === "Finalizado") {
    return "finalizado";
  }
}

function definirClassePrioridade(prioridade) {

  if (prioridade === "Alta") {
    return "alta";
  }

  if (prioridade === "Média") {
    return "media";
  }

  if (prioridade === "Baixa") {
    return "baixa";
  }
}

// FILTROS

const campoBusca = document.getElementById("campo-busca");

const filtroStatus = document.getElementById("filtro-status");

function aplicarFiltros() {

  const textoBusca = campoBusca.value.toLowerCase();

  const statusSelecionado = filtroStatus.value;

  const chamadosFiltrados = chamados.filter(chamado => {

    const correspondeBusca =
      chamado.usuario.toLowerCase().includes(textoBusca) ||
      chamado.problema.toLowerCase().includes(textoBusca) ||
      chamado.status.toLowerCase().includes(textoBusca) ||
      chamado.prioridade.toLowerCase().includes(textoBusca);

    const correspondeStatus =
      statusSelecionado === "Todos" ||
      chamado.status === statusSelecionado;

    return correspondeBusca && correspondeStatus;
  });

  renderizarChamados(chamadosFiltrados);
}

campoBusca.addEventListener("input", aplicarFiltros);

filtroStatus.addEventListener("change", aplicarFiltros);

// FORMULÁRIO

const formChamado = document.getElementById("form-chamado");

const btnSubmit = document.getElementById("btn-submit");

let indexEditando = null;

formChamado.addEventListener("submit", (event) => {

  event.preventDefault();

  const novoChamado = {

    usuario: document.getElementById("usuario").value,

    problema: document.getElementById("problema").value,

    status: document.getElementById("status").value,

    prioridade: document.getElementById("prioridade").value,

    data:
      indexEditando !== null
        ? chamados[indexEditando].data
        : new Date().toLocaleString("pt-BR")
  };

  if (indexEditando !== null) {

    chamados[indexEditando] = novoChamado;

    indexEditando = null;

  } else {

    chamados.push(novoChamado);
  }

  localStorage.setItem("chamados", JSON.stringify(chamados));

  atualizarCards();

  atualizarGrafico();

  renderizarChamados(chamados);

  formChamado.reset();

  btnSubmit.textContent = "Adicionar";

  mostrarToast("Chamado salvo com sucesso!");
});

// EDITAR

function editarChamado(index) {

  const chamado = chamados[index];

  document.getElementById("usuario").value = chamado.usuario;

  document.getElementById("problema").value = chamado.problema;

  document.getElementById("status").value = chamado.status;

  document.getElementById("prioridade").value = chamado.prioridade;

  indexEditando = index;

  btnSubmit.textContent = "Salvar edição";

  mostrarToast("Editando chamado...");
}

// EXCLUIR

function excluirChamado(index) {

  const confirmar = confirm(
    "Deseja realmente excluir este chamado?"
  );

  if (confirmar) {

    chamados.splice(index, 1);

    localStorage.setItem(
      "chamados",
      JSON.stringify(chamados)
    );

    atualizarCards();

    atualizarGrafico();

    renderizarChamados(chamados);

    mostrarToast("Chamado excluído!");
  }
}

// GRÁFICO

const ctx = document.getElementById("graficoChamados");

let graficoChamados = new Chart(ctx, {

  type: "doughnut",

  data: {

    labels: [
      "Aberto",
      "Em andamento",
      "Finalizado"
    ],

    datasets: [{

      label: "Chamados",

      data: [
        chamados.filter(
          c => c.status === "Aberto"
        ).length,

        chamados.filter(
          c => c.status === "Em andamento"
        ).length,

        chamados.filter(
          c => c.status === "Finalizado"
        ).length
      ]
    }]
  }
});

function atualizarGrafico() {

  graficoChamados.data.datasets[0].data = [

    chamados.filter(
      c => c.status === "Aberto"
    ).length,

    chamados.filter(
      c => c.status === "Em andamento"
    ).length,

    chamados.filter(
      c => c.status === "Finalizado"
    ).length
  ];

  graficoChamados.update();
}

// TEMA

const btnTema = document.getElementById("btn-tema");

const temaSalvo = localStorage.getItem("tema");

if (temaSalvo === "claro") {

  document.body.classList.add("light-mode");

  btnTema.textContent = "🌙 Tema escuro";
}

btnTema.addEventListener("click", () => {

  document.body.classList.toggle("light-mode");

  if (document.body.classList.contains("light-mode")) {

    btnTema.textContent = "🌙 Tema escuro";

    localStorage.setItem("tema", "claro");

  } else {

    btnTema.textContent = "☀️ Tema claro";

    localStorage.setItem("tema", "escuro");
  }
});

// TOAST

const toast = document.getElementById("toast");

function mostrarToast(mensagem) {

  toast.textContent = mensagem;

  toast.classList.add("show");

  setTimeout(() => {

    toast.classList.remove("show");

  }, 3000);
}

// LIMPAR FILTROS

const btnLimparFiltros = document.getElementById(
  "btn-limpar-filtros"
);

btnLimparFiltros.addEventListener("click", () => {

  campoBusca.value = "";

  filtroStatus.value = "Todos";

  renderizarChamados(chamados);

  mostrarToast("Filtros limpos!");
});

// SIDEBAR

const btnMenu = document.getElementById("btn-menu");

const sidebar = document.querySelector(".sidebar");

const sidebarSalva = localStorage.getItem("sidebar");

if (sidebarSalva === "recolhida") {

  sidebar.classList.add("recolhida");
}

btnMenu.addEventListener("click", () => {

  sidebar.classList.toggle("recolhida");

  if (sidebar.classList.contains("recolhida")) {

    localStorage.setItem(
      "sidebar",
      "recolhida"
    );

  } else {

    localStorage.setItem(
      "sidebar",
      "aberta"
    );
  }
});

// CONTADOR

function animarContador(id, valorFinal) {

  let valorAtual = 0;

  const elemento = document.getElementById(id);

  const intervalo = setInterval(() => {

    valorAtual++;

    elemento.textContent = valorAtual;

    if (valorAtual >= valorFinal) {

      clearInterval(intervalo);
    }

  }, 120);
}

// RELÓGIO

function atualizarRelogio() {

  const agora = new Date();

  const horario = agora.toLocaleTimeString("pt-BR");

  document.getElementById("relogio").textContent =
    horario;
}

setInterval(atualizarRelogio, 1000);

atualizarRelogio();

// LOADER

window.addEventListener("load", () => {

  const loader = document.getElementById("loader");

  if (loader) {

    setTimeout(() => {

      loader.style.display = "none";

    }, 1500);
  }
});

// MODAL CONFIGURAÇÕES

const abrirConfig =
  document.getElementById("abrir-config");

const modalConfig =
  document.getElementById("modal-config");

const fecharConfig =
  document.getElementById("fechar-config");

abrirConfig.addEventListener("click", () => {

  modalConfig.style.display = "flex";
});

fecharConfig.addEventListener("click", () => {

  modalConfig.style.display = "none";
});

// SALVAR CONFIGURAÇÕES

const salvarConfig =
  document.getElementById("salvar-config");

salvarConfig.addEventListener("click", () => {

  const nomeAnalista =
    document.getElementById("nome-analista").value;

  const nomeEmpresa =
    document.getElementById("nome-empresa").value;

  localStorage.setItem(
    "nomeAnalista",
    nomeAnalista
  );

  localStorage.setItem(
    "nomeEmpresa",
    nomeEmpresa
  );

  mostrarToast("Configurações salvas!");

  carregarConfiguracoes();

  modalConfig.style.display = "none";
});

// CARREGAR CONFIGURAÇÕES

function carregarConfiguracoes() {

  const nomeAnalista =
    localStorage.getItem("nomeAnalista");

  const nomeEmpresa =
    localStorage.getItem("nomeEmpresa");

  const infoUsuario =
    document.getElementById("info-usuario");

  infoUsuario.textContent =
    `👨‍💻 ${nomeAnalista || "Não definido"} | 🏢 ${nomeEmpresa || "Não definida"}`;
}

carregarConfiguracoes(); 