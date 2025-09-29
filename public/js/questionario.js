const perguntas = [
  "genero",
  "experiencia",
  "condicao",
  "lesao",
  "dias",
  "academia"
];

const totalPerguntas = perguntas.length;
const progressBar = document.getElementById("progressBar");
const formulario = document.getElementById("formulario");
const resultadoDiv = document.getElementById("resultado");

// Atualiza a barra de progresso
function atualizarProgresso(atual) {
  const percentual = (atual / totalPerguntas) * 100;
  progressBar.style.width = percentual + "%";
}

// Mostra a próxima pergunta
function mostrarPergunta(index) {
  if (index < totalPerguntas) {
    const proxPergunta = document.getElementById(`pergunta${index + 1}`);
    if (proxPergunta) {
      proxPergunta.style.display = "block";
    }
  } else {
    document.getElementById("submitBtn").style.display = "block";
  }
}

// Oculta todas as perguntas exceto a primeira
for (let i = 2; i <= totalPerguntas; i++) {
  const p = document.getElementById(`pergunta${i}`);
  if (p) p.style.display = "none";
}
document.getElementById("submitBtn").style.display = "none";
atualizarProgresso(0);

// Pré-seleciona o gênero com base no usuário logado
document.addEventListener("DOMContentLoaded", () => {
  if (typeof usuario !== "undefined" && usuario.genero) {
    const selectGenero = document.getElementById("genero");

    switch (usuario.genero.toLowerCase()) {
      case "masculino":
        selectGenero.value = "homem";
        break;
      case "feminino":
        selectGenero.value = "mulher";
        break;
      default:
        selectGenero.value = "";
    }

    if (selectGenero.value !== "") {
      mostrarPergunta(1);
      atualizarProgresso(1);
    }
  }
});

// Eventos de mudança nos selects
perguntas.forEach((id, idx) => {
  const select = document.getElementById(id);
  select.addEventListener("change", () => {
    if (id === "lesao" && select.value === "sim") {
      resultadoDiv.innerHTML = `
        <h2>Aviso Importante</h2>
        <p style="color: red; font-weight: bold;">
          Não é possível gerar uma ficha de treino personalizada em caso de lesão.
          Recomendamos que você procure um profissional da saúde ou um educador físico.
        </p>
      `;
      for (let i = idx + 1; i < totalPerguntas; i++) {
        const p = document.getElementById(`pergunta${i + 1}`);
        if (p) p.style.display = "none";
      }
      document.getElementById("submitBtn").style.display = "none";
      atualizarProgresso(idx + 1);
      return;
    } else {
      if (id === "lesao") resultadoDiv.innerHTML = "";
    }

    let respondidas = 0;
    for (let i = 0; i < totalPerguntas; i++) {
      const val = document.getElementById(perguntas[i]).value;
      if (val !== "") respondidas++;
    }
    atualizarProgresso(respondidas);

    if (select.value !== "") {
      mostrarPergunta(idx + 1);
    } else {
      for (let i = idx + 1; i < totalPerguntas; i++) {
        const p = document.getElementById(`pergunta${i + 1}`);
        if (p) p.style.display = "none";
      }
      document.getElementById("submitBtn").style.display = "none";
      atualizarProgresso(idx);
    }
  });
});

// Funções de favoritos
function favoritarFicha(chave) {
  let favoritos = JSON.parse(localStorage.getItem("fichasFavoritas")) || [];
  if (!favoritos.includes(chave)) {
    favoritos.push(chave);
    localStorage.setItem("fichasFavoritas", JSON.stringify(favoritos));
    alert("Ficha adicionada aos favoritos!");
  } else {
    alert("Esta ficha já está nos favoritos.");
  }
}

