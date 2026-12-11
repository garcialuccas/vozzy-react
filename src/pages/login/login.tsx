import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { cadastrar } from "../../api/generics";
import type { Usuario } from "../../types/usuario";
import logoVozzy from "../../assets/Logo.png";
import "./login.css";
import HeaderNavigation from "../../components/headerNavigation/headerNavigation";


interface LoginPayload {
    email: string;
    senha: string;
}


interface LoginResposta {
    token: string;
    expiracaoUtc: string;
    usuario: Usuario;
}


export default function Login() {
    const navigate = useNavigate();


    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);


    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setErro("");
        setCarregando(true);


        const dadosLogin: LoginPayload = {
            email: email.trim(),
            senha,
        };


        try {
            const resposta = await cadastrar<LoginResposta>(
                "login",
                dadosLogin as unknown as LoginResposta
            );


            localStorage.setItem("token", resposta.token);
            localStorage.setItem("expiracaoUtc", resposta.expiracaoUtc);
            localStorage.setItem("usuario", JSON.stringify(resposta.usuario));
            console.log(resposta.usuario)


            navigate("/Home");
        } catch (error) {
            console.error("Erro ao realizar login:", error);
            setErro("Email ou senha inválidos.");
        } finally {
            setCarregando(false);
        }

    }


    return (
        <div className="tela-login">

            <main className="container-login">
                <img src={logoVozzy} alt="Logo Vozzy" className="logo-vozzy" />


                <form className="form-login" onSubmit={handleSubmit}>
                    <div className="campo-input">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={carregando}
                            required
                        />
                    </div>


                    <div className="campo-input">
                        <label htmlFor="senha">Senha</label>
                        <input
                            type="password"
                            id="senha"
                            name="senha"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            disabled={carregando}
                            required
                        />
                    </div>


                    {erro && (
                        <p
                            role="alert"
                            style={{ color: "#810100", fontSize: "14px", textAlign: "center" }}
                        >
                            {erro}
                        </p>
                    )}


                    <button type="submit" className="btn-entrar" disabled={carregando}>
                        {carregando ? "Entrando..." : "Entrar"}
                    </button>
                </form>
            </main>
        </div>
    );
}