package com.sanctus.christian.prayer.ui.dashboard;

import com.sanctus.christian.prayer.data.local.entity.PrayerEntity;
import java.util.Arrays;
import org.junit.Test;
import static org.junit.Assert.*;

public class DashboardViewModelTest {
    @Test public void rotatesLocalPrayersWithoutMixingEnglishScripture() {
        PrayerEntity a = new PrayerEntity(), b = new PrayerEntity(), scripture = new PrayerEntity();
        a.language = b.language = "tr";
        scripture.language = "en";
        scripture.category = "scripture";
        assertSame(b, DashboardViewModel.pickLocal(Arrays.asList(a, scripture, b), "tr", 1));
        assertSame(a, DashboardViewModel.pickLocal(Arrays.asList(a, scripture, b), "tr", 2));
    }

    @Test public void missingLanguageRequestsFallback() {
        PrayerEntity p = new PrayerEntity();
        p.language = "en";
        assertNull(DashboardViewModel.pickLocal(Arrays.asList(p), "fr", 365));
        assertNull(DashboardViewModel.pickLocal(null, "tr", 1));
    }
}
