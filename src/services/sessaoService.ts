import type { RespostaLogin } from "../types/auth.ts";

export function salvarSessao(dados: RespostaLogin) {
    sessionStorage.setItem("token", dados.token)
    sessionStorage.setItem("usuario", JSON.stringify({nome: dados.usuario.nome, email: dados.usuario.email, tipoUsuario: dados.usuario.tipoUsuario}))
    sessionStorage.setItem("expiracaoUtc", dados.expiracaoUtc)
}

export function obterToken() {
    return sessionStorage.getItem("token");
}

export function obterUsuario() {
    const usuario = sessionStorage.getItem("usuario");
    return usuario ? JSON.parse(usuario) : null
}

export function encerrarSessao() {
    sessionStorage.clear()
}

export function sessaoValida() {
    const token = obterToken();
    const expiracaoUtc = sessionStorage.getItem("expiracaoUtc")

    if (!token || !expiracaoUtc) {
        return false;
    }

    return new Date(expiracaoUtc).getTime() > Date.now();
}

