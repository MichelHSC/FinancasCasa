const express = require("express");
const repositorio = require("../services/repositorio");

const router = express.Router();
const FORMATO_MES = /^\d{4}-(0[1-9]|1[0-2])$/; // ex.: 2027-01

router.get("/:mes", async (req, res) => {
    if (!FORMATO_MES.test(req.params.mes)) {
        return res.status(400).json({ erro: "Mês inválido" });
    }
    res.json(await repositorio.ler(req.params.mes));
});

router.put("/:mes", async (req, res) => {
    if (!FORMATO_MES.test(req.params.mes) || !Array.isArray(req.body)) {
        return res.status(400).json({ erro: "Dados inválidos" });
    }
    await repositorio.salvar(req.params.mes, req.body);
    res.json(req.body);
});

module.exports = router;