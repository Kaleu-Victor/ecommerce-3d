package com.loja3d.backend.repositorios;

import com.loja3d.backend.modelos.Produto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repositório JPA para operações de banco de dados da entidade Produto.
 */
@Repository
public interface ProdutoRepositorio extends JpaRepository<Produto, Long> {

    List<Produto> findByNomeContainingIgnoreCaseOrDescricaoContainingIgnoreCase(
            String nome,
            String descricao
    );

    List<Produto> findByMaterialIgnoreCase(String material);
}
