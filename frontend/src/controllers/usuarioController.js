import {
  obterUsuario,
  salvarUsuario,
  limparUsuario,
  obterUsuariosLocais,
  salvarUsuariosLocais,
  normalizarUsuario,
} from '../models/UsuarioModel.js';

const API_BASE_URL = 'http://localhost:8080/api/usuarios';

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
 * Retorna os dados do usuário logado na sessão atual (ou null se deslogado).
 */
export const buscarUsuario = () => {
  return obterUsuario();
};

/**
 * Verifica se há usuário autenticado com perfil ADMIN.
 */
export const usuarioEhAdmin = (usuario = obterUsuario()) => {
  return Boolean(usuario && usuario.perfil === 'ADMIN');
};

/**
 * Autentica o usuário via POST /api/usuarios/login.
 * Em caso de backend offline, valida contra a base local (admin@loja3d.com e cliente@loja3d.com).
 */
export const autenticarUsuario = async ({ email, senha }) => {
  const emailFormatado = (email || '').trim().toLowerCase();

  if (!emailFormatado || !senha) {
    return {
      sucesso: false,
      mensagem: 'Preencha e-mail e senha para continuar.',
    };
  }

  try {
    const resposta = await requisitarApi(`${API_BASE_URL}/login`, {
      method: 'POST',
      body: JSON.stringify({ email: emailFormatado, senha }),
    });

    if (resposta.status === 401 || resposta.status === 400) {
      return {
        sucesso: false,
        mensagem: 'E-mail ou senha inválidos.',
      };
    }

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    const usuarioApi = await resposta.json();
    const usuarioSalvo = salvarUsuario(usuarioApi);

    return {
      sucesso: true,
      origem: 'api',
      usuario: usuarioSalvo,
    };
  } catch {
    // Fallback inteligente caso o backend Spring Boot não esteja rodando
    const usuariosLocais = obterUsuariosLocais();
    const encontrado = usuariosLocais.find(
      (u) => u.email.toLowerCase() === emailFormatado
    );

    if (encontrado) {
      if (encontrado.senha !== senha) {
        return {
          sucesso: false,
          mensagem: 'E-mail ou senha inválidos.',
        };
      }

      const usuarioSalvo = salvarUsuario(encontrado);
      return {
        sucesso: true,
        origem: 'mock',
        usuario: usuarioSalvo,
      };
    }

    return {
      sucesso: false,
      mensagem:
        'E-mail ou senha inválidos. Use admin@loja3d.com ou cliente@loja3d.com (senha: 123456) ou crie uma conta.',
    };
  }
};

/**
 * Cadastra um novo usuário CLIENTE via POST /api/usuarios/cadastro com fallback local.
 */
export const cadastrarUsuario = async ({
  nome,
  email,
  senha,
  endereco,
  telefone,
}) => {
  const nomeFormatado = (nome || '').trim();
  const emailFormatado = (email || '').trim().toLowerCase();

  try {
    const resposta = await requisitarApi(`${API_BASE_URL}/cadastro`, {
      method: 'POST',
      body: JSON.stringify({
        nome: nomeFormatado,
        email: emailFormatado,
        senha,
        endereco: (endereco || '').trim(),
        telefone: (telefone || '').trim(),
        perfil: 'CLIENTE',
      }),
    });

    if (resposta.status === 409) {
      return {
        sucesso: false,
        mensagem: 'Já existe uma conta cadastrada com este e-mail.',
      };
    }

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    const criado = await resposta.json();
    return {
      sucesso: true,
      origem: 'api',
      usuario: normalizarUsuario(criado),
    };
  } catch {
    // Fallback local: registra o novo cliente na base offline para permitir login em seguida
    const usuariosLocais = obterUsuariosLocais();
    const jaExiste = usuariosLocais.some(
      (u) => u.email.toLowerCase() === emailFormatado
    );

    if (jaExiste) {
      return {
        sucesso: false,
        mensagem: 'Já existe uma conta cadastrada com este e-mail.',
      };
    }

    const novoUsuarioLocal = {
      id: Date.now(),
      nome: nomeFormatado,
      email: emailFormatado,
      senha,
      endereco: (endereco || '').trim(),
      telefone: (telefone || '').trim(),
      perfil: 'CLIENTE',
    };

    salvarUsuariosLocais([...usuariosLocais, novoUsuarioLocal]);

    return {
      sucesso: true,
      origem: 'mock',
      usuario: normalizarUsuario(novoUsuarioLocal),
    };
  }
};

