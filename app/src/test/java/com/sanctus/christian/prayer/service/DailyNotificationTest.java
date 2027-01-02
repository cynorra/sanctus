package com.sanctus.christian.prayer.service;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;

import java.util.Calendar;
import java.util.GregorianCalendar;
import org.junit.Test;

public class DailyNotificationTest {

    private static LiturgicalDays.Day on(int year, int month, int day) {
        return LiturgicalDays.on(new GregorianCalendar(year, month, day, 11, 0));
    }

    @Test public void movableFeastsFollowEaster() {
        assertEquals(LiturgicalDays.Day.ASH_WEDNESDAY, on(2027, Calendar.FEBRUARY, 10));
        assertEquals(LiturgicalDays.Day.EASTER, on(2027, Calendar.MARCH, 28));
        assertEquals(LiturgicalDays.Day.PENTECOST, on(2027, Calendar.MAY, 16));
    }

    @Test public void adventSundays() {
        assertEquals(LiturgicalDays.Day.ADVENT_1, on(2027, Calendar.NOVEMBER, 28));
        assertEquals(LiturgicalDays.Day.ADVENT_4, on(2027, Calendar.DECEMBER, 19));
    }

    @Test public void fixedFeastsAndOrdinaryDays() {
        assertEquals(LiturgicalDays.Day.CHRISTMAS, on(2027, Calendar.DECEMBER, 25));
        assertNull(on(2027, Calendar.JANUARY, 2));
    }

    @Test public void firstSentenceSkipsAbbreviations() {
        assertEquals("Born c. A monk of St. Gall.",
                DailyText.firstSentence("Born c. A monk of St. Gall. Later an abbot.", 110));
    }
}
