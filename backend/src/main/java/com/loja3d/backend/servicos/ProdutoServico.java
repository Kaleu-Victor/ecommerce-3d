package com.loja3d.backend.servicos;

import com.loja3d.backend.modelos.Produto;
import com.loja3d.backend.repositorios.ProdutoRepositorio;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

/**
 * Camada de regras de negócio para gestão do catálogo de produtos 3D.
 */
@Service
public class ProdutoServico {

    private final ProdutoRepositorio produtoRepositorio;

    public ProdutoServico(ProdutoRepositorio produtoRepositorio) {
        this.produtoRepositorio = produtoRepositorio;
    }

    public List<Produto> listarTodos(String termoBusca) {
        if (termoBusca != null && !termoBusca.isBlank()) {
            String termo = termoBusca.trim();
            return produtoRepositorio
                    .findByNomeContainingIgnoreCaseOrDescricaoContainingIgnoreCase(termo, termo);
        }
        return produtoRepositorio.findAll();
    }

    public Produto buscarPorId(Long id) {
        return produtoRepositorio.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Produto não encontrado com ID: " + id
                ));
    }

    public Produto criar(Produto produto) {
        validarProduto(produto);
        if (produto.getStatus() == null || produto.getStatus().isBlank()) {
            produto.setStatus("Disponível");
        }
        if (produto.getEstoque() == null) {
            produto.setEstoque(0);
        }
        if (produto.getPersonalizado() == null) {
            produto.setPersonalizado(false);
        }
        return produtoRepositorio.save(produto);
    }

    public Produto atualizar(Long id, Produto dadosAtualizados) {
        Produto existente = buscarPorId(id);
        validarProduto(dadosAtualizados);

        existente.setNome(dadosAtualizados.getNome().trim());
        existente.setDescricao(dadosAtualizados.getDescricao().trim());
        existente.setMaterial(dadosAtualizados.getMaterial().trim());
        existente.setTempoImpressao(dadosAtualizados.getTempoImpressao().trim());
        existente.setPreco(dadosAtualizados.getPreco());
        existente.setImagemUrl(dadosAtualizados.getImagemUrl());
        existente.setCategoria(dadosAtualizados.getCategoria());
        existente.setEstoque(dadosAtualizados.getEstoque());
        existente.setStatus(dadosAtualizados.getStatus());
        existente.setPeso(dadosAtualizados.getPeso());
        existente.setAltura(dadosAtualizados.getAltura());
        existente.setLargura(dadosAtualizados.getLargura());
        existente.setProfundidade(dadosAtualizados.getProfundidade());
        existente.setMinutosAcabamento(dadosAtualizados.getMinutosAcabamento());
        existente.setPersonalizado(dadosAtualizados.getPersonalizado());

        return produtoRepositorio.save(existente);
    }

    public void remover(Long id) {
        Produto existente = buscarPorId(id);
        produtoRepositorio.delete(existente);
    }

    private void validarProduto(Produto produto) {
        if (produto.getNome() == null || produto.getNome().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O nome do produto é obrigatório.");
        }
        if (produto.getDescricao() == null || produto.getDescricao().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A descrição do produto é obrigatória.");
        }
        if (produto.getMaterial() == null || produto.getMaterial().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O material de impressão é obrigatório.");
        }
        if (produto.getTempoImpressao() == null || produto.getTempoImpressao().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O tempo de impressão é obrigatório.");
        }
        if (produto.getPreco() == null || produto.getPreco().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O preço deve ser maior que zero.");
        }
    }
}
