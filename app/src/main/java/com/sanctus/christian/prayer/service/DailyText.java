package com.sanctus.christian.prayer.service;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Shortens library texts to notification length. */
final class DailyText {

    // A . ! ? followed by a capital letter, quote or bracket ends a sentence...
    private static final Pattern SENTENCE_END = Pattern.compile("[.!?](?=\\s+[A-Z\"(])");
    // ...unless it closes an abbreviation such as "c." or "St.".
    private static final Pattern ABBREVIATION = Pattern.compile("(^|[\\s(])(c|ca|d|b|r|fl|St|Sts|Bl|Fr)$");

    private DailyText() {}

    static String excerpt(String text, int maxChars) {
        String collapsed = text.replaceAll("\\s+", " ").trim();
        return collapsed.length() <= maxChars ? collapsed : collapsed.substring(0, maxChars).trim() + "…";
    }

    static String firstSentence(String text, int maxChars) {
        String collapsed = text.replaceAll("\\s+", " ").trim();
        Matcher end = SENTENCE_END.matcher(collapsed);
        while (end.find()) {
            if (ABBREVIATION.matcher(collapsed.substring(0, end.start())).find()) continue;
            return excerpt(collapsed.substring(0, end.start() + 1), maxChars);
        }
        return excerpt(collapsed, maxChars);
    }
}
