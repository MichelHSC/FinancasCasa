let contas = [];

const ABAS = {
  despesa: { titulo: "Contas", info: "Vencimento" },
  renda: { titulo: "Rendas", info: "" },
  nubank: { titulo: "Nubank", info: "Parcelas" },
  inter: { titulo: "Inter", info: "Parcelas" },
  invest: { titulo: "Investimentos", info: "Vencimento" },
};

let abaAtual = "despesa";
let contaEmEdicao = null;

const selectorMes = document.querySelector("#mes");
const selectorAno = document.querySelector("#ano");
let mescarregado = null;
const lista = document.querySelector("#lista-contas");
const formulario = document.querySelector("#form-conta");
const botaoForm = document.querySelector("#botao-form");
const botoesAba = document.querySelectorAll("nav button");
const campoNome = document.querySelector("#nome");
const campoDia = document.querySelector("#dia");
const campoValor = document.querySelector("#valor");
const campoParcelas = document.querySelector("#parcelas");

function temDia(tipo) {
  return tipo === "despesa" || tipo === "invest";
}

function temParcelas(tipo) {
  return tipo === "nubank" || tipo === "inter";
}

function formatarValor(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function somar(itens) {
  let total = 0;
  for (const item of itens) total += item.valor;
  return total;
}

function mostrarTexto(seletor, texto) {
  document.querySelector(seletor).textContent = texto;
}

function textoInfo(conta) {
  if (temDia(conta.tipo)) return `Dia ${conta.dia}`;
  if (temParcelas(conta.tipo))
    return conta.parcelas ? `${conta.parcelas}x` : "À vista";
  return "-";
}

function criarBotao(texto, aoClicar) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "acao";
  botao.textContent = texto;
  botao.addEventListener("click", aoClicar);
  return botao;
}

function criarCaixa(conta) {
  const caixa = document.createElement("input");
  caixa.type = "checkbox";
  caixa.checked = conta.pago === true;
  caixa.addEventListener("change", () => {
    conta.pago = caixa.checked;
    salvar();
    atualizarTela();
  });
  return caixa;
}

function editarConta(conta) {
  contaEmEdicao = conta;
  campoNome.value = conta.nome;
  campoValor.value = conta.valor;
  campoDia.value = conta.dia ?? "";
  campoParcelas.value = conta.parcelas ?? "";
  botaoForm.textContent = "Salvar";
  campoNome.focus();
}

function limparFormulario() {
  contaEmEdicao = null;
  formulario.reset();
  botaoForm.textContent = "Adicionar";
}

function excluirConta(conta) {
  if (!confirm(`Excluir ${conta.nome}?`)) return;

  contas.splice(contas.indexOf(conta), 1);
  if (conta === contaEmEdicao) limparFormulario();
  salvar();
  atualizarTela();
}

function mostrarCampo(campo, mostrar) {
  campo.hidden = !mostrar;
  campo.disabled = !mostrar;
  document.querySelector(`#label-${campo.id}`).hidden = !mostrar;
}

function desenharTabela() {
  const itens = contas.filter((conta) => conta.tipo === abaAtual);
  lista.innerHTML = "";

  for (const conta of itens) {
    const linha = lista.insertRow();
    const celulaPago = linha.insertCell();

    if (temDia(conta.tipo)) {
      celulaPago.append(criarCaixa(conta));
      if (conta.pago) linha.className = "paga";
    }

    linha.insertCell().textContent = conta.nome;
    linha.insertCell().textContent = textoInfo(conta);
    linha.insertCell().textContent = formatarValor(conta.valor);
    linha.insertCell().append(
      criarBotao("✏️", () => editarConta(conta)),
      criarBotao("🗑️", () => excluirConta(conta)),
    );
  }

  mostrarTexto("#titulo-lista", ABAS[abaAtual].titulo);
  mostrarTexto("#titulo-info", ABAS[abaAtual].info);
  mostrarTexto("#total-tabela", formatarValor(somar(itens)));
}

function desenharResumo() {
  const rendas = somar(contas.filter((c) => c.tipo === "renda"));
  const gastos = contas.filter((c) => temDia(c.tipo));
  const despesas = somar(gastos);
  const pagas = somar(gastos.filter((c) => c.pago));

  mostrarTexto("#total-rendas", formatarValor(rendas));
  mostrarTexto("#total-despesas", formatarValor(despesas));
  mostrarTexto("#saldo", formatarValor(rendas - despesas));
  mostrarTexto("#falta-pagar", formatarValor(despesas - pagas));
  mostrarTexto("#sobrando", formatarValor(rendas - pagas));
}

function atualizarTela() {
  desenharTabela();
  desenharResumo();
}

function mesEscolido() {
  return `${selectorAno.value}-$[selectorMes.value}`;
}

// Busca as contas no servidor
function mesEscolhido() {
  return `${seletorAno.value}-${seletorMes.value}`;
}

async function carregar() {
  const mes = mesEscolhido();
  mesCarregado = null;
  contas = [];
  limparFormulario();
  atualizarTela();

  try {
    const resposta = await fetch(`/api/contas/${mes}`);
    if (!resposta.ok) throw new Error(resposta.status);
    const dados = await resposta.json();
    if (mes !== mesEscolhido()) return; // você já trocou de mês
    contas = dados;
    mesCarregado = mes;
    atualizarTela();
  } catch (erro) {
    console.error(erro);
    alert("Não consegui carregar as contas. O servidor está ligado?");
  }
}

async function salvar() {
  // não deixa gravar antes de o mês terminar de carregar
  if (mesCarregado !== mesEscolhido()) {
    alert("O mês não foi carregado. Atualize a página.");
    return;
  }

  try {
    const resposta = await fetch(`/api/contas/${mesCarregado}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contas),
    });
    if (!resposta.ok) throw new Error(resposta.status);
  } catch (erro) {
    console.error(erro);
    alert("Não consegui salvar. Verifique o servidor.");
  }
}

function trocarAba(aba) {
  abaAtual = aba;
  document.body.dataset.aba = aba;

  for (const botao of botoesAba) {
    botao.classList.toggle("ativa", botao.dataset.aba === aba);
  }

  mostrarCampo(campoDia, temDia(aba));
  mostrarCampo(campoParcelas, temParcelas(aba));
  limparFormulario();
  atualizarTela();
}

for (const botao of botoesAba) {
  botao.addEventListener("click", () => trocarAba(botao.dataset.aba));
}

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const dados = {
    tipo: abaAtual,
    nome: campoNome.value.trim(),
    valor: Number(campoValor.value),
    dia: Number(campoDia.value),
    parcelas: Number(campoParcelas.value),
  };

  if (contaEmEdicao) {
    Object.assign(contaEmEdicao, dados);
  } else {
    contas.push(dados);
  }

  limparFormulario();
  salvar();
  atualizarTela();
});

selectorMes.addEventListener("change", carregar);
selectorAno.addEventListener("change", carregar);

trocarAba("despesa");
carregar();
