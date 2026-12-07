
import { ObjectId } from 'mongodb';
import { obterBanco } from '../config/database.js';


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
    
    inc: async (id, campos) => valido(id)
      ? comId(await colecao().findOneAndUpdate({ _id: new ObjectId(id) }, { $inc: campos }, { returnDocument: 'after' }))
      : null,
 
    baixarEstoque: async (id, quantidade) => valido(id)
      ? comId(await colecao().findOneAndUpdate(
        { _id: new ObjectId(id), quantidadeEstoque: { $gte: quantidade } },
        { $inc: { quantidadeEstoque: -quantidade } },
        { returnDocument: 'after' }))
      : null,
  };
}
