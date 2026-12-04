import { useEffect, useState } from "react";
import type { Musica } from "../../types/musica";
import type { Artista } from "../../types/artista";
import { listar } from "../../api/generics";
import ItemMusica from "../../components/itemMusica/itemMusica";
import HeaderNavigation from "../../components/headerNavigation/headerNavigation";
import { Link } from "react-router-dom";

export function Home() {

    const [musicas, setMusicas] = useState<Musica[]>([])
    const [artistas, setArtistas] = useState<Artista[]>([])

    const [musicaSelecionada, setMusicaSelecionada] = useState<Musica | null>(null)
    const [artistaSelecionado, setArtistaSelecionado] = useState<Artista | null>(null)

    useEffect(() => {
        async function carregarMusicas() {
            const resposta = await listar<Musica>("Musica", 1, 5)
            setMusicas(resposta.items);
        }

        carregarMusicas()
    }, [])

    useEffect(() => {
        async function carregarArtistas() {
            const resposta = await listar<Artista>("Artista", 1, 5);
            setArtistas(resposta.items)
        }

        carregarArtistas()
    }, [])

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
                            <>
                                <img src={musicaSelecionada.imagemCapa} alt={musicaSelecionada.nome} />

                                <div className="icones-controle-musica">
                                    <button>
                                        <i className="fa-solid fa-backward-step" aria-hidden="true"></i>
                                    </button>

                                    <button>
                                        <i className="fa-solid fa-play" aria-hidden="true"></i>
                                    </button>

                                    <button>
                                        <i className="fa-solid fa-pause" aria-hidden="true"></i>
                                    </button>

                                    <button>
                                        <i className="fa-solid fa-forward-step" aria-hidden="true"></i>
                                    </button>
                                </div>

                                <Link
                                    to={`/Detalhes/${musicaSelecionada.idArtistaNavigation?.idArtista ?? "null"}/${musicaSelecionada.idAlbumNavigation?.idAlbum ?? "null"}/${musicaSelecionada.idMusica}`}
                                >
                                    <i className="fa-solid fa-plus"></i>
                                </Link>

                            </> :
                            <span>Selecione uma Música!</span>
                        }
                    </div>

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