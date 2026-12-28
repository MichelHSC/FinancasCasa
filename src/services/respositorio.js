const fs = require("fs/promises");
const path = require("path");

const ARQUIVO = path.join(__dirname, "../../data/contas.json");

// Lê as contas do arquivo
async function ler() {
  try {
    const texto = await fs.readFile(ARQUIVO, "utf-8");
    return JSON.parse(texto);
  } catch (erro) {
    if (erro.code === "ENOENT") return []; // arquivo ainda não existe
    throw erro;
  }
}

// Grava as contas no arquivo
async function salvar(contas) {
  await fs.mkdir(path.dirname(ARQUIVO), { recursive: true });
  await fs.writeFile(ARQUIVO, JSON.stringify(contas, null, 2));
}

module.exports = { ler, salvar };
