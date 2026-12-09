package cl.duoc.pulsofest.service;

import cl.duoc.pulsofest.dto.OrdenDtos.PagoRequest;
import cl.duoc.pulsofest.entity.MetodoPago;
import cl.duoc.pulsofest.exception.ApiException;
import org.springframework.stereotype.Service;

import java.time.YearMonth;
import java.time.ZoneId;

/**
 * Pasarela de pago SIMULADA (no se conecta a ningún banco).
 * Reglas:
 *   - Transferencia                     -> aprobada
 *   - Tarjeta que termina en 0000       -> RECHAZADA (para probar el flujo de error)
 *   - Cualquier otra tarjeta válida     -> aprobada
 * Antes de decidir, valida el formato de la tarjeta (Luhn, vencimiento y CVV):
 * aunque el frontend ya lo valida, el servidor NUNCA confía en lo que envía el navegador.
 */
@Service
public class PagoService {

    public static final String SUFIJO_RECHAZO = "0000";
    public static final String MENSAJE_RECHAZO = "El banco rechazó la tarjeta. Prueba con otro medio de pago.";
    private static final ZoneId ZONA = ZoneId.of("America/Santiago");

    /** Resultado del pago: aprobado o no, el motivo y los últimos 4 dígitos (si hubo tarjeta). */
    public record Resultado(boolean aprobado, String motivo, String ultimos4) {
    }

    public Resultado procesar(PagoRequest pago, int total) {
        if (total <= 0) {
            throw ApiException.badRequest("El monto a pagar no es válido");
        }
        MetodoPago metodo = MetodoPago.desde(pago.metodo());
        if (!metodo.usaTarjeta()) {
            return new Resultado(true, null, null);
        }

        String numero = pago.numeroTarjeta() == null ? "" : pago.numeroTarjeta().replaceAll("\\s", "");
        if (!numero.matches("\\d{16}") || !cumpleLuhn(numero)) {
            throw ApiException.badRequest("El número de tarjeta no es válido");
        }
        if (!vencimientoValido(pago.vencimiento())) {
            throw ApiException.badRequest("La tarjeta está vencida o el vencimiento no es MM/AA");
        }
        if (pago.cvv() == null || !pago.cvv().matches("\\d{3}")) {
            throw ApiException.badRequest("El CVV son 3 dígitos");
        }
        if (pago.titular() == null || pago.titular().isBlank()) {
            throw ApiException.badRequest("El titular es obligatorio");
        }

        String ultimos4 = numero.substring(12);
        if (numero.endsWith(SUFIJO_RECHAZO)) {
            return new Resultado(false, MENSAJE_RECHAZO, ultimos4);
        }
        return new Resultado(true, null, ultimos4);
    }

    /** Algoritmo de Luhn: el mismo que usan los bancos para detectar tarjetas mal escritas. */
    static boolean cumpleLuhn(String numero) {
        int suma = 0;
        for (int i = 0; i < numero.length(); i++) {
            int digito = numero.charAt(numero.length() - 1 - i) - '0';
            if (i % 2 == 1) {
                digito *= 2;
                if (digito > 9) digito -= 9;
            }
            suma += digito;
        }
        return suma % 10 == 0;
    }

    /** "MM/AA": la tarjeta sirve hasta el último día del mes indicado. */
    static boolean vencimientoValido(String vencimiento) {
        if (vencimiento == null || !vencimiento.matches("\\d{2}/\\d{2}")) return false;
        int mes = Integer.parseInt(vencimiento.substring(0, 2));
        int anio = 2000 + Integer.parseInt(vencimiento.substring(3));
        if (mes < 1 || mes > 12) return false;
        return !YearMonth.of(anio, mes).isBefore(YearMonth.now(ZONA));
    }
}
