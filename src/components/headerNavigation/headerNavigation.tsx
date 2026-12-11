import { Link } from "react-router-dom";
import "./HeaderNavigation.css";

export function HeaderNavigation() {
  return (
    <nav className="botoes-navegacao">
      <Link to="/Home" className="botoes" aria-label="Início">
        <i className="fa-solid fa-home"></i>
      </Link>

      <Link to="/Pesquisa" className="botoes" aria-label="Pesquisa">
        <i className="fa-solid fa-search"></i>
      </Link>

      {/* <button type="button" className="botoes" aria-label="Áudio">
        <i className="fa-solid fa-headphones"></i>
      </button>

      <button type="button" className="botoes" aria-label="Perfil">
        <i className="fa-solid fa-person"></i>
      </button> */}
    </nav>
  );
}

export default HeaderNavigation;