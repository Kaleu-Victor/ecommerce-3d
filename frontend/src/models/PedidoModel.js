// Modelo de Pedidos (fallback local e mapeamento das etapas da fila de produção 3D)
const CHAVE_PEDIDOS_MOCK = '3dstore_pedidos_mock';

export const ETAPAS_PRODUCAO = [
  {
    codigo: 'CONFIRMADO',
    titulo: 'Pedido Confirmado',
    descricao: 'Pagamento aprovado e arquivo fatiado (G-code) validado.',
  },
  {
    codigo: 'NA_FILA',
    titulo: 'Na Fila de Produção',
    descricao: 'Aguardando disponibilidade de mesa aquecida e filamento.',
  },
  {
    codigo: 'EM_IMPRESSAO',
    titulo: 'Em Impressão 3D',
    descricao: 'Peça em fabricação aditiva com monitoramento de camadas.',
  },
  {
    codigo: 'FINALIZADO',
    titulo: 'Finalizado',
    descricao: 'Pós-processamento concluído e pronto para envio/retirada.',
  },
];

export const ORDEM_STATUS = ['CONFIRMADO', 'NA_FILA', 'EM_IMPRESSAO', 'FINALIZADO'];

export const formatarDataPedido = (dataIso) => {
  if (!dataIso) return '';
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return String(dataIso);
  return data.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Converte o formato da API Spring Boot (ou mock) para o formato de exibição da View
export const formatarPedidoParaView = (pedidoBruto) => {
  if (!pedidoBruto) return null;

  const statusAtual = pedidoBruto.status || ORDEM_STATUS[(pedidoBruto.statusId || 1) - 1] || 'CONFIRMADO';
  const indiceAtual = Math.max(0, ORDEM_STATUS.indexOf(statusAtual));
  const dataFormatada = formatarDataPedido(pedidoBruto.dataPedido);

  const itens = Array.isArray(pedidoBruto.itens)
    ? pedidoBruto.itens
    : [
        {
          id: 1,
          produtoId: 1,
          nomeProduto: pedidoBruto.item || 'Peça Impressa em 3D',
          quantidade: 1,
          precoUnitario: Number(pedidoBruto.valorTotal ?? pedidoBruto.valor ?? 0),
        },
      ];

  const resumoItens =
    itens.length === 1
      ? `${itens[0].nomeProduto} (${itens[0].quantidade}x)`
      : `${itens[0].nomeProduto} + ${itens.length - 1} item(ns)`;

  const historico = ETAPAS_PRODUCAO.map((etapa, index) => ({
    codigo: etapa.codigo,
    etapa: etapa.titulo,
    descricao: etapa.descricao,
    concluido: index <= indiceAtual,
    atual: index === indiceAtual,
    data: index === 0 ? dataFormatada : index <= indiceAtual ? 'Concluído' : '',
  }));

  return {
    id: pedidoBruto.id,
    cliente: pedidoBruto.nomeCliente || pedidoBruto.cliente || 'Cliente 3DStore',
    emailCliente: pedidoBruto.emailCliente || 'cliente@loja3d.com',
    dataPedido: dataFormatada,
    status: statusAtual,
    statusIndice: indiceAtual,
    item: resumoItens,
    itens,
    valor: Number(pedidoBruto.valorTotal ?? pedidoBruto.valor ?? 0),
    historico,
  };
};

export const pedidosMock = [
  {
    id: 1,
    nomeCliente: 'Administrador 3DStore',
    emailCliente: 'admin@loja3d.com',
    dataPedido: '2026-10-03T10:00:00',
    status: 'EM_IMPRESSAO',
    valorTotal: 60.9,
    itens: [
      {
        id: 1,
        produtoId: 1,
        nomeProduto: 'Suporte para Notebook Ergonômico',
        quantidade: 1,
        precoUnitario: 45.9,
      },
    ],
  },
  {
    id: 2,
    nomeCliente: 'Maria Souza',
    emailCliente: 'maria@exemplo.com',
    dataPedido: '2026-09-28T14:00:00',
    status: 'FINALIZADO',
    valorTotal: 44.9,
    itens: [
      {
        id: 2,
        produtoId: 2,
        nomeProduto: 'Vaso Decorativo Geométrico',
        quantidade: 1,
        precoUnitario: 29.9,
      },
    ],
  },
  {
    id: 3,
    nomeCliente: 'Carlos Andrade',
    emailCliente: 'carlos@exemplo.com',
    dataPedido: '2026-10-03T12:00:00',
    status: 'NA_FILA',
    valorTotal: 135.0,
    itens: [
      {
        id: 3,
        produtoId: 3,
        nomeProduto: 'Action Figure — Guerreiro de Precisão',
        quantidade: 1,
        precoUnitario: 120.0,
      },
    ],
  },
];

export const obterPedidosLocais = () => {
  try {
    const salvos = localStorage.getItem(CHAVE_PEDIDOS_MOCK);
    if (salvos) {
      const lista = JSON.parse(salvos);
      if (Array.isArray(lista) && lista.length > 0) {
        return lista;
      }
    }
  } catch {
    // Mantém lista mock padrão
  }
  return [...pedidosMock];
};

export const salvarPedidosLocais = (pedidos) => {
  try {
    localStorage.setItem(CHAVE_PEDIDOS_MOCK, JSON.stringify(pedidos));
  } catch {
    // Ignora erro de quota
  }
};
