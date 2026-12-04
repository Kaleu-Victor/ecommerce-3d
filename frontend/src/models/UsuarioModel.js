// Modelo de Usuário responsável pela sessão ativa e base de fallback local
const CHAVE_SESSAO_USUARIO = '3dstore_usuario_logado';
const CHAVE_USUARIOS_MOCK = '3dstore_usuarios_mock';

// Usuários padrão de teste utilizados quando o backend Spring Boot estiver offline
export const USUARIOS_PADRAO_MOCK = [
  {
    id: 1,
    nome: 'Administrador 3DStore',
    email: 'admin@loja3d.com',
    senha: '123456',
    perfil: 'ADMIN',
    telefone: '(11) 99999-0000',
    endereco: 'Laboratório de Manufatura Aditiva, Bloco B',
  },
  {
    id: 2,
    nome: 'Cliente Teste',
    email: 'cliente@loja3d.com',
    senha: '123456',
    perfil: 'CLIENTE',
    telefone: '(11) 98888-0000',
    endereco: 'Rua das Impressoras 3D, 100',
  },
];

const notificarUsuario = () => {
  window.dispatchEvent(new Event('usuarioAtualizado'));
};

export const normalizarUsuario = (dados) => {
  if (!dados || typeof dados !== 'object') {
    return null;
  }

  const perfil =
    dados.perfil === 'ADMIN' || dados.tipo === 'ADMINISTRADOR'
      ? 'ADMIN'
      : 'CLIENTE';

  return {
    id: dados.id ?? Date.now(),
    nome: dados.nome || 'Usuário 3DStore',
    email: dados.email || '',
    perfil,
    tipo: perfil === 'ADMIN' ? 'ADMINISTRADOR' : 'USUARIO',
    endereco: dados.endereco || '',
    telefone: dados.telefone || '',
  };
};

/**
 * Retorna o usuário autenticado na sessão atual ou null caso esteja deslogado.
 */
export const obterUsuario = () => {
  const dadosSalvos = localStorage.getItem(CHAVE_SESSAO_USUARIO);

  if (dadosSalvos) {
    try {
      const dados = JSON.parse(dadosSalvos);
      if (
        dados &&
        typeof dados.nome === 'string' &&
        typeof dados.email === 'string' &&
        dados.email.trim() !== ''
      ) {
        return normalizarUsuario(dados);
      }
    } catch {
      // Remove sessão corrompida
      localStorage.removeItem(CHAVE_SESSAO_USUARIO);
    }
  }

  return null;
};

/**
 * Salva o usuário autenticado na sessão ativa e notifica a Barra de Navegação e páginas.
 */
export const salvarUsuario = (dadosUsuario) => {
  const atual = obterUsuario();
  const base = atual && atual.email === dadosUsuario.email ? atual : {};
  const usuarioNormalizado = normalizarUsuario({
    ...base,
    ...dadosUsuario,
  });

  localStorage.setItem(CHAVE_SESSAO_USUARIO, JSON.stringify(usuarioNormalizado));
  notificarUsuario();
  return usuarioNormalizado;
};

/**
 * Encerra a sessão atual (logout) e notifica todos os componentes ouvintes.
 */
export const limparUsuario = () => {
  localStorage.removeItem(CHAVE_SESSAO_USUARIO);
  // Remove também eventual chave legada de versões anteriores
  localStorage.removeItem('3dstore_perfil');
  notificarUsuario();
};

/**
 * Lista os usuários disponíveis no fallback local (padrões + cadastrados offline).
 */
export const obterUsuariosLocais = () => {
  try {
    const salvos = localStorage.getItem(CHAVE_USUARIOS_MOCK);
    if (salvos) {
      const lista = JSON.parse(salvos);
      if (Array.isArray(lista) && lista.length > 0) {
        // Garante que os dois usuários padrão sempre existam na base local
        const emailsExistentes = new Set(lista.map((u) => u.email.toLowerCase()));
        const faltantes = USUARIOS_PADRAO_MOCK.filter(
          (padrao) => !emailsExistentes.has(padrao.email.toLowerCase())
        );
        return [...faltantes, ...lista];
      }
    }
  } catch {
    // Em caso de erro, usa a lista padrão
  }

  return [...USUARIOS_PADRAO_MOCK];
};

export const salvarUsuariosLocais = (usuarios) => {
  try {
    localStorage.setItem(CHAVE_USUARIOS_MOCK, JSON.stringify(usuarios));
  } catch {
    // Ignora falha de armazenamento
  }
};
