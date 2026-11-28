package com.sanctus.christian.prayer.util;

import android.app.Activity;
import android.content.Context;
import android.util.Log;
import androidx.annotation.NonNull;
import com.google.android.gms.ads.MobileAds;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

/**
 * Google UMP consent flow. Ads start only once UMP allows requests.
 * Needs a published message under AdMob > Privacy &amp; messaging.
 */
public final class AdConsent {

    private static final String TAG = "AdConsent";
    private static boolean adsStarted = false;

    private AdConsent() {}

    /**
     * Shows the consent form if one is required, then runs {@code onAdsAllowed} at most once
     * for this call, as soon as ad requests are permitted.
     */
    public static void gather(@NonNull Activity activity, @NonNull Runnable onAdsAllowed) {
        ConsentInformation info = UserMessagingPlatform.getConsentInformation(activity);
        boolean[] delivered = {false};
        Runnable startIfAllowed = () -> {
            if (delivered[0] || !info.canRequestAds()
                    || activity.isFinishing() || activity.isDestroyed()) return;
            delivered[0] = true;
            if (!adsStarted) {
                adsStarted = true;
                MobileAds.initialize(activity.getApplicationContext(), status -> {});
            }
            onAdsAllowed.run();
        };

        info.requestConsentInfoUpdate(
                activity,
                new ConsentRequestParameters.Builder().build(),
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity, error -> {
                    if (error != null) Log.w(TAG, error.getMessage());
                    startIfAllowed.run();
                }),
                error -> {
                    Log.w(TAG, error.getMessage());
                    startIfAllowed.run();
                });
        // Consent given in an earlier session is usable right away.
        startIfAllowed.run();
    }

    public static boolean privacyOptionsRequired(@NonNull Context context) {
        return UserMessagingPlatform.getConsentInformation(context).getPrivacyOptionsRequirementStatus()
                == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
    }

    public static void showPrivacyOptions(@NonNull Activity activity) {
        UserMessagingPlatform.showPrivacyOptionsForm(activity, error -> {
            if (error != null) Log.w(TAG, error.getMessage());
        });
    }
}
