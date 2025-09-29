document.addEventListener("DOMContentLoaded", () => {
  const abrirPerfil = document.getElementById("abrirPerfil");
  const popupPerfil = document.getElementById("popupPerfil");
  const fecharPopup = document.getElementById("fecharPopupPerfil");
  const btnEditar = document.getElementById("btnEditar");
  const btnSalvar = document.getElementById("btnSalvar");
  const formPerfil = document.getElementById("formPerfil");

  if (!abrirPerfil || !popupPerfil) return;

  // Abrir popup
  abrirPerfil.addEventListener("click", () => {
    popupPerfil.style.display = "flex";
  });

  // Fechar popup
  fecharPopup.addEventListener("click", () => {
    popupPerfil.style.display = "none";
  });

  popupPerfil.addEventListener("click", (event) => {
    if (event.target === popupPerfil) {
      popupPerfil.style.display = "none";
    }
  });

  // Botão Editar
  if (btnEditar && btnSalvar) {
    btnEditar.addEventListener("click", () => {
      document.querySelectorAll("#formPerfil input, #formPerfil select").forEach(el => el.disabled = false);
      btnEditar.style.display = "none";
      btnSalvar.style.display = "inline-block";
    });
  }

  // Submeter formulário
  if (formPerfil) {
    formPerfil.addEventListener("submit", async (e) => {
      e.preventDefault();

      const nome = document.getElementById("nomeUsuario").value.trim();
      const email = document.getElementById("emailUsuario").value.trim();

      if (!nome || !email) {
        alert("Nome e email não podem estar vazios.");
        return;
      }

      try {
        const response = await fetch('/usuario/atualizar', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nome, email }),
          credentials: 'same-origin'
        });

        const result = await response.json();

        if (response.ok) {
          alert('Dados atualizados com sucesso.');
          document.querySelectorAll("#formPerfil input, #formPerfil select").forEach(el => el.disabled = true);
          if (btnEditar && btnSalvar) {
            btnEditar.style.display = "inline-block";
            btnSalvar.style.display = "none";
          }
          popupPerfil.style.display = "none";
        } else {
          alert(result.erro || 'Erro ao atualizar dados.');
        }
      } catch (error) {
        console.error('Erro na requisição:', error);
        alert('Erro na comunicação com o servidor.');
      }
    });
  }
});
