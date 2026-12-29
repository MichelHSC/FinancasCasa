const fs = require("fs/promises");
const path = require("path");

const ARQUIVO =
    process.env.ARQUIVO_DADOS ?? path.join(__dirname, "../../data/contas.json");

async function lerTudo() {
    try {
        const dados = JSON.parse(await fs.readFile(ARQUIVO, "utf-8"));
        // o formato antigo era só uma lista: vira janeiro de 2027
        return Array.isArray(dados) ? { "2027-01": dados } : dados;
    } catch (erro) {
        if (erro.code === "ENOENT") return {};
        throw erro;
    }
}

async function ler(mes) {
    const tudo = await lerTudo();
    return tudo[mes] ?? [];
}

async function salvar(mes, contas) {
    const tudo = await lerTudo();
    tudo[mes] = contas;
    await fs.mkdir(path.dirname(ARQUIVO), { recursive: true });
    await fs.writeFile(ARQUIVO, JSON.stringify(tudo, null, 2));
}

module.exports = { ler, salvar };