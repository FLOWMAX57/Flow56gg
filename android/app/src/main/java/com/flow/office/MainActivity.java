package com.flow.office;

import android.app.*;
import android.content.*;
import android.content.pm.PackageInstaller;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.webkit.*;
import android.widget.Toast;
import org.json.*;
import java.io.*;
import java.net.*;
import java.util.*;

public class MainActivity extends Activity {
    private static final String LATEST = "https://api.github.com/repos/FLOWMAX57/Flow56gg/releases/latest";
    private static final String INSTALL = "com.flow.office.INSTALL";
    private WebView web;
    private TextToSpeech tts;
    private volatile boolean updating;
    private volatile String apkUrl;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowUniversalAccessFromFileURLs(true); // للاتصال بالموديل المحلي
        web.setWebViewClient(new WebViewClient() {
            // التطبيق ما بيفتح أي صفحة خارجية
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
            @Override public void onPageFinished(WebView v, String url) { checkUpdate(false); }
        });
        web.addJavascriptInterface(this, "Android");
        setContentView(web);
        tts = new TextToSpeech(this, s -> { if (s == TextToSpeech.SUCCESS) tts.setLanguage(new Locale("ar")); });
        web.loadUrl("file:///android_asset/index.html");
    }

    @JavascriptInterface public void speak(String text, float pitch) {
        tts.setPitch(pitch);
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "s");
    }
    @JavascriptInterface public void stopSpeak() { tts.stop(); }
    @JavascriptInterface public String version() { return BuildConfig.VERSION_NAME; }
    @JavascriptInterface public void update() { checkUpdate(true); }
    @JavascriptInterface public void listen() {
        runOnUiThread(() -> {
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ar-SD");
            try { startActivityForResult(i, 1); } catch (ActivityNotFoundException e) { toast("استخدم مايك الكيبورد"); }
        });
    }
    @Override protected void onActivityResult(int req, int res, Intent d) {
        if (req != 1 || res != RESULT_OK || d == null) return;
        ArrayList<String> r = d.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (r != null && !r.isEmpty()) web.evaluateJavascript("heard(" + JSONObject.quote(r.get(0)) + ")", null);
    }

    private void toast(String s) { runOnUiThread(() -> Toast.makeText(this, s, Toast.LENGTH_LONG).show()); }

    private void js(String code) { runOnUiThread(() -> web.evaluateJavascript(code, null)); }
    @JavascriptInterface public void download() { if (apkUrl != null) install(apkUrl); }

    private static HttpURLConnection open(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(30000);
        c.setRequestProperty("User-Agent", "office-app");
        return c;
    }

    private void checkUpdate(boolean manual) {
        new Thread(() -> {
            try {
                HttpURLConnection c = open(LATEST);
                if (c.getResponseCode() != 200) { if (manual) toast("ما لقيت إصدار (" + c.getResponseCode() + ")"); return; }
                StringBuilder s = new StringBuilder();
                try (BufferedReader in = new BufferedReader(new InputStreamReader(c.getInputStream(), "UTF-8"))) {
                    for (String l; (l = in.readLine()) != null; ) s.append(l);
                }
                JSONObject release = new JSONObject(s.toString());
                int latest = Integer.parseInt(release.getString("tag_name").substring(1));
                if (latest <= BuildConfig.VERSION_CODE) { if (manual) toast("عندك آخر إصدار ✅"); return; }
                apkUrl = release.getJSONArray("assets").getJSONObject(0).getString("browser_download_url");
                js("showUpdate(" + latest + "," + JSONObject.quote(release.optString("body", "")) + ")");
            } catch (Exception e) { if (manual) toast("ما قدرت أفحص التحديث، اتأكد من النت"); }
        }).start();
    }

    // ينزّل في الكاش، ولو النت قطع بيكمل من آخر نقطة
    private File fetch(String url) throws Exception {
        File part = new File(getCacheDir(), "update-" + url.hashCode() + ".apk");
        Exception last = null;
        for (int attempt = 0; attempt < 8; attempt++) {
            try {
                long have = part.length();
                HttpURLConnection c = open(url);
                if (have > 0) c.setRequestProperty("Range", "bytes=" + have + "-");
                int code = c.getResponseCode();
                if (code == 416) return part;
                if (code != 200 && code != 206) throw new IOException("HTTP " + code);
                if (code == 200) have = 0;
                long total = have + c.getContentLengthLong(), got = have;
                try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(part, code == 206)) {
                    byte[] buf = new byte[65536];
                    int shown = -1;
                    for (int n; (n = in.read(buf)) > 0; ) {
                        out.write(buf, 0, n);
                        got += n;
                        int pct = total > 0 ? (int) (got * 100 / total) : 0;
                        if (pct != shown) { shown = pct; js("updProgress(" + pct + ")"); }
                    }
                }
                if (got < total) throw new IOException("التنزيل ما اكتمل");
                return part;
            } catch (IOException e) {
                last = e;
                Thread.sleep(2000L * (attempt + 1));
            }
        }
        throw last;
    }

    private void install(String url) {
        if (!getPackageManager().canRequestPackageInstalls()) {
            toast("فعّل السماح بالتثبيت، وارجع اضغط تحديث");
            startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                android.net.Uri.parse("package:" + getPackageName())));
            return;
        }
        if (updating) return;
        updating = true;
        new Thread(() -> {
            try {
                File apk = fetch(url);
                PackageInstaller pi = getPackageManager().getPackageInstaller();
                PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                p.setAppPackageName(getPackageName());
                int id = pi.createSession(p);
                try (PackageInstaller.Session session = pi.openSession(id)) {
                    try (InputStream in = new FileInputStream(apk); OutputStream out = session.openWrite("app.apk", 0, apk.length())) {
                        byte[] buf = new byte[65536];
                        for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
                        session.fsync(out);
                    }
                    Intent i = new Intent(this, MainActivity.class).setAction(INSTALL);
                    int flags = PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                    session.commit(PendingIntent.getActivity(this, id, i, flags).getIntentSender());
                }
            } catch (Exception e) {
                toast("فشل التحديث: " + e.getMessage());
                js("updFailed()");
            }
            updating = false;
        }).start();
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (!INSTALL.equals(i.getAction())) return;
        int status = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) startActivity((Intent) i.getParcelableExtra(Intent.EXTRA_INTENT));
        else if (status != PackageInstaller.STATUS_SUCCESS) toast("التثبيت ما تم: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
    }

    @Override protected void onDestroy() { tts.shutdown(); super.onDestroy(); }
}
