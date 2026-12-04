import type { Artista } from "./artista";
import type { Musica } from "./musica";

export interface Album {
    idAlbum: string;
    nome: string;
    duracaoTotal: number;
    dataLancamento: string;
    imagemCapa: string | null;
    idArtistaNavigation : Artista;
    musica: Musica[];
}