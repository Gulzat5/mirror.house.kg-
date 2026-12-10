package kg.mirrorhouse.configurator;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import kg.mirrorhouse.configurator.dto.MirrorConfigDto;
import kg.mirrorhouse.configurator.dto.PriceBreakdownDto;
import kg.mirrorhouse.configurator.service.PriceCalculator;
import kg.mirrorhouse.configurator.service.PriceCalculator.OptionRule;
import kg.mirrorhouse.configurator.service.PriceCalculator.SettingsRule;
import kg.mirrorhouse.exception.BusinessValidationException;
import org.junit.jupiter.api.Test;

class PriceCalculatorTest {

    private final PriceCalculator calculator = new PriceCalculator();

    private final SettingsRule settings = new SettingsRule(
            new BigDecimal("6800"),
            new BigDecimal("3500"),
            new BigDecimal("6"),
            new BigDecimal("450"),
            30,
            200,
            30,
            4,
            140,
            2,
            new BigDecimal("10.5")
    );

    private final List<OptionRule> options = List.of(
            new OptionRule("SHAPE", "RECTANGLE", "MULTIPLIER", new BigDecimal("1.00"), Map.of(), true),
            new OptionRule("SHAPE", "CIRCLE", "MULTIPLIER", new BigDecimal("1.12"), Map.of(), true),
            new OptionRule("SHAPE", "OVAL", "MULTIPLIER", new BigDecimal("1.15"), Map.of(), true),
            new OptionRule("MIRROR_TYPE", "REGULAR", "MULTIPLIER", new BigDecimal("1.00"), Map.of(), true),
            new OptionRule("FRAME_MATERIAL", "NONE", "PER_METER", new BigDecimal("320"), Map.of("kgPerMeter", 0), true),
            new OptionRule("FRAME_MATERIAL", "ALUMINUM", "PER_METER", new BigDecimal("1150"), Map.of("kgPerMeter", 0.45), true),
            new OptionRule("LIGHT_TYPE", "NONE", "NONE", BigDecimal.ZERO, Map.of(), true),
            new OptionRule("LIGHT_TYPE", "FLOATING", "PER_METER", new BigDecimal("850"), Map.of("leadTimeExtraDays", 1), true),
            new OptionRule("LIGHT_EXTRA", "POWER_SUPPLY", "FIXED", new BigDecimal("900"), Map.of(), true),
            new OptionRule("LIGHT_EXTRA", "TOUCH_SWITCH", "FIXED", new BigDecimal("750"), Map.of(), true),
            new OptionRule("ENGRAVING_METHOD", "SANDBLAST", "PER_CHAR", new BigDecimal("70"), Map.of("fixedBase", 900), true),
            new OptionRule("MOUNT", "WALL", "NONE", BigDecimal.ZERO, Map.of(), true)
    );

    @Test
    void shouldCalculateStandardRectangleWithFloatingLight() {
        MirrorConfigDto cfg = baseConfig("RECTANGLE", 60, 80, null, "NONE", "FLOATING");
        PriceBreakdownDto result = calculator.calculate(cfg, options, settings);

        assertEquals(new BigDecimal("0.4800"), result.getAreaM2());
        assertEquals(new BigDecimal("2.8000"), result.getPerimeterM());
        assertEquals(new BigDecimal("3264"), result.getGlass());
        assertEquals(new BigDecimal("896"), result.getFrame());
        assertEquals(new BigDecimal("4030"), result.getLight());
        assertTrue(result.getTotal().compareTo(new BigDecimal("8000")) > 0);
    }

    @Test
    void shouldApplyReinforcementForOversizeAluminumFrame() {
        MirrorConfigDto cfg = baseConfig("RECTANGLE", 80, 170, null, "ALUMINUM", "NONE");
        PriceBreakdownDto result = calculator.calculate(cfg, options, settings);

        assertTrue(result.isReinforcementApplied());
        assertEquals(6, result.getLeadTimeDays());
    }

    @Test
    void shouldRejectOutOfBoundsDimensions() {
        MirrorConfigDto cfg = baseConfig("CIRCLE", null, null, 250, "NONE", "NONE");
        assertThrows(BusinessValidationException.class, () -> calculator.calculate(cfg, options, settings));
    }

    private MirrorConfigDto baseConfig(
            String shape, Integer w, Integer h, Integer d, String frameMat, String lightType
    ) {
        MirrorConfigDto dto = new MirrorConfigDto();
        dto.setShape(shape);
        dto.setWidthCm(w);
        dto.setHeightCm(h);
        dto.setDiameterCm(d);
        dto.setMirrorType("REGULAR");

        MirrorConfigDto.FrameConfigDto frame = new MirrorConfigDto.FrameConfigDto();
        frame.setMaterial(frameMat);
        frame.setColor("BLACK");
        dto.setFrame(frame);

        MirrorConfigDto.LightConfigDto light = new MirrorConfigDto.LightConfigDto();
        light.setType(lightType);
        light.setTemperature("WARM");
        light.setTouchSwitch(true);
        dto.setLight(light);

        MirrorConfigDto.MountConfigDto mount = new MirrorConfigDto.MountConfigDto();
        mount.setOrientation("VERTICAL");
        mount.setType("WALL");
        dto.setMount(mount);
        return dto;
    }
}
