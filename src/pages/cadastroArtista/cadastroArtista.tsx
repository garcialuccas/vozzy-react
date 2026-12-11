import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/api";
import type { Usuario } from "../../types/usuario";
import "./cadastroArtista.css";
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


export default function CadastroArtista() {
    const navigate = useNavigate();
    const usuario = obterUsuarioLogado();
    const isAdmin = usuario?.tipoUsuario?.toLowerCase() === "admin";




    const [nome, setNome] = useState("");
    const [biografia, setBiografia] = useState("");
    const [imagemPerfil, setImagemPerfil] = useState("");
    const [previewPerfil, setPreviewPerfil] = useState("");


    const [salvando, setSalvando] = useState(false);
    const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);


    function handleImagemPerfilChange(e: ChangeEvent<HTMLInputElement>) {
        const valor = e.target.value;
        setImagemPerfil(valor);
        setPreviewPerfil(valor.trim());
    }


    function handleArquivoPerfilChange(e: ChangeEvent<HTMLInputElement>) {
        const arquivo = e.target.files?.[0];
        if (!arquivo) return;


        const urlLocal = URL.createObjectURL(arquivo);
        setPreviewPerfil(urlLocal);
        setImagemPerfil(urlLocal);
    }


    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMensagem(null);


        if (!isAdmin) {
            setMensagem({
                tipo: "erro",
                texto: "Apenas usuários administradores podem cadastrar artistas.",
            });
            return;
        }


        setSalvando(true);


        try {
            const formData = new FormData();
            formData.append("Nome", nome.trim());


            if (biografia.trim()) {
                formData.append("Biografia", biografia.trim());
            }


            if (imagemPerfil.trim()) {
                formData.append("ImagemPerfil", imagemPerfil.trim());
            }


            await api.post("Artista/CadastrarArtista", formData);


            setMensagem({ tipo: "sucesso", texto: "Artista cadastrado com sucesso!" });
            setNome("");
            setBiografia("");
            setImagemPerfil("");
            setPreviewPerfil("");
        } catch (erro: unknown) {
            console.error("Erro ao cadastrar artista:", erro);
            setMensagem({
                tipo: "erro",
                texto: "Não foi possível cadastrar o artista. Verifique os campos informados.",
            });
        } finally {
            setSalvando(false);
        }
    }


    if (!isAdmin) {
        return (
            <div className="cadastro-artista-page">
                <aside className="cadastro-artista-esquerda">
                    <div className="box-foto-artista">
                        <div className="foto-artista-placeholder">
                            <i className="fa-solid fa-lock" aria-hidden="true"></i>
                            <span>ACESSO RESTRITO</span>
                        </div>
                    </div>
                    <p className="descricao-artista-lateral">
                        Área administrativa reservada para contas com permissão de administrador.
                    </p>
                </aside>


                <main className="cadastro-artista-direita">
                    <HeaderNavigation />

                    <div className="container-formulario-artista">
                        <h1 className="titulo-cadastro-artista">ACESSO NEGADO</h1>
                        <p className="msg-erro-artista">
                            Apenas usuários <strong>Admin</strong> podem acessar o cadastro de artistas.
                        </p>
                        <button
                            type="button"
                            className="btn-salvar-artista"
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
        <div className="cadastro-artista-page">
            <aside className="cadastro-artista-esquerda">
                <div className="box-foto-artista">
                    {previewPerfil ? (
                        <img
                            src={previewPerfil}
                            alt={nome || "Foto do artista"}
                            className="foto-artista-preview"
                        />
                    ) : (
                        <div className="foto-artista-placeholder">
                            <i className="fa-solid fa-microphone-lines" aria-hidden="true"></i>
                            <span>Foto do Artista</span>
                        </div>
                    )}
                </div>


                <label className="btn-escolher-foto-artista" htmlFor="arquivo-perfil-artista">
                    <i className="fa-solid fa-image" aria-hidden="true"></i>
                    Escolher Foto
                </label>
                <input
                    id="arquivo-perfil-artista"
                    type="file"
                    accept="image/*"
                    onChange={handleArquivoPerfilChange}
                    hidden
                />
                <p className="descricao-artista-lateral">
                    Adicione uma imagem de perfil, preencha o nome e escreva a biografia do artista.
                </p>
            </aside>


            <main className="cadastro-artista-direita">
                <HeaderNavigation />


                <div className="container-formulario-artista">
                    <h1 className="titulo-cadastro-artista">CADASTRAR ARTISTA</h1>


                    <form className="form-artista" onSubmit={handleSubmit}>
                        <div className="linha-dupla-artista">
                            <div className="campo-form-artista">
                                <label htmlFor="nome">Nome</label>
                                <input
                                    id="nome"
                                    name="nome"
                                    type="text"
                                    placeholder="Nome do artista"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    required
                                />
                            </div>


                            <div className="campo-form-artista">
                                <label htmlFor="imagemPerfil">Imagem de Perfil (URL / Caminho)</label>
                                <input
                                    id="imagemPerfil"
                                    name="imagemPerfil"
                                    type="text"
                                    placeholder="https://..."
                                    value={imagemPerfil}
                                    onChange={handleImagemPerfilChange}
                                />
                            </div>
                        </div>


                        <div className="campo-form-artista">
                            <label htmlFor="biografia">Biografia</label>
                            <textarea
                                id="biografia"
                                name="biografia"
                                rows={5}
                                placeholder="Escreva a biografia do artista..."
                                value={biografia}
                                onChange={(e) => setBiografia(e.target.value)}
                            />
                        </div>


                        {mensagem && (
                            <p
                                role="alert"
                                className={mensagem.tipo === "sucesso" ? "msg-sucesso-artista" : "msg-erro-artista"}
                            >
                                {mensagem.texto}
                            </p>
                        )}


                        <button type="submit" className="btn-salvar-artista" disabled={salvando}>
                            {salvando ? "Salvando..." : "Cadastrar Artista"}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}