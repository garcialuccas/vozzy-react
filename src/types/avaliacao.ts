import type { Musica } from "./musica";
import type { Usuario } from "./Usuario";

export interface Avaliacao{
    idAvaliacao: string;
    idUsuarioNavigation: Usuario;
    idMusica: Musica;
    nota: number;
    comentario: string;
}