const produtos = [
  {
    id: 1,
    nome: "Narguilé Sultan Black",
    categoria: "Narguilé",
    descricao: "Modelo compacto com vaso de vidro e acabamento preto fosco.",
    preco: 189.99,
    icone: "💨"
  },
  {
    id: 2,
    nome: "Essência Premium Menta",
    categoria: "Essência",
    descricao: "Essência aromática sabor menta, embalagem com 50 gramas.",
    preco: 24.99,
    icone: "🌿"
  },
  {
    id: 3,
    nome: "Kit Carvão de Coco",
    categoria: "Carvão",
    descricao: "Pacote de carvão vegetal de coco com 20 unidades.",
    preco: 32.50,
    icone: "⬛"
  },
  {
    id: 4,
    nome: "Piteira Higiênica",
    categoria: "Acessório",
    descricao: "Kit com 50 piteiras descartáveis em cores variadas.",
    preco: 15.00,
    icone: "〰️"
  },
  {
    id: 5,
    nome: "Dichavador de Metal",
    categoria: "Acessório",
    descricao: "Dichavador resistente em alumínio com três partes.",
    preco: 39.99,
    icone: "⚙️"
  },
  {
    id: 6,
    nome: "Isqueiro Maçarico",
    categoria: "Isqueiro",
    descricao: "Chama regulável e recarregável, ideal para uso diário.",
    preco: 49.99,
    icone: "🔥"
  },
  {
    id: 7,
    nome: "Bandeja Moon",
    categoria: "Acessório",
    descricao: "Bandeja metálica decorativa, leve e fácil de limpar.",
    preco: 44.99,
    icone: "📥"
  },
  {
    id: 8,
    nome: "Mangueira Reutilizável",
    categoria: "Narguilé",
    descricao: "Mangueira lavável com piteira de alumínio e pegada confortável.",
    preco: 69.99,
    icone: "➰"
}
];

const pesquisa = document.getElementById("pesquisa");

pesquisa.addEventListener("input", () => {

    const texto = pesquisa.value.toLowerCase();

    const produtos = document.querySelectorAll(".produto-card");

    produtos.forEach(produto => {

        const nome = produto.querySelector("h3").textContent.toLowerCase();

        if(nome.includes(texto)){
            produto.style.display = "flex";
        }else{
            produto.style.display = "none";
        }

    });

});

const listaProdutos = document.querySelector("#listaProdutos");
const itensCarrinho = document.querySelector("#itensCarrinho");
const contadorCarrinho = document.querySelector("#contadorCarrinho");
const valorTotal = document.querySelector("#valorTotal");
const painelCarrinho = document.querySelector("#painelCarrinho");
const tipoEntrega = document.querySelector("#tipoEntrega");
const fundoModal = document.querySelector("#fundoModal");
const toast = document.querySelector("#toast");
const mensagemToast = document.querySelector("#mensagemToast");


let carrinho = carregarCarrinho();
let temporizadorToast;

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function carregarCarrinho() {
  try {
    const dadosSalvos = localStorage.getItem("smokeHouseCarrinho");
    return dadosSalvos ? JSON.parse(dadosSalvos) : [];
  } catch (erro) {
    console.error("Não foi possível carregar o carrinho:", erro);
    return [];
  }
}

function salvarCarrinho() {
  localStorage.setItem("smokeHouseCarrinho", JSON.stringify(carrinho));
}

function mostrarToast(mensagem) {
  mensagemToast.textContent = mensagem;
  toast.classList.add("ativo");

  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => {
    toast.classList.remove("ativo");
  }, 2600);
}

function renderizarProdutos() {
  listaProdutos.innerHTML = produtos
    .map(
      (produto) => `
        <article class="produto-card">
          <div class="produto-imagem" aria-hidden="true">${produto.icone}</div>
          <div class="produto-info">
            <span class="produto-categoria">${produto.categoria}</span>
            <h3>${produto.nome}</h3>
            <p>${produto.descricao}</p>
            <div class="produto-rodape">
              <span class="produto-preco">${formatarMoeda(produto.preco)}</span>
              <button
                class="botao-adicionar"
                type="button"
                onclick="adicionarAoCarrinho(${produto.id})"
                aria-label="Adicionar ${produto.nome} ao carrinho"
              >+</button>
            </div>
          </div>
        </article>
      `
    )
    .join("");
}

function adicionarAoCarrinho(idProduto) {
  const produto = produtos.find((item) => item.id === idProduto);
  const itemExistente = carrinho.find((item) => item.id === idProduto);

  if (itemExistente) {
    itemExistente.quantidade += 1;
  } else {
    carrinho.push({ ...produto, quantidade: 1 });
  }

  salvarCarrinho();
  atualizarCarrinho();
  mostrarToast(`${produto.nome} foi adicionado ao carrinho!`);
}

