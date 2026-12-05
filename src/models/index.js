// Models: a única camada que fala com o MongoDB (find, insertOne, updateOne, deleteOne).
// Os 5 arquivos antigos eram cópias quase idênticas; este factory cria um model por
// coleção, todos com as mesmas operações: buscarTodas, buscarPorId, buscarUm, inserir,
// atualizar e remover. ObjectId é o _id gerado pelo MongoDB (24 caracteres hex).
import { ObjectId } from 'mongodb';
import { obterBanco } from '../config/database.js';

// Devolve o documento com um campo `id` (string do _id) além do `_id` do Mongo,
// para o JSON da API continuar fácil de usar no front.
export const comId = (doc) => (doc ? { ...doc, id: doc._id.toString() } : doc);
export const comIds = (docs) => docs.map(comId);

export function criarModel(nomeColecao) {
  const colecao = () => obterBanco().collection(nomeColecao);
  const valido = (id) => ObjectId.isValid(id);
  return {
    buscarTodas: async () => comIds(await colecao().find().toArray()),
    buscarPorId: async (id) => comId(valido(id) ? await colecao().findOne({ _id: new ObjectId(id) }) : null),
    buscarUm: async (filtro) => comId(await colecao().findOne(filtro)),
    inserir: async (doc) => {
      const id = (await colecao().insertOne(doc)).insertedId;
      return comId(await colecao().findOne({ _id: id }));
    },
    atualizar: async (id, campos) => valido(id)
      && (await colecao().updateOne({ _id: new ObjectId(id) }, { $set: campos })).matchedCount > 0,
    remover: async (id) => valido(id)
      && (await colecao().deleteOne({ _id: new ObjectId(id) })).deletedCount > 0,
    // Soma (ou subtrai, com valor negativo) um campo numérico de forma atômica:
    // o Mongo lê e escreve numa só operação, sem outra requisição no meio.
    inc: async (id, campos) => valido(id)
      ? comId(await colecao().findOneAndUpdate({ _id: new ObjectId(id) }, { $inc: campos }, { returnDocument: 'after' }))
      : null,
    // Baixa o estoque só se houver quantidade suficiente, numa só operação atômica.
    // Devolve o produto atualizado, ou null se o estoque não for suficiente.
    baixarEstoque: async (id, quantidade) => valido(id)
      ? comId(await colecao().findOneAndUpdate(
        { _id: new ObjectId(id), quantidadeEstoque: { $gte: quantidade } },
        { $inc: { quantidadeEstoque: -quantidade } },
        { returnDocument: 'after' }))
      : null,
  };
}

export const categoriasModel = criarModel('categorias');
export const fornecedoresModel = criarModel('fornecedores');
export const produtosModel = criarModel('produtos');
export const vendasModel = criarModel('vendas');
