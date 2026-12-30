package com.dontscroll.feed;

import android.content.Intent;
import android.graphics.Rect;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.View;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;
import java.util.Arrays;
import java.util.Locale;

public class MainActivity extends BridgeActivity {

    private float top = 0, bottom = 0;
    private boolean engineGone = false, inFront = false;
    private static long firstCrash = 0;
    private static int crashes = 0;

    @Override
    public void onCreate(Bundle state) {
        registerPlugin(FeelPlugin.class);
        registerPlugin(EarsPlugin.class);
        super.onCreate(state);

        // Draw edge to edge, including around the camera cutout.
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }

        WebView web = getBridge().getWebView();
        web.getSettings().setTextZoom(100);
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);

        // Winding, flicking and dragging often start at the very edge of the
        // glass. Down the middle, that belongs to the game. The top third still
        // goes Back, like everywhere else.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            web.addOnLayoutChangeListener((v, l, t, r, b, a1, a2, a3, a4) -> {
                int w = r - l, h = b - t, e = Math.round(40 * getResources().getDisplayMetrics().density);
                v.setSystemGestureExclusionRects(Arrays.asList(
                    new Rect(0, h * 32 / 100, e, h * 90 / 100), new Rect(w - e, h * 32 / 100, w, h * 90 / 100)));
            });
        }

        // Tell the page how much room the cutout and gesture bar need.
        ViewCompat.setOnApplyWindowInsetsListener(getWindow().getDecorView(), (v, insets) -> {
            float d = getResources().getDisplayMetrics().density;
            Insets cut = insets.getInsets(WindowInsetsCompat.Type.displayCutout());
            Insets nav = insets.getInsetsIgnoringVisibility(WindowInsetsCompat.Type.navigationBars());
            top = cut.top / d;
            bottom = Math.max(cut.bottom / d, Math.min(24, nav.bottom / d));
            sendInsets();
            return WindowInsetsCompat.CONSUMED;
        });
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public void onPageCommitVisible(WebView view, String url) { sendInsets(); }

            @Override
            public void onPageLoaded(WebView view) { sendInsets(); }

            // Android may kill the web engine when memory is tight. Start the
            // screen again: the game picks up from its save.
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                engineGone = true;
                new Handler(Looper.getMainLooper()).post(() -> { if (inFront) startAgain(); });
                return true;
            }
        });

        // Back: the game gets first refusal (close a panel, open settings).
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (engineGone) { moveTaskToBack(true); return; }
                getBridge().getWebView().evaluateJavascript("window.onAndroidBack ? onAndroidBack() : false", r -> {
                    if (!"true".equals(r)) moveTaskToBack(true);
                });
            }
        });
        hideBars();
    }

    // Three crashes within a minute means it won't get better: close instead
    // of restarting forever.
    private void startAgain() {
        if (!engineGone || isFinishing() || isDestroyed()) return;
        long now = SystemClock.elapsedRealtime();
        if (now - firstCrash > 60000) { firstCrash = now; crashes = 0; }
        if (++crashes > 3) { finishAndRemoveTask(); return; }
        startActivity(new Intent(this, MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION));
    }

    @Override
    public void onResume() {
        super.onResume();
        inFront = true;
        startAgain();
    }

    @Override
    public void onPause() {
        inFront = false;
        super.onPause();
    }

    private void sendInsets() {
        if (engineGone) return;
        String js = String.format(Locale.US,
            "document.documentElement.style.setProperty('--top','%.1fpx');document.documentElement.style.setProperty('--bottom','%.1fpx');", top, bottom);
        runOnUiThread(() -> getBridge().getWebView().evaluateJavascript(js, null));
    }

    private void hideBars() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) hideBars();
    }
}
