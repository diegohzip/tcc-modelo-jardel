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

  popupPerfil.addEventListener("click", (e) => {
    if (e.target === popupPerfil) popupPerfil.style.display = "none";
  });

  // Habilitar edição
  btnEditar.addEventListener("click", () => {
    document.querySelectorAll("#formPerfil input, #formPerfil select").forEach(el => el.disabled = false);
    btnEditar.style.display = "none";
    btnSalvar.style.display = "inline-block";
  });

  // Salvar alterações via AJAX
  formPerfil.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nome = document.getElementById("nomeUsuario").value.trim();
    const email = document.getElementById("emailUsuario").value.trim();
    const telefone = document.getElementById("telefoneUsuario").value.trim();
    const genero = document.getElementById("generoUsuario").value;

    if (!nome || !email || !telefone || !genero) {
      alert("Todos os campos são obrigatórios.");
      return;
    }

    btnSalvar.disabled = true;
    btnSalvar.textContent = "Salvando...";

    try {
      const response = await fetch("/usuario/atualizar", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({ nome, email, telefone, genero })
      });

      // Tenta parsear a resposta JSON
      const result = await response.json();

      if (!response.ok) throw new Error(result.erro || "Erro ao atualizar os dados.");

      alert("Dados atualizados com sucesso!");
      
      // Atualiza inputs e botões
      document.querySelectorAll("#formPerfil input, #formPerfil select").forEach(el => el.disabled = true);
      btnEditar.style.display = "inline-block";
      btnSalvar.style.display = "none";
      popupPerfil.style.display = "none";

    } catch (err) {
      console.error("Erro ao atualizar perfil:", err);
      alert(err.message || "Erro na comunicação com o servidor.");
    } finally {
      btnSalvar.disabled = false;
      btnSalvar.textContent = "Salvar";
    }
  });
});
