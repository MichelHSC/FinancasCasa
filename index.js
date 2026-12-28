require("dotenv").config();
const app = require("./src/app");

const porta = 3000;
if(!process.env.SENHA) {
  console.error("Defina SENHA no arquivo .env");
  process.exit(1);
}
app.listen(porta, () => {
  console.log(`Servidor rodando em http://localhost:${porta}`);
});
