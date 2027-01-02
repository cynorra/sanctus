package com.sanctus.christian.prayer.util;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.os.Build;
import com.sanctus.christian.prayer.R;

/**
 * The two notification channels, named in the in-app language. Creating an existing channel again
 * only updates its name and description, so this is also how a language change reaches them.
 */
public final class NotificationChannels {

    public static final String PRAYER_TIMES = "prayer_times";
    public static final String PUSH = "fcm_push_notifications";

    private NotificationChannels() {}

    public static void ensure(Context context, String language) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = context.getSystemService(NotificationManager.class);
        if (nm == null) return;
        Context localized = LanguageManager.applyLanguage(context, language);
        create(nm, PRAYER_TIMES, localized, R.string.channel_hours_name, R.string.channel_hours_desc);
        create(nm, PUSH, localized, R.string.channel_push_name, R.string.channel_push_desc);
    }

    private static void create(NotificationManager nm, String id, Context context, int name, int description) {
        NotificationChannel channel = new NotificationChannel(
                id, context.getString(name), NotificationManager.IMPORTANCE_HIGH);
        channel.setDescription(context.getString(description));
        channel.enableVibration(true);
        nm.createNotificationChannel(channel);
    }
}
