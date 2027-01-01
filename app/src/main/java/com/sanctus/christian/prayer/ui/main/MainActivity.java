package com.sanctus.christian.prayer.ui.main;

import android.content.Intent;
import android.os.Bundle;
import android.view.Menu;
import android.view.View;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.fragment.app.Fragment;
import androidx.fragment.app.FragmentManager;
import androidx.navigation.NavController;
import androidx.navigation.NavDestination;
import androidx.navigation.NavOptions;
import androidx.navigation.fragment.NavHostFragment;
import androidx.navigation.ui.NavigationUI;
import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.sanctus.christian.prayer.R;
import com.sanctus.christian.prayer.data.local.SanctusDatabase;
import com.sanctus.christian.prayer.data.local.entity.PrayerEntity;
import com.sanctus.christian.prayer.ui.prayer.PrayerDetailFragment;
import com.sanctus.christian.prayer.util.AdManager;
import com.sanctus.christian.prayer.util.MotionKit;
import com.sanctus.christian.prayer.util.Tradition;
import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.LoadAdError;
import android.util.DisplayMetrics;
import android.widget.FrameLayout;
import android.widget.TextView;
import com.sanctus.christian.prayer.SanctusApplication;
import com.sanctus.christian.prayer.util.LiturgicalSeasonHelper;
import java.util.concurrent.Executors;

public class MainActivity extends AppCompatActivity {

    public static final String EXTRA_DEEP_LINK_PRAYER_NAME = "deep_link_prayer_name";
    public static final String EXTRA_DEEP_LINK_PRAYER_LANGUAGE = "deep_link_prayer_language";
    public static final String EXTRA_DEEP_LINK_SAINT_NAME = "deep_link_saint_name";
    public static final String EXTRA_DEEP_LINK_SAINT_FEAST = "deep_link_saint_feast";

