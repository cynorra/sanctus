package com.sanctus.christian.prayer.ui.prayer;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageButton;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;
import androidx.navigation.Navigation;
import com.sanctus.christian.prayer.BuildConfig;
import com.sanctus.christian.prayer.R;
import com.sanctus.christian.prayer.SanctusApplication;
import com.sanctus.christian.prayer.analytics.AnalyticsLogger;
import com.sanctus.christian.prayer.data.local.entity.PrayerEntity;
import com.sanctus.christian.prayer.data.repository.PrayerRepository;
import com.sanctus.christian.prayer.util.AnimUtils;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

public class PrayerDetailFragment extends Fragment {

    public static final String ARG_PRAYER_ID = "prayer_id";
    private android.speech.tts.TextToSpeech tts;
    private android.os.CountDownTimer silenceTimer;
    private boolean isSpeaking = false;
    private String currentSpeechText = "";
    private int speechSession;
    private String speechLanguage;
    private boolean recorded;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_prayer_detail, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);

        int prayerId = getArguments() != null ? getArguments().getInt(ARG_PRAYER_ID, -1) : -1;

        TextView tvTitle = view.findViewById(R.id.tv_detail_title);
        TextView tvCategory = view.findViewById(R.id.tv_detail_category);
        TextView tvContent = view.findViewById(R.id.tv_detail_content);
        ImageButton btnBack = view.findViewById(R.id.btn_back);
        ImageButton btnFavorite = view.findViewById(R.id.btn_favorite_detail);
        ImageButton btnFontIncrease = view.findViewById(R.id.btn_font_increase);
        ImageButton btnFontDecrease = view.findViewById(R.id.btn_font_decrease);
        ImageButton btnShare = view.findViewById(R.id.btn_share_detail);

        btnBack.setOnClickListener(v -> Navigation.findNavController(v).popBackStack());

        int[] fontSize = {
            SanctusApplication.getInstance().getSettingsRepository().getTextSize()
        };
        tvContent.setTextSize(fontSize[0] + 6);

        btnFontIncrease.setOnClickListener(v -> {
            if (fontSize[0] < 26) {
                fontSize[0] += 2;
                tvContent.setTextSize(fontSize[0] + 6);
                SanctusApplication.getInstance().getSettingsRepository().setTextSize(fontSize[0]);
            }
        });
        btnFontDecrease.setOnClickListener(v -> {
            if (fontSize[0] > 12) {
                fontSize[0] -= 2;
                tvContent.setTextSize(fontSize[0] + 6);
                SanctusApplication.getInstance().getSettingsRepository().setTextSize(fontSize[0]);
            }
        });

        if (prayerId != -1) {
            PrayerRepository repo = new PrayerRepository(requireContext());
            repo.getPrayerById(prayerId).observe(getViewLifecycleOwner(), prayer -> {
                if (prayer == null) return;
                tvTitle.setText(prayer.name);
                tvCategory.setText(com.sanctus.christian.prayer.util.CategoryLabels.label(requireContext(), prayer.category));
                tvContent.setText(prayer.content);
                currentSpeechText = prayer.name + ". " + prayer.content;
                speechLanguage = prayer.language;
                setupAudioAndTimer(view);
                if (!recorded) {
                    recorded = true;
                    SanctusApplication.getInstance().getSettingsRepository().recordPrayerActivityToday();
                    AnalyticsLogger.logPrayerCompleted(requireContext(), prayer.category);
                }
                btnFavorite.setSelected(prayer.isFavorite);
                btnFavorite.setOnClickListener(v -> {
                    repo.toggleFavorite(prayer);
                    btnFavorite.setSelected(!btnFavorite.isSelected());
                    AnimUtils.bounce(btnFavorite);
                });
                btnShare.setOnClickListener(v -> {
                    AnimUtils.pressFeedback(btnShare);
                    String text = getString(R.string.share_prayer_text,
                            prayer.name, prayer.content, BuildConfig.PLAY_STORE_URL);
                    com.sanctus.christian.prayer.share.ShareSheetDialogFragment
                            .create(prayer.name, prayer.content, text, getString(R.string.share_prayer_chooser_title))
                            .show(getChildFragmentManager(), "share_sheet");
                });
            });
        }
    }

    private void setupAudioAndTimer(View root) {
        TextView btnListen = root.findViewById(R.id.btn_audio_listen);
        TextView btnTimer = root.findViewById(R.id.btn_silence_timer);
        if (btnListen != null) {
            btnListen.setOnClickListener(v -> {
                AnimUtils.pressFeedback(btnListen);
                if (isSpeaking) {
                    endSpeech(btnListen, false);
                    return;
                }
                int session = ++speechSession;
                isSpeaking = true;
                btnListen.setText(R.string.prayer_audio_stop);
                tts = new TextToSpeech(requireContext().getApplicationContext(), status ->
                        btnListen.post(() -> {
                            if (session != speechSession || tts == null || root != getView()) return;
                            if (status != TextToSpeech.SUCCESS ||
                                    tts.setLanguage(java.util.Locale.forLanguageTag(speechLanguage)) < 0) {
                                endSpeech(btnListen, true);
                                return;
                            }
                            speak(btnListen, session);
                        }));
            });
        }
        if (btnTimer != null) {
            btnTimer.setOnClickListener(v -> {
                AnimUtils.pressFeedback(btnTimer);
                if (silenceTimer != null) {
                    silenceTimer.cancel();
                    silenceTimer = null;
                    btnTimer.setText(R.string.prayer_silence_timer);
                    return;
                }
                silenceTimer = new android.os.CountDownTimer(60_000L, 1000L) {
                    @Override
                    public void onTick(long ms) {
                        if (isAdded()) {
                            btnTimer.setText(getString(R.string.prayer_silence_countdown_fmt, (int) (ms / 1000L)));
                        }
                    }

                    @Override
                    public void onFinish() {
                        silenceTimer = null;
                        if (isAdded()) {
                            btnTimer.setText(R.string.prayer_silence_done);
                            btnTimer.performHapticFeedback(android.view.HapticFeedbackConstants.LONG_PRESS);
                        }
                    }
                }.start();
            });
        }
    }

    private void speak(TextView button, int session) {
        tts.setSpeechRate(0.85f);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) {}
            @Override public void onDone(String id) {
                if ("last".equals(id)) finish(false);
            }
            @Override public void onError(String id) { finish(true); }
            private void finish(boolean error) {
                button.post(() -> {
                    if (speechSession == session && getView() != null) endSpeech(button, error);
                });
            }
        });
        int limit = TextToSpeech.getMaxSpeechInputLength() - 1;
        for (int start = 0; start < currentSpeechText.length();) {
            int end = Math.min(start + limit, currentSpeechText.length());
            if (end < currentSpeechText.length()) {
                int space = currentSpeechText.lastIndexOf(' ', end);
                if (space > start) end = space;
                else if (Character.isHighSurrogate(currentSpeechText.charAt(end - 1))) end--;
            }
            String id = end == currentSpeechText.length() ? "last" : String.valueOf(start);
            if (tts.speak(currentSpeechText.substring(start, end), TextToSpeech.QUEUE_ADD,
                    null, id) == TextToSpeech.ERROR) {
                endSpeech(button, true);
                return;
            }
            start = end;
        }
    }

    private void endSpeech(TextView button, boolean error) {
        speechSession++;
        isSpeaking = false;
        if (tts != null) {
            tts.stop();
            tts.shutdown();
            tts = null;
        }
        if (button != null) button.setText(R.string.prayer_audio_listen);
        if (error) android.widget.Toast.makeText(requireContext(), R.string.speech_unavailable,
                android.widget.Toast.LENGTH_SHORT).show();
    }

    @Override
    public void onDestroyView() {
        if (silenceTimer != null) {
            silenceTimer.cancel();
            silenceTimer = null;
        }
        endSpeech(null, false);
        super.onDestroyView();
    }
}
