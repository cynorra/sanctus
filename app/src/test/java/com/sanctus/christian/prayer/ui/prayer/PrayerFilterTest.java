package com.sanctus.christian.prayer.ui.prayer;

import com.sanctus.christian.prayer.data.local.entity.PrayerEntity;
import org.junit.Test;
import static java.util.Arrays.asList;
import static org.junit.Assert.*;

public class PrayerFilterTest {
    private final PrayerEntity morning = new PrayerEntity(), guide = new PrayerEntity();

    public PrayerFilterTest() {
        morning.name = "Sabah";
        morning.content = "İyilik ve ışık";
        morning.category = "morning";
        guide.name = "Lectio Divina — Light";
        guide.isFavorite = true;
        guide.category = "devotional";
    }

    @Test public void categoryAndSearchApplyTogether() {
        assertTrue(PrayerFilter.apply(asList(morning, guide), "morning", "light").isEmpty());
        assertEquals(asList(morning), PrayerFilter.apply(asList(morning, guide), "morning", " İYİLİK ve IŞIK "));
    }

    @Test public void onlySavedPrayersMatch() {
        assertEquals(asList(guide), PrayerFilter.apply(asList(morning, guide), "saved", ""));
        guide.isFavorite = false;
        assertTrue(PrayerFilter.apply(asList(guide), "saved", "").isEmpty());
    }

    @Test public void onlyLectioGuidesMatch() {
        morning.category = "devotional";
        assertEquals(asList(guide), PrayerFilter.apply(asList(morning, guide), "lectio", "light"));
        assertEquals(asList(guide), PrayerFilter.apply(asList(morning, guide), "lectio", ""));
    }
}
