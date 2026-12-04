package com.loja3d.backend.modelos;

/**
 * Etapas da fila de produção 3D percorridas por um pedido.
 */
public enum StatusPedido {
    CONFIRMADO,
    NA_FILA,
    EM_IMPRESSAO,
    FINALIZADO
}
