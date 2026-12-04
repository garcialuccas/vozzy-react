import type { Musica } from "./musica";

export interface Genero {
    idGenero: string;
    nome: string;
    musica: Musica[];
}