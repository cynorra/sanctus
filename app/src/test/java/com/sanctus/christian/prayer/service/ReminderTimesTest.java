package com.sanctus.christian.prayer.service;

import static org.junit.Assert.assertEquals;

import java.util.Calendar;
import java.util.GregorianCalendar;
import org.junit.Test;

public class ReminderTimesTest {

    private static final int SIX = 6 * 60;

    private static Calendar at(int day, int hour, int minute) {
        return new GregorianCalendar(2027, Calendar.JANUARY, day, hour, minute);
    }

    private static long millis(int day, int hour, int minute) {
        return at(day, hour, minute).getTimeInMillis();
    }

    @Test public void armsTodayWhenTimeIsAhead() {
        assertEquals(millis(2, 6, 0), ReminderTimes.nextTrigger(at(2, 5, 0), SIX, 0, 0));
    }

    @Test public void armsTomorrowWhenTimeHasPassed() {
        assertEquals(millis(3, 6, 0), ReminderTimes.nextTrigger(at(2, 7, 0), SIX, 0, 0));
    }

    @Test public void keepsLateUndeliveredReminder() {
        assertEquals(millis(2, 6, 0), ReminderTimes.nextTrigger(at(2, 6, 5), SIX, millis(2, 6, 0), millis(1, 6, 0)));
    }

    @Test public void movesOnOnceDelivered() {
        assertEquals(millis(3, 6, 0), ReminderTimes.nextTrigger(at(2, 6, 0), SIX, millis(2, 6, 0), millis(2, 6, 0)));
    }

    @Test public void dropsStaleReminder() {
        assertEquals(millis(3, 6, 0), ReminderTimes.nextTrigger(at(2, 9, 0), SIX, millis(2, 6, 0), 0));
    }
}
