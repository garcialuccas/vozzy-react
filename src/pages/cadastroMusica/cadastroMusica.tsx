import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/api";
import { listar, listarPaginado } from "../../api/generics";
import type { Usuario } from "../../types/usuario";
import type { Artista } from "../../types/artista";
import "./cadastroMusica.css";

interface Genero {
	idGenero: string;
	nome: string;
	fotoGenero?: string;
}

interface ItunesTrack {
	trackId: number;
	trackName: string;
	artistName: string;
	collectionName: string;
	artworkUrl100: string;
	trackViewUrl: string;
	previewUrl?: string;
	trackTimeMillis?: number;
	releaseDate?: string;
}

interface LrclibResponse {
	plainLyrics?: string | null;
	syncedLyrics?: string | null;
}

function obterUsuarioLogado(): Usuario | null {
	try {
		const raw = localStorage.getItem("usuario");
		if (!raw) return null;
		return JSON.parse(raw) as Usuario;
	} catch {
		return null;
	}
}

function formatarCapaAltaResolucao(url?: string): string {
	if (!url) return "";
	return url.replace(/100x100bb/i, "600x600bb");
}

function formatarDataInputDate(data?: string): string {
	if (!data) return "";
	return data.slice(0, 10);
}

function normalizarTexto(texto?: string): string {
	return (texto ?? "")
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.trim()
		.toLowerCase();
}

function limparTimestampLrc(lrc: string): string {
	return lrc
		.split("\n")
		.map((linha) => linha.replace(/^\[\d{2}:\d{2}(?:\.\d{1,3})?\]\s*/, ""))
		.join("\n")
		.trim();
}

async function buscarLetraMusica(
	trackName: string,
	artistName: string,
	duracaoSegundos?: number
): Promise<string> {
	try {
		const params = new URLSearchParams({
			artist_name: artistName,
			track_name: trackName,
		});

		if (duracaoSegundos && duracaoSegundos > 0) {
			params.set("duration", String(duracaoSegundos));
		}

		const resGet = await fetch(`https://lrclib.net/api/get?${params.toString()}`);
		if (resGet.ok) {
			const data: LrclibResponse = await resGet.json();
			if (data.plainLyrics?.trim()) return data.plainLyrics.trim();
			if (data.syncedLyrics?.trim()) return limparTimestampLrc(data.syncedLyrics);
		}

		// Correção: adicionadas as crases na template string
		const searchParams = new URLSearchParams({
			q: `${trackName} ${artistName}`.trim(),
		});
		const resSearch = await fetch(`https://lrclib.net/api/search?${searchParams.toString()}`);
		if (resSearch.ok) {
			const lista: LrclibResponse[] = await resSearch.json();
			const primeiraComLetra = lista.find(
				(item) => item.plainLyrics?.trim() || item.syncedLyrics?.trim()
			);
			if (primeiraComLetra?.plainLyrics?.trim()) {
				return primeiraComLetra.plainLyrics.trim();
			}
			if (primeiraComLetra?.syncedLyrics?.trim()) {
				return limparTimestampLrc(primeiraComLetra.syncedLyrics);
			}
		}
	} catch (erro) {
		console.warn("Não foi possível buscar a letra automaticamente:", erro);
	}

	return "";
}

async function buscarListaCompleta<T>(endpoint: string): Promise<T[]> {
	try {
		const paginado = await listarPaginado<T>(endpoint, 1, 100);
		if (Array.isArray(paginado?.items)) {
			return paginado.items;
		}
	} catch {
		// Fallback caso o endpoint não use paginação nesse formato
	}

	const direta = await listar<T>(endpoint);
	return Array.isArray(direta) ? direta : [];
}

