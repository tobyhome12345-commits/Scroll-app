package com.dontscroll.feed;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Good manners for the music. It asks before it plays, stops for phone calls,
 * never plays over somebody else's music, and shuts up when the headphones
 * come out. The page hears about it through window.onEars(what).
 */
@CapacitorPlugin(name = "Ears")
public class EarsPlugin extends Plugin {

    private AudioManager am;
    private AudioFocusRequest ask;
    private boolean mine = false, listening = false;

    private final AudioManager.OnAudioFocusChangeListener focus = change -> {
        switch (change) {
            case AudioManager.AUDIOFOCUS_GAIN: mine = true; tell("back"); break;
            case AudioManager.AUDIOFOCUS_LOSS: mine = false; tell("lost"); break;
            case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT: tell("pause"); break;
            case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK: tell("duck"); break;
            default: break;
        }
    };

    private final BroadcastReceiver unplugged = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            if (AudioManager.ACTION_AUDIO_BECOMING_NOISY.equals(i.getAction())) tell("noisy");
        }
    };

    @Override
    public void load() {
        am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        listen();
    }

    private void tell(String what) {
        getBridge().executeOnMainThread(() -> {
            if (getBridge().getWebView() != null) getBridge().getWebView().evaluateJavascript("window.onEars && onEars('" + what + "')", null);
        });
    }

    // May the music play? {free: true} if nobody else is using the speaker.
    // force: take over anyway (somebody pressed the switch).
    @PluginMethod
    public void start(PluginCall call) {
        boolean force = Boolean.TRUE.equals(call.getBoolean("force", false)), free = false;
        try {
            if (am != null) {
                int mode = am.getMode();
                boolean calling = mode == AudioManager.MODE_IN_CALL || mode == AudioManager.MODE_IN_COMMUNICATION || mode == AudioManager.MODE_RINGTONE;
                if (!calling && (mine || force || !am.isMusicActive())) free = mine || request();
            }
        } catch (Exception e) {
            free = true; // no idea? then don't take the music away
        }
        JSObject r = new JSObject();
        r.put("free", free);
        call.resolve(r);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        giveBack();
        call.resolve();
    }

    private boolean request() {
        int got;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (ask == null) {
                ask = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                    .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build())
                    .setOnAudioFocusChangeListener(focus)
                    .build();
            }
            got = am.requestAudioFocus(ask);
        } else {
            got = am.requestAudioFocus(focus, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
        }
        mine = got == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        return mine;
    }

    private void giveBack() {
        if (am == null || !mine) return;
        mine = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) { if (ask != null) am.abandonAudioFocusRequest(ask); }
        else am.abandonAudioFocus(focus);
    }

    private void listen() {
        if (listening) return;
        ContextCompat.registerReceiver(getContext(), unplugged, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY), ContextCompat.RECEIVER_NOT_EXPORTED);
        listening = true;
    }

    private void deaf() {
        if (!listening) return;
        try { getContext().unregisterReceiver(unplugged); } catch (IllegalArgumentException e) { /* already gone */ }
        listening = false;
    }

    @Override
    protected void handleOnResume() { listen(); }

    // Leaving the app: the page has already gone quiet. We stay in the queue, so
    // that coming straight back works (the phone thinks our own last note is
    // "somebody's music" for a moment). If another app starts playing, it takes
    // over, and we hear about it.
    @Override
    protected void handleOnPause() { deaf(); }

    @Override
    protected void handleOnDestroy() { giveBack(); deaf(); }
}
