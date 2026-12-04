import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adicionarItem } from '../../controllers/carrinhoController';
import './CartaoProduto.css';

const CartaoProduto = ({ produto }) => {
  const navigate = useNavigate();
  const [erroImagem, setErroImagem] = useState(false);

  const urlImagem = produto.imagemUrl || produto.imagem;

  const aoClicarComprar = () => {
    adicionarItem({
      ...produto,
      imagem: urlImagem,
    });
    navigate('/carrinho');
  };

  return (
    <article className="cartao-produto">
      <div className="produto-midia">
        {urlImagem && !erroImagem ? (
          <img
            src={urlImagem}
            alt={produto.nome}
            className="produto-imagem"
            onError={() => setErroImagem(true)}
          />
        ) : (
          <div className="produto-imagem-fallback">3D</div>
        )}
      </div>

      <div className="produto-conteudo">
        <div className="produto-detalhes">
          <span className="detalhe-badge detalhe-badge-material">
            {produto.material}
          </span>
          <span className="detalhe-badge detalhe-badge-tempo">
            Impressão: {produto.tempoImpressao}
          </span>
        </div>

        <h3 className="produto-titulo">{produto.nome}</h3>
        <p className="produto-descricao">{produto.descricao}</p>

        <div className="produto-rodape">
          <div className="produto-preco-bloco">
            <span className="produto-preco-rotulo">A partir de</span>
            <span className="produto-preco">
              R$ {Number(produto.preco).toFixed(2).replace('.', ',')}
            </span>
          </div>

          <button onClick={aoClicarComprar} className="btn-comprar">
            Comprar
          </button>
        </div>
      </div>
    </article>
  );
};

export default CartaoProduto;
