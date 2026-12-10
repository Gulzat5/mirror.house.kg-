package kg.mirrorhouse.payment.service;

import java.math.BigDecimal;

public interface PaymentProvider {
    record PaymentResult(String provider, String externalId, String status, String message) {}

    PaymentResult initializePayment(String orderNumber, BigDecimal amount, String methodCode, int prepaymentPercent);
}
