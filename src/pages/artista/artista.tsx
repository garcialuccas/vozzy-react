import { useParams } from "react-router-dom";
import HeaderNavigation from "../../components/headerNavigation/headerNavigation";
import { useEffect, useState } from "react";
import { buscarPorId } from "../../api/generics";
import type { Artista } from "../../types/artista.ts";
import type { Musica } from "../../types/musica.ts";
import ItemMusica from "../../components/itemMusica/itemMusica.tsx";
import "./Artista.css";

export function Artista() {
    const { idArtista } = useParams();

    const [artista, setArtista] = useState<Artista>();
    const [musicas, setMusicas] = useState<Musica[]>([]);

    useEffect(() => {
        async function carregarArtista() {
            const resposta = await buscarPorId<Artista>("Artista", String(idArtista));
            setArtista(resposta);
        }

        async function carregarMusicas() {
            const resposta = await buscarPorId<Musica[]>("Artista/Artista/Musicas", String(idArtista));
            setMusicas(resposta);
        }

        carregarArtista();
        carregarMusicas();
    }, [idArtista]);

    return (
        <div className="pagina-artista">
            <div className="header-artista">
                <HeaderNavigation />
            </div>

            {artista != undefined || artista != null ? (
                <>
                    <div className="banner-artista">
                        <img
                            className="imagem-perfil-artista"
                            src={artista.imagemPerfil ?? "capa.jpg"}
                            alt={artista.nome}
                        />
                        <h1 className="nome-artista-titulo">{artista.nome}</h1>
                    </div>

                    <ol className="grid-musicas">
                        {musicas.map((m) => {
                            return (
                                <ItemMusica
                                    key={m.idMusica}
                                    musica={m}
                                    setMusicaSelecionada={function (m: Musica): void {
                                        throw new Error("Function not implemented.");
                                    }}
                                    musicaSelecionada={null}
                                />
                            );
                        })}
                    </ol>
                </>
            ) : (
                <h2 className="artista-nao-encontrado">Artista não encontrado...</h2>
            )}
        </div>
    );
}

export default Artista;