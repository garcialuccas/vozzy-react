import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from './pages/home/home.tsx'
import DetalhesMusica from './pages/detalhesMusica/detalhesMusica.tsx'
import Pesquisa from './pages/pesquisa/pesquisa.tsx'
import { Artista } from './pages/artista/artista.tsx'
import Login from './pages/login/login.tsx'
import CadastroMusica from './pages/cadastroMusica/cadastroMusica.tsx'

function App() {

	return (
		<>
			<BrowserRouter>
				<Routes>
					<Route path="/Home" element={<Home />} />
					<Route path="/Detalhes/:idAlbum/:idMusica?" element={<DetalhesMusica />} />
					<Route path="/Pesquisa" element={<Pesquisa />} />
					<Route path="/Artista/:idArtista" element={<Artista />} />
					<Route path="/" element={ <Login /> } />
					<Route path="/CadastroMusica" element={<CadastroMusica />} />
				</Routes>
			</BrowserRouter>
		</>
	)
}

export default App
