const express = require("express");
const path = require("path");
const contasRouter = require("./routes/contas");

const app = express();

// entrega os arquivos da pasta public

app.use(express.json());
app.use("/api/contas", contasRouter);

//entrega os arquivos da pasta public
app.use(express.static(path.join(__dirname, "public")));

module.exports = app;
