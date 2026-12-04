import { useEffect, useState } from "react";
import type { Musica } from "../../types/musica";
import { buscarPorId, listar } from "../../api/generics";
import type { Artista } from "../../types/artista";
import { useParams } from "react-router-dom";
import type { Album } from "../../types/album";
import ItemMusica from "../../components/itemMusica/itemMusica";
import type { Avaliacao } from "../../types/avaliacao";
import CardAvaliacao from "../../components/cardAvaliacao/cardAvaliacao";
import HeaderNavigation from "../../components/headerNavigation/headerNavigation";

export function DetalhesMusica() {

    const { idArtista, idAlbum, idMusica } = useParams<{
        idArtista: string;
        idAlbum: string;
        idMusica: string;
    }>();

    const [artista, setArtista] = useState<Artista>()
    const [album, setAlbum] = useState<Album>();
    const [musicas, setMusicas] = useState<Musica[]>([])
    const [musicaSelecionada, setMusicaSelecionada] = useState<Musica | null>(null)
    const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([])

useEffect(() => {
    async function carregarDados() {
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

            // Fallback: se o álbum não retornou músicas (ou a música não tem álbum), busca a música pelo idMusica
            if (listaMusicas.length === 0 && idMusica && idMusica !== "undefined") {
                const musicaUnica = await buscarPorId<Musica>("Musica", idMusica);
                listaMusicas = [musicaUnica];
            }

            setMusicas(listaMusicas);

            // Seleciona a música vinda da URL ou a primeira da lista
            const atual = listaMusicas.find((m) => String(m.idMusica) === idMusica) ?? listaMusicas[0] ?? null;
            setMusicaSelecionada(atual);

            if (idMusica && idMusica !== "undefined") {
                // Sem a barra final em "Musica/Avaliacao"
                const avaliacoesResp = await buscarPorId<Avaliacao[]>("Musica/Avaliacao", idMusica);
                setAvaliacoes(avaliacoesResp);
            }
        } catch (erro) {
            console.error("Erro ao carregar detalhes da música:", erro);
        }
    }

    carregarDados();
}, [idArtista, idAlbum, idMusica]);



    return (
        <>
            <div>
                <section className="detalhes-musica-esquerda">
                    {artista && <h3>{artista?.nome}</h3>}
                    {album && <h2>{album.nome}</h2>}
                    <ol>
                        {musicas.map((m) => {
                            console.log(m.nome);
                            return (
                                <ItemMusica musica={m} musicaSelecionada={musicaSelecionada} setMusicaSelecionada={setMusicaSelecionada}  key={m.idMusica}/>
                            )
                        })}
                    </ol>

                    {musicaSelecionada &&
                        <>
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

                                        <button>
                                            <i className="fa-solid fa-pencil"></i>
                                        </button>

                                    </> :
                                    <span>Selecione uma Música!</span>
                                }
                            </div>
                        </>
                    }
                </section>

                <div className="disco">

                </div>

                <section className="detalhes-musica-direita">

                    <HeaderNavigation />

                    <h1>AVALIAÇÕES</h1>

                    {
                        avaliacoes.map((a) => {
                            return (
                                <CardAvaliacao avaliacao={a} key={a.idAvaliacao}/>
                            )
                        })
                    }
                </section>
            </div>
        </>
    )
}

export default DetalhesMusica;