  // ---------- Dados mockados ----------
  const SOLICITACOES = [
    { id: 1, tipo: "antecipacao", titulo: "Matemática 8.º A", professor: "Marcos Silva", escola: "Escola Horizonte", data: "02 out", protocolo: "GUE-2026-1048", status: "pendente" },
    { id: 2, tipo: "reposicao",   titulo: "Português 9.º B", professor: "Juliana Rocha", escola: "Escola Monte Azul", data: "06 out", protocolo: "GUE-2026-1042", status: "pendente" },
    { id: 3, tipo: "antecipacao", titulo: "Ciências 7.º C",  professor: "Patrícia Nunes", escola: "Escola Horizonte", data: "01 out", protocolo: "GUE-2026-1035", status: "pendente" },
    { id: 4, tipo: "reposicao",   titulo: "Ciências 7.º B",  professor: "Marcos Silva", escola: "Escola Horizonte", data: "03 out", protocolo: "GUE-2026-0972", status: "aprovada" },
    { id: 5, tipo: "antecipacao", titulo: "Matemática 8.º B", professor: "Marcos Silva", escola: "Escola Horizonte", data: "18 set", protocolo: "GUE-2026-0881", status: "negada" },
    { id: 6, tipo: "reposicao",   titulo: "História 9.º A",  professor: "Renata Almeida", escola: "Escola Paulo Freire", data: "07 out", protocolo: "GUE-2026-1050", status: "pendente" },
  ];

  const TIPOS = { antecipacao: "Antecipação", reposicao: "Reposição" };
  const STATUS = { pendente: "Pendente", aprovada: "Aprovada", negada: "Negada" };
  const ICONES = { antecipacao: "🗓️", reposicao: "🔁" };

  // ---------- Estado ----------
  const state = {
    view: "lista",        // "lista" | "detalhe"
    busca: "",
    chip: null,           // null | "pendente" | "antecipacao" | "reposicao"
    status: "todos",      // filtro avançado (sheet)
    sheetAberto: false,
    selecionada: null,
  };

  // ---------- Utilidades ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const normaliza = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  function filtradas() {
    const q = normaliza(state.busca.trim());
    return SOLICITACOES.filter((s) => {
      if (state.chip === "pendente" && s.status !== "pendente") return false;
      if (state.chip === "antecipacao" && s.tipo !== "antecipacao") return false;
      if (state.chip === "reposicao" && s.tipo !== "reposicao") return false;
      if (state.status !== "todos" && s.status !== state.status) return false;
      if (q) {
        const alvo = normaliza(`${s.professor} ${s.escola} ${s.protocolo} ${s.titulo}`);
        if (!alvo.includes(q)) return false;
      }
      return true;
    });
  }

  // ---------- Componentes ----------
  function cardHTML(s) {
    return `
      <button class="card" data-id="${s.id}">
        <div class="ic">${ICONES[s.tipo]}</div>
        <div class="body">
          <div class="title">${esc(TIPOS[s.tipo])} · ${esc(s.titulo)}</div>
          <div class="meta">${esc(s.professor)} · ${esc(s.escola)}</div>
          <div class="meta">Para ${esc(s.data)} · ${esc(s.protocolo)}</div>
        </div>
        <span class="tag ${s.status}">● ${STATUS[s.status]}</span>
      </button>`;
  }

  function secaoHTML(titulo, lista) {
    if (!lista.length) return "";
    return `<div class="section-title">${titulo} (${lista.length})</div>${lista.map(cardHTML).join("")}`;
  }

  function navHTML() {
    const itens = [["🏠", "Início"], ["📅", "Agenda"], ["👥", "Turmas"], ["🎓", "Acadêmico"], ["☰", "Mais"]];
    return `<nav class="nav">${itens
      .map(([i, l]) => `<button class="${l === "Mais" ? "active" : ""}"><span>${i}</span><span>${l}</span></button>`)
      .join("")}</nav>`;
  }

  function sheetHTML() {
    const opcoes = [["todos", "Todos"], ["pendente", "Pendentes"], ["aprovada", "Aprovadas"], ["negada", "Negadas"]];
    return `
      <div class="overlay" id="overlay">
        <div class="sheet">
          <div class="sheet-head"><h2>Filtrar solicitações</h2><button id="limpar">Limpar</button></div>
          <div class="section-title" style="margin-top:0">Situação</div>
          <div class="chips">
            ${opcoes.map(([v, l]) => `<button class="chip ${state.status === v ? "active" : ""}" data-status="${v}">${l}</button>`).join("")}
          </div>
          <button class="btn-primary" id="aplicar">Aplicar filtros · ${filtradas().length} solicitações</button>
        </div>
      </div>`;
  }

  // ---------- Telas ----------
  function listaHTML() {
    const pendentes = SOLICITACOES.filter((s) => s.status === "pendente").length;
    const lista = filtradas();
    const ant = lista.filter((s) => s.tipo === "antecipacao");
    const rep = lista.filter((s) => s.tipo === "reposicao");
    const chip = (v, l) =>
      `<button class="chip ${state.chip === v ? "active" : ""} ${v === "pendente" ? "pending" : ""}" data-chip="${v}">● ${l}</button>`;

    return `
      <div class="screen">
        <div class="header">
          <div><h1>Solicitações</h1><p>Pedidos dos professores</p></div>
          <button class="icon-btn" id="btnFiltroTopo" aria-label="Filtros">⚙️</button>
        </div>

        <div class="stats">
          <div class="stat pending"><strong>${pendentes}</strong><span>Pendentes</span></div>
          <div class="stat"><strong>${SOLICITACOES.length}</strong><span>Este mês</span></div>
        </div>

        <div class="search">
          <span>🔍</span>
          <input id="busca" type="search" placeholder="Professor, escola ou protocolo" value="${esc(state.busca)}" autocomplete="off">
          <button class="filter-btn ${state.status !== "todos" ? "active" : ""}" id="btnFiltro" aria-label="Filtros">⚙️</button>
        </div>

        <div class="chips">
          ${chip("pendente", "Pendentes")}
          ${chip("antecipacao", "Antecipação")}
          ${chip("reposicao", "Reposição")}
        </div>

        <div id="lista">
          ${lista.length
            ? secaoHTML("Antecipação de aula", ant) + secaoHTML("Reposição de aula", rep)
            : `<div class="empty">Nenhuma solicitação encontrada.</div>`}
        </div>
      </div>
      ${navHTML()}
      ${state.sheetAberto ? sheetHTML() : ""}`;
  }

  function detalheHTML() {
    const s = state.selecionada;
    return `
      <div class="screen">
        <button class="icon-btn back" id="voltar" aria-label="Voltar">←</button>
        <div class="header">
          <div><h1>${esc(TIPOS[s.tipo])} de aula</h1><p>${esc(s.protocolo)}</p></div>
          <span class="tag ${s.status}">● ${STATUS[s.status]}</span>
        </div>
        <div class="info">
          <div><span>Professor</span><b>${esc(s.professor)}</b></div>
          <div><span>Escola</span><b>${esc(s.escola)}</b></div>
          <div><span>Turma</span><b>${esc(s.titulo)}</b></div>
          <div><span>Data proposta</span><b>${esc(s.data)}</b></div>
        </div>
        <div class="placeholder">
          <strong>Tela de solicitação</strong>
          Placeholder — aqui entrarão o motivo, a disponibilidade e as ações de aprovar, negar ou propor nova data.
        </div>
      </div>
      ${navHTML()}`;
  }

  // ---------- Render + eventos ----------
  const app = document.getElementById("app");

  function render() {
    app.innerHTML = state.view === "lista" ? listaHTML() : detalheHTML();
    bind();
  }

  // Atualiza só a lista (mantém o foco no campo de busca)
  function renderLista() {
    const lista = filtradas();
    const ant = lista.filter((s) => s.tipo === "antecipacao");
    const rep = lista.filter((s) => s.tipo === "reposicao");
    document.getElementById("lista").innerHTML = lista.length
      ? secaoHTML("Antecipação de aula", ant) + secaoHTML("Reposição de aula", rep)
      : `<div class="empty">Nenhuma solicitação encontrada.</div>`;
    bindCards();
  }

  function bindCards() {
    document.querySelectorAll(".card").forEach((el) => {
      el.addEventListener("click", () => {
        state.selecionada = SOLICITACOES.find((s) => s.id === Number(el.dataset.id));
        state.view = "detalhe";
        render();
      });
    });
  }

  function bind() {
    if (state.view === "detalhe") {
      document.getElementById("voltar").addEventListener("click", () => {
        state.view = "lista";
        render();
      });
      return;
    }

    document.getElementById("busca").addEventListener("input", (e) => {
      state.busca = e.target.value;
      renderLista();
    });

    document.querySelectorAll("[data-chip]").forEach((el) => {
      el.addEventListener("click", () => {
        state.chip = state.chip === el.dataset.chip ? null : el.dataset.chip;
        render();
      });
    });

    const abrirSheet = () => { state.sheetAberto = true; render(); };
    document.getElementById("btnFiltro").addEventListener("click", abrirSheet);
    document.getElementById("btnFiltroTopo").addEventListener("click", abrirSheet);

    if (state.sheetAberto) {
      const fechar = () => { state.sheetAberto = false; render(); };
      document.getElementById("aplicar").addEventListener("click", fechar);
      document.getElementById("overlay").addEventListener("click", (e) => {
        if (e.target.id === "overlay") fechar();
      });
      document.getElementById("limpar").addEventListener("click", () => {
        state.status = "todos";
        render();
      });
      document.querySelectorAll("[data-status]").forEach((el) => {
        el.addEventListener("click", () => {
          state.status = el.dataset.status;
          render();
        });
      });
    }

    bindCards();
  }

  render();
