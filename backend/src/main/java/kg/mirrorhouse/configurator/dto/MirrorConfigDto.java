package kg.mirrorhouse.configurator.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class MirrorConfigDto {
    @NotBlank
    private String shape;
    private Integer widthCm;
    private Integer heightCm;
    private Integer diameterCm;
    @NotBlank
    private String mirrorType;
    @NotNull
    @Valid
    private FrameConfigDto frame;
    @NotNull
    @Valid
    private LightConfigDto light;
    @Valid
    private EngravingConfigDto engraving;
    @NotNull
    @Valid
    private MountConfigDto mount;

    @Data
    public static class FrameConfigDto {
        @NotBlank
        private String material;
        @NotBlank
        private String color;
    }

    @Data
    public static class LightConfigDto {
        @NotBlank
        private String type;
        @NotBlank
        private String temperature;
        private boolean touchSwitch;
        private boolean dimmer;
        private boolean defog;
    }

    @Data
    public static class EngravingConfigDto {
        private String text;
        private String font;
        private String method;
        private String position;
        private String color;
    }

    @Data
    public static class MountConfigDto {
        @NotBlank
        private String orientation;
        @NotBlank
        private String type;
    }
}