export default function CadastroMusica() {
	const navigate = useNavigate();
	const usuario = obterUsuarioLogado();
	const isAdmin = usuario?.tipoUsuario?.toLowerCase() === "admin";

	const [generos, setGeneros] = useState<Genero[]>([]);
	const [artistas, setArtistas] = useState<Artista[]>([]);

	// Busca no iTunes e preview ao passar o mouse
	const [termoBusca, setTermoBusca] = useState("");
	const [resultadosItunes, setResultadosItunes] = useState<ItunesTrack[]>([]);
	const [musicaItunesSelecionada, setMusicaItunesSelecionada] = useState<ItunesTrack | null>(null);
	const [faixaTocandoHover, setFaixaTocandoHover] = useState<number | null>(null);
	const [buscandoItunes, setBuscandoItunes] = useState(false);
	const [buscandoLetra, setBuscandoLetra] = useState(false);
	const [erroItunes, setErroItunes] = useState("");
	const audioHoverRef = useRef<HTMLAudioElement | null>(null);
	const requisicaoLetraIdRef = useRef<number>(0);

	// Campos da música
	const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);
	const [previewCapa, setPreviewCapa] = useState<string>("");
	const [nome, setNome] = useState("");
	const [duracao, setDuracao] = useState("");
	const [letra, setLetra] = useState("");
	const [imagemCapa, setImagemCapa] = useState("");
	const [dataLancamento, setDataLancamento] = useState("");
	const [idAlbum, setIdAlbum] = useState("");
	const [idArtista, setIdArtista] = useState("");
	const [idGenero, setIdGenero] = useState("");
	const [linkMusica, setLinkMusica] = useState("");

	const [salvando, setSalvando] = useState(false);
	const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);

	useEffect(() => {
		if (!isAdmin) return;

		async function carregarDadosSelects() {
			try {
				const [listaGeneros, listaArtistas] = await Promise.all([
					listar<Genero>("Genero"),
					buscarListaCompleta<Artista>("Artista"),
				]);

				setGeneros(Array.isArray(listaGeneros) ? listaGeneros : []);
				setArtistas(listaArtistas);
			} catch (erro) {
				console.error("Erro ao carregar dados de apoio:", erro);
			}
		}

		carregarDadosSelects();
	}, [isAdmin]);

	// Limpa áudio e URLs de blob ao desmontar ou trocar imagem
	useEffect(() => {
		return () => {
			audioHoverRef.current?.pause();
		};
	}, []);

	useEffect(() => {
		return () => {
			if (previewCapa.startsWith("blob:")) {
				URL.revokeObjectURL(previewCapa);
			}
		};
	}, [previewCapa]);

	async function handleBuscarItunes() {
		if (!termoBusca.trim()) return;

		pausarPreviewHover();
		setBuscandoItunes(true);
		setErroItunes("");
		setMusicaItunesSelecionada(null);

		try {
			const query = encodeURIComponent(termoBusca.trim());
			const response = await fetch(
				`https://itunes.apple.com/search?term=${query}&entity=song&limit=10`
			);

			if (!response.ok) {
				throw new Error("Falha ao consultar a API do iTunes.");
			}

			const data = await response.json();
			const tracks: ItunesTrack[] = data.results || [];
			setResultadosItunes(tracks);

			if (tracks.length === 0) {
				setErroItunes("Nenhuma música encontrada no iTunes.");
			}
		} catch (err) {
			setErroItunes(err instanceof Error ? err.message : "Erro ao buscar no iTunes.");
		} finally {
			setBuscandoItunes(false);
		}
	}

	function tocarPreviewHover(track: ItunesTrack) {
		if (!track.previewUrl || !audioHoverRef.current) return;

		audioHoverRef.current.src = track.previewUrl;
		audioHoverRef.current.currentTime = 0;
		audioHoverRef.current
			.play()
			.then(() => setFaixaTocandoHover(track.trackId))
			.catch(() => {
				// Navegadores bloqueiam autoplay se ainda não houve clique na página
			});
	}

	function pausarPreviewHover() {
		if (audioHoverRef.current) {
			audioHoverRef.current.pause();
			audioHoverRef.current.currentTime = 0;
		}
		setFaixaTocandoHover(null);
	}

	async function handleSelecionarFaixaItunes(track: ItunesTrack) {
		setMusicaItunesSelecionada(track);

		const duracaoSegundos = track.trackTimeMillis
			? Math.round(track.trackTimeMillis / 1000)
			: undefined;

		setNome(track.trackName);
		setDuracao(duracaoSegundos ? String(duracaoSegundos) : "");
		setLinkMusica(track.previewUrl || track.trackViewUrl || "");
		setLetra("");

		if (track.releaseDate) {
			setDataLancamento(formatarDataInputDate(track.releaseDate));
		}

		const nomeArtistaItunes = normalizarTexto(track.artistName);
		const artistaEncontrado = artistas.find((a) => {
			const nomeArtistaApi = normalizarTexto(a.nome);
			return (
				nomeArtistaApi === nomeArtistaItunes ||
				(nomeArtistaItunes.length > 0 &&
					(nomeArtistaApi.includes(nomeArtistaItunes) ||
						nomeArtistaItunes.includes(nomeArtistaApi)))
			);
		});
		if (artistaEncontrado) {
			setIdArtista(String(artistaEncontrado.idArtista));
		}

		const capaUrl = formatarCapaAltaResolucao(track.artworkUrl100);
		setArquivoImagem(null);
		setImagemCapa(capaUrl);
		setPreviewCapa(capaUrl);

		// Controle de versão para evitar que uma busca antiga sobrescreva uma nova
		const reqId = ++requisicaoLetraIdRef.current;
		setBuscandoLetra(true);

		const letraEncontrada = await buscarLetraMusica(
			track.trackName,
			track.artistName,
			duracaoSegundos
		);

		if (reqId === requisicaoLetraIdRef.current) {
			setLetra(letraEncontrada);
			setBuscandoLetra(false);
		}
	}

	function handleImagemCapaChange(e: ChangeEvent<HTMLInputElement>) {
		const valor = e.target.value;
		setImagemCapa(valor);
		setArquivoImagem(null);
		setPreviewCapa(valor.trim());
	}

	function handleArquivoCapaChange(e: ChangeEvent<HTMLInputElement>) {
		const arquivo = e.target.files?.[0];
		if (!arquivo) return;

		setArquivoImagem(arquivo);
		setPreviewCapa(URL.createObjectURL(arquivo));
	}

