// Conexão com o MongoDB. O MongoClient mantém um pool de conexões, por isso é
// criado uma só vez e reutilizado por todas as requisições.
import { MongoClient } from 'mongodb';

let client;
let db;

export async function conectar() {
  // Aceita MONGO_URI (do .env atual) ou MONGODB_URI; o banco padrão é "meu_banco".
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  const nomeDoBanco = process.env.MONGODB_DB_NAME || 'meu_banco';
  if (!uri) throw new Error('Defina MONGODB_URI ou MONGO_URI no arquivo .env.');
  if (db) return db;
  client = new MongoClient(uri);
  await client.connect();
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
