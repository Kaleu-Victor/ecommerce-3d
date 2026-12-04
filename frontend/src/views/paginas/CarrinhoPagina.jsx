import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  buscarItensCarrinho,
  removerItem,
  alterarQuantidade,
  obterSubtotal,
  limparCarrinho,
} from '../../controllers/carrinhoController';
import { criarPedido } from '../../controllers/pedidoController';
import { buscarUsuario } from '../../controllers/usuarioController';
import './CarrinhoPagina.css';

const CarrinhoPagina = () => {
  const [itens, setItens] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState('');
  const navigate = useNavigate();
  const freteFixo = 15.0;

  const atualizarTela = () => {
    setItens([...buscarItensCarrinho()]);
    setSubtotal(obterSubtotal());
  };

  useEffect(() => {
    atualizarTela();
  }, []);

  const aoRemover = (id) => {
    removerItem(id);
    atualizarTela();
  };

  const mudarQuantidade = (id, novaQtd) => {
    if (novaQtd >= 1) {
      alterarQuantidade(id, novaQtd);
      atualizarTela();
    }
  };

  /**
   * Envia o pedido real via POST /api/pedidos (com fallback automático offline),
   * esvazia o carrinho e redireciona para o acompanhamento do pedido recém-criado.
   */
  const finalizarPedido = async () => {
    setErroEnvio('');
    setEnviando(true);

    try {
      const usuarioAtual = buscarUsuario();
      const resultado = await criarPedido({
        nomeCliente: usuarioAtual?.nome || 'Cliente Visitante',
        emailCliente: usuarioAtual?.email || 'visitante@loja3d.com',
        itensCarrinho: itens,
      });

      if (resultado.sucesso && resultado.pedido?.id) {
        limparCarrinho();
        navigate(`/pedido/${resultado.pedido.id}`);
      } else {
        setErroEnvio('Não foi possível registrar seu pedido. Tente novamente.');
      }
    } catch {
      setErroEnvio('Erro inesperado ao finalizar pedido.');
    } finally {
      setEnviando(false);
    }
  };

  if (itens.length === 0) {
    return (
      <div className="carrinho-vazio">
        <div className="carrinho-vazio-icone" aria-hidden="true">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
        </div>
        <h2>Seu carrinho está vazio</h2>
        <p>Explore o catálogo e adicione peças impressas em 3D ao seu pedido.</p>
        <Link to="/" className="btn-voltar-home">
          Explorar Catálogo
        </Link>
      </div>
    );
  }

  const valorTotal = subtotal + freteFixo;
  const totalPecas = itens.reduce((acc, item) => acc + item.quantidade, 0);

  return (
    <div className="pagina-carrinho">
      <header className="cabecalho-carrinho">
        <h2>Meu Carrinho</h2>
        <span>
          {totalPecas} {totalPecas === 1 ? 'item selecionado' : 'itens selecionados'}
        </span>
      </header>

      <div className="carrinho-container">
        <div className="lista-itens">
          {itens.map((item) => (
            <div key={item.id} className="item-carrinho">
              <img
                src={item.imagemUrl || item.imagem}
                alt={item.nome}
                className="item-img"
              />
              <div className="item-info">
                <h4>{item.nome}</h4>
                <div className="item-badges">
                  <span className="badge-material">{item.material}</span>
                  <span className="item-preco-unitario">
                    R$ {Number(item.preco).toFixed(2).replace('.', ',')} / un
                  </span>
                </div>
              </div>
              <div className="item-acoes">
                <div className="controle-qtd">
                  <button
                    type="button"
                    aria-label="Diminuir quantidade"
                    onClick={() => mudarQuantidade(item.id, item.quantidade - 1)}
                  >
                    −
                  </button>
                  <span>{item.quantidade}</span>
                  <button
                    type="button"
                    aria-label="Aumentar quantidade"
                    onClick={() => mudarQuantidade(item.id, item.quantidade + 1)}
                  >
                    +
                  </button>
                </div>
                <div className="item-preco">
                  R$ {(item.preco * item.quantidade).toFixed(2).replace('.', ',')}
                </div>
                <button
                  type="button"
                  onClick={() => aoRemover(item.id)}
                  className="btn-remover"
                >
                  Remover
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="resumo-carrinho">
          <h3>Resumo do Pedido</h3>
          <div className="linha-resumo">
            <span>Subtotal</span>
            <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
          </div>
          <div className="linha-resumo">
            <span>Frete Fixo</span>
            <span>R$ {freteFixo.toFixed(2).replace('.', ',')}</span>
          </div>
          <hr />
          <div className="linha-resumo total">
            <span>Total</span>
            <span>R$ {valorTotal.toFixed(2).replace('.', ',')}</span>
          </div>

          {erroEnvio && <p className="erro-carrinho">{erroEnvio}</p>}

          <button
            type="button"
            onClick={finalizarPedido}
            className="btn-finalizar"
            disabled={enviando}
          >
            {enviando ? 'Enviando pedido...' : 'Finalizar Pedido'}
          </button>
          <Link to="/" className="btn-continuar">
            Continuar Comprando
          </Link>
        </aside>
      </div>
    </div>
  );
};

export default CarrinhoPagina;
