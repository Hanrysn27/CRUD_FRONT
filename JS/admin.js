document.addEventListener("DOMContentLoaded", loadProducts);

const botao = document.querySelector("#cadastrar");
botao.addEventListener("click", async function (event) {
  event.preventDefault();

  const nome = document.querySelector("#nome").value.trim();
  const descricao = document.querySelector("#descricao").value.trim();
  const preco = document.querySelector("#preco").value.trim();
  const estoque = document.querySelector("#estoque").value.trim();
  const categoria = document.querySelector("#categoria").value.trim();

  if (!nome || !preco) {
    alert("Nome e preço são obrigatórios");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/produtos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, descricao, preco, estoque, categoria }),
    });

    if (res.status === 201) {
      alert("Produto adicionado com sucesso");
      await loadProducts();
      document.querySelector("form").reset();
    } else {
      const data = await res.json();
      alert(data || "Erro ao cadastrar produto");
    }
  } catch (error) {
    console.error("Erro na requisição:", error);
    alert("Erro na comunicação com o servidor");
  }
});

//* Carregar produtos
async function loadProducts() {
  const productList = document.getElementById("productList");
  productList.innerHTML = "";

  try {
    const response = await fetch("http://localhost:3000/produtos");
    const produtos = await response.json();

    produtos.forEach((produto) => {
      addProductToPage(produto);
    });
  } catch (error) {
    console.error("Erro ao carregar produtos:", error);
  }
}

//* Cards de produto
function addProductToPage(produto) {
  const productList = document.getElementById("productList");

  const card = document.createElement("div");
  card.classList.add("card");

  const hiddenIdInput = document.createElement("input");
  hiddenIdInput.type = "hidden";
  hiddenIdInput.value = produto.id;
  hiddenIdInput.classList.add("product-id");

  const productTitle = document.createElement("h3");
  productTitle.classList.add("card-title");
  productTitle.innerText = produto.nome;

  const details = document.createElement("p");
  details.innerHTML = `
    <b>Descrição:</b> ${produto.descricao || "—"}<br>
    <b>Preço:</b> R$ ${produto.preco}<br>
    <b>Estoque:</b> ${produto.estoque}<br>
    <b>Categoria:</b> ${produto.categoria || "—"}
  `;

  // Botão de excluir
  const deleteButton = document.createElement("button");
  deleteButton.innerText = "Excluir";
  deleteButton.classList.add("delete-button");
  deleteButton.addEventListener("click", async () => {
    try {
      const response = await fetch(`http://localhost:3000/produtos/${produto.id}`, {
        method: "DELETE",
      });
      if (response.status === 204) {
        alert("Produto excluído");
        card.remove();
      } else {
        alert("Erro ao deletar o produto.");
        console.log(response.status)
      }
    } catch (error) {
      console.error("Erro na exclusão:", error);
    }
  });

  // Botão de editar
  const editButton = document.createElement("button");
  editButton.innerText = "Editar";
  editButton.classList.add("edit-button");

  editButton.addEventListener("click", () => {
    const modal = document.getElementById("modal-editar");

    document.getElementById("edit-nome").value = produto.nome;
    document.getElementById("edit-descricao").value = produto.descricao;
    document.getElementById("edit-preco").value = produto.preco;
    document.getElementById("edit-estoque").value = produto.estoque;
    document.getElementById("edit-categoria").value = produto.categoria;

    document
      .getElementById("salvar-edicao")
      .setAttribute("data-id", produto.id);

    modal.showModal();
  });

  card.append(productTitle, hiddenIdInput, details, deleteButton, editButton);
  productList.appendChild(card);
}

//* Modal edição
document.getElementById("salvar-edicao").addEventListener("click", async (event) => {
  const id = event.target.getAttribute("data-id");

  const atualizacao = {
    nome: document.getElementById("edit-nome").value.trim(),
    descricao: document.getElementById("edit-descricao").value.trim(),
    preco: document.getElementById("edit-preco").value.trim(),
    estoque: document.getElementById("edit-estoque").value.trim(),
    categoria: document.getElementById("edit-categoria").value.trim(),
  };

  try {
    const response = await fetch(`http://localhost:3000/produtos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(atualizacao),
    });

    if (response.status === 204) {
      alert("Produto editado com sucesso!");
      await loadProducts();
    } else if (response.status === 404) {
      alert("Produto não encontrado.");
    } else {
      alert("Erro ao editar.");
    }
  } catch (error) {
    console.log("Erro ao Editar", error);
    alert("Erro na comunicação com o servidor.");
  }

  document.getElementById("modal-editar").close();
});

//* Botão fechar modal
document.querySelectorAll(".close-modal").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("modal-editar").close();
  });
});
