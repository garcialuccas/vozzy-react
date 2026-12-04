import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from './pages/home/home.tsx'
import DetalhesMusica from './pages/detalhesMusica/detalhesMusica.tsx'

function App() {

	return (
		<>
			<BrowserRouter>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/Detalhes/:idArtista/:idAlbum/:idMusica" element={<DetalhesMusica />} />
				</Routes>
			</BrowserRouter>
		</>
	)
}

export default App
