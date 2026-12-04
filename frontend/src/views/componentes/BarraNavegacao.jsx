import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { obterQuantidadeTotal } from '../../controllers/carrinhoController';
import {
  buscarUsuario,
  encerrarSessao,
} from '../../controllers/usuarioController';
import './BarraNavegacao.css';

const BarraNavegacao = () => {
  const [qtdCarrinho, setQtdCarrinho] = useState(obterQuantidadeTotal());
  const [usuario, setUsuario] = useState(() => buscarUsuario());
  const [termoBusca, setTermoBusca] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const atualizarCarrinho = () => setQtdCarrinho(obterQuantidadeTotal());
    const atualizarUsuario = () => setUsuario(buscarUsuario());

    window.addEventListener('carrinhoAtualizado', atualizarCarrinho);
    window.addEventListener('usuarioAtualizado', atualizarUsuario);

    return () => {
      window.removeEventListener('carrinhoAtualizado', atualizarCarrinho);
      window.removeEventListener('usuarioAtualizado', atualizarUsuario);
    };
  }, []);

  const realizarBusca = (e) => {
    e.preventDefault();
    if (termoBusca.trim() !== '') {
      navigate(`/?busca=${encodeURIComponent(termoBusca.trim())}`);
    } else {
      navigate('/');
    }
  };

  const aoSair = () => {
    encerrarSessao();
    navigate('/');
  };

  // Controle de acesso: o botão de Painel Admin só aparece para usuários logados com perfil ADMIN
  const estaLogado = Boolean(usuario);
  const ehAdmin = Boolean(usuario && usuario.perfil === 'ADMIN');
  const primeiroNome = usuario?.nome ? usuario.nome.trim().split(/\s+/)[0] : '';

  const rotaAtiva = (caminho) => (location.pathname === caminho ? 'ativo' : '');
  const rotaAdminAtiva =
    location.pathname.startsWith('/admin') ||
    location.pathname === '/cadastro-produto'
      ? 'ativo'
      : '';

  return (
    <header className="barra-navegacao">
      <div className="barra-navegacao-interna">
        <div className="logo-container">
          <Link to="/" className="logo-texto">
            <span className="logo-icone">3D</span>
            <span className="destaque">
              3D<span className="logo-sub">Store</span>
            </span>
          </Link>
        </div>

        <form className="busca-container" onSubmit={realizarBusca}>
          <input
            type="text"
            className="input-busca"
            placeholder="Buscar peças, filamento (PLA, PETG, Resina)..."
            value={termoBusca}
            onChange={(e) => setTermoBusca(e.target.value)}
            aria-label="Buscar produtos"
          />
          <button type="submit" className="btn-busca" aria-label="Pesquisar">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </form>

        <ul className="links-navegacao">
          <li>
            <Link to="/" className={rotaAtiva('/')}>
              Catálogo
            </Link>
          </li>
          <li>
            <Link
              to="/carrinho"
              className={`link-carrinho ${rotaAtiva('/carrinho')}`}
            >
              Carrinho
              <span className={`badge ${qtdCarrinho > 0 ? 'com-itens' : ''}`}>
                {qtdCarrinho}
              </span>
            </Link>
          </li>
          <li>
            <Link
              to="/pedido/1"
              className={location.pathname.startsWith('/pedido') ? 'ativo' : ''}
            >
              Pedidos
            </Link>
          </li>

          {ehAdmin && (
            <li>
              <Link
                to="/admin/produtos/novo"
                className={`link-admin ${rotaAdminAtiva}`}
              >
                Painel Admin
              </Link>
            </li>
          )}

          {estaLogado ? (
            <>
              <li>
                <Link to="/perfil" className={`link-usuario ${rotaAtiva('/perfil')}`}>
                  <span>{primeiroNome}</span>
                  <span className={`tag-perfil ${ehAdmin ? 'admin' : 'cliente'}`}>
                    {ehAdmin ? 'Admin' : 'Cliente'}
                  </span>
                </Link>
              </li>
              <li>
                <button type="button" onClick={aoSair} className="btn-sair">
                  Sair
                </button>
              </li>
            </>
          ) : (
            <li>
              <Link to="/login" className="btn-entrar">
                Entrar
              </Link>
            </li>
          )}
        </ul>
      </div>
    </header>
  );
};

export default BarraNavegacao;
