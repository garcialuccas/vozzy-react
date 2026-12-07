import { Link } from "react-router-dom";

export function HeaderNavigation() {
    return (
        <nav className="botoes-navegacao">
            <Link to="/">
                <i className="fa-solid fa-home"></i>
            </Link>
            <Link to="/Pesquisa">
                <i className="fa-solid fa-search"></i>
            </Link>

            <button>
                <i className="fa-solid fa-headphones"></i>
            </button>

            <button>
                <i className="fa-solid fa-person"></i>
            </button>
        </nav>
    )
}

export default HeaderNavigation;