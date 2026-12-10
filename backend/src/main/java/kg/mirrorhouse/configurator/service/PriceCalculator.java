package kg.mirrorhouse.configurator.service;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import kg.mirrorhouse.configurator.dto.MirrorConfigDto;
import kg.mirrorhouse.configurator.dto.PriceBreakdownDto;
import kg.mirrorhouse.exception.BusinessValidationException;
import org.springframework.stereotype.Service;

/**
 * Pure server-side mirror pricing calculator using BigDecimal (scale 4 intermediate, HALF_UP integer final).
 * Free of database dependencies so it can be unit-tested directly.
 */
@Service
public class PriceCalculator {

    private static final int SCALE = 4;
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);
    private static final BigDecimal TEN_THOUSAND = BigDecimal.valueOf(10_000);
    private static final BigDecimal PI = BigDecimal.valueOf(Math.PI);
    private static final BigDecimal REINFORCEMENT_FACTOR = new BigDecimal("1.3000");

    public record OptionRule(
            String groupCode,
            String code,
            String priceModel,
            BigDecimal priceValue,
            Map<String, Object> params,
            boolean active
    ) {}

    public record SettingsRule(
            BigDecimal basePricePerM2,
            BigDecimal minOrderPrice,
            BigDecimal packagingPercent,
            BigDecimal packagingMin,
            int minSizeCm,
            int maxSizeCm,
            int maxTextLength,
            int baseLeadTimeDays,
            int oversizeThresholdCm,
            int oversizeExtraDays,
            BigDecimal glassKgPerM2
    ) {}

    public void validate(MirrorConfigDto config, SettingsRule settings) {
        if ("CIRCLE".equals(config.getShape())) {
            Integer d = config.getDiameterCm();
            if (d == null || d < settings.minSizeCm() || d > settings.maxSizeCm()) {
                throw new BusinessValidationException(
                        "Diameter must be between " + settings.minSizeCm() + " and " + settings.maxSizeCm() + " cm");
            }
        } else {
            Integer w = config.getWidthCm();
            Integer h = config.getHeightCm();
            if (w == null || w < settings.minSizeCm() || w > settings.maxSizeCm()) {
                throw new BusinessValidationException(
                        "Width must be between " + settings.minSizeCm() + " and " + settings.maxSizeCm() + " cm");
            }
            if (h == null || h < settings.minSizeCm() || h > settings.maxSizeCm()) {
                throw new BusinessValidationException(
                        "Height must be between " + settings.minSizeCm() + " and " + settings.maxSizeCm() + " cm");
            }
        }
        if (config.getEngraving() != null && config.getEngraving().getText() != null
                && config.getEngraving().getText().trim().length() > settings.maxTextLength()) {
            throw new BusinessValidationException(
                    "Engraving text cannot exceed " + settings.maxTextLength() + " characters");
        }
    }

    public PriceBreakdownDto calculate(
            MirrorConfigDto config,
            List<OptionRule> options,
            SettingsRule settings
    ) {
        validate(config, settings);

        boolean isCircle = "CIRCLE".equals(config.getShape());
        int w = isCircle ? config.getDiameterCm() : config.getWidthCm();
        int h = isCircle ? config.getDiameterCm() : config.getHeightCm();

        BigDecimal bdW = BigDecimal.valueOf(w);
        BigDecimal bdH = BigDecimal.valueOf(h);

        BigDecimal areaM2;
        BigDecimal perimeterM;

        if (isCircle) {
            areaM2 = PI.multiply(bdW).multiply(bdW)
                    .divide(BigDecimal.valueOf(4), SCALE, RoundingMode.HALF_UP)
                    .divide(TEN_THOUSAND, SCALE, RoundingMode.HALF_UP);
            perimeterM = PI.multiply(bdW).divide(HUNDRED, SCALE, RoundingMode.HALF_UP);
        } else if ("OVAL".equals(config.getShape())) {
            BigDecimal a = bdW.divide(BigDecimal.valueOf(2), SCALE, RoundingMode.HALF_UP);
            BigDecimal b = bdH.divide(BigDecimal.valueOf(2), SCALE, RoundingMode.HALF_UP);
            areaM2 = PI.multiply(a).multiply(b).divide(TEN_THOUSAND, SCALE, RoundingMode.HALF_UP);
            BigDecimal aMinusB = a.subtract(b);
            BigDecimal aPlusB = a.add(b);
            BigDecimal hVal = aMinusB.multiply(aMinusB)
                    .divide(aPlusB.multiply(aPlusB), SCALE, RoundingMode.HALF_UP);
            BigDecimal threeH = hVal.multiply(BigDecimal.valueOf(3));
            BigDecimal sqrtTerm = BigDecimal.valueOf(4).subtract(threeH).sqrt(MathContext.DECIMAL64);
            BigDecimal denom = BigDecimal.TEN.add(sqrtTerm);
            BigDecimal circCm = PI.multiply(aPlusB).multiply(BigDecimal.ONE.add(threeH.divide(denom, SCALE, RoundingMode.HALF_UP)));
            perimeterM = circCm.divide(HUNDRED, SCALE, RoundingMode.HALF_UP);
        } else {
            BigDecimal factor = switch (config.getShape()) {
                case "DROP" -> new BigDecimal("0.8800");
                case "ARCH" -> new BigDecimal("0.9400");
                default -> BigDecimal.ONE;
            };
            areaM2 = bdW.multiply(bdH).divide(TEN_THOUSAND, SCALE, RoundingMode.HALF_UP).multiply(factor)
                    .setScale(SCALE, RoundingMode.HALF_UP);
            perimeterM = bdW.add(bdH).multiply(BigDecimal.valueOf(2)).divide(HUNDRED, SCALE, RoundingMode.HALF_UP);
        }

        BigDecimal shapeMult = findMultiplier(options, "SHAPE", config.getShape());
        BigDecimal mirrorMult = findMultiplier(options, "MIRROR_TYPE", config.getMirrorType());

        BigDecimal glassRaw = areaM2
                .multiply(settings.basePricePerM2())
                .multiply(shapeMult)
                .multiply(mirrorMult);

        Optional<OptionRule> frameOpt = findOption(options, "FRAME_MATERIAL", config.getFrame().getMaterial());
        BigDecimal frameRaw = frameOpt.map(opt -> applyModel(opt, perimeterM, areaM2)).orElse(BigDecimal.ZERO);

        List<String> adjustments = new ArrayList<>();
        boolean reinforced = false;
        int maxSide = Math.max(w, h);
        if (maxSide > settings.oversizeThresholdCm() && "ALUMINUM".equals(config.getFrame().getMaterial())) {
            frameRaw = frameRaw.multiply(REINFORCEMENT_FACTOR);
            reinforced = true;
            adjustments.add("Reinforced aluminum profile applied for oversized mirror (+30%).");
        }

        Optional<OptionRule> mountOpt = findOption(options, "MOUNT", config.getMount().getType());
        if (mountOpt.isPresent() && "FIXED".equals(mountOpt.get().priceModel())) {
            frameRaw = frameRaw.add(mountOpt.get().priceValue());
        }

        BigDecimal lightRaw = BigDecimal.ZERO;
        Optional<OptionRule> lightOpt = findOption(options, "LIGHT_TYPE", config.getLight().getType());
        if (!"NONE".equals(config.getLight().getType()) && lightOpt.isPresent()) {
            lightRaw = lightRaw.add(applyModel(lightOpt.get(), perimeterM, areaM2));
            lightRaw = lightRaw.add(findFixed(options, "LIGHT_EXTRA", "POWER_SUPPLY"));
            if (config.getLight().isTouchSwitch()) {
                lightRaw = lightRaw.add(findFixed(options, "LIGHT_EXTRA", "TOUCH_SWITCH"));
            }
            if (config.getLight().isDimmer()) {
                lightRaw = lightRaw.add(findFixed(options, "LIGHT_EXTRA", "DIMMER"));
            }
            if (config.getLight().isDefog()) {
                Optional<OptionRule> defog = findOption(options, "LIGHT_EXTRA", "DEFOG");
                if (defog.isPresent()) {
                    lightRaw = lightRaw.add(applyModel(defog.get(), perimeterM, areaM2));
                }
            }
        }

        BigDecimal engravingRaw = BigDecimal.ZERO;
        Optional<OptionRule> engOpt = Optional.empty();
        if (config.getEngraving() != null && config.getEngraving().getText() != null
                && !config.getEngraving().getText().trim().isEmpty()) {
            int cleanLen = config.getEngraving().getText().trim().length();
            engOpt = findOption(options, "ENGRAVING_METHOD", config.getEngraving().getMethod());
            if (engOpt.isPresent()) {
                BigDecimal fixedBase = getParamBigDecimal(engOpt.get(), "fixedBase", BigDecimal.ZERO);
                engravingRaw = fixedBase.add(engOpt.get().priceValue().multiply(BigDecimal.valueOf(cleanLen)));
            }
        }

        BigDecimal glass = glassRaw.setScale(0, RoundingMode.HALF_UP);
        BigDecimal frame = frameRaw.setScale(0, RoundingMode.HALF_UP);
        BigDecimal light = lightRaw.setScale(0, RoundingMode.HALF_UP);
        BigDecimal engraving = engravingRaw.setScale(0, RoundingMode.HALF_UP);
        BigDecimal subtotal = glass.add(frame).add(light).add(engraving);

        BigDecimal packCalc = subtotal.multiply(settings.packagingPercent()).divide(HUNDRED, SCALE, RoundingMode.HALF_UP);
        BigDecimal packaging = packCalc.max(settings.packagingMin()).setScale(0, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(packaging).max(settings.minOrderPrice()).setScale(0, RoundingMode.HALF_UP);

        BigDecimal frameKgPerM = frameOpt.map(o -> getParamBigDecimal(o, "kgPerMeter", new BigDecimal("0.35")))
                .orElse(BigDecimal.ZERO);
        BigDecimal lightKg = !"NONE".equals(config.getLight().getType()) ? new BigDecimal("0.8") : BigDecimal.ZERO;
        BigDecimal standKg = "STAND".equals(config.getMount().getType()) ? new BigDecimal("2.4") : BigDecimal.ZERO;
        BigDecimal weightKg = areaM2.multiply(settings.glassKgPerM2())
                .add(perimeterM.multiply(frameKgPerM))
                .add(lightKg)
                .add(standKg)
                .setScale(1, RoundingMode.HALF_UP);

        int leadTimeDays = settings.baseLeadTimeDays()
                + (maxSide > settings.oversizeThresholdCm() ? settings.oversizeExtraDays() : 0)
                + Math.max(
                        lightOpt.map(o -> getParamInt(o, "leadTimeExtraDays")).orElse(0),
                        frameOpt.map(o -> getParamInt(o, "leadTimeExtraDays")).orElse(0)
                )
                + engOpt.map(o -> getParamInt(o, "leadTimeExtraDays")).orElse(0);

        return PriceBreakdownDto.builder()
                .glass(glass)
                .frame(frame)
                .light(light)
                .engraving(engraving)
                .packaging(packaging)
                .subtotal(subtotal)
                .total(total)
                .areaM2(areaM2)
                .perimeterM(perimeterM)
                .weightKg(weightKg)
                .leadTimeDays(leadTimeDays)
                .adjustments(adjustments)
                .reinforcementApplied(reinforced)
                .build();
    }

    private Optional<OptionRule> findOption(List<OptionRule> options, String group, String code) {
        return options.stream()
                .filter(o -> o.active() && o.groupCode().equals(group) && o.code().equals(code))
                .findFirst();
    }

    private BigDecimal findMultiplier(List<OptionRule> options, String group, String code) {
        return findOption(options, group, code)
                .filter(o -> "MULTIPLIER".equals(o.priceModel()))
                .map(OptionRule::priceValue)
                .orElse(BigDecimal.ONE);
    }

    private BigDecimal findFixed(List<OptionRule> options, String group, String code) {
        return findOption(options, group, code)
                .map(OptionRule::priceValue)
                .orElse(BigDecimal.ZERO);
    }

    private BigDecimal applyModel(OptionRule opt, BigDecimal perimeterM, BigDecimal areaM2) {
        return switch (opt.priceModel()) {
            case "PER_METER" -> perimeterM.multiply(opt.priceValue());
            case "PER_M2" -> areaM2.multiply(opt.priceValue());
            case "FIXED" -> opt.priceValue();
            default -> BigDecimal.ZERO;
        };
    }

    private BigDecimal getParamBigDecimal(OptionRule opt, String key, BigDecimal fallback) {
        Object val = opt.params() != null ? opt.params().get(key) : null;
        return val != null ? new BigDecimal(val.toString()) : fallback;
    }

    private int getParamInt(OptionRule opt, String key) {
        Object val = opt.params() != null ? opt.params().get(key) : null;
        return val != null ? Integer.parseInt(val.toString()) : 0;
    }
}
