package kg.mirrorhouse.configurator.controller;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import kg.mirrorhouse.configurator.dto.MirrorConfigDto;
import kg.mirrorhouse.configurator.dto.PriceBreakdownDto;
import kg.mirrorhouse.configurator.service.PriceCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Exposes configurator options, pricing settings, and server-authoritative price calculation.
 */
@RestController
@RequestMapping("/api/configurator")
@RequiredArgsConstructor
public class ConfiguratorController {

    private final PriceCalculator priceCalculator;
    private final JdbcTemplate jdbcTemplate;

    @GetMapping("/options")
    public Map<String, Object> getOptions() {
        List<Map<String, Object>> options = jdbcTemplate.queryForList(
                "SELECT id, group_code AS \"groupCode\", code, name, description, price_model AS \"priceModel\", price_value AS \"priceValue\", params::text AS params, sort_order AS \"sortOrder\", active FROM config_option WHERE active = TRUE ORDER BY sort_order"
        );
        Map<String, Object> settings = jdbcTemplate.queryForMap(
                "SELECT currency, base_price_per_m2 AS \"basePricePerM2\", min_order_price AS \"minOrderPrice\", packaging_percent AS \"packagingPercent\", packaging_min AS \"packagingMin\", min_size_cm AS \"minSizeCm\", max_size_cm AS \"maxSizeCm\", max_text_length AS \"maxTextLength\", base_lead_time_days AS \"baseLeadTimeDays\", oversize_threshold_cm AS \"oversizeThresholdCm\", oversize_extra_days AS \"oversizeExtraDays\", glass_kg_per_m2 AS \"glassKgPerM2\", order_prefix AS \"orderPrefix\" FROM pricing_settings LIMIT 1"
        );
        return Map.of("options", options, "settings", settings);
    }

    @PostMapping("/price")
    public PriceBreakdownDto calculatePrice(@Valid @RequestBody MirrorConfigDto config) {
        var settingsRow = jdbcTemplate.queryForMap("SELECT * FROM pricing_settings LIMIT 1");
        PriceCalculator.SettingsRule settings = new PriceCalculator.SettingsRule(
                (java.math.BigDecimal) settingsRow.get("base_price_per_m2"),
                (java.math.BigDecimal) settingsRow.get("min_order_price"),
                (java.math.BigDecimal) settingsRow.get("packaging_percent"),
                (java.math.BigDecimal) settingsRow.get("packaging_min"),
                ((Number) settingsRow.get("min_size_cm")).intValue(),
                ((Number) settingsRow.get("max_size_cm")).intValue(),
                ((Number) settingsRow.get("max_text_length")).intValue(),
                ((Number) settingsRow.get("base_lead_time_days")).intValue(),
                ((Number) settingsRow.get("oversize_threshold_cm")).intValue(),
                ((Number) settingsRow.get("oversize_extra_days")).intValue(),
                (java.math.BigDecimal) settingsRow.get("glass_kg_per_m2")
        );

        List<PriceCalculator.OptionRule> rules = jdbcTemplate.query(
                "SELECT group_code, code, price_model, price_value, active FROM config_option WHERE active = TRUE",
                (rs, idx) -> new PriceCalculator.OptionRule(
                        rs.getString("group_code"),
                        rs.getString("code"),
                        rs.getString("price_model"),
                        rs.getBigDecimal("price_value"),
                        Map.of(),
                        rs.getBoolean("active")
                )
        );
        return priceCalculator.calculate(config, rules, settings);
    }
}
