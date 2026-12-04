package com.loja3d.backend.servicos;

import com.loja3d.backend.modelos.ItemPedido;
import com.loja3d.backend.modelos.Pedido;
import com.loja3d.backend.modelos.StatusPedido;
import com.loja3d.backend.repositorios.PedidoRepositorio;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Camada de regras de negócio para criação, cálculo financeiro e acompanhamento
 * da fila de produção 3D dos pedidos.
 */
@Service
public class PedidoServico {

    // Frete fixo padrão adotado na loja (mesmo valor exibido no CarrinhoPagina)
    private static final BigDecimal FRETE_FIXO = new BigDecimal("15.00");

    private final PedidoRepositorio pedidoRepositorio;

    public PedidoServico(PedidoRepositorio pedidoRepositorio) {
        this.pedidoRepositorio = pedidoRepositorio;
    }

    public List<Pedido> listarTodos() {
        return pedidoRepositorio.findAllByOrderByDataPedidoDesc();
    }

    public Pedido buscarPorId(Long id) {
        return pedidoRepositorio.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Pedido não encontrado com ID: " + id
                ));
    }

    /**
     * Cria um novo pedido vindo do carrinho, recalcula o valor total no servidor
     * (evitando manipulação de preço no cliente) e inicia o status como CONFIRMADO.
     */
    public Pedido criarPedido(Pedido pedidoRecebido) {
        if (pedidoRecebido.getItens() == null || pedidoRecebido.getItens().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O pedido deve conter ao menos um item.");
        }

        String nomeCliente = (pedidoRecebido.getNomeCliente() != null && !pedidoRecebido.getNomeCliente().isBlank())
                ? pedidoRecebido.getNomeCliente().trim()
                : "Cliente 3DStore";

        String emailCliente = (pedidoRecebido.getEmailCliente() != null && !pedidoRecebido.getEmailCliente().isBlank())
                ? pedidoRecebido.getEmailCliente().trim().toLowerCase()
                : "cliente@loja3d.com";

        BigDecimal subtotal = BigDecimal.ZERO;

        for (ItemPedido item : pedidoRecebido.getItens()) {
            if (item.getQuantidade() == null || item.getQuantidade() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantidade inválida em um dos itens.");
            }
            if (item.getPrecoUnitario() == null || item.getPrecoUnitario().compareTo(BigDecimal.ZERO) <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Preço unitário inválido em um dos itens.");
            }

            BigDecimal totalItem = item.getPrecoUnitario().multiply(BigDecimal.valueOf(item.getQuantidade()));
            subtotal = subtotal.add(totalItem);
        }

        Pedido novoPedido = new Pedido();
        novoPedido.setNomeCliente(nomeCliente);
        novoPedido.setEmailCliente(emailCliente);
        novoPedido.setDataPedido(LocalDateTime.now());
        novoPedido.setStatus(StatusPedido.CONFIRMADO);
        novoPedido.setValorTotal(subtotal.add(FRETE_FIXO));
        novoPedido.setItens(pedidoRecebido.getItens());

        return pedidoRepositorio.save(novoPedido);
    }

    /**
     * Atualiza a etapa do pedido na linha de produção 3D (CONFIRMADO -> NA_FILA -> EM_IMPRESSAO -> FINALIZADO).
     */
    public Pedido atualizarStatus(Long id, StatusPedido novoStatus) {
        if (novoStatus == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe um status válido para o pedido.");
        }

        Pedido pedido = buscarPorId(id);
        pedido.setStatus(novoStatus);
        return pedidoRepositorio.save(pedido);
    }
}
