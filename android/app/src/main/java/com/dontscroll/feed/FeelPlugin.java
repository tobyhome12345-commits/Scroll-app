package com.dontscroll.feed;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Vibration with strength, not just on and off. */
@CapacitorPlugin(name = "Feel")
public class FeelPlugin extends Plugin {

    private Vibrator vib;

    @Override
    public void load() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager m = (VibratorManager) getContext().getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            vib = m == null ? null : m.getDefaultVibrator();
        } else {
            vib = (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
        }
    }

    // timings: ms for each step. amps: 0-255 for each step.
    @PluginMethod
    public void buzz(PluginCall call) {
        try {
            JSArray t = call.getArray("timings"), a = call.getArray("amps");
            int n = t.length();
            if (vib == null || n == 0) { call.resolve(); return; }
            long[] times = new long[n];
            int[] amps = new int[n];
            boolean any = false;
            for (int i = 0; i < n; i++) {
                times[i] = Math.max(1, Math.min(1000, t.getLong(i)));
                amps[i] = Math.max(0, Math.min(255, a.getInt(i)));
                any |= amps[i] > 0;
            }
            if (any) play(times, amps);
            call.resolve();
        } catch (Exception e) {
            call.reject("bad buzz");
        }
    }

    private void play(long[] times, int[] amps) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && vib.hasAmplitudeControl()) {
            vib.vibrate(VibrationEffect.createWaveform(times, amps, -1));
            return;
        }
        // On/off motors: weaker becomes shorter. Pattern is off, on, off, on...
        long[] p = new long[times.length * 2];
        for (int i = 0; i < times.length; i++) {
            long on = amps[i] == 0 ? 0 : Math.max(8, Math.round(times[i] * Math.min(1.0, 0.3 + amps[i] / 255.0)));
            on = Math.min(on, times[i]);
            p[i * 2] += times[i] - on;
            p[i * 2 + 1] = on;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) vib.vibrate(VibrationEffect.createWaveform(p, -1));
        else vib.vibrate(p, -1);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (vib != null) vib.cancel();
        call.resolve();
    }

    @Override
    protected void handleOnPause() {
        if (vib != null) vib.cancel();
    }
}
