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
let mesCarregado = null;
let oculto = localStorage.getItem("oculto") === "1";

const botaoOcultar = document.querySelector("#botao-ocultar");
const lista = document.querySelector("#lista-contas");
const formulario = document.querySelector("#form-conta");
const botaoForm = document.querySelector("#botao-form");
const botoesAba = document.querySelectorAll("nav button");
const campoNome = document.querySelector("#nome");
const campoDia = document.querySelector("#dia");
const campoValor = document.querySelector("#valor");
const campoParcelas = document.querySelector("#parcelas");
const seletorMes = document.querySelector("#mes");
const seletorAno = document.querySelector("#ano");

// ---------- Ajudantes ----------
function temDia(tipo) {
  return tipo === "despesa" || tipo === "invest";
}

function temParcelas(tipo) {
  return tipo === "nubank" || tipo === "inter";
}

function formatarValor(valor) {
  if (oculto) return "R$ ••••";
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
    return conta.parcelas ? `${conta.parcelas}x` : "Fixa";
  return "-";
}

function mesEscolhido() {
  return `${seletorAno.value}-${seletorMes.value}`;
}

// ---------- Tabela ----------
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

// Mostra o valor e compara com o mês anterior
function preencherValor(celula, conta) {
  celula.textContent =
    conta.valor == null ? "A preencher" : formatarValor(conta.valor);

  if (conta.anterior == null) return;

  const detalhe = document.createElement("small");
  detalhe.textContent = `antes: ${formatarValor(conta.anterior)}`;

  if (conta.valor != null && conta.valor > conta.anterior) {
    detalhe.className = "mais";
    detalhe.textContent += " ▲";
  }
  if (conta.valor != null && conta.valor < conta.anterior) {
    detalhe.className = "menos";
    detalhe.textContent += " ▼";
  }
  celula.append(detalhe);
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
    preencherValor(linha.insertCell(), conta);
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
function alternarValores() {
  oculto = !oculto;
  localStorage.setItem("oculto", oculto ? "1" : "0");
  botaoOcultar.textContent = oculto ? "Mostrar valores" : "Ocultar valores";
  atualizarTela();
}

// ---------- Formulário ----------
function editarConta(conta) {
  contaEmEdicao = conta;
  campoNome.value = conta.nome;
  campoValor.value = conta.valor ?? "";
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
  // reinicia a animação da tabela
  const cartao = lista.closest("section");
  cartao.classList.remove("animar");
  void cartao.offsetWidth;
  cartao.classList.add("animar");
}

// ---------- Servidor ----------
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
    if (mes !== mesEscolhido()) return;
    contas = dados;
    mesCarregado = mes;
    atualizarTela();
  } catch (erro) {
    console.error(erro);
    alert("Não consegui carregar as contas. O servidor está ligado?");
  }
}

async function enviar(mes, dados) {
  const resposta = await fetch(`/api/contas/${mes}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
  if (!resposta.ok) throw new Error(resposta.status);
}

async function salvar() {
  if (mesCarregado !== mesEscolhido()) {
    alert("O mês não foi carregado. Atualize a página.");
    return;
  }

  try {
    await enviar(mesCarregado, contas);
  } catch (erro) {
    console.error(erro);
    alert("Não consegui salvar. Verifique o servidor.");
  }
}

// Copia as contas para o mês seguinte
async function fecharMes() {
  if (mesCarregado !== mesEscolhido() || contas.length === 0) {
    alert("Não há contas para fechar neste mês.");
    return;
  }

  let ano = Number(seletorAno.value);
  let mes = Number(seletorMes.value) + 1;
  if (mes > 12) {
    mes = 1;
    ano++;
  }
  const mesTexto = String(mes).padStart(2, "0");
  const destino = `${ano}-${mesTexto}`;

  if (!confirm("Fechar o mês e criar o próximo?")) return;

  const novas = contas
    // remove a compra que já pagou a última parcela
    .filter((conta) => !(temParcelas(conta.tipo) && conta.parcelas === 1))
    .map((conta) => {
      const parcelado = temParcelas(conta.tipo) && conta.parcelas > 1;
      const mantemValor = conta.tipo === "renda" || parcelado;

      return {
        ...conta,
        valor: mantemValor ? conta.valor : null,
        anterior: conta.valor ?? conta.anterior,
        parcelas: parcelado ? conta.parcelas - 1 : conta.parcelas,
        pago: false,
      };
    });

  try {
    const atual = await fetch(`/api/contas/${destino}`);
    if (!atual.ok) throw new Error(atual.status);
    if ((await atual.json()).length > 0) {
      alert("O mês seguinte já tem contas. Nada foi alterado.");
      return;
    }

    await enviar(destino, novas);

    if (![...seletorAno.options].some((o) => o.value === String(ano))) {
      seletorAno.add(new Option(ano));
    }
    seletorAno.value = ano;
    seletorMes.value = mesTexto;
    carregar();
  } catch (erro) {
    console.error(erro);
    alert("Não consegui fechar o mês.");
  }
}

// ---------- Eventos ----------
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

seletorMes.addEventListener("change", carregar);
seletorAno.addEventListener("change", carregar);
document.querySelector("#botao-fechar").addEventListener("click", fecharMes);
botaoOcultar.addEventListener("click", alternarValores);
botaoOcultar.textContent = oculto ? "Mostrar valores" : "Ocultar valores";

trocarAba("despesa");
carregar();
