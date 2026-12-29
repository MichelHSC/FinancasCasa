const assert = require("node:assert");
const fs = require("fs/promises");
const os = require("os");
const path = require("path");

// Configura ANTES de carregar o app
process.env.SENHA = "teste";
process.env.ARQUIVO_DADOS = path.join(os.tmpdir(), "financas-teste.json");

const app = require("../src/app");

const senha = "Basic " + Buffer.from("eu:teste").toString("base64");
const cabecalhos = { Authorization: senha, "Content-Type": "application/json" };

describe("API de contas", () => {
    let servidor;
    let url;

    before((pronto) => {
        servidor = app.listen(0, () => {
            url = `http://localhost:${servidor.address().port}/api/contas`;
            pronto();
        });
    });

    after(async () => {
        servidor.close();
        await fs.rm(process.env.ARQUIVO_DADOS, { force: true });
    });

    it("bloqueia quem não tem senha", async () => {
        const resposta = await fetch(`${url}/2027-01`);
        assert.strictEqual(resposta.status, 401);
    });

    it("salva e lista as contas do mês", async () => {
        const contas = [{ tipo: "despesa", nome: "Teste", dia: 1, valor: 10 }];

        await fetch(`${url}/2027-01`, {
            method: "PUT",
            headers: cabecalhos,
            body: JSON.stringify(contas),
        });
        const resposta = await fetch(`${url}/2027-01`, { headers: cabecalhos });

        assert.deepStrictEqual(await resposta.json(), contas);
    });

    it("recusa um mês inválido", async () => {
        const resposta = await fetch(`${url}/2027-13`, { headers: cabecalhos });
        assert.strictEqual(resposta.status, 400);
    });
});