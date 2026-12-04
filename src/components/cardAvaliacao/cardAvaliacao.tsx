import type { Avaliacao } from "../../types/avaliacao";
import type { Usuario } from "../../types/Usuario";

interface Props {
    avaliacao: Avaliacao;
}

export function CardAvaliacao({ avaliacao }: Props) {

    let estrelas = ""
    let i = 0;
    while (i < avaliacao.nota) {
        estrelas.concat("★");
        i++
    }

    if (avaliacao.nota - i > 0) estrelas.concat("⯪")

    return (
        <>
            <div className="card-avaliacao">
                <h4>{avaliacao.idUsuarioNavigation.nome}</h4>

                <span>{avaliacao.comentario}</span>

                <div className="notas-estrelas">
                    <span>{estrelas}</span>
                </div>

            </div>
        </>
    )
}

export default CardAvaliacao;