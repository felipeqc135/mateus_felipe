// Conexão com o MongoDB. O MongoClient mantém um pool de conexões, por isso é
// criado uma só vez e reutilizado por todas as requisições.
import { MongoClient } from 'mongodb';

let client;
let db;

export async function conectar() {
  // Aceita MONGO_URI (do .env atual) ou MONGODB_URI; o banco padrão é "mateus_felipe".
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) throw new Error('Defina MONGODB_URI ou MONGO_URI no arquivo .env.');
  if (db) return db;
  // Nome do banco: variável MONGODB_DB_NAME primeiro, depois o banco da URI,
  // depois o padrão — os três caminhos agora apontam para o mesmo banco.
  const bancoDaUri = (() => {
    try {
      const nome = new URL(uri).pathname.replace('/', '');
      return nome || null;
    } catch {
      return null;
    }
  })();
  const nomeDoBanco = process.env.MONGODB_DB_NAME || bancoDaUri || 'mateus_felipe';
  // Tempo limite de 5 s: sem Mongo, a requisição falha rápido em vez de travar 30 s.
  client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000, connectTimeoutMS: 5000 });
  try {
    await client.connect();
  } catch (err) {
    await client.close().catch(() => {});
    client = undefined;
    throw err;
  }
  db = client.db(nomeDoBanco);
  return db;
}

// Retorna o banco conectado. Os models usam esta função para acessar as coleções.
export function obterBanco() {
  return db;
}

export async function desconectar() {
  if (client) {
    await client.close();
    client = undefined;
    db = undefined;
  }
}
