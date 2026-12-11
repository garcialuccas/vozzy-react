import { useEffect, useState } from "react";
import HeaderNavigation from "../../components/headerNavigation/headerNavigation";
import type { Genero } from "../../types/genero";
import type { Album } from "../../types/album";
import { buscarPorId, listar, listarPaginado } from "../../api/generics";
import "./pesquisa.css";
import { Link } from "react-router-dom";

// Helper para lidar caso a API retorne idGenero ou id
function obterIdGenero(g: Genero): string | undefined {
    const raw = g as Genero & { id?: number | string };
    const valor = raw.idGenero ?? raw.id;
    return valor !== undefined && valor !== null ? String(valor) : undefined;
}

export function Pesquisa() {
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [albuns, setAlbuns] = useState<Album[]>([]);
    const [generoSelecionado, setGeneroSelecionado] = useState<Genero | null>(null);
    const [busca, setBusca] = useState("");

    useEffect(() => {
        async function carregarGeneros() {
            const resposta = await listar<Genero>("Genero");
            setGeneros(resposta);
        }

        async function carregarAlbums() {
            const resposta = await listarPaginado<Album>("album");

            const albunsComMusicas = await Promise.all(
                resposta.items.map(a => buscarPorId<Album>("Album", a.idAlbum))
            );

            setAlbuns(albunsComMusicas);
        }

        carregarGeneros();
        carregarAlbums();
    }, []);

    function alternarGenero(g: Genero) {
        const idClicado = obterIdGenero(g);
        if (!idClicado) return;

        setGeneroSelecionado(atual =>
            atual && obterIdGenero(atual) === idClicado ? null : g
        );
    }

    const termo = busca.toLowerCase();
    const idSelecionado = generoSelecionado ? obterIdGenero(generoSelecionado) : null;

    const generosVisiveis = generos.filter(g =>
        g.nome.toLowerCase().includes(termo) &&
        (!idSelecionado || obterIdGenero(g) === idSelecionado)
    );

    const albunsVisiveis = albuns.filter(a => {
        const albumComVariações = a as Album & { musicas?: Album["musica"] };
        const listaMusicas = a.musica ?? albumComVariações.musicas ?? [];

        const correspondeGenero =
            !idSelecionado ||
            listaMusicas.some(m => {
                const musicaRaw = m as typeof m & { genero?: { idGenero?: number | string; id?: number | string } };
                const idMusicaGenero = musicaRaw.idGenero ?? musicaRaw.genero?.idGenero ?? musicaRaw.genero?.id;
                return idMusicaGenero !== undefined && String(idMusicaGenero) === idSelecionado;
            });

        return correspondeGenero && a.nome.toLowerCase().includes(termo);
    });

    return (
        <>
            <div className="header-pesquisa">
                <div className="search-bar">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" data-lucide="search" aria-hidden="true" className="lucide lucide-search search-icon">
                        <path d="m21 21-4.34-4.34"></path>
                        <circle cx="11" cy="11" r="8"></circle>
                    </svg>
                    <input
                        type="text"
                        placeholder="Pesquisar..."
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                    />
                </div>

                <HeaderNavigation />
            </div>

            <main className="container">
                <section className="section">
                    <h2>Gêneros</h2>
                    <div className="grid-cards">
                        {generos.length > 0 ? (
                            generosVisiveis.map((g, index) => {
                                const idAtual = obterIdGenero(g);
                                const estaAtivo = Boolean(idSelecionado && idAtual === idSelecionado);

                                return (
                                    <button
                                        type="button"
                                        key={idAtual ?? index}
                                        className={`card-genero ${estaAtivo ? "ativo" : ""}`}
                                        onClick={() => alternarGenero(g)}
                                    >
                                        <i>{g.nome}</i>
                                    </button>
                                );
                            })
                        ) : (
                            <p>Não temos gêneros por enquanto...</p>
                        )}
                    </div>
                </section>

                <section className="section">
                    <h2>Álbuns</h2>
                    <div className="grid-cards">
                        {albuns.length > 0 ? (
                            albunsVisiveis.map(a => (
                                <div className="card-genero" key={a.idAlbum}>
                                    <Link to={`/Detalhes/${a.idAlbum}`}>
                                        <img src={a.imagemCapa ? a.imagemCapa : "bomba"} alt={a.nome} />
                                    </Link>
                                </div>
                            ))
                        ) : (
                            <p>Não temos albuns por enquanto...</p>
                        )}
                    </div>
                </section>
            </main>
        </>
    );
}

export default Pesquisa;