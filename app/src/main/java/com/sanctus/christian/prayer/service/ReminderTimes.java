package com.sanctus.christian.prayer.service;

import java.util.Calendar;

/** Decides when a reminder alarm should fire. Plain Java so it can be unit tested. */
final class ReminderTimes {

    /** How long a reminder that has not been delivered yet is still worth showing. */
    static final long CATCH_UP_MILLIS = 60 * 60 * 1000L;

    private ReminderTimes() {}

    /**
     * Inexact alarms can run several minutes late. Re-arming during that window used to move the
     * still-pending reminder to tomorrow, so it was never shown. A scheduled time that has passed
     * recently and was not delivered is therefore kept: setting an alarm in the past fires it at once.
     *
     * @param scheduled the time last armed for this hour, 0 if none
     * @param delivered the scheduled time of the last reminder that actually fired, 0 if none
     */
    static long nextTrigger(Calendar now, int minutesOfDay, long scheduled, long delivered) {
        long nowMillis = now.getTimeInMillis();
        if (scheduled > delivered && scheduled <= nowMillis && nowMillis - scheduled <= CATCH_UP_MILLIS) {
            return scheduled;
        }
        Calendar cal = (Calendar) now.clone();
        cal.set(Calendar.HOUR_OF_DAY, minutesOfDay / 60);
        cal.set(Calendar.MINUTE, minutesOfDay % 60);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        if (!cal.after(now)) cal.add(Calendar.DAY_OF_YEAR, 1);
        return cal.getTimeInMillis();
    }
}
