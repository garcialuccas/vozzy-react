import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/api";
import type { Usuario } from "../../types/usuario";
import "./cadastroUsuario.css";
import HeaderNavigation from "../../components/headerNavigation/headerNavigation";


function obterUsuarioLogado(): Usuario | null {
    try {
        const raw = localStorage.getItem("usuario");
        if (!raw) return null;
        return JSON.parse(raw) as Usuario;
    } catch {
        return null;
    }
}


export default function CadastroUsuario() {
    const navigate = useNavigate();
    const usuario = obterUsuarioLogado();
    const isAdmin = usuario?.tipoUsuario?.toLowerCase() === "admin";


    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [tipoUsuario, setTipoUsuario] = useState("Usuario");


    const [salvando, setSalvando] = useState(false);
    const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);


    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMensagem(null);


        if (!isAdmin) {
            setMensagem({
                tipo: "erro",
                texto: "Apenas utilizadores administradores podem cadastrar utilizadores.",
            });
            return;
        }


        setSalvando(true);


        try {
            const formData = new FormData();
            formData.append("Nome", nome.trim());
            formData.append("email", email.trim());
            formData.append("senha", senha);
            formData.append("tipoUsuario", tipoUsuario);


            await api.post("Usuario/CadastrarUsuario", formData);


            setMensagem({ tipo: "sucesso", texto: "Usuário cadastrado com sucesso!" });
            setNome("");
            setEmail("");
            setSenha("");
            setTipoUsuario("Usuario");
        } catch (erro: unknown) {
            console.error("Erro ao cadastrar usuário:", erro);
            setMensagem({
                tipo: "erro",
                texto: "Não foi possível cadastrar o usuário. Verifique os dados informados.",
            });
        } finally {
            setSalvando(false);
        }
    }


    if (!isAdmin) {
        return (
            <div className="cadastro-usuario-page">
                <aside className="cadastro-usuario-esquerda">
                    <div className="box-icone-usuario">
                        <i className="fa-solid fa-lock" aria-hidden="true"></i>
                        <span>ACESSO RESTRITO</span>
                    </div>
                    <p className="descricao-usuario-lateral">
                        Área administrativa reservada para contas com permissão de administrador.
                    </p>
                </aside>


                <main className="cadastro-usuario-direita">

                    <HeaderNavigation />


                    <div className="container-formulario-usuario">
                        <h1 className="titulo-cadastro-usuario">ACESSO NEGADO</h1>
                        <p className="msg-erro-usuario">
                            Apenas utilizadores <strong>Admin</strong> podem acessar o cadastro de utilizadores.
                        </p>
                        <button
                            type="button"
                            className="btn-salvar-usuario"
                            onClick={() => navigate(usuario ? "/home" : "/login")}
                        >
                            {usuario ? "Voltar para o Início" : "Fazer Login"}
                        </button>
                    </div>
                </main>
            </div>
        );
    }


    return (
        <div className="cadastro-usuario-page">
            <aside className="cadastro-usuario-esquerda">
                <div className="box-icone-usuario">
                    <i className="fa-solid fa-user-plus" aria-hidden="true"></i>
                    <span>NOVO USUÁRIO</span>
                </div>
                <p className="descricao-usuario-lateral">
                    Crie uma conta para acessar a plataforma, gerenciar preferências e interagir com o catálogo.
                </p>
            </aside>


            <main className="cadastro-usuario-direita">
                <HeaderNavigation />


                <div className="container-formulario-usuario">
                    <h1 className="titulo-cadastro-usuario">CADASTRAR USUÁRIO</h1>


                    <form className="form-usuario" onSubmit={handleSubmit}>
                        <div className="linha-dupla-usuario">
                            <div className="campo-form-usuario">
                                <label htmlFor="nome">Nome</label>
                                <input
                                    id="nome"
                                    name="nome"
                                    type="text"
                                    placeholder="Digite o nome completo"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    required
                                />
                            </div>


                            <div className="campo-form-usuario">
                                <label htmlFor="email">E-mail</label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="usuario@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>


                        <div className="linha-dupla-usuario">
                            <div className="campo-form-usuario">
                                <label htmlFor="senha">Senha</label>
                                <input
                                    id="senha"
                                    name="senha"
                                    type="password"
                                    placeholder="Digite a senha"
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    required
                                />
                            </div>


                            <div className="campo-form-usuario">
                                <label htmlFor="tipoUsuario">Tipo de Usuário</label>
                                <select
                                    id="tipoUsuario"
                                    name="tipoUsuario"
                                    value={tipoUsuario}
                                    onChange={(e) => setTipoUsuario(e.target.value)}
                                    required
                                >
                                    <option value="Usuario">Usuario</option>
                                    <option value="Admin">Admin</option>
                                </select>
                            </div>
                        </div>


                        {mensagem && (
                            <p
                                role="alert"
                                className={mensagem.tipo === "sucesso" ? "msg-sucesso-usuario" : "msg-erro-usuario"}
                            >
                                {mensagem.texto}
                            </p>
                        )}


                        <button type="submit" className="btn-salvar-usuario" disabled={salvando}>
                            {salvando ? "Salvando..." : "Cadastrar Usuário"}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}