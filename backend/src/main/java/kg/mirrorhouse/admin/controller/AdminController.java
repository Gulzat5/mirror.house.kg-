package kg.mirrorhouse.admin.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.Map;
import kg.mirrorhouse.exception.BusinessValidationException;
import kg.mirrorhouse.security.JwtService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final JdbcTemplate jdbcTemplate;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @PostMapping("/login")
    public Map<String, String> login(@Valid @RequestBody LoginRequest request) {
        List<Map<String, Object>> users = jdbcTemplate.queryForList(
                "SELECT email, password_hash, role FROM app_user WHERE LOWER(email) = LOWER(?) AND active = TRUE",
                request.getEmail()
        );
        if (users.isEmpty()) {
            throw new BusinessValidationException("Invalid email or password");
        }
        Map<String, Object> user = users.getFirst();
        String hash = String.valueOf(user.get("password_hash"));
        if (!passwordEncoder.matches(request.getPassword(), hash)) {
            throw new BusinessValidationException("Invalid email or password");
        }
        String email = String.valueOf(user.get("email"));
        String role = String.valueOf(user.get("role"));
        return Map.of("token", jwtService.generateToken(email, role), "email", email, "role", role);
    }

    @GetMapping("/orders")
    public List<Map<String, Object>> listOrders() {
        return jdbcTemplate.queryForList(
                "SELECT id, number, customer_name AS \"customerName\", customer_phone AS \"customerPhone\", status, total, created_at AS \"createdAt\" FROM orders ORDER BY created_at DESC"
        );
    }

    @PatchMapping("/orders/{id}/status")
    public Map<String, Object> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request
    ) {
        jdbcTemplate.update(
                "UPDATE orders SET status = ?, updated_at = NOW() WHERE id = ?",
                request.getStatus(),
                id
        );
        return Map.of("id", id, "status", request.getStatus());
    }

    @Data
    public static class LoginRequest {
        @NotBlank
        private String email;
        @NotBlank
        private String password;
    }

    @Data
    public static class StatusUpdateRequest {
        @NotBlank
        private String status;
        private String note;
    }
}
