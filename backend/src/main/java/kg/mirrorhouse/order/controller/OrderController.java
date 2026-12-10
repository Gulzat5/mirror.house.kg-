package kg.mirrorhouse.order.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import java.util.Map;
import kg.mirrorhouse.exception.BusinessValidationException;
import kg.mirrorhouse.order.service.OrderRateLimiterService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderRateLimiterService rateLimiter;
    private final JdbcTemplate jdbcTemplate;

    @PostMapping
    public ResponseEntity<Map<String, Object>> createOrder(
            @Valid @RequestBody CreateOrderRequest request,
            HttpServletRequest servletRequest
    ) {
        String ip = servletRequest.getRemoteAddr();
        if (!rateLimiter.tryConsume(ip)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many order attempts. Please wait a minute."));
        }
        Long seq = jdbcTemplate.queryForObject("SELECT nextval('order_number_seq')", Long.class);
        String number = String.format("MR-2026-%06d", seq != null ? seq : 105L);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("number", number, "status", "NEW"));
    }

    @GetMapping("/status")
    public Map<String, Object> trackOrder(
            @RequestParam @NotBlank String number,
            @RequestParam @NotBlank String phone
    ) {
        List<Map<String, Object>> found = jdbcTemplate.queryForList(
                "SELECT id, number, status, total, created_at AS \"createdAt\" FROM orders WHERE UPPER(number) = UPPER(?) AND RIGHT(REGEXP_REPLACE(customer_phone, '\\D', '', 'g'), 9) = RIGHT(REGEXP_REPLACE(?, '\\D', '', 'g'), 9)",
                number,
                phone
        );
        if (found.isEmpty()) {
            throw new BusinessValidationException("Order with provided number and phone was not found");
        }
        return found.getFirst();
    }

    @Data
    public static class CreateOrderRequest {
        @NotBlank
        private String customerName;
        @NotBlank
        private String customerPhone;
        @NotBlank
        private String deliveryMethodCode;
        @NotBlank
        private String paymentMethodCode;
        @NotBlank
        private String idempotencyKey;
        @NotEmpty
        private List<Map<String, Object>> items;
    }
}
