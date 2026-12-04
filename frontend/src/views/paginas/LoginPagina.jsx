import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { autenticarUsuario } from '../../controllers/usuarioController';
import './LoginPagina.css';

const LoginPagina = () => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();

  const realizarLogin = async (e) => {
    e.preventDefault();
    setErro('');

    if (!email || !senha) {
      setErro('Preencha todos os campos.');
      return;
    }

    setCarregando(true);
    const resultado = await autenticarUsuario({ email, senha });
    setCarregando(false);

    if (!resultado.sucesso) {
      setErro(resultado.mensagem || 'Não foi possível entrar.');
      return;
    }

    navigate('/');
  };

  return (
    <div className="pagina-login">
      <div className="card-login">
        <div className="cabecalho-login">
          <h1>
            <span>3D</span>Store
          </h1>
          <h2>Entrar na conta</h2>
          <p>Acesse seus pedidos e acompanhe a produção em tempo real</p>
        </div>

        {erro && <div className="mensagem-erro">{erro}</div>}

        <form onSubmit={realizarLogin}>
          <div className="campo-login">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="campo-login">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>

          <button type="submit" className="botao-login" disabled={carregando}>
            {carregando ? 'Autenticando...' : 'Entrar'}
          </button>
        </form>

        <div className="dica-acesso-admin">
          <div>
            <strong>Admin:</strong> admin@loja3d.com / 123456
          </div>
          <div>
            <strong>Cliente:</strong> cliente@loja3d.com / 123456
          </div>
        </div>

        <div className="rodape-login">
          <p>Ainda não possui uma conta?</p>
          <Link to="/cadastro">Criar uma conta</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPagina;
