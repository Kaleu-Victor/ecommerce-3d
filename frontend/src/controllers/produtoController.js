import {
  normalizarProduto,
  obterProdutosLocais,
  salvarProdutosLocais,
} from '../models/ProdutoModel';

const API_BASE_URL = 'http://localhost:8080/api/produtos';

// Utilitário de fetch com timeout curto para acionar o fallback rapidamente caso o backend esteja desligado
const requisitarApi = async (url, opcoes = {}) => {
  const controlador = new AbortController();
  const timer = setTimeout(() => controlador.abort(), 3000);

  try {
    const resposta = await fetch(url, {
      ...opcoes,
      signal: controlador.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(opcoes.headers || {}),
      },
    });
    return resposta;
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Busca todos os produtos na API REST (com filtro opcional de busca).
 * Caso o backend Spring Boot não esteja acessível, retorna automaticamente os dados mockados.
 */
export const buscarProdutos = async (termoBusca = '') => {
  const termo = (termoBusca || '').trim();
  const url = termo
    ? `${API_BASE_URL}?busca=${encodeURIComponent(termo)}`
    : API_BASE_URL;

  try {
    const resposta = await requisitarApi(url);
    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }
    const lista = await resposta.json();
    return {
      dados: lista.map(normalizarProduto),
      origem: 'api',
    };
  } catch {
    // Fallback inteligente para apresentação caso o servidor Java não esteja ativo
    let locais = obterProdutosLocais();
    if (termo) {
      const termoLower = termo.toLowerCase();
      locais = locais.filter(
        (p) =>
          p.nome.toLowerCase().includes(termoLower) ||
          p.descricao.toLowerCase().includes(termoLower) ||
          p.material.toLowerCase().includes(termoLower)
      );
    }
    return {
      dados: locais,
      origem: 'mock',
    };
  }
};

/**
 * Busca um único produto pelo ID na API REST com fallback local.
 */
export const buscarProdutoPorId = async (id) => {
  try {
    const resposta = await requisitarApi(`${API_BASE_URL}/${id}`);
    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }
    const produto = await resposta.json();
    return normalizarProduto(produto);
  } catch {
    const locais = obterProdutosLocais();
    return locais.find((produto) => Number(produto.id) === Number(id)) || null;
  }
};

/**
 * Cadastra um novo produto no backend (POST /api/produtos) ou persiste no fallback local.
 */
export const criarProduto = async (dadosProduto) => {
  const payload = {
    nome: dadosProduto.nome,
    descricao: dadosProduto.descricao,
    material: dadosProduto.material,
    tempoImpressao: dadosProduto.tempoImpressao,
    preco: Number(dadosProduto.preco),
    imagemUrl: dadosProduto.imagemUrl || dadosProduto.imagem || '',
    categoria: dadosProduto.categoria || 'Impressão 3D',
    estoque: Number(dadosProduto.estoque ?? 0),
    status: dadosProduto.status || 'Disponível',
    peso: dadosProduto.peso ? Number(dadosProduto.peso) : null,
    altura: dadosProduto.altura ? Number(dadosProduto.altura) : null,
    largura: dadosProduto.largura ? Number(dadosProduto.largura) : null,
    profundidade: dadosProduto.profundidade ? Number(dadosProduto.profundidade) : null,
    minutosAcabamento: dadosProduto.minutosAcabamento
      ? Number(dadosProduto.minutosAcabamento)
      : 0,
    personalizado: Boolean(dadosProduto.personalizado),
  };

  try {
    const resposta = await requisitarApi(API_BASE_URL, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!resposta.ok) {
      const erroTexto = await resposta.text();
      throw new Error(erroTexto || 'Erro ao cadastrar produto na API.');
    }

    const criado = await resposta.json();
    return {
      sucesso: true,
      origem: 'api',
      produto: normalizarProduto(criado),
    };
  } catch {
    // Fallback local quando o backend não está rodando
    const locais = obterProdutosLocais();
    const novoLocal = normalizarProduto({
      ...payload,
      id: Date.now(),
    });
    salvarProdutosLocais([novoLocal, ...locais]);

    return {
      sucesso: true,
      origem: 'mock',
      produto: novoLocal,
    };
  }
};

/**
 * Remove um produto pelo ID (DELETE /api/produtos/{id}) com fallback local.
 */
export const removerProduto = async (id) => {
  try {
    const resposta = await requisitarApi(`${API_BASE_URL}/${id}`, {
      method: 'DELETE',
    });
    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }
    return { sucesso: true, origem: 'api' };
  } catch {
    const locais = obterProdutosLocais().filter((p) => Number(p.id) !== Number(id));
    salvarProdutosLocais(locais);
    return { sucesso: true, origem: 'mock' };
  }
};
