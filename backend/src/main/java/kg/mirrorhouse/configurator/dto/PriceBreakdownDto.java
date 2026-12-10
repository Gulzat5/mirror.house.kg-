package kg.mirrorhouse.configurator.dto;

import java.math.BigDecimal;
import java.util.List;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class PriceBreakdownDto {
    BigDecimal glass;
    BigDecimal frame;
    BigDecimal light;
    BigDecimal engraving;
    BigDecimal packaging;
    BigDecimal subtotal;
    BigDecimal total;
    BigDecimal areaM2;
    BigDecimal perimeterM;
    BigDecimal weightKg;
    int leadTimeDays;
    List<String> adjustments;
    boolean reinforcementApplied;
}
