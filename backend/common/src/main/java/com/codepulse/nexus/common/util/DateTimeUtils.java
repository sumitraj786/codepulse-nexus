package com.codepulse.nexus.common.util;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Objects;

public final class DateTimeUtils {

    private static final ZoneId UTC = ZoneId.of("UTC");
    private static final DateTimeFormatter ISO_FORMATTER = DateTimeFormatter.ISO_INSTANT;
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private DateTimeUtils() {}

    public static Instant now() {
        return Instant.now();
    }

    public static ZonedDateTime utcNow() {
        return ZonedDateTime.now(UTC);
    }

    public static String toIsoString(Instant instant) {
        return Objects.requireNonNullElse(instant, now()).toString();
    }

    public static String toFormattedDate(LocalDate date) {
        return date != null ? date.format(DATE_FORMATTER) : "";
    }

    public static String toFormattedDateTime(LocalDateTime dateTime) {
        return dateTime != null ? dateTime.format(DATETIME_FORMATTER) : "";
    }

    public static LocalDate toLocalDate(Instant instant, ZoneId zone) {
        return instant != null
                ? instant.atZone(zone != null ? zone : UTC).toLocalDate()
                : null;
    }

    public static LocalDate toLocalDate(Instant instant) {
        return toLocalDate(instant, UTC);
    }

    public static long daysBetween(Instant start, Instant end) {
        if (start == null || end == null) return 0;
        return ChronoUnit.DAYS.between(start, end);
    }

    public static long businessDaysBetween(LocalDate start, LocalDate end) {
        if (start == null || end == null) return 0;
        long days = ChronoUnit.DAYS.between(start, end);
        long businessDays = 0;
        for (int i = 0; i < days; i++) {
            DayOfWeek day = start.plusDays(i).getDayOfWeek();
            if (day != DayOfWeek.SATURDAY && day != DayOfWeek.SUNDAY) {
                businessDays++;
            }
        }
        return businessDays;
    }

    public static boolean isAfter(Instant instant, Instant reference) {
        if (instant == null || reference == null) return false;
        return instant.isAfter(reference);
    }

    public static boolean isBefore(Instant instant, Instant reference) {
        if (instant == null || reference == null) return false;
        return instant.isBefore(reference);
    }

    public static Instant min(Instant a, Instant b) {
        if (a == null) return b;
        if (b == null) return a;
        return a.isBefore(b) ? a : b;
    }

    public static Instant max(Instant a, Instant b) {
        if (a == null) return b;
        if (b == null) return a;
        return a.isAfter(b) ? a : b;
    }
}
