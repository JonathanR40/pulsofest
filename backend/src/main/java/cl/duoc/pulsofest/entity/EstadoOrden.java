package cl.duoc.pulsofest.entity;

import java.util.Locale;

/** Estado de una orden de compra (reserva). */
public enum EstadoOrden {
    PAGADA,
    RECHAZADA,
    CANCELADA;

    public static EstadoOrden desde(String texto) {
        return EstadoOrden.valueOf(texto.trim().toUpperCase(Locale.ROOT));
    }

    public String enMinuscula() {
        return name().toLowerCase(Locale.ROOT);
    }
}
