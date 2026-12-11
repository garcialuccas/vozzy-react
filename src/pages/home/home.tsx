import { useEffect, useRef, useState } from "react";
import type { Musica } from "../../types/musica";
import type { Artista } from "../../types/artista";
import { listarPaginado } from "../../api/generics";
import ItemMusica from "../../components/itemMusica/itemMusica";
import HeaderNavigation from "../../components/headerNavigation/headerNavigation";
import { Link } from "react-router-dom";
import Player from "../../components/player/player";
import fundoPretoImg from "../../assets/Fundo-preto.png";
import discoImg from "../../assets/Disco.png";
import "./home.css";

export function Home() {
    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [artistas, setArtistas] = useState<Artista[]>([]);

    const [musicaSelecionada, setMusicaSelecionada] = useState<Musica | null>(null);
    const [artistaSelecionado, setArtistaSelecionado] = useState<Artista | null>(null);
    const [favorito, setFavorito] = useState(false);

    const [tocando, setTocando] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        async function carregarMusicas() {
            const resposta = await listarPaginado<Musica>("Musica", 1, 4);
            setMusicas(resposta.items);
            if (resposta.items.length > 0) {
                setMusicaSelecionada(resposta.items[0]);
            }
        }

        carregarMusicas();
    }, []);

    useEffect(() => {
        async function carregarArtistas() {
            const resposta = await listarPaginado<Artista>("Artista", 1, 5);
            setArtistas(resposta.items);
            if (resposta.items.length > 0) {
                setArtistaSelecionado(resposta.items[0]);
            }
        }

        carregarArtistas();
    }, []);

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

    // Coloca o artista selecionado em primeiro lugar na fileira horizontal
    const artistasOrdenados = artistaSelecionado
        ? [
              artistaSelecionado,
              ...artistas.filter((a) => a.idArtista !== artistaSelecionado.idArtista),
          ]
        : artistas;

    return (
        <div className="fundo">
            <img src={fundoPretoImg} alt="" className="fundo-preto" />
            <div className="circulo"></div>

            <section className="home-esquerda">
                <h1 className="titulo-home">
                    AS MAIS <br /> OUVIDAS
                </h1>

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
            <img className="faixa-musica" src="src\assets\Faixa-musica.png" alt="" />

            <div className="musica-selecionada">
                {musicaSelecionada !== null ? (
                    <>
                        <Player
                            musicaSelecionada={musicaSelecionada}
                            audioRef={audioRef}
                            tocando={tocando}
                            setTocando={setTocando}
                            tocarMusica={tocarMusica}
                            pausarMusica={pausarMusica}
                            trocarFaixa={trocarFaixa}
                        />
                    </>
                ) : (
                    <span>Selecione uma Música!</span>
                )}
            </div>

            <img className="disco" src={discoImg} alt="Disco" />

            <section className="home-direita">
                <HeaderNavigation />

                <div className="artistas">
                    <ul className="lista-artistas-horizontal">
                        {artistasOrdenados.length !== 0 ? (
                            artistasOrdenados.map((a) => {
                                const isSelecionado = artistaSelecionado?.idArtista === a.idArtista;
                                return (
                                    <li
                                        key={a.idArtista}
                                        className={`item-artista ${isSelecionado ? "selecionado" : ""}`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setArtistaSelecionado(a);
                                                setFavorito(false);
                                            }}
                                        >
                                            <img
                                                src={a.imagemPerfil === null ? "/img/perfil-padrao.jpg" : a.imagemPerfil}
                                                alt={a.nome}
                                            />
                                        </button>
                                    </li>
                                );
                            })
                        ) : (
                            <span>Nenhum artista foi carregado!</span>
                        )}
                    </ul>

                    {artistaSelecionado !== null ? (
                        <div className="detalhes-artista-ativo">
                            <div className="nome-artista">
                                <h3>{artistaSelecionado.nome}</h3>
                            </div>

                            <div className="info-artista">
                                <h4>Sobre</h4>
                                <div className="sobre-botao">
                                    <span>{artistaSelecionado.biografia}</span>

                                    <Link
                                        className="btn-ouvir"
                                        to={`/Artista/${artistaSelecionado.idArtista}`}
                                    >
                                        <span>Ouvir</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <span>Nenhum artista foi selecionado!</span>
                    )}
                </div>
            </section>
        </div>
    );
}

export default Home;