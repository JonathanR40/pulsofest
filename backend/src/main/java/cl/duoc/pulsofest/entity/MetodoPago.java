package cl.duoc.pulsofest.entity;

import java.util.Locale;

/** Medios de pago aceptados por la pasarela simulada. */
public enum MetodoPago {
    CREDITO,
    DEBITO,
    TRANSFERENCIA;

    public static MetodoPago desde(String texto) {
        return MetodoPago.valueOf(texto.trim().toUpperCase(Locale.ROOT));
    }

    public String enMinuscula() {
        return name().toLowerCase(Locale.ROOT);
    }

    /** Crédito y débito piden datos de tarjeta; la transferencia no. */
    public boolean usaTarjeta() {
        return this != TRANSFERENCIA;
    }
}
