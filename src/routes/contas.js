const express = require("express");
const repositorio = require("../services/respositorio");

const router = express.Router();

// Listar
router.get("/", async (req, res) => {
    res.json(await repositorio.ler());
});

// Salvar a lista inteira
router.put("/", async (req, res) => {
    if (!Array.isArray(req.body)) {
        return res.status(400).json({ erro: "Envie uma lista de contas" });
    }

    await repositorio.salvar(req.body);
    res.json(req.body);
});

module.exports = router;