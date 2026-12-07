import type { Usuario } from "./usuario";

export interface RespostaLogin {
    token: string;
    usuario: Usuario;
    expiracaoUtc: string;
}