async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setMensagem(null);

		if (!isAdmin) {
			setMensagem({
				tipo: "erro",
				texto: "Apenas usuários administradores podem cadastrar músicas.",
			});
			return;
		}

		if (!linkMusica.trim()) {
			setMensagem({
				tipo: "erro",
				texto: "Busque e selecione uma música no iTunes para definir o link.",
			});
			return;
		}

		setSalvando(true);

		try {
			const formData = new FormData();
			formData.append("Nome", nome.trim());
			formData.append("Duracao", String(Math.round(Number(duracao))));
			formData.append("IdArtista", idArtista.trim());
			formData.append("LinkMusica", linkMusica.trim());

			if (letra.trim()) {
				formData.append("Letra", letra);
			}

			if (dataLancamento) {
				formData.append("DataLancamento", dataLancamento);
			}

			if (idGenero) {
				formData.append("IdGenero", idGenero);
			}

			if (idAlbum.trim()) {
				formData.append("IdAlbum", idAlbum.trim());
			}

			// Respeita a regra do Validate: envia ArquivoImagem OU ImagemCapa, nunca ambos
			if (arquivoImagem) {
				formData.append("ArquivoImagem", arquivoImagem);
			} else if (imagemCapa.trim()) {
				formData.append("ImagemCapa", imagemCapa.trim());
			}

			// Define Content-Type como undefined para o Axios deixar o browser gerar o boundary
			await api.post("Musica", formData, {
				headers: {
					"Content-Type": undefined,
				},
			});

			pausarPreviewHover();
			setMensagem({ tipo: "sucesso", texto: "Música cadastrada com sucesso!" });
			setNome("");
			setDuracao("");
			setLetra("");
			setImagemCapa("");
			setArquivoImagem(null);
			setPreviewCapa("");
			setDataLancamento("");
			setIdAlbum("");
			setIdArtista("");
			setIdGenero("");
			setLinkMusica("");
			setTermoBusca("");
			setResultadosItunes([]);
			setMusicaItunesSelecionada(null);
		} catch (erro: any) {
			const status = erro?.response?.status;
			const dadosErro = erro?.response?.data;
			console.error("Erro ao cadastrar música:", { status, dadosErro, erro });

			let detalheErro = "Não foi possível cadastrar a música. Verifique os campos e o formato.";

			if (status === 401) {
				detalheErro = "Não autorizado (401). Faça login novamente.";
			} else if (status === 403) {
				detalheErro = "Acesso negado (403). O token atual não possui papel Admin.";
			} else if (typeof dadosErro === "string" && dadosErro.trim()) {
				detalheErro = dadosErro;
			} else if (dadosErro?.errors) {
				detalheErro = Object.entries(dadosErro.errors)
					.map(([campo, msgs]) => `${campo}: ${(msgs as string[]).join(", ")}`)
					.join(" | ");
			} else if (dadosErro?.detail || dadosErro?.title) {
				detalheErro = dadosErro.detail || dadosErro.title;
			}

			setMensagem({
				tipo: "erro",
				texto: detalheErro,
			});
		} finally {
			setSalvando(false);
		}
	}

	if (!isAdmin) {
		return (
			<div className="cadastro-musica-page">
				<aside className="cadastro-esquerda">
					<div className="box-foto-musica">
						<div className="foto-musica-placeholder">
							<i className="fa-solid fa-lock" aria-hidden="true"></i>
							<span>Acesso Restrito</span>
						</div>
					</div>
				</aside>

				<main className="cadastro-direita">
					<nav className="botoes-navegacao" aria-label="Navegação principal">
						<button type="button" aria-label="Início" onClick={() => navigate("/home")}>
							<i className="fa-solid fa-home" aria-hidden="true"></i>
						</button>
						<button type="button" aria-label="Buscar" onClick={() => navigate("/pesquisa")}>
							<i className="fa-solid fa-search" aria-hidden="true"></i>
						</button>
						<button type="button" aria-label="Músicas" onClick={() => navigate("/home")}>
							<i className="fa-solid fa-headphones" aria-hidden="true"></i>
						</button>
						<button type="button" aria-label="Perfil" onClick={() => navigate("/login")}>
							<i className="fa-solid fa-person" aria-hidden="true"></i>
						</button>
					</nav>

					<div className="container-formulario">
						<h1 className="titulo-cadastro">ACESSO NEGADO</h1>
						<p className="msg-erro">
							Apenas usuários <strong>Admin</strong> podem acessar o cadastro de músicas.
						</p>
						<button
							type="button"
							className="btn-salvar"
							onClick={() => navigate(usuario ? "/home" : "/login")}
						>
							{usuario ? "Voltar para o Início" : "Fazer Login"}
						</button>
					</div>
				</main>
			</div>
		);
	}

	return (
		<div className="cadastro-musica-page">
			{/* Player oculto para tocar ao passar o mouse */}
			<audio ref={audioHoverRef} preload="none" />

			<aside className="cadastro-esquerda">
				<div className="box-foto-musica">
					{previewCapa ? (
						<img src={previewCapa} alt={nome || "Capa da música"} className="foto-musica-preview" />
					) : (
						<div className="foto-musica-placeholder">
							<i className="fa-solid fa-music" aria-hidden="true"></i>
							<span>Capa da Música</span>
						</div>
					)}
				</div>

				<label className="btn-escolher-foto" htmlFor="arquivo-capa">
					<i className="fa-solid fa-image" aria-hidden="true"></i>
					Escolher Foto
				</label>
				<input
					id="arquivo-capa"
					type="file"
					accept="image/*"
					onChange={handleArquivoCapaChange}
					hidden
				/>
			</aside>

			<main className="cadastro-direita">
				<nav className="botoes-navegacao" aria-label="Navegação principal">
					<button type="button" aria-label="Início" onClick={() => navigate("/home")}>
						<i className="fa-solid fa-home" aria-hidden="true"></i>
					</button>
					<button type="button" aria-label="Buscar" onClick={() => navigate("/pesquisa")}>
						<i className="fa-solid fa-search" aria-hidden="true"></i>
					</button>
					<button type="button" aria-label="Músicas" onClick={() => navigate("/home")}>
						<i className="fa-solid fa-headphones" aria-hidden="true"></i>
					</button>
					<button type="button" aria-label="Perfil" onClick={() => navigate("/login")}>
						<i className="fa-solid fa-person" aria-hidden="true"></i>
					</button>
				</nav>

				<div className="container-formulario">
					<h1 className="titulo-cadastro">CADASTRAR MÚSICA</h1>

					<form className="form-musica" onSubmit={handleSubmit}>
						<div className="linha-dupla">
							<div className="campo-form">
								<label htmlFor="nome">Nome</label>
								<input
									id="nome"
									name="nome"
									type="text"
									value={nome}
									onChange={(e) => setNome(e.target.value)}
									required
								/>
							</div>

							<div className="campo-form">
								<label htmlFor="duracao">Duração (segundos)</label>
								<input
									id="duracao"
									name="duracao"
									type="number"
									min={1}
									placeholder="Ex: 225"
									value={duracao}
									onChange={(e) => setDuracao(e.target.value)}
									required
								/>
							</div>
						</div>

						<div className="linha-dupla">
							{/* Artista mascarado pelo nome, enviando idArtista */}
							<div className="campo-form">
								<label htmlFor="idArtista">Artista</label>
								<select
									id="idArtista"
									name="idArtista"
									value={idArtista}
									onChange={(e) => setIdArtista(e.target.value)}
									required
								>
									<option value="">Selecione um artista</option>
									{artistas.map((a) => (
										<option key={a.idArtista} value={String(a.idArtista)}>
											{a.nome}
										</option>
									))}
								</select>
							</div>

							<div className="campo-form">
								<label htmlFor="idGenero">Gênero</label>
								<select
									id="idGenero"
									name="idGenero"
									value={idGenero}
									onChange={(e) => setIdGenero(e.target.value)}
									required
								>
									<option value="">Selecione um gênero</option>
									{generos.map((g) => (
										<option key={g.idGenero} value={String(g.idGenero)}>
											{g.nome}
										</option>
									))}
								</select>
							</div>
						</div>

						<div className="linha-dupla">
							<div className="campo-form">
								<label htmlFor="dataLancamento">Data de Lançamento</label>
								<input
									id="dataLancamento"
									name="dataLancamento"
									type="date"
									value={dataLancamento}
									onChange={(e) => setDataLancamento(e.target.value)}
									required
								/>
							</div>

							<div className="campo-form">
								<label htmlFor="idAlbum">ID Álbum (GUID - opcional)</label>
								<input
									id="idAlbum"
									name="idAlbum"
									type="text"
									value={idAlbum}
									onChange={(e) => setIdAlbum(e.target.value)}
								/>
							</div>
						</div>

						<div className="linha-dupla">
							<div className="campo-form">
								<label htmlFor="imagemCapa">Imagem da Capa (URL / Caminho)</label>
								<input
									id="imagemCapa"
									name="imagemCapa"
									type="text"
									value={imagemCapa}
									onChange={handleImagemCapaChange}
								/>
							</div>

							{/* Busca do iTunes ocupando o lugar do Link da Música */}
							<div className="campo-form">
								<label htmlFor="busca-itunes">Link da Música (Buscar no iTunes)</label>
								<div className="linha-busca-itunes">
									<input
										id="busca-itunes"
										type="text"
										placeholder="Buscar música ou artista..."
										value={termoBusca}
										onChange={(e) => setTermoBusca(e.target.value)}
										onKeyDown={(e) => {
											if (e.key === "Enter") {
												e.preventDefault();
												handleBuscarItunes();
											}
										}}
									/>
									<button
										type="button"
										className="btn-buscar-itunes"
										onClick={handleBuscarItunes}
										disabled={buscandoItunes}
									>
										{buscandoItunes ? "..." : <i className="fa-solid fa-search" aria-hidden="true"></i>}
									</button>
								</div>
								{musicaItunesSelecionada && (
									<span className="link-selecionado-info">
										Selecionado: <strong>{musicaItunesSelecionada.trackName}</strong> —{" "}
										{musicaItunesSelecionada.artistName}
									</span>
								)}
							</div>
						</div>

						{erroItunes && <p className="msg-erro">{erroItunes}</p>}

						{/* Lista de resultados: passar o mouse toca, clicar popula e substitui os dados */}
						{resultadosItunes.length > 0 && (
							<div className="lista-resultados-itunes" onMouseLeave={pausarPreviewHover}>
								<span className="dica-hover-itunes">
									Passe o mouse para ouvir a prévia e clique para popular os dados:
								</span>
								<ul>
									{resultadosItunes.map((track) => {
										const selecionada = musicaItunesSelecionada?.trackId === track.trackId;
										const tocandoAgora = faixaTocandoHover === track.trackId;

										return (
											<li
												key={track.trackId}
												className={`item-itunes ${selecionada ? "selecionada" : ""} ${tocandoAgora ? "tocando" : ""
													}`}
												onMouseEnter={() => tocarPreviewHover(track)}
												onMouseLeave={pausarPreviewHover}
												onClick={() => handleSelecionarFaixaItunes(track)}
											>
												<img src={track.artworkUrl100} alt={track.trackName} />
												<div className="item-itunes-info">
													<span className="item-itunes-titulo">{track.trackName}</span>
													<span className="item-itunes-artista">
														{track.artistName} • {track.collectionName}
													</span>
												</div>
												<span className="item-itunes-status">
													{tocandoAgora ? (
														<i className="fa-solid fa-volume-high" aria-hidden="true"></i>
													) : selecionada ? (
														<i className="fa-solid fa-check" aria-hidden="true"></i>
													) : (
														<i className="fa-solid fa-play" aria-hidden="true"></i>
													)}
												</span>
											</li>
										);
									})}
								</ul>
							</div>
						)}

						<div className="campo-form">
							<label htmlFor="letra">
								Letra {buscandoLetra ? "(buscando letra...)" : ""}
							</label>
							<textarea
								id="letra"
								name="letra"
								rows={4}
								placeholder={buscandoLetra ? "Buscando letra..." : "Letra da música..."}
								value={letra}
								onChange={(e) => setLetra(e.target.value)}
							/>
						</div>

						{mensagem && (
							<p
								role="alert"
								className={mensagem.tipo === "sucesso" ? "msg-sucesso" : "msg-erro"}
							>
								{mensagem.texto}
							</p>
						)}

						<button type="submit" className="btn-salvar" disabled={salvando}>
							{salvando ? "Salvando..." : "Cadastrar Música"}
						</button>
					</form>
				</div>
			</main>
		</div>
	);
}