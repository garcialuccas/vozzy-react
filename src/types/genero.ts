import type { Musica } from "./musica";

export interface Genero {
    idGenero: string;
    nome: string;
    fotoGenero: string;
    musica: Musica[];
    icone: string | null;
}