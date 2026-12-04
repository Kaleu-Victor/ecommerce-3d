package com.loja3d.backend.controladores;

import com.loja3d.backend.modelos.Pedido;
import com.loja3d.backend.modelos.StatusPedido;
import com.loja3d.backend.servicos.PedidoServico;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controlador REST para registro de pedidos do carrinho e controle da fila de impressão 3D.
 */
@RestController
@RequestMapping("/api/pedidos")
public class PedidoControlador {

    private final PedidoServico servico;

    public PedidoControlador(PedidoServico servico) {
        this.servico = servico;
    }

    public record AtualizacaoStatus(StatusPedido status) {}

    @GetMapping
    public ResponseEntity<List<Pedido>> listarPedidos() {
        return ResponseEntity.ok(servico.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Pedido> obterPedido(@PathVariable Long id) {
        return ResponseEntity.ok(servico.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<Pedido> registrarPedido(@RequestBody Pedido pedido) {
        Pedido salvo = servico.criarPedido(pedido);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Pedido> alterarStatusFila(
            @PathVariable Long id,
            @RequestBody AtualizacaoStatus payload
    ) {
        Pedido atualizado = servico.atualizarStatus(id, payload.status());
        return ResponseEntity.ok(atualizado);
    }
}
