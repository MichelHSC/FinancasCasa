// Lista de contas (valores de exemplo)
const contas = [
  { nome: "Aluguel", dia: 5, valor: 1500 },
  { nome: "Mercado", dia: 10, valor: 900 },
  { nome: "Energia", dia: 15, valor: 250 },
  { nome: "Água", dia: 18, valor: 230 },
  { nome: "Internet", dia: 20, valor: 120 },
];

const renda = 5000;
let contaEmEdicao = null; // null = não estamos editando

const lista = document.querySelector("#lista-contas");
const formulario = document.querySelector("#form-conta");
const botaoForm = document.querySelector("#botao-form");
const campoNome = document.querySelector("#nome");
const campoDia = document.querySelector("#dia");
const campoValor = document.querySelector("#valor");

// Transforma 1500 em R$ 1.500,00
function formatarValor(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Cria um botão pequeno para a tabela
function criarBotao(texto, aoClicar) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "acao";
  botao.textContent = texto;
  botao.addEventListener("click", aoClicar);
  return botao;
}

// Coloca os dados da conta no formulário
function editarConta(conta) {
  contaEmEdicao = conta;
  campoNome.value = conta.nome;
  campoDia.value = conta.dia;
  campoValor.value = conta.valor;
  botaoForm.textContent = "Salvar";
  campoNome.focus();
}

function limparFormulario() {
  contaEmEdicao = null;
  formulario.reset();
  botaoForm.textContent = "Adicionar";
}

function excluirConta(conta) {
  if (!confirm(`Excluir a conta ${conta.nome}?`)) return;

  contas.splice(contas.indexOf(conta), 1);
  if (conta === contaEmEdicao) limparFormulario();
  atualizarTela();
}

// Desenha a tabela e os totais
function atualizarTela() {
  lista.innerHTML = "";
  let despesas = 0;
  let pagas = 0;

  for (const conta of contas) {
    const linha = lista.insertRow();
    linha.insertCell().append(criarCaixa(conta));
    document.querySelector("#falta-pagar").textContent = formatarValor(
      despesas - pagas,
    );
    document.querySelector("#sobrando").textContent = formatarValor(
      renda - pagas,
    );

    if (conta.pago) {
      linha.className = "paga";
      pagas += conta.valor;
    }
    linha.insertCell().textContent = conta.nome;
    linha.insertCell().textContent = `Dia ${conta.dia}`;
    linha.insertCell().textContent = formatarValor(conta.valor);
    linha.insertCell().append(
      criarBotao("✏️", () => editarConta(conta)),
      criarBotao("🗑️", () => excluirConta(conta)),
    );
    despesas += conta.valor;
  }

  document.querySelector("#total-rendas").textContent = formatarValor(renda);
  document.querySelector("#total-despesas").textContent =
    formatarValor(despesas);
  document.querySelector("#total-tabela").textContent = formatarValor(despesas);
  document.querySelector("#saldo").textContent = formatarValor(
    renda - despesas,
  );
}

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const dados = {
    nome: campoNome.value.trim(),
    dia: Number(campoDia.value),
    valor: Number(campoValor.value),
  };

  if (contaEmEdicao) {
    Object.assign(contaEmEdicao, dados); // atualiza a conta
  } else {
    contas.push(dados); // cria uma conta nova
  }

  limparFormulario();
  atualizarTela();
});

atualizarTela();

// Caixinha para marcar a conta como paga
function criarCaixa(conta) {
  const caixa = document.createElement("input");
  caixa.type = "checkbox";
  caixa.checked = conta.pago === true;
  caixa.addEventListener("change", () => {
    conta.pago = caixa.checked;
    atualizarTela();
  });
  return caixa;
}
