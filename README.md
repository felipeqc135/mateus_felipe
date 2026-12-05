# mateus_felipe

API de controle de estoque e vendas em Node.js + Express + MongoDB.

## O que faz

- **Produtos** — cadastro, consulta, atualização, exclusão e entrada de estoque, com alerta de estoque baixo (`GET /produtos/alerta-estoque`)
- **Categorias e fornecedores** — CRUD completo
- **Vendas** — cria venda baixando o estoque de forma atômica (só desconta se ainda houver estoque, mesmo com vendas ao mesmo tempo) e cancelamento só no mesmo dia, devolvendo o estoque
- **Relatórios** — vendas (`GET /relatorios/vendas`) e estoque baixo (`GET /relatorios/estoque-baixo`)

Rotas principais: `/`, `/produtos`, `/categorias`, `/fornecedores`, `/vendas`, `/relatorios`. As consultas (GET) são livres; criar, atualizar e excluir exigem o token no header `Authorization`.

## Tecnologias

Node.js (ESM), Express 5, MongoDB (driver oficial), dotenv. Banco local via Docker (`mongo:8`, container `mongo-tarefas`).

## Como rodar

```bash
git clone https://github.com/felipeqc135/mateus_felipe.git
cd mateus_felipe
npm install
cp .env.example .env
npm run db:up   # sobe o Mongo local na porta 27017 (ou: docker compose up -d)
npm start       # ou npm run dev, com --watch
```

A API sobe na porta 3000 (ou na `PORT` do `.env`). Na primeira subida, ela conecta no MongoDB e cria os dados de exemplo se o banco estiver vazio. Se o Mongo não estiver rodando, ela tenta conectar 5 vezes e avisa para subir o banco, em vez de travar.

Para testar as rotas, use o arquivo `teste.http` (VS Code, extensão REST Client).

## Configuração (.env)

Copie `.env.example` para `.env` e ajuste se precisar:

```env
MONGO_URI=mongodb://127.0.0.1:27017/mateus_felipe
PORT=3000
```

O `.env` não vai para o Git — ele guarda a string de conexão do banco e fica só no seu computador.

## Regras de negócio

- A venda valida tudo antes de baixar o estoque (produto existe? quantidade maior que zero? tem estoque?) e só desconta com operação atômica no Mongo; se um item falhar, nada é vendido pela metade.
- Cancelamento só no mesmo dia da venda (RN02); ao cancelar, as quantidades voltam ao estoque.
- Produto só é criado se o fornecedor existir; preço, quantidade e estoque mínimo não podem ser negativos.
- Fornecedor com CNPJ repetido é barrado; fornecedor ou categoria com produto vinculado não pode ser excluído.

## Estrutura

```
src/
  server.js          # entrada: conecta no Mongo (com retentativas), faz o seed e sobe o servidor
  app.js             # Express: middlewares, rotas, 404 e tratamento central de erros (JSON)
  config/database.js # conexão com o MongoDB (pool único, timeout de 5 s)
  config/seed.js     # dados de exemplo na primeira subida, se o banco estiver vazio
  routes/            # categorias, fornecedores, produtos, vendas, relatorios
  controllers/       # controllers + helpers.js
  services/          # regras (estoque atômico, venda, cancelamento no mesmo dia)
  models/index.js    # models gerados por factory (busca, insere, atualiza, remove, $inc)
  middlewares/       # auth e logger
```
