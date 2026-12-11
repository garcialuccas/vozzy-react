import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { obterUsuario } from "../../services/sessaoService";
import type { Usuario } from "../../types/usuario";
import "./HeaderNavigation.css";

interface HeaderNavigationProps {
  isAdmin?: boolean;
}

export function HeaderNavigation({ isAdmin }: HeaderNavigationProps) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function carregarUsuario() {
      try {
        const dadosUsuario = await obterUsuario();
        setUsuario(dadosUsuario);
      } catch (erro) {
        console.error("Erro ao verificar usuário no header:", erro);
      }
    }

    if (isAdmin === undefined) {
      carregarUsuario();
    }
  }, [isAdmin]);

  const usuarioDados = usuario as (Usuario & {
    isAdmin?: boolean;
    tipoUsuario?: string;
    role?: string;
    idTipoUsuario?: number;
    idTipoUsuarioNavigation?: { titulo?: string; nome?: string };
  }) | null;

  const ehAdmin =
    isAdmin ??
    Boolean(
      usuarioDados?.isAdmin ||
      usuarioDados?.tipoUsuario?.toLowerCase() === "admin" ||
      usuarioDados?.role?.toLowerCase() === "admin" ||
      usuarioDados?.idTipoUsuarioNavigation?.titulo?.toLowerCase() === "admin" ||
      usuarioDados?.idTipoUsuarioNavigation?.nome?.toLowerCase() === "admin" ||
      usuarioDados?.idTipoUsuario === 1
    );

  function handleLogout() {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    sessionStorage.removeItem("usuario");
    sessionStorage.removeItem("token");
    setUsuario(null);
    navigate("/", { replace: true });
  }

  return (
    <nav className="botoes-navegacao">
      <Link to="/Home" className="botoes" aria-label="Início">
        <i className="fa-solid fa-home"></i>
      </Link>

      <Link to="/Pesquisa" className="botoes" aria-label="Pesquisa">
        <i className="fa-solid fa-search"></i>
      </Link>

      {/* Links exibidos apenas para administradores */}
      {ehAdmin && (
        <>
          <Link to="/CadastroAlbum" className="botoes" aria-label="Cadastrar Álbum">
            <i className="fa-solid fa-compact-disc"></i>
          </Link>

          <Link to="/CadastroArtista" className="botoes" aria-label="Cadastrar Artista">
            <i className="fa-solid fa-microphone"></i>
          </Link>

          <Link to="/CadastroMusica" className="botoes" aria-label="Cadastrar Música">
            <i className="fa-solid fa-music"></i>
          </Link>

          <Link to="/CadastroUsuario" className="botoes" aria-label="Cadastrar Usuário">
            <i className="fa-solid fa-user-plus"></i>
          </Link>
        </>
      )}

      <button
        type="button"
        className="botoes"
        onClick={handleLogout}
        title="Sair"
        aria-label="Sair da conta"
      >
        <i className="fa-solid fa-right-from-bracket"></i>
      </button>
    </nav>
  );
}

export default HeaderNavigation;