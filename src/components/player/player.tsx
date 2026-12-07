import type { RefObject } from "react";
import type { Musica } from "../../types/musica";

interface PlayerProps {
    musicaSelecionada: Musica | null;
    audioRef: RefObject<HTMLAudioElement | null>;
    tocando: boolean;
    setTocando: (tocando: boolean) => void;
    tocarMusica: () => void;
    pausarMusica: () => void;
    trocarFaixa: (direcao: "anterior" | "proxima") => void;
}

export function Player({
    musicaSelecionada,
    audioRef,
    tocarMusica,
    pausarMusica,
    trocarFaixa,
    setTocando
}: PlayerProps) {
    // Evita erro caso nenhuma música esteja selecionada ainda
    if (!musicaSelecionada) return null;

    return (
        <div className="musica-selecionada">
            <img src={musicaSelecionada.imagemCapa} alt={musicaSelecionada.nome} />

            {/* Player invisível que toca o áudio */}
            <audio
                ref={audioRef}
                // Troque pelo campo de áudio do seu tipo Musica (ex: musicaSelecionada.audioUrl)
                src={musicaSelecionada.linkMusica}
                onEnded={() => {
                    setTocando(false);
                    trocarFaixa("proxima");
                }}
            />

            <div className="icones-controle-musica">
                <button type="button" onClick={() => trocarFaixa("anterior")}>
                    <i className="fa-solid fa-backward-step" aria-hidden="true"></i>
                </button>
                {musicaSelecionada.linkMusica != null ?
                    <>
                        <button type="button" onClick={tocarMusica} disabled={!musicaSelecionada}>
                            <i className="fa-solid fa-play" aria-hidden="true"></i>
                        </button>
                        <button type="button" onClick={pausarMusica} disabled={!musicaSelecionada}>
                            <i className="fa-solid fa-pause" aria-hidden="true"></i>
                        </button>
                    </>
                    :
                    <>
                    </>
                }
                <button type="button" onClick={() => trocarFaixa("proxima")}>
                    <i className="fa-solid fa-forward-step" aria-hidden="true"></i>
                </button>
            </div>
        </div>
    );
}

export default Player;