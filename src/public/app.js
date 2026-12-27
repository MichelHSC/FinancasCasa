// Lista de contas (valores de exemplo)
const contas = [
    { nome: "Aluguel", dia: 5, valor: 1500 },
    { nome: "Mercado", dia: 10, valor: 900 },
    { nome: "Energia", dia: 15, valor: 250 },
    { nome: "Água", dia: 18, valor: 230 },
    { nome: "Internet", dia: 20, valor: 120 },
];

const renda = 5000;

const lista = document.querySelector("#lista-contas");
const formulario = document.querySelector("#form-conta");

// Transforma 1500 em R$ 1.500,00
function formatarValor(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Desenha a tabela e os totais
function atualizarTela() {
    lista.innerHTML = ""; // limpa a tabela antes de desenhar
    let despesas = 0;

    for (const conta of contas) {
        const linha = lista.insertRow();
        linha.insertCell().textContent = conta.nome;
        linha.insertCell().textContent = `Dia ${conta.dia}`;
        linha.insertCell().textContent = formatarValor(conta.valor);
        despesas += conta.valor;
    }

    document.querySelector("#total-rendas").textContent = formatarValor(renda);
    document.querySelector("#total-despesas").textContent = formatarValor(despesas);
    document.querySelector("#total-tabela").textContent = formatarValor(despesas);
    document.querySelector("#saldo").textContent = formatarValor(renda - despesas);
}

// Quando o formulário for enviado
formulario.addEventListener("submit", function (evento) {
    evento.preventDefault(); // não recarrega a página

    contas.push({
        nome: document.querySelector("#nome").value.trim(),
        dia: Number(document.querySelector("#dia").value),
        valor: Number(document.querySelector("#valor").value),
    });

    formulario.reset(); // limpa os campos
    atualizarTela();
});

atualizarTela(); // desenha ao abrir a página