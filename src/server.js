import 'dotenv/config';
import app from './app.js';
import { conectar } from './config/database.js';
import { seedBanco } from './config/seed.js';

const PORT = process.env.PORT || 3000;


let conectado = false;
for (let tentativa = 1; tentativa <= 5; tentativa++) {
  try {
    await conectar();
    conectado = true;
    break;
  } catch (err) {
    console.error(`MongoDB fora do ar (tentativa ${tentativa}/5): ${err.message}`);
    if (tentativa < 5) await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}
if (!conectado) {
  console.error('Não foi possível conectar ao MongoDB. Suba o banco com: npm run db:up');
  process.exit(1);
}


await seedBanco();

app.listen(PORT, () => {
  console.log(`Servidor ativo e rodando na porta ${PORT}`);
});
