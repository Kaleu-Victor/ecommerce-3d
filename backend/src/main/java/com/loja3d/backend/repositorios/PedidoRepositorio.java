package com.loja3d.backend.repositorios;

import com.loja3d.backend.modelos.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repositório JPA para operações de banco de dados da entidade Pedido.
 */
@Repository
public interface PedidoRepositorio extends JpaRepository<Pedido, Long> {

    List<Pedido> findAllByOrderByDataPedidoDesc();

    List<Pedido> findByEmailClienteIgnoreCaseOrderByDataPedidoDesc(String emailCliente);
}
