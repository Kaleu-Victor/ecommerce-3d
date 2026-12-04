import {
  formatarPedidoParaView,
  obterPedidosLocais,
  salvarPedidosLocais,
} from '../models/PedidoModel';

const API_BASE_URL = 'http://localhost:8080/api/pedidos';
const FRETE_FIXO = 15.0;

const requisitarApi = async (url, opcoes = {}) => {
  const controlador = new AbortController();
  const timer = setTimeout(() => controlador.abort(), 3000);

  try {
    return await fetch(url, {
      ...opcoes,
      signal: controlador.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(opcoes.headers || {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Busca um pedido específico pelo ID via GET /api/pedidos/{id}.
 * Possui fallback inteligente para os pedidos mockados/locais caso o backend esteja offline.
 */
export const buscarPedidoPorId = async (id) => {
  try {
    const resposta = await requisitarApi(`${API_BASE_URL}/${id}`);
    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }
    const pedidoApi = await resposta.json();
    return {
      pedido: formatarPedidoParaView(pedidoApi),
      origem: 'api',
    };
  } catch {
    const locais = obterPedidosLocais();
    const encontrado = locais.find((p) => Number(p.id) === Number(id));
    return {
      pedido: encontrado ? formatarPedidoParaView(encontrado) : null,
      origem: 'mock',
    };
  }
};

/**
 * Lista todos os pedidos cadastrados (GET /api/pedidos) com fallback local.
 */
export const buscarTodosPedidos = async () => {
  try {
    const resposta = await requisitarApi(API_BASE_URL);
    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }
    const lista = await resposta.json();
    return {
      pedidos: lista.map(formatarPedidoParaView),
      origem: 'api',
    };
  } catch {
    return {
      pedidos: obterPedidosLocais().map(formatarPedidoParaView),
      origem: 'mock',
    };
  }
};

/**
 * Envia o pedido vindo do carrinho para o backend via POST /api/pedidos.
 * Caso o servidor não responda, grava o pedido localmente no navegador para não quebrar o fluxo.
 */
export const criarPedido = async ({ nomeCliente, emailCliente, itensCarrinho }) => {
  const itensPayload = itensCarrinho.map((item) => ({
    produtoId: Number(item.id),
    nomeProduto: item.nome,
    quantidade: Number(item.quantidade),
    precoUnitario: Number(item.preco),
  }));

  const payload = {
    nomeCliente: nomeCliente || 'Cliente 3DStore',
    emailCliente: emailCliente || 'cliente@loja3d.com',
    itens: itensPayload,
  };

  try {
    const resposta = await requisitarApi(API_BASE_URL, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    const pedidoCriado = await resposta.json();
    return {
      sucesso: true,
      origem: 'api',
      pedido: formatarPedidoParaView(pedidoCriado),
    };
  } catch {
    // Fallback local: gera um novo pedido completo em localStorage
    const locais = obterPedidosLocais();
    const proximoId =
      locais.reduce((maior, p) => Math.max(maior, Number(p.id) || 0), 0) + 1;

    const subtotal = itensPayload.reduce(
      (acc, item) => acc + item.precoUnitario * item.quantidade,
      0
    );

    const novoPedidoLocal = {
      id: proximoId,
      nomeCliente: payload.nomeCliente,
      emailCliente: payload.emailCliente,
      dataPedido: new Date().toISOString(),
      status: 'CONFIRMADO',
      valorTotal: Number((subtotal + FRETE_FIXO).toFixed(2)),
      itens: itensPayload,
    };

    salvarPedidosLocais([novoPedidoLocal, ...locais]);

    return {
      sucesso: true,
      origem: 'mock',
      pedido: formatarPedidoParaView(novoPedidoLocal),
    };
  }
};

/**
 * Atualiza o status do pedido na fila de produção 3D (PATCH /api/pedidos/{id}/status).
 */
export const atualizarStatusPedido = async (id, novoStatus) => {
  try {
    const resposta = await requisitarApi(`${API_BASE_URL}/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: novoStatus }),
    });

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    const atualizado = await resposta.json();
    return {
      sucesso: true,
      origem: 'api',
      pedido: formatarPedidoParaView(atualizado),
    };
  } catch {
    const locais = obterPedidosLocais();
    const indice = locais.findIndex((p) => Number(p.id) === Number(id));
    if (indice === -1) {
      return { sucesso: false, mensagem: 'Pedido não encontrado.' };
    }

    locais[indice] = {
      ...locais[indice],
      status: novoStatus,
    };
    salvarPedidosLocais(locais);

    return {
      sucesso: true,
      origem: 'mock',
      pedido: formatarPedidoParaView(locais[indice]),
    };
  }
};