    private NavController navController;
    private AdView adView;
    private TextView tvHeaderStreak;
    private TextView tvHeaderSeason;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Modern Edge-to-Edge support (Android 15 / 16 compliance)
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);

        setContentView(R.layout.activity_main);

        View contentView = findViewById(android.R.id.content);
        if (contentView != null) {
            ViewCompat.setOnApplyWindowInsetsListener(contentView, (v, windowInsets) -> {
                Insets insets = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars());
                v.setPadding(insets.left, insets.top, insets.right, insets.bottom);
                return WindowInsetsCompat.CONSUMED;
            });
        }

        // Navigation setup
        NavHostFragment navHostFragment = (NavHostFragment) getSupportFragmentManager()
                .findFragmentById(R.id.nav_host_fragment);
        if (navHostFragment != null) {
            navController = navHostFragment.getNavController();
            BottomNavigationView bottomNav = findViewById(R.id.bottom_navigation);
            // The counter tab follows the tradition: Rosary for Catholic, Anglican and "all",
            // the Jesus Prayer rope for Orthodox, none for Protestant. BottomNavigationView
            // counts hidden items towards its limit of five, so the menu is built in code.
            String tradition = com.sanctus.christian.prayer.SanctusApplication.getInstance()
                    .getSettingsRepository().getTradition();
            Menu menu = bottomNav.getMenu();
            menu.clear();
            menu.add(Menu.NONE, R.id.dashboardFragment, Menu.NONE, R.string.nav_home).setIcon(R.drawable.ic_home);
            menu.add(Menu.NONE, R.id.prayerFragment, Menu.NONE, R.string.nav_prayers).setIcon(R.drawable.ic_prayer);
            if (Tradition.ORTHODOX.equals(tradition)) {
                menu.add(Menu.NONE, R.id.jesusPrayerFragment, Menu.NONE, R.string.nav_jesus_prayer).setIcon(R.drawable.ic_prayer_rope);
            } else if (!Tradition.PROTESTANT.equals(tradition)) {
                menu.add(Menu.NONE, R.id.rosaryFragment, Menu.NONE, R.string.nav_rosary).setIcon(R.drawable.ic_rosary);
            }
            menu.add(Menu.NONE, R.id.saintFragment, Menu.NONE, R.string.nav_saints).setIcon(R.drawable.ic_saint);
            menu.add(Menu.NONE, R.id.settingsFragment, Menu.NONE, R.string.nav_more).setIcon(R.drawable.ic_settings);
            NavigationUI.setupWithNavController(bottomNav, navController);

            setupSanctuaryHeader();

            // Same behaviour as NavigationUI's default tab handling (single top, restore state),
            // plus a fade/lift transition between tabs that the default does not give us.
            bottomNav.setOnItemSelectedListener(item -> {
                NavDestination current = navController.getCurrentDestination();
                if (current != null && current.getId() == item.getItemId()) return true;
                NavOptions options = new NavOptions.Builder()
                        .setLaunchSingleTop(true)
                        .setRestoreState(true)
                        .setPopUpTo(navController.getGraph().getStartDestinationId(), false, true)
                        .setEnterAnim(R.anim.tab_enter)
                        .setExitAnim(R.anim.tab_exit)
                        .setPopEnterAnim(R.anim.tab_enter)
                        .setPopExitAnim(R.anim.tab_exit)
                        .build();
                try {
                    navController.navigate(item.getItemId(), null, options);
                    return true;
                } catch (IllegalArgumentException e) {
                    return false;
                }
            });

            // Every screen gets the same staggered entrance without each fragment wiring it up.
            navHostFragment.getChildFragmentManager().registerFragmentLifecycleCallbacks(
                    new FragmentManager.FragmentLifecycleCallbacks() {
                        @Override
                        public void onFragmentViewCreated(@NonNull FragmentManager fm, @NonNull Fragment f,
                                                          @NonNull View v, Bundle savedInstanceState) {
                            MotionKit.enterScreen(v);
                        }
                    }, false);
        }

        handleDeepLink(getIntent());

        // Ads wait for the consent flow (EEA/UK/Switzerland); elsewhere this passes straight through.
        com.sanctus.christian.prayer.util.AdConsent.gather(this, () -> {
            // Preload Interstitial Ad in background (Strict Rule: Official ID, Preload before action)
            AdManager.getInstance().preloadInterstitial(this);

            // Load Adaptive Banner (Strict Rules: Official ID, Anchored Adaptive, Silent Fail)
            loadAdaptiveBanner();
        });

        // Play-policy-compliant In-App Review prompt
        com.sanctus.christian.prayer.util.ReviewPromptHelper.trackLaunchAndMaybePrompt(this);
    }

    private void loadAdaptiveBanner() {
        FrameLayout adContainerView = findViewById(R.id.adContainerView);
        if (adContainerView == null) return;

        adView = new AdView(this);
        adView.setAdUnitId(getString(R.string.admob_banner_ad_unit_id));
        adContainerView.removeAllViews();
        adContainerView.addView(adView);

        // Determine adaptive ad size based on window width (Universal support: phones, tablets, foldables)
        int adWidthPixels;
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.R) {
            android.view.WindowMetrics windowMetrics = getWindowManager().getCurrentWindowMetrics();
            android.graphics.Insets insets = windowMetrics.getWindowInsets()
                    .getInsetsIgnoringVisibility(android.view.WindowInsets.Type.systemBars());
            adWidthPixels = windowMetrics.getBounds().width() - insets.left - insets.right;
        } else {
            DisplayMetrics displayMetrics = getResources().getDisplayMetrics();
            adWidthPixels = displayMetrics.widthPixels;
        }
        float density = getResources().getDisplayMetrics().density;
        int adWidth = (int) (adWidthPixels / density);
        AdSize adSize = AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(this, adWidth);
        adView.setAdSize(adSize);

        adView.setAdListener(new AdListener() {
            @Override
            public void onAdLoaded() {
                // Show container only when ad is successfully loaded
                if (adContainerView != null) {
                    adContainerView.setVisibility(View.VISIBLE);
                }
            }

            @Override
            public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                // Silent fail: hide container completely, leave no blank or broken box
                if (adContainerView != null) {
                    adContainerView.setVisibility(View.GONE);
                }
            }
        });

        AdRequest adRequest = new AdRequest.Builder().build();
        adView.loadAd(adRequest);
    }

    @Override
    protected void onResume() {
        super.onResume();
        checkContent();
        if (adView != null) adView.resume();
        refreshHeaderStatus();
    }

    public void checkContent() {
        try {
            com.sanctus.christian.prayer.data.remote.ContentSyncManager.syncIfNeeded(this);
        } catch (RuntimeException e) {
            android.util.Log.w("MainActivity", "Content check unavailable", e);
        }
    }

    private void setupSanctuaryHeader() {
        tvHeaderSeason = findViewById(R.id.tv_header_season);
        tvHeaderStreak = findViewById(R.id.tv_header_streak);
        if (tvHeaderSeason != null) {
            MotionKit.pressable(tvHeaderSeason);
            tvHeaderSeason.setOnClickListener(v -> {
                if (navController != null) {
                    NavDestination cur = navController.getCurrentDestination();
                    if (cur == null || cur.getId() != R.id.calendarFragment) {
                        navController.navigate(R.id.calendarFragment);
                    }
                }
            });
        }
        refreshHeaderStatus();
    }

    public void refreshHeaderStatus() {
        if (tvHeaderSeason != null) {
            String tradition = SanctusApplication.getInstance().getSettingsRepository().getTradition();
            LiturgicalSeasonHelper.Season season = LiturgicalSeasonHelper.getCurrentSeason(tradition);
            tvHeaderSeason.setText(LiturgicalSeasonHelper.getSeasonName(this, season));
        }
        if (tvHeaderStreak != null) {
            int streak = SanctusApplication.getInstance().getSettingsRepository().getStreak();
            if (streak > 0) {
                tvHeaderStreak.setText(getString(R.string.streak_days_short_fmt, streak));
                tvHeaderStreak.setVisibility(View.VISIBLE);
            } else {
                tvHeaderStreak.setVisibility(View.GONE);
            }
        }
    }

    @Override
    protected void onPause() {
        if (adView != null) adView.pause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (adView != null) adView.destroy();
        super.onDestroy();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleDeepLink(intent);
    }

    /**
     * The daily engagement push links straight to the specific prayer it mentioned, not just the
     * app's default screen (see SanctusFirebaseMessagingService for why this needs a data-only
     * FCM payload to work at all). The push only carries the prayer's name/language since that's
     * all Firestore's copy has — the local Room row id is looked up here, off the main thread.
     */
    private void handleDeepLink(Intent intent) {
        if (intent == null || navController == null) return;
        String name = intent.getStringExtra(EXTRA_DEEP_LINK_PRAYER_NAME);
        String language = intent.getStringExtra(EXTRA_DEEP_LINK_PRAYER_LANGUAGE);
        String saintName = intent.getStringExtra(EXTRA_DEEP_LINK_SAINT_NAME);
        String saintFeast = intent.getStringExtra(EXTRA_DEEP_LINK_SAINT_FEAST);
        if (saintName != null && saintFeast != null && language != null) {
            intent.removeExtra(EXTRA_DEEP_LINK_SAINT_NAME);
            intent.removeExtra(EXTRA_DEEP_LINK_SAINT_FEAST);
            intent.removeExtra(EXTRA_DEEP_LINK_PRAYER_LANGUAGE);
            Executors.newSingleThreadExecutor().execute(() -> {
                com.sanctus.christian.prayer.data.local.entity.SaintEntity saint = SanctusDatabase.getInstance(this)
                        .saintDao().findByNameFeastAndLanguage(saintName, saintFeast, language);
                if (saint == null) return;
                runOnUiThread(() -> {
                    Bundle args = new Bundle();
                    args.putInt(com.sanctus.christian.prayer.ui.saint.SaintDetailFragment.ARG_SAINT_ID, saint.id);
                    navController.navigate(R.id.saintDetailFragment, args);
                });
            });
            return;
        }
        if (name == null || language == null) return;

        // Consume so a config change / re-entry into this activity doesn't re-navigate.
        intent.removeExtra(EXTRA_DEEP_LINK_PRAYER_NAME);
        intent.removeExtra(EXTRA_DEEP_LINK_PRAYER_LANGUAGE);

        Executors.newSingleThreadExecutor().execute(() -> {
            PrayerEntity prayer = SanctusDatabase.getInstance(this).prayerDao()
                    .findByNameAndLanguage(name, language);
            if (prayer == null) return;
            runOnUiThread(() -> {
                Bundle args = new Bundle();
                args.putInt(PrayerDetailFragment.ARG_PRAYER_ID, prayer.id);
                navController.navigate(R.id.prayerDetailFragment, args);
            });
        });
    }

    @Override
    public boolean onSupportNavigateUp() {
        return (navController != null && navController.navigateUp()) || super.onSupportNavigateUp();
    }
}
