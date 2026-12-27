//lista de contas (valores de exemplo)
const contas = [
  { nome: "Aluguel", valor: 1500.0, dia: 5 },
  { nome: "Mercado", valor: 900.0, dia: 10 },
  { nome: "Energia", valor: 250.0, dia: 15 },
  { nome: "Água", valor: 230.0, dia: 18 },
  { nome: "Internet", valor: 120.0, dia: 20 },
];

const lista = document.querySelector("#lista-contas");

// transforma 1500 em R$ 1.500,00

function formatarValor(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

//cria uma linha na tabela para cada conta
for (const conta of contas) {
  const linha = lista.insertRow();
  linha.insertCell().textContent = conta.nome;
  linha.insertCell().textContent = `Dia ${conta.dia}`;
  linha.insertCell().textContent = formatarValor(conta.valor);
}
