function auth(req, res, next) {
  const cabecalho = req.headers.authorization ?? "";
  const [tipo, codigo = ""] = cabecalho.split(" ");
  const texto = Buffer.from(codigo, "base64").toString("utf-8");
  const senha = texto.slice(texto.indexOf(":") + 1);
  if (tipo === "Basic" && senha === process.env.SENHA) {
    return next(); //liberado
  }
  res.set("WWW-Authenticate", 'Basic realm="Financas Casa"');
  res.status(401).send("Senha Necessária");
}

module.exports = auth;
