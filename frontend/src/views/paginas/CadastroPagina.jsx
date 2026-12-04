import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cadastrarUsuario } from '../../controllers/usuarioController';
import './CadastroPagina.css';

const CadastroPagina = () => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [endereco, setEndereco] = useState('');
  const [telefone, setTelefone] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const navigate = useNavigate();

  const realizarCadastro = async (e) => {
    e.preventDefault();
    setErro('');

    if (
      !nome ||
      !email ||
      !senha ||
      !confirmarSenha ||
      !endereco ||
      !telefone
    ) {
      setErro('Preencha todos os campos.');
      return;
    }

    if (senha.length < 6) {
      setErro('A senha deve possuir pelo menos 6 caracteres.');
      return;
    }

    if (senha !== confirmarSenha) {
      setErro('As senhas não são iguais.');
      return;
    }

    setEnviando(true);
    const resultado = await cadastrarUsuario({
      nome,
      email,
      senha,
      endereco,
      telefone,
    });
    setEnviando(false);

    if (!resultado.sucesso) {
      setErro(resultado.mensagem || 'Não foi possível concluir o cadastro.');
      return;
    }

    navigate('/login');
  };

  return (
    <div className="pagina-cadastro">
      <div className="card-cadastro">
        <div className="cabecalho-cadastro">
          <h1>
            <span>3D</span>Store
          </h1>
          <h2>Criar conta</h2>
          <p>Cadastre-se para realizar pedidos e acompanhar impressões 3D</p>
        </div>

        {erro && <div className="mensagem-erro-cadastro">{erro}</div>}

        <form onSubmit={realizarCadastro}>
          <div className="campo-cadastro">
            <label htmlFor="nome">Nome completo</label>
            <input
              id="nome"
              type="text"
              placeholder="Digite seu nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="campo-cadastro">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="campo-cadastro">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              placeholder="Mínimo de 6 caracteres"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>

          <div className="campo-cadastro">
            <label htmlFor="confirmarSenha">Confirmar senha</label>
            <input
              id="confirmarSenha"
              type="password"
              placeholder="Digite a senha novamente"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
            />
          </div>

          <div className="campo-cadastro">
            <label htmlFor="endereco">Endereço</label>
            <input
              id="endereco"
              type="text"
              placeholder="Rua, número e bairro"
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
            />
          </div>

          <div className="campo-cadastro">
            <label htmlFor="telefone">Telefone</label>
            <input
              id="telefone"
              type="tel"
              placeholder="(00) 00000-0000"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
            />
          </div>

          <div className="acoes-cadastro">
            <Link to="/login" className="botao-voltar">
              Voltar
            </Link>

            <button
              type="submit"
              className="botao-cadastro"
              disabled={enviando}
            >
              {enviando ? 'Cadastrando...' : 'Criar conta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CadastroPagina;
