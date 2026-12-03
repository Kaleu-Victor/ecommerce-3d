// Modelo de Produtos (fallback local caso o backend Spring Boot não esteja em execução)
const CHAVE_PRODUTOS_MOCK = '3dstore_produtos_mock';

export const produtosMock = [
  {
    id: 1,
    nome: 'Suporte para Notebook Ergonômico',
    material: 'PETG',
    tempoImpressao: '4h 30m',
    preco: 45.9,
    imagem:
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80',
    imagemUrl:
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80',
    descricao:
      'Estrutura modular em PETG de alta rigidez com canal de ventilação passiva e ângulo ergonômico de 15°.',
    categoria: 'Organização',
    estoque: 10,
    status: 'Disponível',
    peso: 185,
    altura: 9.5,
    largura: 24,
    profundidade: 22,
    minutosAcabamento: 15,
    personalizado: false,
  },
  {
    id: 2,
    nome: 'Vaso Decorativo Geométrico',
    material: 'PLA',
    tempoImpressao: '2h 15m',
    preco: 29.9,
    imagem:
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    imagemUrl:
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    descricao:
      'Peça arquitetônica com geometria facetada impressa em camadas ultrafinas de 0.12mm em PLA fosco.',
    categoria: 'Decoração',
    estoque: 15,
    status: 'Disponível',
    peso: 95,
    altura: 14,
    largura: 11,
    profundidade: 11,
    minutosAcabamento: 10,
    personalizado: false,
  },
  {
    id: 3,
    nome: 'Action Figure — Guerreiro de Precisão',
    material: 'Resina',
    tempoImpressao: '8h 00m',
    preco: 120.0,
    imagem:
      'https://images.unsplash.com/photo-1608889175123-8ee362201f81?auto=format&fit=crop&w=800&q=80',
    imagemUrl:
      'https://images.unsplash.com/photo-1608889175123-8ee362201f81?auto=format&fit=crop&w=800&q=80',
    descricao:
      'Miniatura colecionável em resina fotopolímero 8K curada em UV, com riqueza extrema de detalhes.',
    categoria: 'Personagens e colecionáveis',
    estoque: 5,
    status: 'Disponível',
    peso: 140,
    altura: 18,
    largura: 9,
    profundidade: 9,
    minutosAcabamento: 40,
    personalizado: true,
  },
  {
    id: 4,
    nome: 'Dock Organizador Modular de Mesa',
    material: 'PETG',
    tempoImpressao: '3h 45m',
    preco: 64.9,
    imagem:
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    imagemUrl:
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    descricao:
      'Estação compacta para cabos USB-C, cartões SD, canetas e acessórios, projetada para setups minimalistas.',
    categoria: 'Organização',
    estoque: 8,
    status: 'Disponível',
    peso: 160,
    altura: 6,
    largura: 20,
    profundidade: 12,
    minutosAcabamento: 15,
    personalizado: false,
  },
];

// Normaliza o objeto vindo do backend (imagemUrl) ou do mock (imagem)
export const normalizarProduto = (produto) => ({
  ...produto,
  preco: Number(produto.preco) || 0,
  imagem: produto.imagemUrl || produto.imagem || '',
  imagemUrl: produto.imagemUrl || produto.imagem || '',
  status: produto.status || 'Disponível',
  categoria: produto.categoria || 'Impressão 3D',
  estoque: produto.estoque ?? 10,
});

export const obterProdutosLocais = () => {
  try {
    const salvos = localStorage.getItem(CHAVE_PRODUTOS_MOCK);
    if (salvos) {
      const lista = JSON.parse(salvos);
      if (Array.isArray(lista) && lista.length > 0) {
        return lista.map(normalizarProduto);
      }
    }
  } catch {
    // Em caso de erro no localStorage, retorna os produtos padrão
  }
  return produtosMock.map(normalizarProduto);
};

export const salvarProdutosLocais = (produtos) => {
  try {
    localStorage.setItem(CHAVE_PRODUTOS_MOCK, JSON.stringify(produtos));
  } catch {
    // Ignora caso o armazenamento local esteja indisponível
  }
};
