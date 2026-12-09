package io.github.mauii.nederlandsleren;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Nederlands leren as an Android app.
 *
 * The web app is bundled in the APK (assets/www) and shown in a WebView at https://appassets.androidplatform.net/,
 * so it works without internet. Reading aloud does NOT use the phone's default speech engine (on Samsung phones
 * that is often Samsung TTS, which has no Dutch): the app asks Google's speech engine directly. The web app talks
 * to it through window.AndroidTTS (see js/native.js).
 *
 * What a learner may still have to do once: install "Speech Services by Google" (one tap in the Play Store), and
 * only without internet, download the Dutch voice (one tap). Android does not let any app do these by itself.
 */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final String START = "https://" + HOST + "/index.html";
    static final String GOOGLE_TTS = "com.google.android.tts";
    static final int REQ_PERMS = 7;
    static final int BRAND = 0xFF21468B, PAPER = 0xFFF5F7FB;

    WebView web;
    View topBar, bottomBar;
    TextToSpeech tts;
    String ttsEngine = "";
    volatile boolean ttsReady = false;
    boolean leftForSetup = false;
    PermissionRequest pendingPerm;
    final Handler ui = new Handler(Looper.getMainLooper());

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        topBar = new View(this); topBar.setBackgroundColor(BRAND);
        bottomBar = new View(this); bottomBar.setBackgroundColor(PAPER);
        web = new WebView(this);
        root.addView(topBar, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0));
        root.addView(web, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f));
        root.addView(bottomBar, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0));
        setContentView(root);
        setupBars(root);

        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " NederlandsLerenApp/1");
        web.addJavascriptInterface(new Bridge(), "AndroidTTS");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                return asset(req.getUrl());
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (HOST.equals(u.getHost())) return false;
                openExternal(u);
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest r) { ui.post(() -> askPermissions(r)); }
        });
        if (state != null) web.restoreState(state);
        if (web.getUrl() == null) web.loadUrl(START);
        startTts();
    }

    /* ---------- the bars at the top and bottom (the app draws behind them on newer Android) ---------- */
    void setupBars(View root) {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            w.setStatusBarColor(Color.TRANSPARENT);
            w.setNavigationBarColor(Color.TRANSPARENT);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) c.setSystemBarsAppearance(WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
                    WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
            root.setOnApplyWindowInsetsListener((v, ins) -> {
                android.graphics.Insets i = ins.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime() | WindowInsets.Type.displayCutout());
                height(topBar, i.top);
                height(bottomBar, i.bottom);
                v.setPadding(i.left, 0, i.right, 0);
                return WindowInsets.CONSUMED;
            });
        } else {
            w.setStatusBarColor(BRAND);
        }
    }
    void height(View v, int h) {
        LinearLayout.LayoutParams p = (LinearLayout.LayoutParams) v.getLayoutParams();
        if (p.height != h) { p.height = h; v.setLayoutParams(p); }
    }

    /* ---------- the web app, from the APK ---------- */
    WebResourceResponse asset(Uri u) {
        if (!HOST.equals(u.getHost())) return null;
        String p = u.getPath();
        if (p == null || p.isEmpty() || p.equals("/")) p = "/index.html";
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-cache");
        h.put("Access-Control-Allow-Origin", "*");
        try {
            InputStream in = getAssets().open("www" + p);
            String mime = mime(p);
            boolean text = mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json") || mime.contains("svg");
            return new WebResourceResponse(mime, text ? "utf-8" : null, 200, "OK", h, in);
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0]));
        }
    }
    static String mime(String p) {
        String x = p.substring(p.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        switch (x) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            case "gz": return "application/gzip";
            case "wasm": return "application/wasm";
            case "md": case "txt": return "text/plain";
            default: return "application/octet-stream";
        }
    }

    /* ---------- reading aloud with Google's speech engine ---------- */
    void startTts() {
        if (tts != null) { try { tts.shutdown(); } catch (Exception e) { } }
        ttsReady = false;
        final boolean google = installed(GOOGLE_TTS);
        ttsEngine = google ? GOOGLE_TTS : "";
        TextToSpeech.OnInitListener done = status -> {
            ttsReady = status == TextToSpeech.SUCCESS;
            if (ttsReady && tts != null) tts.setOnUtteranceProgressListener(progress);
            js("window.__nativeTtsReady && window.__nativeTtsReady()");
        };
        tts = google ? new TextToSpeech(getApplicationContext(), done, GOOGLE_TTS) : new TextToSpeech(getApplicationContext(), done);
    }
    final UtteranceProgressListener progress = new UtteranceProgressListener() {
        @Override public void onStart(String id) { event(id, "start", 0); }
        @Override public void onDone(String id) { event(id, "done", 0); }
        @Override public void onError(String id) { event(id, "error", -1); }
        @Override public void onError(String id, int code) { event(id, "error", code); }
        @Override public void onStop(String id, boolean interrupted) { event(id, "done", 0); }
    };
    void event(String id, String what, int code) {
        js("window.__nativeTts && window.__nativeTts(" + JSONObject.quote(id) + "," + JSONObject.quote(what) + "," + code + ")");
    }
    void js(final String code) { ui.post(() -> { if (web != null) web.evaluateJavascript(code, null); }); }
    boolean installed(String pkg) {
        try { return getPackageManager().getApplicationInfo(pkg, 0).enabled; }
        catch (PackageManager.NameNotFoundException e) { return false; }
    }

    /** what the web app can ask (window.AndroidTTS) */
    class Bridge {
        @JavascriptInterface
        public String info() {
            JSONObject o = new JSONObject();
            try {
                o.put("app", 1);
                o.put("ready", ttsReady);
                o.put("engine", ttsEngine.isEmpty() ? "default" : "google");
                o.put("googleInstalled", installed(GOOGLE_TTS));
                o.put("android", Build.VERSION.RELEASE);
                o.put("model", Build.MANUFACTURER + " " + Build.MODEL);
                JSONArray vs = new JSONArray();
                TextToSpeech t = tts;
                if (ttsReady && t != null) {
                    o.put("defaultEngine", t.getDefaultEngine());
                    o.put("nlBE", t.isLanguageAvailable(new Locale("nl", "BE")));
                    o.put("nlNL", t.isLanguageAvailable(new Locale("nl", "NL")));
                    Set<Voice> all = null;
                    try { all = t.getVoices(); } catch (Exception e) { }
                    if (all != null) for (Voice v : all) {
                        Locale l = v.getLocale();
                        if (l == null || !"nl".equals(l.getLanguage())) continue;
                        Set<String> f = v.getFeatures();
                        JSONObject x = new JSONObject();
                        x.put("name", v.getName());
                        x.put("lang", l.toLanguageTag());
                        x.put("network", v.isNetworkConnectionRequired());
                        x.put("installed", f == null || !f.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED));
                        x.put("quality", v.getQuality());
                        vs.put(x);
                    }
                }
                o.put("voices", vs);
            } catch (JSONException e) { }
            return o.toString();
        }

        @JavascriptInterface
        public void speak(final String id, final String text, final String lang, final String voice, final float rate, final float pitch) {
            ui.post(() -> {
                TextToSpeech t = tts;
                if (t == null || !ttsReady) { event(id, "error", TextToSpeech.ERROR_SERVICE); return; }
                Voice chosen = null;
                if (voice != null && !voice.isEmpty()) {
                    try { for (Voice v : t.getVoices()) if (v.getName().equals(voice)) { chosen = v; break; } } catch (Exception e) { }
                }
                if (chosen != null) t.setVoice(chosen);
                else t.setLanguage(Locale.forLanguageTag(lang == null || lang.isEmpty() ? "nl-NL" : lang));
                t.setSpeechRate(rate > 0 ? rate : 1f);
                t.setPitch(pitch > 0 ? pitch : 1f);
                Bundle p = new Bundle();
                p.putString(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, id);
                if (t.speak(text, TextToSpeech.QUEUE_ADD, p, id) != TextToSpeech.SUCCESS) event(id, "error", TextToSpeech.ERROR);
            });
        }

        @JavascriptInterface
        public void stop() { ui.post(() -> { if (tts != null) tts.stop(); }); }

        /** Google's own screen to download a voice (one tap) */
        @JavascriptInterface
        public void installData() {
            ui.post(() -> {
                leftForSetup = true;
                try {
                    Intent i = new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
                    if (installed(GOOGLE_TTS)) i.setPackage(GOOGLE_TTS);
                    startActivity(i);
                } catch (Exception e) { openTtsSettings(); }
            });
        }

        /** the Play Store page of Speech Services by Google */
        @JavascriptInterface
        public void openStore() { ui.post(() -> { leftForSetup = true; openExternal(Uri.parse("market://details?id=" + GOOGLE_TTS)); }); }

        @JavascriptInterface
        public void openSettings() { ui.post(() -> { leftForSetup = true; openTtsSettings(); }); }
    }

    void openTtsSettings() {
        try { startActivity(new Intent("com.android.settings.TTS_SETTINGS")); }
        catch (Exception e) {
            try { startActivity(new Intent(Settings.ACTION_SETTINGS)); } catch (Exception e2) { }
        }
    }
    void openExternal(Uri u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); }
        catch (ActivityNotFoundException e) {
            if ("market".equals(u.getScheme())) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?" + u.getQuery()))); } catch (Exception e2) { }
            }
        }
    }

    /* ---------- microphone (speaking practice) and camera (mirror in the sound trainer) ---------- */
    void askPermissions(PermissionRequest r) {
        List<String> need = new ArrayList<>();
        for (String res : r.getResources()) {
            String p = permissionFor(res);
            if (p != null && checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) need.add(p);
        }
        if (need.isEmpty()) { r.grant(r.getResources()); return; }
        pendingPerm = r;
        requestPermissions(need.toArray(new String[0]), REQ_PERMS);
    }
    static String permissionFor(String res) {
        if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(res)) return Manifest.permission.RECORD_AUDIO;
        if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(res)) return Manifest.permission.CAMERA;
        return null;
    }
    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        if (code != REQ_PERMS || pendingPerm == null) return;
        List<String> ok = new ArrayList<>();
        for (String res : pendingPerm.getResources()) {
            String p = permissionFor(res);
            if (p != null && checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED) ok.add(res);
        }
        if (ok.isEmpty()) pendingPerm.deny(); else pendingPerm.grant(ok.toArray(new String[0]));
        pendingPerm = null;
    }

    /* ---------- lifecycle ---------- */
    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        /* back from the Play Store or the voice download: start the speech engine again, so that it sees the new voice */
        if (leftForSetup || (ttsEngine.isEmpty() && installed(GOOGLE_TTS))) { leftForSetup = false; startTts(); }
        else js("window.__nativeTtsReady && window.__nativeTtsReady()");
    }
    @Override
    protected void onPause() {
        if (tts != null) tts.stop();
        web.onPause();
        super.onPause();
    }
    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }
    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
