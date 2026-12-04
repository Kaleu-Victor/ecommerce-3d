package com.loja3d.backend.servicos;

import com.loja3d.backend.modelos.ItemPedido;
import com.loja3d.backend.modelos.Pedido;
import com.loja3d.backend.modelos.PerfilUsuario;
import com.loja3d.backend.modelos.Produto;
import com.loja3d.backend.modelos.StatusPedido;
import com.loja3d.backend.modelos.Usuario;
import com.loja3d.backend.repositorios.PedidoRepositorio;
import com.loja3d.backend.repositorios.ProdutoRepositorio;
import com.loja3d.backend.repositorios.UsuarioRepositorio;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Semeadura automática inicial do banco de dados (CommandLineRunner).
 * Executa na subida da aplicação e popula os registros iniciais apenas
 * quando as tabelas ainda estiverem vazias.
 */
@Component
public class InicializadorDados implements CommandLineRunner {

    private final ProdutoRepositorio produtoRepositorio;
    private final UsuarioRepositorio usuarioRepositorio;
    private final PedidoRepositorio pedidoRepositorio;

    public InicializadorDados(
            ProdutoRepositorio produtoRepositorio,
            UsuarioRepositorio usuarioRepositorio,
            PedidoRepositorio pedidoRepositorio
    ) {
        this.produtoRepositorio = produtoRepositorio;
        this.usuarioRepositorio = usuarioRepositorio;
        this.pedidoRepositorio = pedidoRepositorio;
    }

    @Override
    public void run(String... args) {
        semearProdutos();
        semearUsuarioAdmin();
        semearUsuarioCliente();
        semearPedidoExemplo();
    }

    private void semearProdutos() {
        if (produtoRepositorio.count() > 0) {
            return;
        }

        Produto p1 = new Produto(
                "Suporte para Notebook Ergonômico",
                "Estrutura modular em PETG de alta rigidez com canal de ventilação passiva e ângulo ergonômico de 15°.",
                "PETG",
                "4h 30m",
                new BigDecimal("45.90"),
                "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80"
        );
        p1.setCategoria("Organização");
        p1.setPeso(185.0);
        p1.setAltura(9.5);
        p1.setLargura(24.0);
        p1.setProfundidade(22.0);
        p1.setMinutosAcabamento(15);

        Produto p2 = new Produto(
                "Vaso Decorativo Geométrico",
                "Peça arquitetônica com geometria facetada impressa em camadas ultrafinas de 0.12mm em PLA fosco.",
                "PLA",
                "2h 15m",
                new BigDecimal("29.90"),
                "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80"
        );
        p2.setCategoria("Decoração");
        p2.setPeso(95.0);
        p2.setAltura(14.0);
        p2.setLargura(11.0);
        p2.setProfundidade(11.0);
        p2.setMinutosAcabamento(10);

        Produto p3 = new Produto(
                "Action Figure — Guerreiro de Precisão",
                "Miniatura colecionável em resina fotopolímero 8K curada em UV, com riqueza extrema de detalhes.",
                "Resina",
                "8h 00m",
                new BigDecimal("120.00"),
                "https://images.unsplash.com/photo-1608889175123-8ee362201f81?auto=format&fit=crop&w=800&q=80"
        );
        p3.setCategoria("Personagens e colecionáveis");
        p3.setPeso(140.0);
        p3.setAltura(18.0);
        p3.setLargura(9.0);
        p3.setProfundidade(9.0);
        p3.setMinutosAcabamento(40);
        p3.setPersonalizado(true);

        Produto p4 = new Produto(
                "Dock Organizador Modular de Mesa",
                "Estação compacta para cabos USB-C, cartões SD, canetas e controle de fone, projetada para setups minimalistas.",
                "PETG",
                "3h 45m",
                new BigDecimal("64.90"),
                "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80"
        );
        p4.setCategoria("Organização");
        p4.setPeso(160.0);
        p4.setAltura(6.0);
        p4.setLargura(20.0);
        p4.setProfundidade(12.0);
        p4.setMinutosAcabamento(15);

        produtoRepositorio.saveAll(List.of(p1, p2, p3, p4));
        System.out.println("[3DStore] 4 produtos 3D iniciais cadastrados automaticamente no banco.");
    }

    private void semearUsuarioAdmin() {
        if (usuarioRepositorio.existsByEmailIgnoreCase("admin@loja3d.com")) {
            return;
        }

        Usuario admin = new Usuario(
                "Administrador 3DStore",
                "admin@loja3d.com",
                "123456",
                PerfilUsuario.ADMIN
        );
        admin.setEndereco("Laboratório de Manufatura Aditiva, Bloco B");
        admin.setTelefone("(11) 99999-0000");

        usuarioRepositorio.save(admin);
        System.out.println("[3DStore] Usuário administrador padrão criado (admin@loja3d.com / 123456).");
    }

    private void semearUsuarioCliente() {
        if (usuarioRepositorio.existsByEmailIgnoreCase("cliente@loja3d.com")) {
            return;
        }

        Usuario cliente = new Usuario(
                "Cliente Teste",
                "cliente@loja3d.com",
                "123456",
                PerfilUsuario.CLIENTE
        );
        cliente.setTelefone("(11) 98888-0000");
        cliente.setEndereco("Rua das Impressoras 3D, 100");

        usuarioRepositorio.save(cliente);
        System.out.println("[3DStore] Usuário cliente padrão criado (cliente@loja3d.com / 123456).");
    }

    private void semearPedidoExemplo() {
        if (pedidoRepositorio.count() > 0) {
            return;
        }

        ItemPedido itemInicial = new ItemPedido(
                1L,
                "Suporte para Notebook Ergonômico",
                1,
                new BigDecimal("45.90")
        );

        Pedido pedidoExemplo = new Pedido(
                "Administrador 3DStore",
                "admin@loja3d.com",
                LocalDateTime.now().minusHours(2),
                StatusPedido.EM_IMPRESSAO,
                new BigDecimal("60.90"),
                List.of(itemInicial)
        );

        pedidoRepositorio.save(pedidoExemplo);
        System.out.println("[3DStore] Pedido de demonstração #1 criado na fila de impressão.");
    }
}
