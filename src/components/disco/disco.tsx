import discoImg from "../../assets/Disco.png";
import "./disco.css";

interface DiscoProps {
    tocando?: boolean;
    className?: string;
}

export function Disco({ tocando = true, className = "" }: DiscoProps) {
    return (
        <>
            <div className="circulo"></div>
            <img
                src={discoImg}
                alt="Disco de vinil"
                className={`disco ${!tocando ? "pausado" : ""} ${className}`.trim()}
            />
        </>
    );
}

export default Disco;