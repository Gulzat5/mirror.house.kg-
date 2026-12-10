package kg.mirrorhouse.catalog.controller;

import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CatalogController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping("/catalog")
    public Map<String, Object> getCatalog() {
        List<Map<String, Object>> categories = jdbcTemplate.queryForList(
                "SELECT id, slug, name, sort_order AS \"sortOrder\", active FROM category WHERE active = TRUE ORDER BY sort_order"
        );
        List<Map<String, Object>> products = jdbcTemplate.queryForList(
                "SELECT id, slug, category_id AS \"categoryId\", name, description, kind, price, width_cm AS \"widthCm\", height_cm AS \"heightCm\", shape_code AS \"shapeCode\", stock_qty AS \"stockQty\", default_config::text AS \"defaultConfig\", popular, active FROM product WHERE active = TRUE ORDER BY id"
        );
        return Map.of("categories", categories, "products", products);
    }

    @GetMapping("/products/{slugOrId}")
    public ResponseEntity<Map<String, Object>> getProduct(@PathVariable String slugOrId) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT id, slug, category_id AS \"categoryId\", name, description, kind, price, width_cm AS \"widthCm\", height_cm AS \"heightCm\", shape_code AS \"shapeCode\", stock_qty AS \"stockQty\", default_config::text AS \"defaultConfig\", popular, active FROM product WHERE active = TRUE AND (slug = ? OR CAST(id AS TEXT) = ?)",
                slugOrId,
                slugOrId
        );
        return rows.isEmpty() ? ResponseEntity.notFound().build() : ResponseEntity.ok(rows.getFirst());
    }
}
