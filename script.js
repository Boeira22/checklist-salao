// =====================================================================
//  LISTA DE ITENS DO SALÃO
//  -> É AQUI que você edita quando a síndica passar a lista de verdade!
//  - "qtd": quantos tem no salão (aparece "10 unidades" na tela).
//    Se o item não tem quantidade (ex: controle do ar), deixe sem "qtd".
//  - "simNao: true": os botões viram "Sim" e "Não" (ex: luzes funcionando).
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
      { nome: "Ar-condicionado funcionando", simNao: true },
      { nome: "Luzes funcionando", simNao: true },
    ],
  },
];

// Em qual aparelho o site está aberto?
const EH_IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent);
const EH_ANDROID = /Android/.test(navigator.userAgent);

// Nome da "gaveta" onde o navegador guarda o progresso
const CHAVE_SALVAR = "checklist-salao-v2"; // mudei pra v2 porque o formato dos dados mudou

// Estado = tudo que o usuário preencheu.
// Cada item fica "ok" (tem tudo) ou "falta". Ex: { "Copos": "ok", "Facas": "falta" }
// Quantos faltam fica em "faltas". Ex: { "Facas": 3 }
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

  const textoTem = item.simNao ? "Sim" : "Tem";
  const textoFalta = item.simNao ? "Não" : "Falta";

  linha.innerHTML = `
    <div class="item-nome">
      <strong>${item.nome}</strong>
      ${detalhe}
    </div>
    <div class="escolha">
      <button type="button" class="btn-tem">✔ ${textoTem}</button>
      <button type="button" class="btn-falta">✖ ${textoFalta}</button>
    </div>
    <div class="contador" hidden>
      <span>Quantos faltam?</span>
      <button type="button" class="btn-menos" aria-label="Tirar um">−</button>
      <output class="contador-numero"></output>
      <button type="button" class="btn-mais" aria-label="Adicionar um">+</button>
    </div>`;

  // Clicar de novo no mesmo botão desmarca (volta a "não conferido")
  const escolher = (valor) => {
    if (estado.itens[item.nome] === valor) {
      delete estado.itens[item.nome];
    } else {
      estado.itens[item.nome] = valor;
    }
    delete estado.faltas[item.nome]; // mudou a escolha: a contagem recomeça do 1
    pintar(linha, item);
    salvar();
  };

  linha.querySelector(".btn-tem").onclick = () => escolher("ok");
  linha.querySelector(".btn-falta").onclick = () => escolher("falta");

  // Botões + e −: nunca passa do total do salão nem fica menor que 1
  const somar = (n) => {
    const novo = quantosFaltam(item) + n;
    if (novo < 1 || novo > item.qtd) return;
    estado.faltas[item.nome] = novo;
    pintar(linha, item);
    salvar();
  };
  linha.querySelector(".btn-mais").onclick = () => somar(1);
  linha.querySelector(".btn-menos").onclick = () => somar(-1);

  pintar(linha, item);
  return linha;
}

// Acende o botão escolhido (verde ou vermelho)
function pintar(linha, item) {
  const s = status(item);
  linha.classList.toggle("ok", s === "ok");
  linha.classList.toggle("falta", s === "falta");

  // O contador só aparece em "Falta", e só se o item tem quantidade
  const faltam = quantosFaltam(item);
  linha.querySelector(".contador").hidden = !(s === "falta" && item.qtd);
  linha.querySelector(".contador-numero").textContent = faltam;
  linha.querySelector(".btn-menos").disabled = faltam <= 1;
  linha.querySelector(".btn-mais").disabled = faltam >= item.qtd;
  atualizarProgresso();
}

// Diz se o item está "ok", "falta" ou "pendente" (ainda não conferido)
function status(item) {
  return estado.itens[item.nome] || "pendente";
}

// Quantas unidades faltam (começa em 1 quando a pessoa toca em "Falta")
function quantosFaltam(item) {
  return estado.faltas[item.nome] || 1;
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
  // O "faltas: {}" serve pra quem tem dados salvos de antes do contador existir
  return { itens: {}, faltas: {}, ...(salvo ? JSON.parse(salvo) : {}) };
}

