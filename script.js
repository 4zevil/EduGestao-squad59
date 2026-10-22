let turmasData = [];

// Função para carregar os dados do JSON
async function carregarTurmas() {
  try {
    const resposta = await fetch('data/turmas.json');
    turmasData = await resposta.json();
    renderizarCards(turmasData);
  } catch (erro) {
    console.error('Erro ao carregar o arquivo JSON:', erro);
  }
}

// Função para renderizar os cards na tela
function renderizarCards(turmas) {
  const container = document.getElementById('grid-turmas');
  container.innerHTML = '';

  if (turmas.length === 0) {
    container.innerHTML = '<p>Nenhuma turma encontrada.</p>';
    return;
  }

  turmas.forEach(turma => {
    const card = document.createElement('div');
    card.classList.add('card');
    
    // Ao clicar em qualquer parte do card, redireciona para a tela placeholder
    card.onclick = () => {
      window.location.href = `turmas-placeholder.html?id=${turma.id}`;
    };

    // Monta o layout do card com os dados pedidos
    card.innerHTML = `
      <h2>${turma.turma} - ${turma.disciplina}</h2>
      <div class="card-info">
        <p><strong>Alunos:</strong> ${turma.alunos} alunos</p>
        <p><strong>Dias de aula:</strong> ${turma.dias}</p>
        <p><strong>Sala:</strong> ${turma.sala}</p>
      </div>
    `;

    container.appendChild(card);
  });
}

// Filtro da barra de pesquisa por turma ou disciplina
document.getElementById('input-busca').addEventListener('input', (event) => {
  const termo = event.target.value.toLowerCase();
  
  const turmasFiltradas = turmasData.filter(item => 
    item.turma.toLowerCase().includes(termo) || 
    item.disciplina.toLowerCase().includes(termo)
  );

  renderizarCards(turmasFiltradas);
});

// Inicializa a chamada ao carregar a página
carregarTurmas();