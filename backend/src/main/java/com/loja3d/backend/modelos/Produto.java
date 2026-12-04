package com.loja3d.backend.modelos;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;

/**
 * Entidade JPA que representa uma peça/produto impresso em 3D no catálogo.
 */
@Entity
@Table(name = "produtos")
public class Produto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(nullable = false, length = 1000)
    private String descricao;

    @Column(nullable = false, length = 60)
    private String material;

    @Column(name = "tempo_impressao", nullable = false, length = 50)
    private String tempoImpressao;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal preco;

    @Column(name = "imagem_url", length = 500)
    private String imagemUrl;

    // Metadados técnicos adicionais utilizados no painel administrativo
    @Column(length = 80)
    private String categoria;

    private Integer estoque;

    @Column(length = 30)
    private String status;

    private Double peso;
    private Double altura;
    private Double largura;
    private Double profundidade;

    @Column(name = "minutos_acabamento")
    private Integer minutosAcabamento;

    private Boolean personalizado;

    public Produto() {
    }

    public Produto(
            String nome,
            String descricao,
            String material,
            String tempoImpressao,
            BigDecimal preco,
            String imagemUrl
    ) {
        this.nome = nome;
        this.descricao = descricao;
        this.material = material;
        this.tempoImpressao = tempoImpressao;
        this.preco = preco;
        this.imagemUrl = imagemUrl;
        this.status = "Disponível";
        this.estoque = 10;
        this.personalizado = false;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public String getMaterial() {
        return material;
    }

    public void setMaterial(String material) {
        this.material = material;
    }

    public String getTempoImpressao() {
        return tempoImpressao;
    }

    public void setTempoImpressao(String tempoImpressao) {
        this.tempoImpressao = tempoImpressao;
    }

    public BigDecimal getPreco() {
        return preco;
    }

    public void setPreco(BigDecimal preco) {
        this.preco = preco;
    }

    public String getImagemUrl() {
        return imagemUrl;
    }

    public void setImagemUrl(String imagemUrl) {
        this.imagemUrl = imagemUrl;
    }

    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public Integer getEstoque() {
        return estoque;
    }

    public void setEstoque(Integer estoque) {
        this.estoque = estoque;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Double getPeso() {
        return peso;
    }

    public void setPeso(Double peso) {
        this.peso = peso;
    }

    public Double getAltura() {
        return altura;
    }

    public void setAltura(Double altura) {
        this.altura = altura;
    }

    public Double getLargura() {
        return largura;
    }

    public void setLargura(Double largura) {
        this.largura = largura;
    }

    public Double getProfundidade() {
        return profundidade;
    }

    public void setProfundidade(Double profundidade) {
        this.profundidade = profundidade;
    }

    public Integer getMinutosAcabamento() {
        return minutosAcabamento;
    }

    public void setMinutosAcabamento(Integer minutosAcabamento) {
        this.minutosAcabamento = minutosAcabamento;
    }

    public Boolean getPersonalizado() {
        return personalizado;
    }

    public void setPersonalizado(Boolean personalizado) {
        this.personalizado = personalizado;
    }
}
