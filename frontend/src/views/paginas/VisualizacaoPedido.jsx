import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  buscarPedidoPorId,
  atualizarStatusPedido,
} from '../../controllers/pedidoController';
import { buscarUsuario } from '../../controllers/usuarioController';
import { ORDEM_STATUS } from '../../models/PedidoModel';
import './VisualizacaoPedido.css';

const ROTULOS_STATUS = {
  CONFIRMADO: 'Confirmado',
  NA_FILA: 'Na Fila',
  EM_IMPRESSAO: 'Em Impressão 3D',
  FINALIZADO: 'Finalizado',
};

const VisualizacaoPedido = () => {
  const { id } = useParams();
  const [usuario, setUsuario] = useState(() => buscarUsuario());
  const [pedido, setPedido] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);

  const ehAdmin = Boolean(usuario && usuario.perfil === 'ADMIN');

  useEffect(() => {
    const atualizarUsuario = () => setUsuario(buscarUsuario());
    window.addEventListener('usuarioAtualizado', atualizarUsuario);
    return () => {
      window.removeEventListener('usuarioAtualizado', atualizarUsuario);
    };
  }, []);

  useEffect(() => {
    let ativo = true;

    const carregarPedido = async () => {
      setCarregando(true);
      const { pedido: dadosPedido } = await buscarPedidoPorId(id);
      if (ativo) {
        setPedido(dadosPedido);
        setCarregando(false);
      }
    };

    carregarPedido();

    return () => {
      ativo = false;
    };
  }, [id]);

  const avancarEtapa = async () => {
    if (!pedido) return;
    const indiceAtual = ORDEM_STATUS.indexOf(pedido.status);
    if (indiceAtual === -1 || indiceAtual >= ORDEM_STATUS.length - 1) return;

    const proximoStatus = ORDEM_STATUS[indiceAtual + 1];
    setAtualizando(true);

    const resultado = await atualizarStatusPedido(pedido.id, proximoStatus);
    if (resultado.sucesso && resultado.pedido) {
      setPedido(resultado.pedido);
    }

    setAtualizando(false);
  };

  if (carregando) {
    return (
      <div className="pagina-pedido">
        <div className="carregando">Carregando detalhes do pedido #{id}...</div>
      </div>
    );
  }

  if (!pedido) {
    return (
      <div className="pagina-pedido">
        <div className="barra-topo-pedido">
          <Link to="/" className="btn-voltar">
            ← Voltar para o Catálogo
          </Link>
        </div>
        <div className="carregando">
          Pedido #{id} não encontrado. Finalize uma compra no carrinho para gerar
          um novo pedido.
        </div>
      </div>
    );
  }

  const finalizado = pedido.status === 'FINALIZADO';

  return (
    <div className="pagina-pedido">
      <div className="barra-topo-pedido">
        <Link to="/" className="btn-voltar">
          ← Voltar para o Catálogo
        </Link>
      </div>

      <section className="detalhes-pedido">
        <div className="detalhes-pedido-cabecalho">
          <div>
            <h2>Pedido #{pedido.id}</h2>
            <p className="subtitulo-pedido">
              {pedido.dataPedido
                ? `Registrado em ${pedido.dataPedido}`
                : 'Acompanhamento de manufatura aditiva'}
            </p>
          </div>
          <span className={`status-pill-pedido ${finalizado ? 'finalizado' : ''}`}>
            {ROTULOS_STATUS[pedido.status] || pedido.status}
          </span>
        </div>

        <div className="grade-meta-pedido">
          <div className="meta-pedido-item">
            <span>Cliente</span>
            <strong>{pedido.cliente}</strong>
          </div>
          <div className="meta-pedido-item">
            <span>Resumo</span>
            <strong>{pedido.item}</strong>
          </div>
          <div className="meta-pedido-item">
            <span>Valor Total</span>
            <strong>R$ {Number(pedido.valor).toFixed(2).replace('.', ',')}</strong>
          </div>
        </div>

        {pedido.itens && pedido.itens.length > 0 && (
          <div className="itens-pedido-bloco">
            <h4>Itens do Pedido</h4>
            <ul className="itens-pedido-lista">
              {pedido.itens.map((item, idx) => (
                <li key={item.id || idx}>
                  <span>
                    {item.quantidade}× {item.nomeProduto}
                  </span>
                  <strong>
                    R${' '}
                    {(Number(item.precoUnitario) * Number(item.quantidade))
                      .toFixed(2)
                      .replace('.', ',')}
                  </strong>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="linha-tempo-producao">
        <div className="linha-tempo-cabecalho">
          <h3>Fila de Produção 3D</h3>
          {ehAdmin && !finalizado && (
            <button
              type="button"
              className="btn-avancar-status"
              onClick={avancarEtapa}
              disabled={atualizando}
            >
              {atualizando ? 'Atualizando...' : 'Avançar etapa na produção'}
            </button>
          )}
        </div>

        <div className="etapas-container">
          {pedido.historico.map((etapa, index) => (
            <div
              key={etapa.codigo || index}
              className={`etapa ${
                etapa.atual
                  ? 'atual'
                  : etapa.concluido
                  ? 'concluida'
                  : 'pendente'
              }`}
            >
              <div className="marcador">
                {etapa.concluido && !etapa.atual ? '✓' : index + 1}
              </div>
              <div className="conteudo-etapa">
                <div>
                  <h4>{etapa.etapa}</h4>
                  {etapa.descricao && <p>{etapa.descricao}</p>}
                </div>
                {etapa.data && <small>{etapa.data}</small>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default VisualizacaoPedido;
