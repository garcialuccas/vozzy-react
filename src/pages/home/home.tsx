import { useEffect, useRef, useState } from "react";
import type { Musica } from "../../types/musica";
import type { Artista } from "../../types/artista";
import { listar, listarPaginado } from "../../api/generics";
import ItemMusica from "../../components/itemMusica/itemMusica";
import HeaderNavigation from "../../components/headerNavigation/headerNavigation";
import { Link } from "react-router-dom";
import Player from "../../components/player/player";

export function Home() {

    const [musicas, setMusicas] = useState<Musica[]>([])
    const [artistas, setArtistas] = useState<Artista[]>([])

    const [musicaSelecionada, setMusicaSelecionada] = useState<Musica | null>(null)
    const [artistaSelecionado, setArtistaSelecionado] = useState<Artista | null>(null)

    const [tocando, setTocando] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null)

    useEffect(() => {
        async function carregarMusicas() {
            const resposta = await listarPaginado<Musica>("Musica", 1, 5)
            setMusicas(resposta.items);
        }

        carregarMusicas()
    }, [])

    useEffect(() => {
        async function carregarArtistas() {
            const resposta = await listarPaginado<Artista>("Artista", 1, 5);
            setArtistas(resposta.items)
        }

        carregarArtistas()
    }, [])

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
        <>
            <div>
                <section className="home-esquerda">
                    <h1 className="titulo-home">
                        AS MAIS OUVIDAS
                    </h1>

                    <ol className="lista-musicas">

                        {musicas.length === 0 &&
                            <>
                                <span>Nenhuma música foi carregada.</span>
                            </>
                        }

                        {
                            musicas.map((m) => {
                                return (
                                    <ItemMusica musica={m} musicaSelecionada={musicaSelecionada} setMusicaSelecionada={setMusicaSelecionada} key={m.idMusica} />
                                )
                            })
                        }
                    </ol>

                    <div className="musica-selecionada">

                        {musicaSelecionada !== null ?
                            <Player
                                musicaSelecionada={musicaSelecionada}
                                audioRef={audioRef}
                                tocando={tocando}
                                setTocando={setTocando}
                                tocarMusica={tocarMusica}
                                pausarMusica={pausarMusica}
                                trocarFaixa={trocarFaixa}
                            /> :
                            <span>Selecione uma Música!</span>
                        }
                    </div>

                    {musicaSelecionada ?<Link to={`/Detalhes/${musicaSelecionada?.idArtistaNavigation.idArtista}/${musicaSelecionada?.idAlbumNavigation.idAlbum}/${musicaSelecionada?.idMusica}`}>
                        <i className="fa-solid fa-plus"></i>
                    </Link> : <></>}

                </section>

                <div className="disco">

                </div>

                <section className="home-direita">

                    <HeaderNavigation />

                    <div className="lista-artistas">
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            {artistas.length !== 0 ?
                                <>
                                    {artistas.map((a) => {
                                        return (
                                            <li key={a.idArtista} className="item-artista">
                                                <button key={a.idArtista} onClick={() => setArtistaSelecionado(a)} className={artistaSelecionado?.idArtista === a.idArtista ? "selecionado" : ""}>
                                                    <img src={a.imagemPerfil === null ? "perfil-padrao.jpg" : a.imagemPerfil} alt={a.nome} />
                                                </button>
                                            </li>
                                        )
                                    })}
                                </>
                                : "Nenhum artista foi carregado!"}
                        </ul>

                        {artistaSelecionado !== null ? <><div className="nome-artista">
                            <h3>{artistaSelecionado.nome}</h3>
                            <button>
                                <i className="fa-solid fa-plus"></i>
                            </button>
                        </div>

                            <div className="info-artista">
                                <h4>Sobre</h4>
                                <span>
                                    {artistaSelecionado.biografia}
                                </span>

                                <button>
                                    <span>Mais</span>
                                </button>
                            </div>
                        </> : <><span>Nenhum artista foi selecionado!</span></>
                        }
                    </div>
                </section>
            </div>
        </>
    )
}

export default Home;