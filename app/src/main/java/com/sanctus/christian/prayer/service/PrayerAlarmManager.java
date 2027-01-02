package com.sanctus.christian.prayer.service;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import com.sanctus.christian.prayer.SanctusApplication;
import com.sanctus.christian.prayer.data.repository.SettingsRepository;
import com.sanctus.christian.prayer.receiver.PrayerNotificationReceiver;
import java.util.Calendar;

/**
 * Schedules the canonical-hour reminders. Each hour is a one-shot alarm for its next occurrence
 * (the receiver re-arms the next day), at the time the user picked, only if its switch is on.
 */
public class PrayerAlarmManager {

    public static final int REQUEST_BASE = 1001;
    /** The slot after the six hours: the daily message, at a fixed local time. */
    public static final int DAILY_INDEX = SettingsRepository.HOUR_COUNT;
    private static final int DAILY_MINUTES = 11 * 60;
    public static final String EXTRA_HOUR_INDEX = "hour_index";
    public static final String EXTRA_SCHEDULED_AT = "scheduled_at";

    /** Re-arms every enabled hour and cancels the disabled ones. Safe to call any time. */
    public static void scheduleAll(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        SettingsRepository settings = SanctusApplication.getInstance().getSettingsRepository();
        for (int i = 0; i < SettingsRepository.HOUR_COUNT; i++) {
            if (settings.isHourEnabled(i)) {
                schedule(context, am, settings, i);
            } else {
                cancel(context, am, i);
            }
        }
        schedule(context, am, settings, DAILY_INDEX);
    }

    private static PendingIntent pendingIntent(Context context, int index, int flags) {
        Intent intent = new Intent(context, PrayerNotificationReceiver.class);
        intent.putExtra(EXTRA_HOUR_INDEX, index);
        return PendingIntent.getBroadcast(context, REQUEST_BASE + index, intent,
                flags | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void schedule(Context context, AlarmManager am, SettingsRepository settings, int index) {
        long at = ReminderTimes.nextTrigger(Calendar.getInstance(),
                index == DAILY_INDEX ? DAILY_MINUTES : settings.getHourMinutes(index),
                settings.getArmedAt(index), settings.getDeliveredAt(index));
        settings.setArmedAt(index, at);

        Intent intent = new Intent(context, PrayerNotificationReceiver.class);
        intent.putExtra(EXTRA_HOUR_INDEX, index);
        intent.putExtra(EXTRA_SCHEDULED_AT, at);
        PendingIntent pi = PendingIntent.getBroadcast(context, REQUEST_BASE + index, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (canScheduleExact(am)) {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } else {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }

    /** False on Android 12+ until the user grants "Alarms & reminders"; reminders then drift by minutes. */
    public static boolean canScheduleExact(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        return am != null && canScheduleExact(am);
    }

    private static boolean canScheduleExact(AlarmManager am) {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms();
    }

    private static void cancel(Context context, AlarmManager am, int index) {
        PendingIntent pi = pendingIntent(context, index, PendingIntent.FLAG_NO_CREATE);
        if (pi != null) {
            am.cancel(pi);
            pi.cancel();
        }
    }

    public static void cancelAll(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        SettingsRepository settings = SanctusApplication.getInstance().getSettingsRepository();
        for (int i = 0; i <= DAILY_INDEX; i++) {
            cancel(context, am, i);
            settings.clearArmedAt(i);
        }
    }
}
