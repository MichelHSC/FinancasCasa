# Finanças Casa

Controle das contas da casa, feito para estudar programação.

## Funcionalidades
- Contas, rendas, Nubank, Inter e investimentos
- Marcar contas pagas e ver quanto sobra
- Fechar o mês, comparando com o mês anterior
- Parcelas que diminuem a cada mês
- Acesso protegido por senha

## Tecnologias
HTML, CSS, JavaScript, Node.js, Express, Mocha, Husky e Docker

## Como rodar
1. Instale as dependências:
   ```
   npm install
   ```
2. Copie o `.env.example` para `.env` e defina a senha.
3. Inicie:
   ```
   npm run dev
   ```
4. Acesse http://localhost:3000

## Testes
```
npm test
```

## Com Docker
```
docker compose up --build
```