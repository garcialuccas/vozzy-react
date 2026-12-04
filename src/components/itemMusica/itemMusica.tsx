import type { Musica } from "../../types/musica";

interface Props {
    musica: Musica; 
    setMusicaSelecionada: (m: Musica) => void;
    musicaSelecionada: Musica | null;
}

export function ItemMusica({ musica, setMusicaSelecionada, musicaSelecionada }: Props) {
    const minutos = String(Math.floor(musica.duracao / 60)).padStart(2, '0');
    const segundos = String(Math.floor(musica.duracao % 60)).padStart(2, '0');

    return (
        <li className="musica">
            <button
                onClick={() => setMusicaSelecionada(musica)}
                type="button"
                className={musica.idMusica === musicaSelecionada?.idMusica ? "selecionado" : ""}
            >
                <img src={musica.imagemCapa} alt={musica.nome} />
                <div className="titulo-artista">
                    <span>{musica.nome}</span>
                </div>
                <span>{`${minutos}:${segundos}`}</span>
            </button>
        </li>
    );
}

export default ItemMusica;