/**
 * Atualiza nome e e-mail do usuário autenticado via PUT /api/usuarios/{id} com fallback local.
 */
export const atualizarUsuario = async ({ nome, email }) => {
  const usuarioAtual = obterUsuario();
  if (!usuarioAtual) {
    return {
      sucesso: false,
      mensagem: 'Você precisa estar logado para atualizar seu perfil.',
    };
  }

  const nomeFormatado = (nome || '').trim();
  const emailFormatado = (email || '').trim().toLowerCase();

  if (!nomeFormatado || !emailFormatado) {
    return {
      sucesso: false,
      mensagem: 'Preencha o nome e o e-mail.',
    };
  }

  if (nomeFormatado.length < 3) {
    return {
      sucesso: false,
      mensagem: 'O nome deve ter pelo menos 3 caracteres.',
    };
  }

  const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!formatoEmail.test(emailFormatado)) {
    return {
      sucesso: false,
      mensagem: 'Digite um e-mail válido.',
    };
  }

  try {
    const resposta = await requisitarApi(`${API_BASE_URL}/${usuarioAtual.id}`, {
      method: 'PUT',
      body: JSON.stringify({ nome: nomeFormatado, email: emailFormatado }),
    });

    if (resposta.status === 409) {
      return {
        sucesso: false,
        mensagem: 'Este e-mail já está em uso por outra conta.',
      };
    }

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    const atualizadoApi = await resposta.json();
    const usuario = salvarUsuario(atualizadoApi);

    return {
      sucesso: true,
      mensagem: 'Perfil atualizado no servidor com sucesso.',
      usuario,
    };
  } catch {
    const usuariosLocais = obterUsuariosLocais().map((u) =>
      u.id === usuarioAtual.id
        ? { ...u, nome: nomeFormatado, email: emailFormatado }
        : u
    );
    salvarUsuariosLocais(usuariosLocais);

    const usuario = salvarUsuario({
      ...usuarioAtual,
      nome: nomeFormatado,
      email: emailFormatado,
    });

    return {
      sucesso: true,
      mensagem: 'Perfil atualizado localmente (modo offline).',
      usuario,
    };
  }
};

/**
 * Altera a senha do usuário autenticado via PATCH /api/usuarios/{id}/senha com fallback local.
 */
export const alterarSenha = async ({
  senhaAtual,
  novaSenha,
  confirmarSenha,
}) => {
  const usuarioAtual = obterUsuario();
  if (!usuarioAtual) {
    return {
      sucesso: false,
      mensagem: 'Você precisa estar logado para alterar sua senha.',
    };
  }

  if (!senhaAtual || !novaSenha || !confirmarSenha) {
    return {
      sucesso: false,
      mensagem: 'Preencha todos os campos de senha.',
    };
  }

  if (novaSenha.length < 6) {
    return {
      sucesso: false,
      mensagem: 'A nova senha deve ter pelo menos 6 caracteres.',
    };
  }

  if (novaSenha !== confirmarSenha) {
    return {
      sucesso: false,
      mensagem: 'A confirmação deve ser igual à nova senha.',
    };
  }

  if (novaSenha === senhaAtual) {
    return {
      sucesso: false,
      mensagem: 'A nova senha deve ser diferente da senha atual.',
    };
  }

  try {
    const resposta = await requisitarApi(
      `${API_BASE_URL}/${usuarioAtual.id}/senha`,
      {
        method: 'PATCH',
        body: JSON.stringify({ senhaAtual, novaSenha }),
      }
    );

    if (resposta.status === 400) {
      return {
        sucesso: false,
        mensagem: 'A senha atual informada está incorreta.',
      };
    }

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    return {
      sucesso: true,
      mensagem: 'Senha alterada com sucesso no servidor.',
    };
  } catch {
    const usuariosLocais = obterUsuariosLocais();
    const existente = usuariosLocais.find((u) => u.id === usuarioAtual.id);

    if (existente && existente.senha !== senhaAtual) {
      return {
        sucesso: false,
        mensagem: 'A senha atual informada está incorreta.',
      };
    }

    const atualizados = usuariosLocais.map((u) =>
      u.id === usuarioAtual.id ? { ...u, senha: novaSenha } : u
    );
    salvarUsuariosLocais(atualizados);

    return {
      sucesso: true,
      mensagem: 'Senha alterada localmente (modo offline).',
    };
  }
};

export const encerrarSessao = () => {
  limparUsuario();
};
