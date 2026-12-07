import { useEffect, useState } from "react";
import HeaderNavigation from "../../components/headerNavigation/headerNavigation";
import type { Genero } from "../../types/genero";
import type { Album } from "../../types/album";
import { buscarPorId, listar, listarPaginado } from "../../api/generics";
import "./pesquisa.css"
import { Link } from "react-router-dom";

export function Pesquisa() {

    const [generos, setGeneros] = useState<Genero[]>([])
    const [albuns, setAlbuns] = useState<Album[]>([])

    const [generoSelecionado, setGeneroSelecionado] = useState<Genero | null>(null)

    const [busca, setBusca] = useState("")

    useEffect(() => {
        async function carregarGeneros() {
            const resposta = await listar<Genero>("Genero")
            setGeneros(resposta)
        }

        async function carregarAlbums() {
            const resposta = await listarPaginado<Album>("album")

            const albunsComMusicas = await Promise.all(
                resposta.items.map(a => buscarPorId<Album>("Album", a.idAlbum))
            )

            setAlbuns(albunsComMusicas)
        }

        carregarGeneros()
        carregarAlbums()
    }, [])

    function alternarGenero(g: Genero) {
        setGeneroSelecionado(atual =>
            atual !== null && String(atual.idGenero) === String(g.idGenero) ? null : g
        )
    }

    const termo = busca.toLowerCase()

    const generosVisiveis = generos.filter(g =>
        g.nome.toLowerCase().includes(termo) &&
        (generoSelecionado === null || String(g.idGenero) === String(generoSelecionado.idGenero))
    )

    const albunsVisiveis = albuns.filter(a =>
        (generoSelecionado === null ||
            (a.musica ?? []).some(m => String(m.idGenero) === String(generoSelecionado.idGenero))) &&
        a.nome.toLowerCase().includes(termo)
    )

    return (
        <>
            <div className="header-pesquisa">

                <div className="search-bar">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="search" aria-hidden="true" className="lucide lucide-search search-icon"><path d="m21 21-4.34-4.34"></path><circle cx="11" cy="11" r="8"></circle></svg>
                    <input type="text" placeholder="Pesquisar..." value={busca} onChange={(e) => setBusca(e.target.value)} />
                </div>

                <HeaderNavigation />
            </div>

            <main className="container">

                <section className="section">
                    <h2>Gêneros</h2>
                    <div className="grid-cards">
                        {generos.length > 0 ?
                            generosVisiveis.map(g => (
                                <div className="card-genero" key={g.idGenero}>
                                    <button type="button" onClick={() => alternarGenero(g)}>
                                        <i>{g.nome}</i>
                                    </button>
                                </div>
                            ))
                            :
                            <p>Não temos gêneros por enquanto...</p>
                        }
                    </div>
                </section>


                <section className="section">
                    <h2>Álbuns</h2>
                    <div className="grid-cards">
                        {albuns.length > 0 ?
                            albunsVisiveis.map(a => (
                                <div className="card-genero" key={a.idAlbum}>
                                    <Link to={`/Album/${a.idAlbum}`}>
                                        <img src={a.imagemCapa ? a.imagemCapa : "bomba"} alt={a.nome} />
                                    </Link>
                                </div>
                            ))
                            :
                            <p>Não temos albuns por enquanto...</p>
                        }
                    </div>
                </section>

            </main>
        </>
    )
}

export default Pesquisa;