function alterarQuantidade(idProduto, alteracao) {
  const item = carrinho.find((produto) => produto.id === idProduto);

  if (!item) return;

  item.quantidade += alteracao;

  if (item.quantidade <= 0) {
    removerDoCarrinho(idProduto);
    return;
  }

  salvarCarrinho();
  atualizarCarrinho();
}

function removerDoCarrinho(idProduto) {
  const item = carrinho.find((produto) => produto.id === idProduto);
  carrinho = carrinho.filter((produto) => produto.id !== idProduto);

  salvarCarrinho();
  atualizarCarrinho();

  if (item) {
    mostrarToast(`${item.nome} foi removido do carrinho.`);
  }
}

function calcularTotal() {
  const subtotal = carrinho.reduce(
    (total, item) => total + item.preco * item.quantidade,
    0
  );

  const frete = Number(tipoEntrega.value);

  return subtotal + frete;
}

function atualizarCarrinho() {
  const quantidadeTotal = carrinho.reduce(
    (total, item) => total + item.quantidade,
    0
  );

  contadorCarrinho.textContent = quantidadeTotal;
  valorTotal.textContent = formatarMoeda(calcularTotal());

  if (carrinho.length === 0) {
    itensCarrinho.innerHTML = `
      <div class="carrinho-vazio">
        <p>Seu carrinho está vazio.<br />Adicione produtos usando o botão <strong>+</strong>.</p>
      </div>
    `;
    return;
  }

  itensCarrinho.innerHTML = carrinho
    .map(
      (item) => `
        <div class="item-carrinho">
          <div class="item-icone" aria-hidden="true">${item.icone}</div>

          <div class="item-dados">
            <h3>${item.nome}</h3>
            <p>${formatarMoeda(item.preco * item.quantidade)}</p>

            <div class="controle-quantidade">
              <button type="button" onclick="alterarQuantidade(${item.id}, -1)" aria-label="Diminuir quantidade">−</button>
              <span>${item.quantidade}</span>
              <button type="button" onclick="alterarQuantidade(${item.id}, 1)" aria-label="Aumentar quantidade">+</button>
            </div>
          </div>

          <button
            class="botao-remover"
            type="button"
            onclick="removerDoCarrinho(${item.id})"
            aria-label="Remover ${item.nome} do carrinho"
          >🗑</button>
        </div>
      `
    )
    .join("");
}

function abrirCarrinho() {
  painelCarrinho.classList.add("ativo");
  fundoModal.classList.add("ativo");
  painelCarrinho.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function fecharCarrinho() {
  painelCarrinho.classList.remove("ativo");
  fundoModal.classList.remove("ativo");
  painelCarrinho.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function finalizarCompra() {
  if (carrinho.length === 0) {
    alert("Seu carrinho está vazio. Adicione pelo menos um produto antes de finalizar a compra.");
    mostrarToast("Não é possível finalizar: carrinho vazio.");
    return;
  }

  const pedido = {
    produtos: carrinho.map((item) => ({
      nome: item.nome,
      quantidade: item.quantidade,
      precoUnitario: Number(item.preco.toFixed(2)),
      subtotal: Number((item.preco * item.quantidade).toFixed(2))
    })),
    valorFinal: Number(calcularTotal().toFixed(2))
  };

  console.log("Objeto enviado ao backend:", pedido);
  alert("Compra finalizada! Abra o console do navegador para visualizar o objeto enviado ao backend.");
  mostrarToast("Compra finalizada com sucesso!");
}

function limparCarrinho() {
  if (carrinho.length === 0) {
    mostrarToast("O carrinho já está vazio.");
    return;
  }

  carrinho = [];
  salvarCarrinho();
  atualizarCarrinho();
  mostrarToast("Carrinho limpo com sucesso.");
}

document.querySelector("#abrirCarrinho").addEventListener("click", abrirCarrinho);
document.querySelector("#fecharCarrinho").addEventListener("click", fecharCarrinho);
document.querySelector("#finalizarCompra").addEventListener("click", finalizarCompra);
document.querySelector("#limparCarrinho").addEventListener("click", limparCarrinho);
fundoModal.addEventListener("click", fecharCarrinho);

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") fecharCarrinho();
});

renderizarProdutos();
atualizarCarrinho();

tipoEntrega.addEventListener("change", () => {
  atualizarCarrinho();

  if (Number(tipoEntrega.value) === 0) {
    mostrarToast("Retirada na loja selecionada.");
  } else {
    mostrarToast("Entrega selecionada (+ R$ 15,00).");
  }
});
