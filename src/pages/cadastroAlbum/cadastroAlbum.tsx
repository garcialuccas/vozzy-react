import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/api";
import { listar, listarPaginado } from "../../api/generics";
import type { Usuario } from "../../types/usuario";
import type { Artista } from "../../types/artista";
import "./cadastroAlbum.css";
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


async function buscarListaCompleta<T>(endpoint: string): Promise<T[]> {
    try {
        const paginado = await listarPaginado<T>(endpoint, 1, 100);
        if (Array.isArray(paginado?.items)) {
            return paginado.items;
        }
    } catch {
        // Fallback caso o endpoint não use paginação nesse formato
    }


    const direta = await listar<T>(endpoint);
    return Array.isArray(direta) ? direta : [];
}


export default function CadastroAlbum() {
    const navigate = useNavigate();
    const usuario = obterUsuarioLogado();
    const isAdmin = usuario?.tipoUsuario?.toLowerCase() === "admin";


    const [artistas, setArtistas] = useState<Artista[]>([]);


    // Campos do AlbumDTO: Nome, DuracaoTotal, DataLancamento, ImagemCapa, IdArtista
    const [nome, setNome] = useState("");
    const [duracaoTotal, setDuracaoTotal] = useState("");
    const [dataLancamento, setDataLancamento] = useState("");
    const [imagemCapa, setImagemCapa] = useState("");
    const [previewCapa, setPreviewCapa] = useState("");
    const [idArtista, setIdArtista] = useState("");


    const [salvando, setSalvando] = useState(false);
    const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);


    useEffect(() => {
        if (!isAdmin) return;


        async function carregarArtistas() {
            try {
                const lista = await buscarListaCompleta<Artista>("Artista");
                setArtistas(lista);
            } catch (erro) {
                console.error("Erro ao carregar artistas:", erro);
            }
        }


        carregarArtistas();
    }, [isAdmin]);


    function handleImagemCapaChange(e: ChangeEvent<HTMLInputElement>) {
        const valor = e.target.value;
        setImagemCapa(valor);
        setPreviewCapa(valor.trim());
    }


    function handleArquivoCapaChange(e: ChangeEvent<HTMLInputElement>) {
        const arquivo = e.target.files?.[0];
        if (!arquivo) return;


        const urlLocal = URL.createObjectURL(arquivo);
        setPreviewCapa(urlLocal);
        setImagemCapa(urlLocal);
    }


    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMensagem(null);


        if (!isAdmin) {
            setMensagem({
                tipo: "erro",
                texto: "Apenas usuários administradores podem cadastrar álbuns.",
            });
            return;
        }


        setSalvando(true);


        try {
            const formData = new FormData();
            formData.append("Nome", nome.trim());
            formData.append("DuracaoTotal", String(Number(duracaoTotal)));
            formData.append("DataLancamento", dataLancamento);
            formData.append("IdArtista", idArtista.trim());


            if (imagemCapa.trim()) {
                formData.append("ImagemCapa", imagemCapa.trim());
            }


            await api.post("Album/CadastrarAlbum", formData);


            setMensagem({ tipo: "sucesso", texto: "Álbum cadastrado com sucesso!" });
            setNome("");
            setDuracaoTotal("");
            setDataLancamento("");
            setImagemCapa("");
            setPreviewCapa("");
            setIdArtista("");
        } catch (erro: unknown) {
            console.error("Erro ao cadastrar álbum:", erro);
            setMensagem({
                tipo: "erro",
                texto: "Não foi possível cadastrar o álbum. Verifique os campos informados.",
            });
        } finally {
            setSalvando(false);
        }
    }


    if (!isAdmin) {
        return (
            <div className="cadastro-album-page">
                <aside className="cadastro-album-esquerda">
                    <div className="box-foto-album">
                        <div className="foto-album-placeholder">
                            <i className="fa-solid fa-lock" aria-hidden="true"></i>
                            <span>ACESSO RESTRITO</span>
                        </div>
                    </div>
                    <p className="descricao-album-lateral">
                        Área administrativa reservada para contas com permissão de administrador.
                    </p>
                </aside>


                <main className="cadastro-album-direita">

                    <HeaderNavigation />

                    <div className="container-formulario-album">
                        <h1 className="titulo-cadastro-album">ACESSO NEGADO</h1>
                        <p className="msg-erro-album">
                            Apenas usuários <strong>Admin</strong> podem acessar o cadastro de álbuns.
                        </p>
                        <button
                            type="button"
                            className="btn-salvar-album"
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
        <div className="cadastro-album-page">
            <aside className="cadastro-album-esquerda">
                <div className="box-foto-album">
                    {previewCapa ? (
                        <img src={previewCapa} alt={nome || "Capa do álbum"} className="foto-album-preview" />
                    ) : (
                        <div className="foto-album-placeholder">
                            <i className="fa-solid fa-compact-disc" aria-hidden="true"></i>
                            <span>Capa do Álbum</span>
                        </div>
                    )}
                </div>


                <label className="btn-escolher-foto-album" htmlFor="arquivo-capa-album">
                    <i className="fa-solid fa-image" aria-hidden="true"></i>
                    Escolher Foto
                </label>
                <input
                    id="arquivo-capa-album"
                    type="file"
                    accept="image/*"
                    onChange={handleArquivoCapaChange}
                    hidden
                />
                <p className="descricao-album-lateral">
                    Informe a URL da capa ou escolha uma imagem para visualizar e associe o álbum ao artista.
                </p>
            </aside>


            <main className="cadastro-album-direita">
                
                <HeaderNavigation />

                <div className="container-formulario-album">
                    <h1 className="titulo-cadastro-album">CADASTRAR ÁLBUM</h1>


                    <form className="form-album" onSubmit={handleSubmit}>
                        <div className="linha-dupla-album">
                            <div className="campo-form-album">
                                <label htmlFor="nome">Nome</label>
                                <input
                                    id="nome"
                                    name="nome"
                                    type="text"
                                    placeholder="Nome do álbum"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    required
                                />
                            </div>


                            <div className="campo-form-album">
                                <label htmlFor="duracaoTotal">Duração Total (segundos)</label>
                                <input
                                    id="duracaoTotal"
                                    name="duracaoTotal"
                                    type="number"
                                    min={1}
                                    placeholder="Ex: 2450"
                                    value={duracaoTotal}
                                    onChange={(e) => setDuracaoTotal(e.target.value)}
                                    required
                                />
                            </div>
                        </div>


                        <div className="linha-dupla-album">
                            <div className="campo-form-album">
                                <label htmlFor="dataLancamento">Data de Lançamento</label>
                                <input
                                    id="dataLancamento"
                                    name="dataLancamento"
                                    type="date"
                                    value={dataLancamento}
                                    onChange={(e) => setDataLancamento(e.target.value)}
                                    required
                                />
                            </div>


                            {/* Artista mascarado pelo nome, enviando IdArtista */}
                            <div className="campo-form-album">
                                <label htmlFor="idArtista">Artista</label>
                                <select
                                    id="idArtista"
                                    name="idArtista"
                                    value={idArtista}
                                    onChange={(e) => setIdArtista(e.target.value)}
                                    required
                                >
                                    <option value="">Selecione um artista</option>
                                    {artistas.map((a) => (
                                        <option key={a.idArtista} value={String(a.idArtista)}>
                                            {a.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>


                        <div className="campo-form-album">
                            <label htmlFor="imagemCapa">Imagem da Capa (URL / Caminho)</label>
                            <input
                                id="imagemCapa"
                                name="imagemCapa"
                                type="text"
                                placeholder="https://..."
                                value={imagemCapa}
                                onChange={handleImagemCapaChange}
                            />
                        </div>


                        {mensagem && (
                            <p
                                role="alert"
                                className={mensagem.tipo === "sucesso" ? "msg-sucesso-album" : "msg-erro-album"}
                            >
                                {mensagem.texto}
                            </p>
                        )}


                        <button type="submit" className="btn-salvar-album" disabled={salvando}>
                            {salvando ? "Salvando..." : "Cadastrar Álbum"}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}