// Submit do formulário
formulario.addEventListener("submit", function (e) {
  e.preventDefault();

  const genero = document.getElementById("genero").value;
  const experiencia = document.getElementById("experiencia").value;
  const condicao = document.getElementById("condicao").value;
  const lesao = document.getElementById("lesao").value;
  const dias = document.getElementById("dias").value;
  const academia = document.getElementById("academia").value;

  if (lesao === "sim") {
    resultadoDiv.innerHTML = `
      <h2>Aviso Importante</h2>
      <p style="color: red; font-weight: bold;">
        Não é possível gerar uma ficha de treino personalizada em caso de lesão.
        Recomendamos que você procure um profissional da saúde ou um educador físico.
      </p>
    `;
    return;
  }

  const chave = `${genero}-${experiencia}-${condicao}-${dias}-${academia}`;
  const ficha = fichas[chave];

  if (!ficha) {
    resultadoDiv.innerHTML = `
      <h2>Erro</h2>
      <p>Não foi possível encontrar uma ficha para essa combinação. Tente novamente.</p>
    `;
    return;
  }

  // Exibe os cards da ficha
  let html = `<h2>Ficha de Treino - ${dias} dias/semana</h2>`;
  const fichaCards = document.getElementById("ficha-cards");
  fichaCards.innerHTML = "";

  ficha.forEach((dia, index) => {
    const card = document.createElement("div");
    card.classList.add("ficha-card");
    card.innerHTML = `<h3>Dia ${index + 1}</h3>`;

    const ul = document.createElement("ul");
    dia.forEach(exercicio => {
      const li = document.createElement("li");
      li.innerHTML = 
        `<span class="exercicio-nome">${exercicio}</span>
        <img class="flecha-direita" src="images/flecha.png" alt="→" />`;
      li.style.cursor = "pointer";
      li.addEventListener("click", () => {
        mostrarDescricaoExercicio(exercicio);
      });
      ul.appendChild(li);
    });

    card.appendChild(ul);
    fichaCards.appendChild(card);
  });

  resultadoDiv.innerHTML = html;

  // ======= BOTÃO DE DOWNLOAD =======
  const botaoDownload = document.createElement("a");
  botaoDownload.href = `fichas/${chave}.xlsx`;
  botaoDownload.download = `${chave}.xlsx`;
  botaoDownload.textContent = "Baixar Ficha";
  botaoDownload.style.display = "inline-block";
  botaoDownload.style.marginTop = "20px";
  botaoDownload.style.padding = "10px 20px";
  botaoDownload.style.backgroundColor = "#d00000"; // vermelho
  botaoDownload.style.color = "#fff";
  botaoDownload.style.borderRadius = "5px";
  botaoDownload.style.textDecoration = "none";
  botaoDownload.style.fontWeight = "bold";

  resultadoDiv.appendChild(botaoDownload);
});

// Pop-up da descrição
const popup = document.getElementById("popupDescricao");
const descricaoTexto = document.getElementById("descricaoTexto");
const fecharPopup = document.getElementById("fecharPopup");

function mostrarDescricaoExercicio(exercicio) {
  const descricao = descricoesExercicios[exercicio] || "Descrição não disponível.";
  const videoLink = linksYoutube[exercicio] || "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

  descricaoTexto.innerHTML = `
    <strong>${exercicio}</strong><br><br>
    ${descricao}<br><br>
    <label>Tutorial em vídeo:</label><br>
    <input type="text" class="video-link" value="${videoLink}" readonly onclick="window.open('${videoLink}', '_blank')" />
  `;

  popup.classList.add("show");
}

fecharPopup.addEventListener("click", () => {
  popup.classList.remove("show");
});

popup.addEventListener("click", (event) => {
  if (event.target === popup) {
    popup.classList.remove("show");
  }
});


// ================================
// POP-UP IMC
// ================================
const popupIMC = document.getElementById("popupIMC");
const abrirCalculadoraIMC = document.getElementById("abrirCalculadoraIMC");
const fecharPopupIMC = document.getElementById("fecharPopupIMC");
const calcularIMC = document.getElementById("calcularIMC");
const resultadoIMC = document.getElementById("resultadoIMC");

abrirCalculadoraIMC.addEventListener("click", () => {
  popupIMC.classList.add("show");
});

fecharPopupIMC.addEventListener("click", () => {
  popupIMC.classList.remove("show");
});

popupIMC.addEventListener("click", (event) => {
  if (event.target === popupIMC) {
    popupIMC.classList.remove("show");
  }
});

calcularIMC.addEventListener("click", () => {
  const peso = parseFloat(document.getElementById("peso").value);
  const alturaCm = parseFloat(document.getElementById("altura").value);
  const altura = alturaCm / 100;

  if (isNaN(peso) || isNaN(altura) || altura <= 0) {
    resultadoIMC.textContent = "Por favor, insira valores válidos.";
    resultadoIMC.style.color = "red";
    return;
  }

  const imc = (peso / (altura * altura)).toFixed(2);
  let classificacao = "";

  if (imc < 18.5) classificacao = "Abaixo do peso (mediana)";
  else if (imc < 24.9) classificacao = "Peso normal (boa)";
  else if (imc < 29.9) classificacao = "Sobrepeso (mediana)";
  else if (imc < 34.9) classificacao = "Obesidade Grau I (ruim)";
  else if (imc < 39.9) classificacao = "Obesidade Grau II (ruim)";
  else classificacao = "Obesidade Grau III (ruim)";

  resultadoIMC.textContent = `Seu IMC é ${imc} (${classificacao})`;
  resultadoIMC.style.color = "green";
});
