export interface Usuario {
    idUsuario : string;
    nome: string;
    email: string;
    tipoUsuario: "usuario" | "admin";
    ativo: boolean
}