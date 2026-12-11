import type { RefObject } from "react";
import type { Musica } from "../../types/musica";
import "./player.css";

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
    tocando,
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

            <span>{musicaSelecionada.nome}</span>

            {/* Player invisível que toca o áudio */}
            <audio
                ref={audioRef}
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

                {musicaSelecionada.linkMusica != null && (
                    <button
                        type="button"
                        onClick={tocando ? pausarMusica : tocarMusica}
                        aria-label={tocando ? "Pausar" : "Tocar"}
                    >
                        <i
                            className={`fa-solid ${tocando ? "fa-pause" : "fa-play"}`}
                            aria-hidden="true"
                        ></i>
                    </button>
                )}

                <button type="button" onClick={() => trocarFaixa("proxima")}>
                    <i className="fa-solid fa-forward-step" aria-hidden="true"></i>
                </button>
            </div>
        </div>
    );
}

export default Player;