import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  buscarProdutos,
  criarProduto,
  removerProduto,
} from '../../controllers/produtoController';
import { buscarUsuario } from '../../controllers/usuarioController';
import './CadastroProdutoPagina.css';

const formularioInicial = {
  nome: '',
  categoria: 'Decoração',
  descricao: '',
  imagem: '',
  material: 'PLA',
  horasImpressao: '0',
  minutosImpressao: '0',
  minutosAcabamento: '0',
  peso: '',
  altura: '',
  largura: '',
  profundidade: '',
  preco: '',
  estoque: '0',
  personalizado: false,
  status: 'Disponível',
};

const CadastroProdutoPagina = () => {
  const [usuario, setUsuario] = useState(() => buscarUsuario());
  const [formulario, setFormulario] = useState(formularioInicial);
  const [produtos, setProdutos] = useState([]);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  const ehAdmin = Boolean(usuario && usuario.perfil === 'ADMIN');

  useEffect(() => {
    const atualizarUsuario = () => setUsuario(buscarUsuario());
    window.addEventListener('usuarioAtualizado', atualizarUsuario);
    return () => {
      window.removeEventListener('usuarioAtualizado', atualizarUsuario);
    };
  }, []);

  useEffect(() => {
    if (!ehAdmin) return;

    let ativo = true;

    const carregarProdutos = async () => {
      const { dados } = await buscarProdutos();
      if (ativo) {
        setProdutos(dados);
      }
    };

    carregarProdutos();
    return () => {
      ativo = false;
    };
  }, [ehAdmin]);

  const alterarCampo = (e) => {
    const { name, value, type, checked } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: type === 'checkbox' ? checked : value,
    }));

    setMensagem('');
    setErro('');
  };

  const montarTempoImpressao = (horas, minutos) => {
    const partes = [];
    if (horas > 0) partes.push(`${horas}h`);
    if (minutos > 0) partes.push(`${String(minutos).padStart(2, '0')}m`);
    return partes.join(' ') || '0m';
  };

  const cadastrarProduto = async (e) => {
    e.preventDefault();
    setMensagem('');
    setErro('');

    const preco = Number(formulario.preco);
    const horas = Number(formulario.horasImpressao);
    const minutos = Number(formulario.minutosImpressao);
    const acabamento = Number(formulario.minutosAcabamento);
    const estoque = Number(formulario.estoque);

    if (
      !formulario.nome.trim() ||
      !formulario.descricao.trim() ||
      !formulario.preco ||
      !formulario.peso ||
      !formulario.altura ||
      !formulario.largura ||
      !formulario.profundidade
    ) {
      setErro('Preencha todos os campos obrigatórios.');
      return;
    }

    if (
      preco <= 0 ||
      Number(formulario.peso) <= 0 ||
      Number(formulario.altura) <= 0 ||
      Number(formulario.largura) <= 0 ||
      Number(formulario.profundidade) <= 0 ||
      estoque < 0 ||
      horas < 0 ||
      minutos < 0 ||
      minutos >= 60 ||
      acabamento < 0 ||
      !Number.isInteger(estoque) ||
      (horas === 0 && minutos === 0)
    ) {
      setErro(
        'Confira os valores informados. O tempo de impressão deve ser maior que zero.'
      );
      return;
    }

    setSalvando(true);
    const resultado = await criarProduto({
      ...formulario,
      nome: formulario.nome.trim(),
      descricao: formulario.descricao.trim(),
      imagemUrl: formulario.imagem.trim(),
      tempoImpressao: montarTempoImpressao(horas, minutos),
      preco,
      estoque,
      peso: Number(formulario.peso),
      altura: Number(formulario.altura),
      largura: Number(formulario.largura),
      profundidade: Number(formulario.profundidade),
      minutosAcabamento: acabamento,
    });
    setSalvando(false);

    if (resultado.sucesso && resultado.produto) {
      setProdutos((anteriores) => [resultado.produto, ...anteriores]);
      setFormulario({ ...formularioInicial });
      setMensagem(
        resultado.origem === 'api'
          ? 'Produto salvo no banco de dados com sucesso!'
          : 'Produto cadastrado localmente (modo offline)!'
      );
    } else {
      setErro('Não foi possível cadastrar o produto. Tente novamente.');
    }
  };

  const excluirProduto = async (id) => {
    const resultado = await removerProduto(id);
    if (resultado.sucesso) {
      setProdutos((anteriores) =>
        anteriores.filter((item) => Number(item.id) !== Number(id))
      );
    }
  };

  const formatarPreco = (preco) =>
    Number(preco || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });

  // Proteção de rota: bloqueia o formulário se não estiver logado ou se não for ADMIN
  if (!ehAdmin) {
    return (
      <div className="pagina-produtos-admin">
        <section className="acesso-restrito-card" role="alert">
          <div className="acesso-restrito-icone" aria-hidden="true">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <span className="etiqueta-admin">PERMISSÃO NECESSÁRIA</span>
          <h1>Acesso restrito a administradores</h1>
          <p>
            {usuario
              ? `Sua conta (${usuario.email}) possui perfil de Cliente e não tem permissão para cadastrar ou excluir produtos do catálogo.`
              : 'Você precisa estar autenticado com uma conta de Administrador para acessar o gerenciamento de produtos.'}
          </p>
          <div className="acesso-restrito-acoes">
            <Link to="/" className="botao-salvar-produto">
              Voltar à loja
            </Link>
            {!usuario && (
              <Link to="/login" className="botao-limpar">
                Fazer login
              </Link>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="pagina-produtos-admin">
      <header className="cabecalho-produtos-admin">
        <div>
          <span className="etiqueta-admin">PAINEL ADMINISTRATIVO</span>
          <h1>Cadastro de Produtos 3D</h1>
          <p>
            Adicione novas peças ao catálogo com especificações de filamento,
            tempo de impressão e dimensões.
          </p>
        </div>

        <div className="contador-produtos">
          <span>Total no catálogo</span>
          <strong>{produtos.length}</strong>
        </div>
      </header>

      <form onSubmit={cadastrarProduto} className="formulario-produto">
        {erro && (
          <div className="aviso-produto aviso-erro" role="alert">
            {erro}
          </div>
        )}

        {mensagem && (
          <div className="aviso-produto aviso-sucesso" role="status">
            {mensagem}
          </div>
        )}

        <section className="secao-produto">
          <div className="titulo-secao-produto">
            <span className="numero-secao">01</span>
            <div>
              <h2>Informações do produto</h2>
              <p>Dados que serão apresentados na vitrine da loja.</p>
            </div>
          </div>

          <div className="grade-campos">
            <div className="campo-produto campo-largo">
              <label htmlFor="nome">Nome do produto *</label>
              <input
                id="nome"
                name="nome"
                value={formulario.nome}
                onChange={alterarCampo}
                placeholder="Ex.: Suporte Modular para Headset"
                required
              />
            </div>

            <div className="campo-produto">
              <label htmlFor="categoria">Categoria *</label>
              <select
                id="categoria"
                name="categoria"
                value={formulario.categoria}
                onChange={alterarCampo}
                required
              >
                <option>Decoração</option>
                <option>Personagens e colecionáveis</option>
                <option>Organização</option>
                <option>Acessórios</option>
                <option>Utilidades</option>
                <option>Brinquedos</option>
                <option>Personalizados</option>
                <option>Outros</option>
              </select>
            </div>

            <div className="campo-produto campo-largo">
              <label htmlFor="descricao">Descrição *</label>
              <textarea
                id="descricao"
                name="descricao"
                value={formulario.descricao}
                onChange={alterarCampo}
                placeholder="Descreva a peça, acabamento superficial e indicação de uso."
                rows={4}
                required
              />
            </div>

            <div className="campo-produto campo-largo">
              <label htmlFor="imagem">URL da imagem</label>
              <input
                id="imagem"
                name="imagem"
                type="url"
                value={formulario.imagem}
                onChange={alterarCampo}
                placeholder="https://exemplo.com/imagem.jpg"
              />
              <small>Opcional. Informe um endereço de imagem acessível.</small>
            </div>
          </div>
        </section>

        <section className="secao-produto">
          <div className="titulo-secao-produto">
            <span className="numero-secao">02</span>
            <div>
              <h2>Detalhes de fabricação</h2>
              <p>Parâmetros técnicos utilizados na fila de impressão 3D.</p>
            </div>
          </div>

          <div className="grade-campos">
            <div className="campo-produto">
              <label htmlFor="material">Filamento / Material *</label>
              <select
                id="material"
                name="material"
                value={formulario.material}
                onChange={alterarCampo}
                required
              >
                <option value="PLA">PLA</option>
                <option value="PETG">PETG</option>
                <option value="Resina">Resina</option>
                <option value="ABS">ABS</option>
              </select>
            </div>

            <div className="campo-produto">
              <label>Tempo de impressão *</label>
              <div className="campos-tempo">
                <div>
                  <input
                    aria-label="Horas de impressão"
                    type="number"
                    name="horasImpressao"
                    min="0"
                    step="1"
                    value={formulario.horasImpressao}
                    onChange={alterarCampo}
                    required
                  />
                  <small>Horas</small>
                </div>
                <div>
                  <input
                    aria-label="Minutos de impressão"
                    type="number"
                    name="minutosImpressao"
                    min="0"
                    max="59"
                    step="1"
                    value={formulario.minutosImpressao}
                    onChange={alterarCampo}
                    required
                  />
                  <small>Minutos</small>
                </div>
              </div>
            </div>

            <div className="campo-produto">
              <label htmlFor="minutosAcabamento">
                Tempo de acabamento (min)
              </label>
              <input
                id="minutosAcabamento"
                name="minutosAcabamento"
                type="number"
                min="0"
                step="1"
                value={formulario.minutosAcabamento}
                onChange={alterarCampo}
              />
            </div>

            <div className="campo-produto">
              <label htmlFor="peso">Peso estimado (g) *</label>
              <input
                id="peso"
                name="peso"
                type="number"
                min="0.1"
                step="any"
                value={formulario.peso}
                onChange={alterarCampo}
                placeholder="Ex.: 150"
                required
              />
            </div>
          </div>
        </section>

        <section className="secao-produto">
          <div className="titulo-secao-produto">
            <span className="numero-secao">03</span>
            <div>
              <h2>Dimensões e comercialização</h2>
              <p>Defina o volume físico, preço de venda e disponibilidade.</p>
            </div>
          </div>

          <div className="grade-campos">
            <div className="campo-produto">
              <label htmlFor="altura">Altura (cm) *</label>
              <input
                id="altura"
                name="altura"
                type="number"
                min="0.1"
                step="any"
                value={formulario.altura}
                onChange={alterarCampo}
                required
              />
            </div>

            <div className="campo-produto">
              <label htmlFor="largura">Largura (cm) *</label>
              <input
                id="largura"
                name="largura"
                type="number"
                min="0.1"
                step="any"
                value={formulario.largura}
                onChange={alterarCampo}
                required
              />
            </div>

            <div className="campo-produto">
              <label htmlFor="profundidade">Profundidade (cm) *</label>
              <input
                id="profundidade"
                name="profundidade"
                type="number"
                min="0.1"
                step="any"
                value={formulario.profundidade}
                onChange={alterarCampo}
                required
              />
            </div>

            <div className="campo-produto">
              <label htmlFor="preco">Preço de venda (R$) *</label>
              <input
                id="preco"
                name="preco"
                type="number"
                min="0.01"
                step="0.01"
                value={formulario.preco}
                onChange={alterarCampo}
                placeholder="Ex.: 49.90"
                required
              />
            </div>

            <div className="campo-produto">
              <label htmlFor="estoque">Quantidade em estoque *</label>
              <input
                id="estoque"
                name="estoque"
                type="number"
                min="0"
                step="1"
                value={formulario.estoque}
                onChange={alterarCampo}
                required
              />
            </div>

            <div className="campo-produto">
              <label htmlFor="status">Status do produto</label>
              <select
                id="status"
                name="status"
                value={formulario.status}
                onChange={alterarCampo}
              >
                <option>Disponível</option>
                <option>Indisponível</option>
              </select>
            </div>

            <div className="campo-produto campo-largo">
              <label className="opcao-personalizado">
                <input
                  type="checkbox"
                  name="personalizado"
                  checked={formulario.personalizado}
                  onChange={alterarCampo}
                />
                <span>
                  <strong>Produto personalizado</strong>
                  <small>
                    Permite que o cliente solicite ajustes de cor ou escala.
                  </small>
                </span>
              </label>
            </div>
          </div>
        </section>

        <div className="acoes-produto">
          <button
            type="button"
            className="botao-limpar"
            onClick={() => {
              setFormulario({ ...formularioInicial });
              setErro('');
              setMensagem('');
            }}
          >
            Limpar campos
          </button>

          <button
            type="submit"
            className="botao-salvar-produto"
            disabled={salvando}
          >
            {salvando ? 'Salvando...' : 'Cadastrar produto'}
          </button>
        </div>
      </form>

      <section className="lista-produtos-admin">
        <div className="titulo-lista-produtos">
          <div>
            <h2>Produtos no Catálogo</h2>
            <p>Itens disponíveis na loja (sincronizados com o backend ou fallback).</p>
          </div>
          <span>{produtos.length} produto(s)</span>
        </div>

        {produtos.length === 0 ? (
          <div className="lista-vazia-produtos">
            <span className="icone-lista-vazia">+</span>
            <h3>Nenhum produto cadastrado</h3>
            <p>
              Preencha o formulário acima para adicionar o primeiro produto.
            </p>
          </div>
        ) : (
          <div className="grade-produtos-cadastrados">
            {produtos.map((produto) => (
              <article className="card-produto-admin" key={produto.id}>
                {produto.imagemUrl || produto.imagem ? (
                  <img
                    className="imagem-produto-admin"
                    src={produto.imagemUrl || produto.imagem}
                    alt={produto.nome}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="imagem-produto-placeholder">
                    <span>3D</span>
                  </div>
                )}

                <div className="conteudo-card-produto">
                  <div className="linha-status-produto">
                    <span className="categoria-produto">
                      {produto.categoria || 'Impressão 3D'}
                    </span>
                    <span
                      className={
                        (produto.status || 'Disponível') === 'Disponível'
                          ? 'status-produto status-disponivel'
                          : 'status-produto status-indisponivel'
                      }
                    >
                      {produto.status || 'Disponível'}
                    </span>
                  </div>

                  <h3>{produto.nome}</h3>
                  <p className="descricao-card-produto">{produto.descricao}</p>

                  <div className="detalhes-card-produto">
                    <span>
                      Material: <strong>{produto.material}</strong>
                    </span>
                    <span>
                      Impressão: <strong>{produto.tempoImpressao}</strong>
                    </span>
                    {produto.peso && (
                      <span>
                        Peso: <strong>{produto.peso} g</strong>
                      </span>
                    )}
                    <span>
                      Estoque: <strong>{produto.estoque ?? 0}</strong>
                    </span>
                  </div>

                  <div className="rodape-card-produto">
                    <strong>{formatarPreco(produto.preco)}</strong>
                    <div className="rodape-card-produto-acoes">
                      {produto.altura && produto.largura && produto.profundidade && (
                        <small>
                          {produto.altura} × {produto.largura} ×{' '}
                          {produto.profundidade} cm
                        </small>
                      )}
                      <button
                        type="button"
                        className="botao-excluir-produto"
                        onClick={() => excluirProduto(produto.id)}
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default CadastroProdutoPagina;
