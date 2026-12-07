import type { RespostaGenericaPaginada } from "../types/generics";
import { api } from "./api";

export async function listarPaginado<T>(
    rota: string,
    pagina: number = 1,
    tamanhoPagina: number = 10,
    busca: string = ""

) : Promise<RespostaGenericaPaginada<T>> {
    const resposta = await api.get<RespostaGenericaPaginada<T>>(rota, {
        params: {
            pagina, tamanhoPagina, busca
        }
    })

    return resposta.data
}

export async function listar<T>(rota: string) : Promise<T[]>{
    const resposta = await api.get<T[]>(rota)
    return resposta.data
}

export async function buscarPorId<T>(
    rota: string,
    id: string,
): Promise<T> {
    const resposta = await api.get<T>(`${rota}/${id}`);

    return resposta.data;
}

export async function cadastrar<T>(
    rota : string,
    objeto: T
) : Promise<T> {
    const resposta = await api.post<T>(rota, objeto)
    return resposta.data 
}