package com.loja3d.backend.controladores;

import com.loja3d.backend.modelos.Usuario;
import com.loja3d.backend.servicos.UsuarioServico;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controlador REST responsável por cadastro, login e manutenção de contas na 3DStore.
 */
@RestController
@RequestMapping("/api/usuarios")
public class UsuarioControlador {

    private final UsuarioServico servico;

    public UsuarioControlador(UsuarioServico servico) {
        this.servico = servico;
    }

    public record CredenciaisLogin(String email, String senha) {}
    public record DadosPerfil(String nome, String email) {}
    public record TrocaSenha(String senhaAtual, String novaSenha) {}

    @GetMapping
    public ResponseEntity<List<Usuario>> listarUsuarios() {
        return ResponseEntity.ok(servico.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Usuario> obterUsuario(@PathVariable Long id) {
        return ResponseEntity.ok(servico.buscarPorId(id));
    }

    @PostMapping({"", "/cadastro"})
    public ResponseEntity<Usuario> registrarUsuario(@RequestBody Usuario novoUsuario) {
        Usuario criado = servico.cadastrar(novoUsuario);
        return ResponseEntity.status(HttpStatus.CREATED).body(criado);
    }

    @PostMapping("/login")
    public ResponseEntity<Usuario> fazerLogin(@RequestBody CredenciaisLogin credenciais) {
        Usuario autenticado = servico.autenticar(credenciais.email(), credenciais.senha());
        return ResponseEntity.ok(autenticado);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Usuario> editarPerfil(
            @PathVariable Long id,
            @RequestBody DadosPerfil dados
    ) {
        Usuario atualizado = servico.atualizarPerfil(id, dados.nome(), dados.email());
        return ResponseEntity.ok(atualizado);
    }

    @PatchMapping("/{id}/senha")
    public ResponseEntity<Map<String, String>> atualizarSenha(
            @PathVariable Long id,
            @RequestBody TrocaSenha dados
    ) {
        servico.alterarSenha(id, dados.senhaAtual(), dados.novaSenha());
        return ResponseEntity.ok(Map.of("mensagem", "Senha alterada com sucesso."));
    }
}
