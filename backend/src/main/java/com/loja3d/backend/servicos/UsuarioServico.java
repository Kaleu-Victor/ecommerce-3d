package com.loja3d.backend.servicos;

import com.loja3d.backend.modelos.PerfilUsuario;
import com.loja3d.backend.modelos.Usuario;
import com.loja3d.backend.repositorios.UsuarioRepositorio;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Camada de regras de negócio para cadastro, autenticação e gestão de perfil de usuários.
 */
@Service
public class UsuarioServico {

    private final UsuarioRepositorio usuarioRepositorio;

    public UsuarioServico(UsuarioRepositorio usuarioRepositorio) {
        this.usuarioRepositorio = usuarioRepositorio;
    }

    public List<Usuario> listarTodos() {
        return usuarioRepositorio.findAll();
    }

    public Usuario buscarPorId(Long id) {
        return usuarioRepositorio.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado com ID: " + id
                ));
    }

    public Usuario cadastrar(Usuario novoUsuario) {
        if (novoUsuario.getNome() == null || novoUsuario.getNome().trim().length() < 3) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O nome deve ter pelo menos 3 caracteres.");
        }
        if (novoUsuario.getEmail() == null || novoUsuario.getEmail().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O e-mail é obrigatório.");
        }
        if (novoUsuario.getSenha() == null || novoUsuario.getSenha().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A senha deve ter pelo menos 6 caracteres.");
        }

        String emailNormalizado = novoUsuario.getEmail().trim().toLowerCase();
        if (usuarioRepositorio.existsByEmailIgnoreCase(emailNormalizado)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe uma conta cadastrada com este e-mail.");
        }

        novoUsuario.setNome(novoUsuario.getNome().trim());
        novoUsuario.setEmail(emailNormalizado);

        // Todo novo cadastro público entra por padrão como CLIENTE
        if (novoUsuario.getPerfil() == null) {
            novoUsuario.setPerfil(PerfilUsuario.CLIENTE);
        }

        return usuarioRepositorio.save(novoUsuario);
    }

    public Usuario autenticar(String email, String senha) {
        if (email == null || email.isBlank() || senha == null || senha.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe e-mail e senha.");
        }

        Usuario usuario = usuarioRepositorio.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "E-mail ou senha inválidos."
                ));

        if (!usuario.getSenha().equals(senha)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos.");
        }

        return usuario;
    }

    public Usuario atualizarPerfil(Long id, String nome, String email) {
        Usuario existente = buscarPorId(id);

        if (nome == null || nome.trim().length() < 3) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O nome deve ter pelo menos 3 caracteres.");
        }
        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O e-mail é obrigatório.");
        }

        String emailNormalizado = email.trim().toLowerCase();
        usuarioRepositorio.findByEmailIgnoreCase(emailNormalizado)
                .filter(outro -> !outro.getId().equals(id))
                .ifPresent(outro -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Este e-mail já está em uso.");
                });

        existente.setNome(nome.trim());
        existente.setEmail(emailNormalizado);
        return usuarioRepositorio.save(existente);
    }

    public void alterarSenha(Long id, String senhaAtual, String novaSenha) {
        Usuario existente = buscarPorId(id);

        if (senhaAtual == null || !existente.getSenha().equals(senhaAtual)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A senha atual informada está incorreta.");
        }
        if (novaSenha == null || novaSenha.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A nova senha deve ter pelo menos 6 caracteres.");
        }
        if (novaSenha.equals(senhaAtual)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A nova senha deve ser diferente da atual.");
        }

        existente.setSenha(novaSenha);
        usuarioRepositorio.save(existente);
    }
}
