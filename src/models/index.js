// Models: a única camada que fala com o MongoDB (find, insertOne, updateOne, deleteOne).
// Os 5 arquivos antigos eram cópias quase idênticas; este factory cria um model por
// coleção, todos com as mesmas 5 operações: buscarTodas, buscarPorId, inserir,
// atualizar e remover. ObjectId é o _id gerado pelo MongoDB (24 caracteres hex).
import { ObjectId } from 'mongodb';
import { obterBanco } from '../config/database.js';

export function criarModel(nomeColecao) {
  const colecao = () => obterBanco().collection(nomeColecao);
  const valido = (id) => ObjectId.isValid(id);
  return {
    buscarTodas: () => colecao().find().toArray(),
    buscarPorId: (id) => valido(id) ? colecao().findOne({ _id: new ObjectId(id) }) : null,
    inserir: async (doc) => (await colecao().insertOne(doc)).insertedId,
    atualizar: async (id, campos) => valido(id)
      && (await colecao().updateOne({ _id: new ObjectId(id) }, { $set: campos })).matchedCount > 0,
    remover: async (id) => valido(id)
      && (await colecao().deleteOne({ _id: new ObjectId(id) })).deletedCount > 0,
  };
}

export const categoriasModel = criarModel('categorias');
export const fornecedoresModel = criarModel('fornecedores');
export const produtosModel = criarModel('produtos');
export const vendasModel = criarModel('vendas');
export const relatorioModel = criarModel('relatorio');
