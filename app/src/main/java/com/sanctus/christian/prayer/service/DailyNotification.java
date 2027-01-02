package com.sanctus.christian.prayer.service;

import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import androidx.core.app.NotificationCompat;
import com.sanctus.christian.prayer.R;
import com.sanctus.christian.prayer.data.local.SanctusDatabase;
import com.sanctus.christian.prayer.data.local.entity.PrayerEntity;
import com.sanctus.christian.prayer.data.local.entity.SaintEntity;
import com.sanctus.christian.prayer.data.repository.SettingsRepository;
import com.sanctus.christian.prayer.ui.main.MainActivity;
import com.sanctus.christian.prayer.util.LanguageManager;
import com.sanctus.christian.prayer.util.NotificationChannels;
import com.sanctus.christian.prayer.util.Tradition;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

/**
 * The once-a-day message, built on the device from the local library. In English: the liturgical
 * day if there is one, the saint of the day on Wednesdays and Saturdays, otherwise today's prayer.
 * Other languages get today's prayer in their own language. Call off the main thread.
 */
public final class DailyNotification {

    private DailyNotification() {}

    public static void post(Context appContext, SettingsRepository settings) {
        String language = settings.getLanguage();
        Context context = LanguageManager.applyLanguage(appContext, language);
        String tradition = Tradition.filterValue(settings.getTradition());
        SanctusDatabase db = SanctusDatabase.getInstance(context);
        Calendar today = Calendar.getInstance();
        int dayOfYear = today.get(Calendar.DAY_OF_YEAR);
        boolean english = "en".equals(language);

        String title = null;
        String body = null;
        Intent open = new Intent(context, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);

        LiturgicalDays.Day event = english ? LiturgicalDays.on(today) : null;
        if (event != null) {
            title = context.getString(event.title);
            body = context.getString(event.body);
        }

        int weekday = today.get(Calendar.DAY_OF_WEEK);
        if (title == null && english && (weekday == Calendar.WEDNESDAY || weekday == Calendar.SATURDAY)) {
            String feast = new SimpleDateFormat("MMMM d", Locale.ENGLISH).format(today.getTime());
            SaintEntity saint = db.saintDao().findForDate(feast, "en", tradition);
            if (saint != null && saint.description != null && !saint.description.isEmpty()) {
                String[] titles = context.getResources().getStringArray(R.array.daily_saint_titles);
                title = titles[dayOfYear % titles.length];
                body = context.getString(R.string.daily_saint_body, saint.name,
                        DailyText.firstSentence(saint.description, 110));
                open.putExtra(MainActivity.EXTRA_DEEP_LINK_SAINT_NAME, saint.name);
                open.putExtra(MainActivity.EXTRA_DEEP_LINK_SAINT_FEAST, feast);
                open.putExtra(MainActivity.EXTRA_DEEP_LINK_PRAYER_LANGUAGE, saint.language);
            }
        }

        if (title == null) {
            List<PrayerEntity> list = db.prayerDao().listAll(language, tradition);
            if (list.isEmpty()) list = db.prayerDao().listAll("en", tradition);
            if (list.isEmpty()) return;
            PrayerEntity prayer = list.get(dayOfYear % list.size());
            if (english) {
                String[] titles = context.getResources().getStringArray(R.array.daily_titles);
                title = titles[dayOfYear % titles.length];
                body = prayerBody(context, prayer, dayOfYear / titles.length + dayOfYear);
            } else {
                title = context.getString(R.string.push_daily_title);
                body = context.getString(R.string.notification_pray_today, prayer.name);
            }
            open.putExtra(MainActivity.EXTRA_DEEP_LINK_PRAYER_NAME, prayer.name);
            open.putExtra(MainActivity.EXTRA_DEEP_LINK_PRAYER_LANGUAGE, prayer.language);
        }

        int id = PrayerAlarmManager.REQUEST_BASE + PrayerAlarmManager.DAILY_INDEX;
        PendingIntent pi = PendingIntent.getActivity(context, id, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        NotificationChannels.ensure(appContext, language);
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, NotificationChannels.PUSH)
                .setSmallIcon(R.drawable.ic_cross)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_REMINDER)
                .setAutoCancel(true)
                .setContentIntent(pi);

        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.notify(id, builder.build());
    }

    private static String prayerBody(Context context, PrayerEntity prayer, int rotation) {
        switch (rotation % 4) {
            case 0: return context.getString(R.string.daily_body_1, prayer.name, DailyText.excerpt(prayer.content, 100));
            case 1: return context.getString(R.string.daily_body_2, prayer.name, DailyText.excerpt(prayer.content, 110));
            case 2: return context.getString(R.string.daily_body_3, prayer.name);
            default: return context.getString(R.string.daily_body_4, prayer.name, DailyText.excerpt(prayer.content, 80));
        }
    }
}
