import type { Usuario } from "./Usuario";

export interface RespostaLogin {
    token: string;
    usuario: Usuario;
    expiracaoUtc: string;
}