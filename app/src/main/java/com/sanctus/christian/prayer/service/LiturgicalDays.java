package com.sanctus.christian.prayer.service;

import com.sanctus.christian.prayer.R;
import com.sanctus.christian.prayer.util.EasterCalculator;
import java.util.Calendar;

/**
 * The big days the daily notification announces (Western dates). Mirrors liturgicalEvents() in
 * scripts/send-daily-engagement-notification.js, which still serves older app versions.
 */
final class LiturgicalDays {

    enum Day {
        ASH_WEDNESDAY(R.string.daily_event_ash_wednesday, R.string.daily_event_ash_wednesday_body),
        LENT_1(R.string.daily_event_lent_1, R.string.daily_event_lent_body),
        LENT_2(R.string.daily_event_lent_2, R.string.daily_event_lent_body),
        LENT_3(R.string.daily_event_lent_3, R.string.daily_event_lent_body),
        LENT_4(R.string.daily_event_lent_4, R.string.daily_event_lent_body),
        PALM_SUNDAY(R.string.daily_event_palm_sunday, R.string.daily_event_palm_sunday_body),
        HOLY_THURSDAY(R.string.daily_event_holy_thursday, R.string.daily_event_holy_thursday_body),
        GOOD_FRIDAY(R.string.daily_event_good_friday, R.string.daily_event_good_friday_body),
        HOLY_SATURDAY(R.string.daily_event_holy_saturday, R.string.daily_event_holy_saturday_body),
        EASTER(R.string.daily_event_easter, R.string.daily_event_easter_body),
        DIVINE_MERCY(R.string.daily_event_divine_mercy, R.string.daily_event_divine_mercy_body),
        ASCENSION(R.string.daily_event_ascension, R.string.daily_event_ascension_body),
        PENTECOST(R.string.daily_event_pentecost, R.string.daily_event_pentecost_body),
        ADVENT_1(R.string.daily_event_advent_1, R.string.daily_event_advent_first_body),
        ADVENT_2(R.string.daily_event_advent_2, R.string.daily_event_advent_body),
        ADVENT_3(R.string.daily_event_advent_3, R.string.daily_event_advent_body),
        ADVENT_4(R.string.daily_event_advent_4, R.string.daily_event_advent_body),
        MOTHER_OF_GOD(R.string.daily_event_mother_of_god, R.string.daily_event_mother_of_god_body),
        EPIPHANY(R.string.daily_event_epiphany, R.string.daily_event_epiphany_body),
        ANNUNCIATION(R.string.daily_event_annunciation, R.string.daily_event_annunciation_body),
        ASSUMPTION(R.string.daily_event_assumption, R.string.daily_event_assumption_body),
        ALL_SAINTS(R.string.daily_event_all_saints, R.string.daily_event_all_saints_body),
        ALL_SOULS(R.string.daily_event_all_souls, R.string.daily_event_all_souls_body),
        IMMACULATE_CONCEPTION(R.string.daily_event_immaculate_conception, R.string.daily_event_immaculate_conception_body),
        CHRISTMAS_EVE(R.string.daily_event_christmas_eve, R.string.daily_event_christmas_eve_body),
        CHRISTMAS(R.string.daily_event_christmas, R.string.daily_event_christmas_body);

        final int title;
        final int body;

        Day(int title, int body) {
            this.title = title;
            this.body = body;
        }
    }

    private LiturgicalDays() {}

    /** The event on the local date of {@code date}, or null on an ordinary day. */
    static Day on(Calendar date) {
        int year = date.get(Calendar.YEAR);
        // Fixed feasts win when a movable one falls on the same date.
        switch (EasterCalculator.toMonthDay(date)) {
            case "01-01": return Day.MOTHER_OF_GOD;
            case "01-06": return Day.EPIPHANY;
            case "03-25": return Day.ANNUNCIATION;
            case "08-15": return Day.ASSUMPTION;
            case "11-01": return Day.ALL_SAINTS;
            case "11-02": return Day.ALL_SOULS;
            case "12-08": return Day.IMMACULATE_CONCEPTION;
            case "12-24": return Day.CHRISTMAS_EVE;
            case "12-25": return Day.CHRISTMAS;
            default: break;
        }

        int[] fromEaster = {-46, -42, -35, -28, -21, -7, -3, -2, -1, 0, 7, 39, 49};
        Day[] movable = {Day.ASH_WEDNESDAY, Day.LENT_1, Day.LENT_2, Day.LENT_3, Day.LENT_4, Day.PALM_SUNDAY,
                Day.HOLY_THURSDAY, Day.GOOD_FRIDAY, Day.HOLY_SATURDAY, Day.EASTER, Day.DIVINE_MERCY,
                Day.ASCENSION, Day.PENTECOST};
        for (int i = 0; i < fromEaster.length; i++) {
            if (sameDay(date, EasterCalculator.getDateForOffset(year, fromEaster[i]))) return movable[i];
        }

        // First Sunday of Advent: the Sunday between Nov 27 and Dec 3.
        Calendar advent = Calendar.getInstance();
        advent.clear();
        advent.set(year, Calendar.NOVEMBER, 27);
        advent.add(Calendar.DAY_OF_YEAR, (8 - advent.get(Calendar.DAY_OF_WEEK)) % 7);
        Day[] sundays = {Day.ADVENT_1, Day.ADVENT_2, Day.ADVENT_3, Day.ADVENT_4};
        for (Day sunday : sundays) {
            if (sameDay(date, advent)) return sunday;
            advent.add(Calendar.DAY_OF_YEAR, 7);
        }
        return null;
    }

    private static boolean sameDay(Calendar a, Calendar b) {
        return a.get(Calendar.YEAR) == b.get(Calendar.YEAR)
                && a.get(Calendar.DAY_OF_YEAR) == b.get(Calendar.DAY_OF_YEAR);
    }
}
