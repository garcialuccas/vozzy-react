import type { Album } from "./album";
import type { Artista } from "./artista";

export interface Musica {
    idMusica: string;
    nome: string;
    duracao: number;
    letra: string;
    imagemCapa: string;
    dataLancamento: string;
    linkMusica: string;
    idAlbumNavigation: Album;
    idArtistaNavigation: Artista;
    idGenero: string;
}