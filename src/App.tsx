import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useOutletContext } from 'react-router-dom'
import Home from './pages/home/home.tsx'
import DetalhesMusica from './pages/detalhesMusica/detalhesMusica.tsx'
import Pesquisa from './pages/pesquisa/pesquisa.tsx'
import { Artista } from './pages/artista/artista.tsx'
import Login from './pages/login/login.tsx'
import CadastroMusica from './pages/cadastroMusica/cadastroMusica.tsx'
import CadastroAlbum from './pages/cadastroAlbum/cadastroAlbum.tsx'
import CadastroArtista from './pages/cadastroArtista/cadastroArtista.tsx'
import CadastroUsuario from './pages/cadastroUsuario/cadastroUsuario.tsx'
import { obterUsuario } from './services/sessaoService'
import type { Usuario } from './types/usuario'

type UsuarioComPerfil = Usuario & {
	isAdmin?: boolean
	tipoUsuario?: string
	role?: string
	idTipoUsuario?: number
	idTipoUsuarioNavigation?: { titulo?: string; nome?: string }
}

function verificarAdmin(usuario: UsuarioComPerfil | null): boolean {
	if (!usuario) return false

	return Boolean(
		usuario.isAdmin ||
		usuario.tipoUsuario?.toLowerCase() === 'admin' ||
		usuario.role?.toLowerCase() === 'admin' ||
		usuario.idTipoUsuarioNavigation?.titulo?.toLowerCase() === 'admin' ||
		usuario.idTipoUsuarioNavigation?.nome?.toLowerCase() === 'admin' ||
		usuario.idTipoUsuario === 1
	)
}

function RotaPrivada() {
	const [carregando, setCarregando] = useState(true)
	const [usuario, setUsuario] = useState<UsuarioComPerfil | null>(null)

	useEffect(() => {
		let ativo = true

		async function validarSessao() {
			try {
				const dadosUsuario = await obterUsuario()
				if (ativo) {
					setUsuario(dadosUsuario as UsuarioComPerfil | null)
				}
			} catch {
				if (ativo) {
					setUsuario(null)
				}
			} finally {
				if (ativo) {
					setCarregando(false)
				}
			}
		}

		validarSessao()

		return () => {
			ativo = false
		}
	}, [])

	if (carregando) {
		return null
	}

	const autenticado = Boolean(usuario && Object.keys(usuario).length > 0)

	if (!autenticado) {
		return <Navigate to="/" replace />
	}

	return <Outlet context={verificarAdmin(usuario)} />
}

function RotaAdmin() {
	const isAdmin = useOutletContext<boolean>()
	return isAdmin ? <Outlet /> : <Navigate to="/Home" replace />
}

function App() {
	return (
		<BrowserRouter>
			<Routes>
				{/* Única rota permitida sem login */}
				<Route path="/" element={<Login />} />

				{/* Rotas protegidas por login */}
				<Route element={<RotaPrivada />}>
					<Route path="/Home" element={<Home />} />
					<Route path="/Detalhes/:idAlbum/:idMusica?" element={<DetalhesMusica />} />
					<Route path="/Pesquisa" element={<Pesquisa />} />
					<Route path="/Artista/:idArtista" element={<Artista />} />

					{/* Rotas protegidas por login + perfil administrador */}
					<Route element={<RotaAdmin />}>
						<Route path="/CadastroAlbum" element={<CadastroAlbum />} />
						<Route path="/CadastroArtista" element={<CadastroArtista />} />
						<Route path="/CadastroMusica" element={<CadastroMusica />} />
						<Route path="/CadastroUsuario" element={<CadastroUsuario />} />
					</Route>
				</Route>

				{/* Qualquer URL inválida redireciona para o login */}
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</BrowserRouter>
	)
}

export default App