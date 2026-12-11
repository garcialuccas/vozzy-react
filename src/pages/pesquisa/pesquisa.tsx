import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HeaderNavigation from "../../components/headerNavigation/headerNavigation";
import type { Genero } from "../../types/genero";
import type { Album } from "../../types/album";
import type { Musica } from "../../types/musica";
import { buscarPorId, listar, listarPaginado } from "../../api/generics";
import logoImg from "../../assets/Logo.png";
import "./pesquisa.css";

// SVG embutido usado apenas se nem o álbum nem as músicas tiverem imagem (nunca dispara erro 404)
const CAPA_PADRAO_SVG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
            <rect width="300" height="300" fill="#292524"/>
            <circle cx="150" cy="150" r="78" fill="none" stroke="#810100" stroke-width="6"/>
            <circle cx="150" cy="150" r="22" fill="#1c1917" stroke="#EDEBDE" stroke-width="3"/>
        </svg>`
    );

// Helper para lidar caso a API retorne idGenero ou id
function obterIdGenero(g: Genero): string | undefined {
    const raw = g as Genero & { id?: number | string };
    const valor = raw.idGenero ?? raw.id;
    return valor !== undefined && valor !== null ? String(valor) : undefined;
}

// Retorna a capa do álbum ou, se ausente, a imagem da primeira música que possuir capa
function obterCapaAlbum(a: Album): string {
    if (a.imagemCapa && a.imagemCapa.trim() !== "") {
        return a.imagemCapa;
    }

    const albumComVariacoes = a as Album & { musicas?: Musica[] };
    const listaMusicas = a.musica ?? albumComVariacoes.musicas ?? [];

    for (const m of listaMusicas) {
        const musicaRaw = m as Musica & {
            imagemCapa?: string | null;
            imagemMusica?: string | null;
            capa?: string | null;
            imagem?: string | null;
            foto?: string | null;
            urlImagem?: string | null;
        };

        const capaMusica =
            musicaRaw.imagemCapa ??
            musicaRaw.imagemMusica ??
            musicaRaw.capa ??
            musicaRaw.imagem ??
            musicaRaw.foto ??
            musicaRaw.urlImagem;

        if (capaMusica && capaMusica.trim() !== "") {
            return capaMusica;
        }
    }

    return CAPA_PADRAO_SVG;
}

function normalizarTexto(texto: string): string {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

// Ícones minimalistas em linha branca conforme o layout de cada gênero
function IconeGenero({ nome }: { nome: string }) {
    const chave = normalizarTexto(nome);

    if (chave.includes("sertanejo")) {
        return (
            <svg viewBox="0 0 64 64" className="icone-genero-svg" aria-hidden="true">
                <path d="M44 10l10 10-4 4-3-3-9 9c2.5 4.5 1.8 10.5-2.2 14.5-4.8 4.8-12.5 5-17.5.5-5-4.5-5.5-12.2-1-17.2 4-4.4 10.3-5.3 15-2.5l9-9-3-3 4-4z" />
                <circle cx="27" cy="37" r="4.5" />
                <line x1="20" y1="44" x2="24" y2="40" />
            </svg>
        );
    }

    if (chave.includes("gospel")) {
        return (
            <svg viewBox="0 0 64 64" className="icone-genero-svg" aria-hidden="true">
                <path d="M28 8h8v14h14v8H36v26h-8V30H14v-8h14V8z" />
            </svg>
        );
    }

    if (chave.includes("rock")) {
        return (
            <svg viewBox="0 0 64 64" className="icone-genero-svg" aria-hidden="true">
                <path d="M47 9l8 8-5 5-3-3-10 10 4 6-8 13c-3 4.5-9 5.5-13.5 2.5-4.5-3-5.8-9-3-13.5l11-11 6 3 10-10-3-3 5-5z" />
                <line x1="22" y1="41" x2="27" y2="36" />
                <line x1="26" y1="45" x2="31" y2="40" />
            </svg>
        );
    }

    if (chave.includes("forro")) {
        return (
            <svg viewBox="0 0 64 64" className="icone-genero-svg" aria-hidden="true">
                <path d="M32 12L12 48h40L32 12z" />
                <line x1="40" y1="18" x2="54" y2="32" />
            </svg>
        );
    }

    if (chave.includes("mpb")) {
        return (
            <svg viewBox="0 0 64 64" className="icone-genero-svg" aria-hidden="true">
                <polygon points="32,12 56,32 32,52 8,32" />
                <circle cx="32" cy="32" r="9" />
                <path d="M23.5 30c5.5-2 11.5-1 17 2.5" />
            </svg>
        );
    }

    if (chave.includes("pop")) {
        return (
            <svg viewBox="0 0 64 64" className="icone-genero-svg" aria-hidden="true">
                <circle cx="43" cy="21" r="8" />
                <line x1="36" y1="16" x2="48" y2="28" />
                <path d="M35 23L15 43l6 6 20-20" />
                <line x1="12" y1="52" x2="18" y2="46" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 64 64" className="icone-genero-svg" aria-hidden="true">
            <path d="M24 44V18l24-5v26" />
            <circle cx="19" cy="44" r="5" />
            <circle cx="43" cy="39" r="5" />
        </svg>
    );
}

// Classe visual temática para o fundo de cada card de gênero
function obterClasseTemaGenero(nome: string): string {
    const chave = normalizarTexto(nome);
    if (chave.includes("sertanejo")) return "tema-sertanejo";
    if (chave.includes("gospel")) return "tema-gospel";
    if (chave.includes("rock")) return "tema-rock";
    if (chave.includes("forro")) return "tema-forro";
    if (chave.includes("mpb")) return "tema-mpb";
    if (chave.includes("pop")) return "tema-pop";
    return "tema-padrao";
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
                resposta.items.map(async (a) => {
                    const albumDetalhado = await buscarPorId<Album>("Album", a.idAlbum);
                    const listaAtual = albumDetalhado.musica ?? [];

                    if (listaAtual.length > 0) {
                        return albumDetalhado;
                    }

                    // Busca as faixas pelo endpoint específico caso Album/{id} não as inclua
                    try {
                        const musicasDoAlbum = await buscarPorId<Musica[]>(
                            "Album/ListaMusicasPorAlbums",
                            a.idAlbum
                        );
                        return { ...albumDetalhado, musica: musicasDoAlbum };
                    } catch {
                        return albumDetalhado;
                    }
                })
            );

            setAlbuns(albunsComMusicas);
        }

        carregarGeneros();
        carregarAlbums();
    }, []);

    function alternarGenero(g: Genero) {
        const idClicado = obterIdGenero(g);
        if (!idClicado) return;

        setGeneroSelecionado((atual) =>
            atual && obterIdGenero(atual) === idClicado ? null : g
        );
    }

    const termo = busca.toLowerCase();
    const idSelecionado = generoSelecionado ? obterIdGenero(generoSelecionado) : null;

    const generosVisiveis = generos.filter(
        (g) =>
            g.nome.toLowerCase().includes(termo) &&
            (!idSelecionado || obterIdGenero(g) === idSelecionado)
    );

    const albunsVisiveis = albuns.filter((a) => {
        const albumComVariacoes = a as Album & { musicas?: Album["musica"] };
        const listaMusicas = a.musica ?? albumComVariacoes.musicas ?? [];

        const correspondeGenero =
            !idSelecionado ||
            listaMusicas.some((m) => {
                const musicaRaw = m as typeof m & {
                    genero?: { idGenero?: number | string; id?: number | string };
                };
                const idMusicaGenero =
                    musicaRaw.idGenero ?? musicaRaw.genero?.idGenero ?? musicaRaw.genero?.id;
                return idMusicaGenero !== undefined && String(idMusicaGenero) === idSelecionado;
            });

        return correspondeGenero && a.nome.toLowerCase().includes(termo);
    });

    return (
        <div className="pagina-pesquisa">
            <header className="header-pesquisa">
                <Link to="/Home" className="logo-pesquisa" aria-label="Vozzy Início">
                    <img src={logoImg} alt="Vozzy" />
                </Link>

                <div className="search-bar">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="search-icon"
                    >
                        <path d="m21 21-4.34-4.34" />
                        <circle cx="11" cy="11" r="8" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Pesquisar..."
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                    />
                </div>

                <HeaderNavigation />
            </header>

            <main className="container-pesquisa">
                <section className="section-pesquisa">
                    <h2>Gêneros</h2>
                    <div className="grid-cards">
                        {generosVisiveis.length > 0 ? (
                            generosVisiveis.map((g, index) => {
                                const idAtual = obterIdGenero(g);
                                const estaAtivo = Boolean(idSelecionado && idAtual === idSelecionado);
                                const generoComImagem = g as Genero & { imagem?: string };

                                return (
                                    <button
                                        type="button"
                                        key={idAtual ?? index}
                                        className={`card-genero ${obterClasseTemaGenero(g.nome)} ${
                                            estaAtivo ? "ativo" : ""
                                        }`}
                                        style={
                                            generoComImagem.imagem
                                                ? {
                                                      backgroundImage: `linear-gradient(rgba(28, 25, 23, 0.45), rgba(28, 25, 23, 0.72)), url(${generoComImagem.imagem})`,
                                                  }
                                                : undefined
                                        }
                                        onClick={() => alternarGenero(g)}
                                    >
                                        <div className="card-genero-conteudo">
                                            <IconeGenero nome={g.nome} />
                                            <span className="nome-genero">{g.nome}</span>
                                        </div>
                                    </button>
                                );
                            })
                        ) : (
                            <p className="mensagem-vazia">Não temos gêneros por enquanto...</p>
                        )}
                    </div>
                </section>

                <section className="section-pesquisa">
                    <h2>Álbuns</h2>
                    <div className="grid-cards">
                        {albunsVisiveis.length > 0 ? (
                            albunsVisiveis.map((a) => (
                                <Link
                                    to={`/Detalhes/${a.idAlbum}`}
                                    className="card-album"
                                    key={a.idAlbum}
                                    title={a.nome}
                                >
                                    <img
                                        src={obterCapaAlbum(a)}
                                        alt={a.nome}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = CAPA_PADRAO_SVG;
                                        }}
                                    />
                                </Link>
                            ))
                        ) : (
                            <p className="mensagem-vazia">Não temos álbuns por enquanto...</p>
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Pesquisa;