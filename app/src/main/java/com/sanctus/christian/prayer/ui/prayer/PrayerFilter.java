package com.sanctus.christian.prayer.ui.prayer;

import com.sanctus.christian.prayer.data.local.entity.PrayerEntity;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

final class PrayerFilter {
    private PrayerFilter() {}

    static List<PrayerEntity> apply(List<PrayerEntity> source, String category, String query) {
        List<PrayerEntity> result = new ArrayList<>();
        String term = normalize(query.trim());
        for (PrayerEntity prayer : source) {
            if ("lectio".equals(category)) {
                if (prayer.name == null || !prayer.name.startsWith("Lectio Divina")) continue;
            } else if ("saved".equals(category)) {
                if (!prayer.isFavorite) continue;
            } else if (!category.isEmpty() && !category.equals(prayer.category)) {
                continue;
            }
            if (term.isEmpty() || normalize(prayer.name).contains(term)
                    || normalize(prayer.content).contains(term)) result.add(prayer);
        }
        return result;
    }

    private static String normalize(String value) {
        if (value == null) return "";
        return value.replace('İ', 'I').replace('ı', 'i').toLowerCase(Locale.ROOT);
    }
}
