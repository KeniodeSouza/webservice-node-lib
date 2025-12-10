import { Paginacao } from "../../controller/responses/resposta";

export interface RespostaPaginada<T> {
    paginacao: Paginacao,
    dados: T[]
}