import type { Album } from "./album";
import type { Musica } from "./musica";

export interface Artista{
    idArtista: string;
    nome: string;
    biografia: string;
    imagemPerfil: string | null;
    album: Album[];
    musica: Musica[];
    imagemBanner: string | null;
}