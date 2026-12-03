// Modelo de Usuário responsável pela sessão ativa e fallback local no navegador
const CHAVE_USUARIO = '3dstore_perfil';

const usuarioInicial = {
  id: 1,
  nome: 'Administrador 3DStore',
  email: 'admin@loja3d.com',
  perfil: 'ADMIN',
  tipo: 'ADMINISTRADOR',
};

const notificarUsuario = () => {
  window.dispatchEvent(new Event('usuarioAtualizado'));
};

export const normalizarUsuario = (dados) => {
  const perfil =
    dados?.perfil === 'ADMIN' || dados?.tipo === 'ADMINISTRADOR'
      ? 'ADMIN'
      : 'CLIENTE';

  return {
    id: dados?.id ?? 1,
    nome: dados?.nome || usuarioInicial.nome,
    email: dados?.email || usuarioInicial.email,
    perfil,
    tipo: perfil === 'ADMIN' ? 'ADMINISTRADOR' : 'USUARIO',
    endereco: dados?.endereco || '',
    telefone: dados?.telefone || '',
  };
};

export const obterUsuario = () => {
  const dadosSalvos = localStorage.getItem(CHAVE_USUARIO);

  if (dadosSalvos) {
    try {
      const dados = JSON.parse(dadosSalvos);
      if (dados && typeof dados.nome === 'string' && typeof dados.email === 'string') {
        return normalizarUsuario(dados);
      }
    } catch {
      // Caso o JSON salvo esteja corrompido, volta ao padrão
    }
  }

  return { ...usuarioInicial };
};

export const salvarUsuario = (dadosUsuario) => {
  const atual = obterUsuario();
  const usuarioNormalizado = normalizarUsuario({
    ...atual,
    ...dadosUsuario,
  });

  localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuarioNormalizado));
  notificarUsuario();
  return usuarioNormalizado;
};

export const limparUsuario = () => {
  localStorage.removeItem(CHAVE_USUARIO);
  notificarUsuario();
};
