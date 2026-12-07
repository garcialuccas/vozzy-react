import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from './pages/home/home.tsx'
import DetalhesMusica from './pages/detalhesMusica/detalhesMusica.tsx'
import Pesquisa from './pages/pesquisa/pesquisa.tsx'

function App() {

	return (
		<>
			<BrowserRouter>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/Detalhes/:idArtista/:idAlbum/:idMusica" element={<DetalhesMusica />} />
					<Route path="/Pesquisa" element={<Pesquisa />} />
				</Routes>
			</BrowserRouter>
		</>
	)
}

export default App
