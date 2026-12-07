import { MongoClient } from 'mongodb';

let client;
let db;

export async function conectar() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) throw new Error('Defina MONGODB_URI ou MONGO_URI no arquivo .env.');
  if (db) return db;
  const bancoDaUri = (() => {
    try {
      const nome = new URL(uri).pathname.replace('/', '');
      return nome || null;
    } catch {
      return null;
    }
  })();
  const nomeDoBanco = process.env.MONGODB_DB_NAME || bancoDaUri || 'mateus_felipe';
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
