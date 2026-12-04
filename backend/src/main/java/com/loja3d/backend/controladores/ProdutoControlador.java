package com.loja3d.backend.controladores;

import com.loja3d.backend.modelos.Produto;
import com.loja3d.backend.servicos.ProdutoServico;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Endpoints REST para consulta e gerenciamento (CRUD) do catálogo de peças 3D.
 */
@RestController
@RequestMapping("/api/produtos")
public class ProdutoControlador {

    private final ProdutoServico servico;

    public ProdutoControlador(ProdutoServico servico) {
        this.servico = servico;
    }

    @GetMapping
    public ResponseEntity<List<Produto>> listarProdutos(
            @RequestParam(name = "busca", required = false) String busca
    ) {
        return ResponseEntity.ok(servico.listarTodos(busca));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Produto> obterProduto(@PathVariable Long id) {
        return ResponseEntity.ok(servico.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<Produto> cadastrarProduto(@RequestBody Produto novoProduto) {
        Produto salvo = servico.criar(novoProduto);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Produto> editarProduto(
            @PathVariable Long id,
            @RequestBody Produto produtoEditado
    ) {
        return ResponseEntity.ok(servico.atualizar(id, produtoEditado));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluirProduto(@PathVariable Long id) {
        servico.remover(id);
        return ResponseEntity.noContent().build();
    }
}
