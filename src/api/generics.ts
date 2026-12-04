import type { RespostaGenericaPaginada } from "../types/generics";
import { api } from "./api";

export async function listar<T>(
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

export async function buscarPorId<T>(
    rota: string,
    id: string,
): Promise<T> {
    const rotaLimpa = rota.replace(/\/+$/, "");
    const resposta = await api.get<T>(`${rotaLimpa}/${id}`);

    return resposta.data;
}
