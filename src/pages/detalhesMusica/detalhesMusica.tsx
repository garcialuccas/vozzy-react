import { useEffect, useRef, useState } from "react";
import type { Musica } from "../../types/musica";
import { buscarPorId, cadastrar } from "../../api/generics";
import type { Artista } from "../../types/artista";
import { useParams } from "react-router-dom";
import type { Album } from "../../types/album";
import ItemMusica from "../../components/itemMusica/itemMusica";
import type { Avaliacao } from "../../types/avaliacao";
import CardAvaliacao from "../../components/cardAvaliacao/cardAvaliacao";
import HeaderNavigation from "../../components/headerNavigation/headerNavigation";
import type { Usuario } from "../../types/usuario";
import { obterUsuario } from "../../services/sessaoService";
import Player from "../../components/player/player";
import type { Genero } from "../../types/genero";
import Disco from "../../components/disco/disco";
import fundoPretoImg from "../../assets/Fundo-preto.png";
import faixaMusicaImg from "../../assets/Faixa-musica.png";
import "./detalhesMusica.css";

export function DetalhesMusica() {
    const { idArtista, idAlbum, idMusica } = useParams<{
        idArtista: string;
        idAlbum: string;
        idMusica: string;
    }>();

    const [artista, setArtista] = useState<Artista>();
    const [usuario, setUsuario] = useState<Usuario | null>(null);
    const [album, setAlbum] = useState<Album>();

    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [musicaSelecionada, setMusicaSelecionada] = useState<Musica | null>(null);

    const [tocando, setTocando] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([]);
    const [novaAvaliacao, setNovaAvaliacao] = useState<Avaliacao>();
    const [comentario, setComentario] = useState("");
    const [estrelasSelecionadas, setEstrelasSelecionadas] = useState(0);

    const modalRef = useRef<HTMLDialogElement>(null);

    const [generos, setGeneros] = useState<Genero[]>([]);

    useEffect(() => {
        async function carregarUsuario() {
            try {
                const u = await obterUsuario();
                setUsuario(u);
            } catch (erro) {
                console.error("Erro ao obter usuário:", erro);
            }
        }

        carregarUsuario();
    }, []);

    useEffect(() => {
        async function carregarDadosMusica() {
            try {
                if (idArtista && idArtista !== "undefined" && idArtista !== "null") {
                    const artistaResp = await buscarPorId<Artista>("Artista", idArtista);
                    setArtista(artistaResp);
                }

                let listaMusicas: Musica[] = [];

                if (idAlbum && idAlbum !== "undefined" && idAlbum !== "null") {
                    const albumResp = await buscarPorId<Album>("Album", idAlbum);
                    setAlbum(albumResp);

                    if (albumResp.musica && albumResp.musica.length > 0) {
                        listaMusicas = albumResp.musica;
                    } else {
                        listaMusicas = await buscarPorId<Musica[]>("Album/ListaMusicasPorAlbums", idAlbum);
                    }
                }

                if (listaMusicas.length === 0 && idMusica && idMusica !== "undefined") {
                    const musicaUnica = await buscarPorId<Musica>("Musica", idMusica);
                    listaMusicas = [musicaUnica];
                }

                setMusicas(listaMusicas);

                const generosUnicos = Array.from(
                    new Map(
                        listaMusicas
                            .map((m) => m.idGeneroNavigation)
                            .filter((g): g is Genero => g != null)
                            .map((g) => [g.idGenero, g])
                    ).values()
                );

                setGeneros(generosUnicos);

                const atual = listaMusicas.find((m) => String(m.idMusica) === idMusica) ?? listaMusicas[0] ?? null;
                setMusicaSelecionada(atual);
            } catch (erro) {
                console.error("Erro ao carregar detalhes da música:", erro);
            }
        }

        carregarDadosMusica();
    }, [idArtista, idAlbum, idMusica]);

    useEffect(() => {
        async function carregarAvaliacoes() {
            const idAlvo = musicaSelecionada?.idMusica ?? idMusica;

            if (!idAlvo || idAlvo === "undefined") return;

            try {
                const avaliacoesResp = await buscarPorId<Avaliacao[]>(
                    "Avaliacao/Musica/Avaliacao",
                    String(idAlvo)
                );
                setAvaliacoes(avaliacoesResp);
            } catch (erro) {
                console.error("Erro ao carregar avaliações:", erro);
            }
        }

        carregarAvaliacoes();
    }, [musicaSelecionada, idMusica, novaAvaliacao]);

    const abrirModal = () => {
        modalRef.current?.showModal();
    };

    const fecharModal = () => {
        setComentario("");
        setEstrelasSelecionadas(0);
        modalRef.current?.close();
    };

    const handleBackdropClick = (event: React.MouseEvent<HTMLDialogElement>) => {
        if (event.target === modalRef.current) {
            fecharModal();
        }
    };

    async function cadastarAvaliacao(
        idUsuario: string | null | undefined,
        idMusicaAlvo: string | null | undefined,
        nota: number
    ) {
        if (!idUsuario || !idMusicaAlvo) {
            alert("Usuário ou música não identificados.");
            return;
        }

        const dadosAvaliacao = {
            idUsuario,
            idMusica: idMusicaAlvo,
            nota,
            comentario
        };

        try {
            const avaliacaoSalva = await cadastrar("Avaliacao/CadastrarAvaliacao", dadosAvaliacao as unknown as Avaliacao);
            setNovaAvaliacao(avaliacaoSalva);
            fecharModal();
        } catch (erro) {
            console.error("Erro ao cadastrar avaliação:", erro);
        }
    }

    const tocarMusica = () => {
        if (!audioRef.current || !musicaSelecionada?.linkMusica) return;
        audioRef.current.play();
        setTocando(true);
    };

    const pausarMusica = () => {
        if (!audioRef.current) return;
        audioRef.current.pause();
        setTocando(false);
    };

    const trocarFaixa = (direcao: "proxima" | "anterior") => {
        if (!musicaSelecionada || musicas.length === 0) return;

        const indexAtual = musicas.findIndex((m) => m.idMusica === musicaSelecionada.idMusica);
        if (indexAtual === -1) return;

        const novoIndex =
            direcao === "proxima"
                ? (indexAtual + 1) % musicas.length
                : (indexAtual - 1 + musicas.length) % musicas.length;

        setMusicaSelecionada(musicas[novoIndex]);
    };

    return (
        <div className="fundo">
            <img src={fundoPretoImg} alt="" className="fundo-preto" />

            <section className="detalhes-musica-esquerda">
                <div className="cabecalho-album">
                    {artista && <h3 className="artista-album">{artista.nome}</h3>}
                    {album && <h1 className="titulo-album">{album.nome}</h1>}
                    {generos.length > 0 && (
                        <div className="generos-album">
                            {generos.map((g) => (
                                <span key={g.idGenero} className="tag-genero">
                                    {g.nome}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                <ol className="lista-musicas">
                    {musicas.length === 0 && (
                        <span>Nenhuma música foi carregada.</span>
                    )}

                    {musicas.map((m) => (
                        <ItemMusica
                            musica={m}
                            musicaSelecionada={musicaSelecionada}
                            setMusicaSelecionada={setMusicaSelecionada}
                            key={m.idMusica}
                        />
                    ))}
                </ol>
            </section>

            {/* Barra inferior do player */}
            <img className="faixa-musica" src={faixaMusicaImg} alt="" />

            <div className="musica-selecionada">
                {musicaSelecionada ? (
                    <Player
                        musicaSelecionada={musicaSelecionada}
                        audioRef={audioRef}
                        tocando={tocando}
                        setTocando={setTocando}
                        tocarMusica={tocarMusica}
                        pausarMusica={pausarMusica}
                        trocarFaixa={trocarFaixa}
                    />
                ) : (
                    <span>Selecione uma Música!</span>
                )}
            </div>

            <Disco />

            <section className="detalhes-musica-direita">
                <HeaderNavigation />

                <div className="avaliacoes-container">
                    <h2 className="titulo-avaliacoes">AVALIAÇÕES</h2>

                    <div className="cards-avaliacoes">
                        {avaliacoes.length === 0 ? (
                            <p className="sem-avaliacoes">Seja o primeiro a avaliar!</p>
                        ) : (
                            avaliacoes.map((a) => (
                                <CardAvaliacao avaliacao={a} key={a.idAvaliacao} />
                            ))
                        )}
                    </div>

                    <button
                        type="button"
                        className="btn-avaliar"
                        onClick={abrirModal}
                    >
                        Escrever sua Avaliação
                    </button>
                </div>

                <dialog
                    ref={modalRef}
                    className="modal-avaliacao"
                    onClick={handleBackdropClick}
                >
                    <div className="modal-conteudo">
                        <h2>Avaliação</h2>
                        <form onSubmit={(e) => e.preventDefault()}>
                            <p>Usuário: {usuario?.nome ?? "Visitante"}</p>
                            <input
                                type="text"
                                placeholder="Escreva sua avaliação..."
                                id="texto-avaliacao"
                                value={comentario}
                                onChange={(e) => setComentario(e.target.value)}
                            />
                            <div className="estrelas">
                                {[1, 2, 3, 4, 5].map((estrela) => (
                                    <button
                                        key={estrela}
                                        className="botao-estrela"
                                        type="button"
                                        onClick={() => setEstrelasSelecionadas(estrela)}
                                    >
                                        {estrelasSelecionadas >= estrela ? "★" : "☆"}
                                    </button>
                                ))}
                            </div>
                            <div className="modal-acoes">
                                <button
                                    type="button"
                                    className="btn-enviar-avaliacao"
                                    onClick={() =>
                                        cadastarAvaliacao(
                                            usuario?.idUsuario,
                                            String(musicaSelecionada?.idMusica ?? ""),
                                            estrelasSelecionadas
                                        )
                                    }
                                >
                                    Enviar
                                </button>
                                <button
                                    type="button"
                                    className="btn-fechar-modal"
                                    onClick={fecharModal}
                                >
                                    Fechar
                                </button>
                            </div>
                        </form>
                    </div>
                </dialog>
            </section>
        </div>
    );
}

export default DetalhesMusica;