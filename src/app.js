const express = require("express");
const path = require("path");
const contasRouter = require("./routes/contas");
const auth = require("./middlewares/auth");

const app = express();

app.use(auth);
app.use(express.json());
app.use("/api/contas", contasRouter);

//entrega os arquivos da pasta public
app.use(express.static(path.join(__dirname, "public")));

module.exports = app;
