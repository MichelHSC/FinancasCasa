const express = require("express");

const router = express.Router();

//por enquanto os dados ficam na memoria

let contas = [
  { tipo: "despesa", nome: "Aluguel", dia: 5, valor: 1200 },
  { tipo: "renda", nome: "Salário", valor: 5000 },
];

//listar
router.get("/", (req, res) => {
    res.json(contas);
});

//salvar a lista inteira
router.put("/", (req, res) => {
    if (!Array.isArray(req.body)) {
        return res.status(400).json({ error: "Envie uma lista de contas." });
    }
    contas = req.body;
    res.json({ contas });
});

module.exports = router;