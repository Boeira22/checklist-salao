// =====================================================================
//  LISTA DE ITENS DO SALÃO
//  -> É AQUI que você edita quando a síndica passar a lista de verdade!
//  - "qtd": quantos tem no salão (aparece "10 unidades" na tela).
//    Se o item não tem quantidade (ex: controle do ar), deixe sem "qtd".
// =====================================================================
const CATEGORIAS = [
  {
    nome: "🍽️ Cozinha e utensílios",
    itens: [
      { nome: "Copos", qtd: 50 },
      { nome: "Pratos", qtd: 50 },
      { nome: "Garfos", qtd: 50 },
      { nome: "Facas", qtd: 50 },
      { nome: "Colheres", qtd: 50 },
    ],
  },
  {
    nome: "🔥 Churrasqueira",
    itens: [
      { nome: "Espetos", qtd: 20 },
      { nome: "Grelha" },
    ],
  },
  {
    nome: "🧺 Têxteis",
    itens: [
      { nome: "Toalhas de mesa", qtd: 10 },
    ],
  },
  {
    nome: "❄️ Equipamentos",
    itens: [
      { nome: "Controle do ar-condicionado" },
      { nome: "Ar-condicionado funcionando" },
      { nome: "Luzes funcionando" },
    ],
  },
];

// Nome da "gaveta" onde o navegador guarda o progresso
const CHAVE_SALVAR = "checklist-salao-v2"; // mudei pra v2 porque o formato dos dados mudou

// Estado = tudo que o usuário preencheu.
// Cada item fica "ok" (tem tudo) ou "falta". Ex: { "Copos": "ok", "Facas": "falta" }
let estado = carregar();

// ---------------------------------------------------------------------
//  Monta a lista na tela
// ---------------------------------------------------------------------
function desenharLista() {
  const lista = document.getElementById("lista");
  lista.innerHTML = "";

  CATEGORIAS.forEach((categoria) => {
    const card = document.createElement("section");
    card.className = "card";
    card.innerHTML = `<h2>${categoria.nome}</h2>`;

    categoria.itens.forEach((item) => {
      card.appendChild(criarItem(item));
    });

    lista.appendChild(card);
  });

  atualizarProgresso();
}

function criarItem(item) {
  const linha = document.createElement("div");
  linha.className = "item";

  // Se tem quantidade, mostra "10 unidades" embaixo do nome
  const detalhe = item.qtd ? `<small>${item.qtd} unidades</small>` : "";

  linha.innerHTML = `
    <div class="item-nome">
      <strong>${item.nome}</strong>
      ${detalhe}
    </div>
    <div class="escolha">
      <button type="button" class="btn-tem">✔ Tem</button>
      <button type="button" class="btn-falta">✖ Falta</button>
    </div>`;

  // Clicar de novo no mesmo botão desmarca (volta a "não conferido")
  const escolher = (valor) => {
    if (estado.itens[item.nome] === valor) {
      delete estado.itens[item.nome];
    } else {
      estado.itens[item.nome] = valor;
    }
    pintar(linha, item);
    salvar();
  };

  linha.querySelector(".btn-tem").onclick = () => escolher("ok");
  linha.querySelector(".btn-falta").onclick = () => escolher("falta");

  pintar(linha, item);
  return linha;
}

// Acende o botão escolhido (verde ou vermelho)
function pintar(linha, item) {
  const s = status(item);
  linha.classList.toggle("ok", s === "ok");
  linha.classList.toggle("falta", s === "falta");
  atualizarProgresso();
}

// Diz se o item está "ok", "falta" ou "pendente" (ainda não conferido)
function status(item) {
  return estado.itens[item.nome] || "pendente";
}

function todosItens() {
  return CATEGORIAS.flatMap((c) => c.itens);
}

function atualizarProgresso() {
  const itens = todosItens();
  const feitos = itens.filter((i) => status(i) !== "pendente").length;
  document.getElementById("progresso-label").textContent =
    `${feitos} de ${itens.length} itens conferidos`;
  document.getElementById("barra").style.width = `${(feitos / itens.length) * 100}%`;
}

// ---------------------------------------------------------------------
//  Salvar no navegador (localStorage) - assim se fechar a página
//  sem querer, não perde o que já marcou
// ---------------------------------------------------------------------
function salvar() {
  estado.morador = document.getElementById("morador").value;
  estado.apto = document.getElementById("apto").value;
  estado.data = document.getElementById("data").value;
  estado.obs = document.getElementById("obs").value;
  estado.tipo = document.querySelector('input[name="tipo"]:checked').value;
  localStorage.setItem(CHAVE_SALVAR, JSON.stringify(estado));
}

function carregar() {
  const salvo = localStorage.getItem(CHAVE_SALVAR);
  return salvo ? JSON.parse(salvo) : { itens: {} };
}

function preencherCampos() {
  document.getElementById("morador").value = estado.morador || "";
  document.getElementById("apto").value = estado.apto || "";
  // Se não tiver data salva, coloca a de hoje
  document.getElementById("data").value = estado.data || new Date().toISOString().slice(0, 10);
  document.getElementById("obs").value = estado.obs || "";
  if (estado.tipo) {
    document.querySelector(`input[name="tipo"][value="${estado.tipo}"]`).checked = true;
  }
}

// ---------------------------------------------------------------------
//  Relatório pelo WhatsApp: manda SÓ o que falta + a observação
// ---------------------------------------------------------------------
function enviarWhatsApp() {
  salvar();
  const itens = todosItens();
  const faltando = itens.filter((i) => status(i) === "falta");
  const pendentes = itens.filter((i) => status(i) === "pendente");

  const dataBR = estado.data ? estado.data.split("-").reverse().join("/") : "";
  let texto = `*Checklist Salão de Festas - ${estado.tipo}*\n`;
  texto += `Morador: ${estado.morador || "-"}\nApto: ${estado.apto || "-"}\nData: ${dataBR}\n\n`;

  if (faltando.length === 0) {
    texto += `✅ Todos os itens conferidos estão completos.\n`;
  } else {
    texto += `*Itens com falta:*\n`;
    faltando.forEach((item) => {
      const qtd = item.qtd ? ` (de ${item.qtd})` : "";
      texto += `❌ ${item.nome}${qtd}\n`;
    });
  }

  // Avisa se a pessoa esqueceu de conferir algum item
  if (pendentes.length > 0) {
    texto += `\n⚠️ *Não conferidos:* ${pendentes.map((i) => i.nome).join(", ")}\n`;
  }

  if (estado.obs) texto += `\n*Observações:*\n${estado.obs}\n`;

  // wa.me abre o WhatsApp e deixa a pessoa escolher pra quem mandar
  window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank");
}

function limpar() {
  if (!confirm("Apagar tudo e começar uma nova conferência?")) return;
  localStorage.removeItem(CHAVE_SALVAR);
  estado = { itens: {} };
  preencherCampos();
  desenharLista();
}

// ---------------------------------------------------------------------
//  Quando a página abre
// ---------------------------------------------------------------------
preencherCampos();
desenharLista();

["morador", "apto", "data", "obs"].forEach((id) => {
  document.getElementById(id).addEventListener("input", salvar);
});
document.querySelectorAll('input[name="tipo"]').forEach((r) => r.addEventListener("change", salvar));
document.getElementById("btn-whatsapp").onclick = enviarWhatsApp;
document.getElementById("btn-limpar").onclick = limpar;
