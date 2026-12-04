import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import CartaoProduto from '../componentes/CartaoProduto';
import { buscarProdutos } from '../../controllers/produtoController';
import './PaginaInicial.css';

const MATERIAIS = ['Todos', 'PLA', 'PETG', 'Resina'];

const PaginaInicial = () => {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [origemDados, setOrigemDados] = useState('mock');
  const [materialSelecionado, setMaterialSelecionado] = useState('Todos');
  const [searchParams] = useSearchParams();
  const termoBusca = searchParams.get('busca') || '';

  useEffect(() => {
    let ativo = true;

    const carregarCatalogo = async () => {
      setCarregando(true);
      const { dados, origem } = await buscarProdutos(termoBusca);
      if (ativo) {
        setProdutos(dados);
        setOrigemDados(origem);
        setCarregando(false);
      }
    };

    carregarCatalogo();

    return () => {
      ativo = false;
    };
  }, [termoBusca]);

  const produtosFiltrados =
    materialSelecionado === 'Todos'
      ? produtos
      : produtos.filter(
          (p) =>
            (p.material || '').toLowerCase() === materialSelecionado.toLowerCase()
        );

  return (
    <div className="pagina-inicial">
      <header className="cabecalho-destaque">
        <div className="cabecalho-texto">
          <span className="cabecalho-etiqueta">
            <span className="cabecalho-etiqueta-ponto" />
            Manufatura Aditiva Sob Demanda
          </span>
          <h1>Catálogo de Impressão 3D</h1>
          <p>
            Peças técnicas, organizadores modulares e miniaturas produzidas em PLA,
            PETG e resina de alta resolução com acompanhamento em tempo real.
          </p>
        </div>

        <div className="cabecalho-metricas">
          <div className="metrica-item">
            <strong>{produtos.length}</strong>
            <span>Modelos ativos</span>
          </div>
          <div className="metrica-item">
            <strong>0.12mm</strong>
            <span>Precisão de camada</span>
          </div>
        </div>
      </header>

      <section className="barra-filtros-catalogo" aria-label="Filtros do catálogo">
        <div className="filtros-materiais">
          {MATERIAIS.map((material) => (
            <button
              key={material}
              type="button"
              className={`btn-filtro-material ${
                materialSelecionado === material ? 'ativo' : ''
              }`}
              onClick={() => setMaterialSelecionado(material)}
            >
              {material}
            </button>
          ))}
        </div>

        <div className="catalogo-status">
          <span>
            {produtosFiltrados.length}{' '}
            {produtosFiltrados.length === 1 ? 'produto' : 'produtos'}
            {termoBusca ? ` para "${termoBusca}"` : ''}
          </span>
          <span className={`badge-origem-dados ${origemDados === 'api' ? 'api' : ''}`}>
            {origemDados === 'api' ? 'API Conectada' : 'Modo Local'}
          </span>
        </div>
      </section>

      <div className="grid-produtos">
        {carregando ? (
          <div className="estado-catalogo">Carregando catálogo de peças 3D...</div>
        ) : produtosFiltrados.length > 0 ? (
          produtosFiltrados.map((produto) => (
            <CartaoProduto key={produto.id} produto={produto} />
          ))
        ) : (
          <div className="estado-catalogo">
            <p className="nenhum-produto">
              Nenhum produto encontrado
              {termoBusca ? ` para "${termoBusca}"` : ''}
              {materialSelecionado !== 'Todos'
                ? ` no filamento ${materialSelecionado}`
                : ''}
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaginaInicial;