// Data de hoje no formato "2026-12-31", no horário do próprio celular.
// (toISOString() usa o horário de Londres: depois das 21h aqui já daria o dia seguinte!)
function hoje() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function preencherCampos() {
  document.getElementById("morador").value = estado.morador || "";
  document.getElementById("apto").value = estado.apto || "";
  // Se não tiver data salva, coloca a de hoje
  document.getElementById("data").value = estado.data || hoje();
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

  // Sem nome não envia: mostra o aviso e leva a pessoa até o campo
  if (!estado.morador.trim()) {
    const campo = document.getElementById("morador");
    mostrarErroNome(true);
    campo.focus({ preventScroll: true });
    campo.scrollIntoView({ block: "center" });
    return;
  }

  const itens = todosItens();
  const faltando = itens.filter((i) => status(i) === "falta" && !i.simNao);
  const comProblema = itens.filter((i) => status(i) === "falta" && i.simNao);
  const pendentes = itens.filter((i) => status(i) === "pendente");

  const dataBR = estado.data ? estado.data.split("-").reverse().join("/") : "";
  // Sem emojis aqui de propósito: o link do WhatsApp troca eles por "�"
  let texto = `*Checklist Salão de Festas - ${estado.tipo}*\n`;
  texto += `Morador: ${estado.morador || "-"}\nApto: ${estado.apto || "-"}\nData: ${dataBR}\n\n`;

  if (faltando.length === 0 && comProblema.length === 0) {
    texto += `Todos os itens conferidos estão completos.\n`;
  }

  if (faltando.length > 0) {
    texto += `*Itens com falta:*\n`;
    faltando.forEach((item) => {
      // Ex: "- 3x Pratos (de 50)". Item sem quantidade sai só o nome.
      texto += item.qtd
        ? `- ${quantosFaltam(item)}x ${item.nome} (de ${item.qtd})\n`
        : `- ${item.nome}\n`;
    });
  }

  // Itens de Sim/Não marcados com "Não". Ex: "- Luzes funcionando: Não"
  if (comProblema.length > 0) {
    if (faltando.length > 0) texto += "\n";
    texto += `*Com problema:*\n`;
    comProblema.forEach((item) => {
      texto += `- ${item.nome}: Não\n`;
    });
  }

  // Avisa se a pessoa esqueceu de conferir algum item
  if (pendentes.length > 0) {
    texto += `\n*Não conferidos:* ${pendentes.map((i) => i.nome).join(", ")}\n`;
  }

  if (estado.obs) texto += `\n*Observações:*\n${estado.obs}\n`;

  abrirWhatsApp(encodeURIComponent(texto));
}

// Abre o WhatsApp com a mensagem pronta; a pessoa escolhe pra quem mandar
function abrirWhatsApp(texto) {
  // Plano B: se nada abrir, aparece um link embaixo do botão
  document.getElementById("link-whatsapp").href = `https://api.whatsapp.com/send?text=${texto}`;
  document.getElementById("ajuda-whatsapp").hidden = false;

  if (EH_IPHONE || EH_ANDROID) {
    // "whatsapp://" abre o aplicativo direto, sem passar por outra página
    window.location.href = `whatsapp://send?text=${texto}`;
  } else {
    // No computador, abre o WhatsApp Web
    window.open(`https://web.whatsapp.com/send?text=${texto}`, "_blank");
  }
}

function mostrarErroNome(mostrar) {
  document.getElementById("erro-nome").hidden = !mostrar;
  document.getElementById("morador").classList.toggle("com-erro", mostrar);
}

function limpar() {
  if (!confirm("Apagar tudo e começar uma nova conferência?")) return;
  localStorage.removeItem(CHAVE_SALVAR);
  mostrarErroNome(false);
  document.getElementById("ajuda-whatsapp").hidden = true;
  estado = { itens: {}, faltas: {} };
  preencherCampos();
  desenharLista();
}

// ---------------------------------------------------------------------
//  Ícone na tela inicial do celular
//  - Android: o navegador avisa que dá pra instalar, e a gente guarda esse
//    aviso pra usar quando a pessoa tocar no botão.
//  - iPhone: a Apple não deixa o site instalar sozinho, então mostramos os passos.
// ---------------------------------------------------------------------
let avisoInstalar = null;

window.addEventListener("beforeinstallprompt", (evento) => {
  evento.preventDefault();
  avisoInstalar = evento;
});

window.addEventListener("appinstalled", () => {
  document.getElementById("instalar").hidden = true;
});

function prepararInstalacao() {
  const abriuPeloIcone =
    window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ehCelular = EH_IPHONE || EH_ANDROID;
  document.getElementById("instalar").hidden = abriuPeloIcone || !ehCelular;
}

function instalar() {
  if (avisoInstalar) {
    avisoInstalar.prompt();
    avisoInstalar = null; // cada aviso só pode ser usado uma vez
    return;
  }
  document.getElementById(EH_IPHONE ? "passos-iphone" : "passos-android").hidden = false;
}

// ---------------------------------------------------------------------
//  Quando a página abre
// ---------------------------------------------------------------------
preencherCampos();
desenharLista();
prepararInstalacao();

["morador", "apto", "data", "obs"].forEach((id) => {
  document.getElementById(id).addEventListener("input", salvar);
});
document.querySelectorAll('input[name="tipo"]').forEach((r) => r.addEventListener("change", salvar));
document.getElementById("morador").addEventListener("input", () => mostrarErroNome(false));
document.getElementById("btn-instalar").onclick = instalar;
document.getElementById("btn-whatsapp").onclick = enviarWhatsApp;
document.getElementById("btn-limpar").onclick = limpar;
