import type { RespostaLogin } from "../types/auth.ts";
import type { Usuario } from "../types/usuario.ts";

type UsuarioSessao = Pick<RespostaLogin["usuario"], "nome" | "email" | "tipoUsuario">;

export function salvarSessao(dados: RespostaLogin): void {
    sessionStorage.setItem("token", dados.token);
    sessionStorage.setItem(
        "usuario",
        JSON.stringify({
            nome: dados.usuario.nome,
            email: dados.usuario.email,
            tipoUsuario: dados.usuario.tipoUsuario,
        })
    );
    sessionStorage.setItem("expiracaoUtc", dados.expiracaoUtc);
}

export function obterToken(): string | null {
    return sessionStorage.getItem("token");
}

export function obterUsuario(): Usuario | null {
    const usuario = sessionStorage.getItem("usuario");
    if (!usuario) return null;

    try {
        return JSON.parse(usuario) as Usuario;
    } catch {
        encerrarSessao();
        return null;
    }
}

export function encerrarSessao(): void {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("usuario");
    sessionStorage.removeItem("expiracaoUtc");
}

export function sessaoValida(): boolean {
    const token = obterToken();
    const expiracaoUtc = sessionStorage.getItem("expiracaoUtc");

    if (!token || !expiracaoUtc) {
        return false;
    }

    // Garante interpretação em UTC caso a API omita o sufixo "Z"
    const isoUtc = expiracaoUtc.endsWith("Z") ? expiracaoUtc : `${expiracaoUtc}Z`;
    const timestampExpiracao = new Date(isoUtc).getTime();

    if (Number.isNaN(timestampExpiracao)) {
        return false;
    }

    return timestampExpiracao > Date.now();
}