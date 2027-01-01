package kr.family.shakeplay;
import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.util.*;

/** 게임 화면을 띄우는 껍데기. 게임 화면은 태블릿에 저장된 파일만 읽고, 그 밖의 주소는 열지 않는다.
 *  켤 때마다 BASE에서 새 게임이 있는지 보고, 있으면 받아서 첫 화면일 때 갈아 끼운다. 새 게임이 안 켜지면 앱에 든 게임으로 돌아간다. */
public class Main extends Activity {
  static final String HOST = "appassets.androidplatform.net";
  static final String BASE = "https://raw.githubusercontent.com/everywon1202-collab/shake-playground/main/game/";
  final Handler ui = new Handler(Looper.getMainLooper());
  Updater up; SharedPreferences prefs; volatile int cur, pending; int bundled, app; volatile boolean ready, busy; long lastCheck;
  WebView web; TextToSpeech tts; volatile boolean ttsOk; PermissionRequest waiting;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
    tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
      public void onInit(int s) { try { if (s == TextToSpeech.SUCCESS) { int r = tts.setLanguage(Locale.KOREAN); tts.setPitch(1.25f); tts.setSpeechRate(1.05f); ttsOk = r >= 0; } } catch (Exception e) { ttsOk = false; } }
    });
    prefs = getSharedPreferences("game", MODE_PRIVATE);
    up = new Updater(BASE, new File(getFilesDir(), "games")); up.root.mkdirs();
    try { app = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { app = 0; }
    try { bundled = Updater.parse(new String(Updater.read(getAssets().open("www/manifest.txt"), 1 << 20), "UTF-8")).version; } catch (Exception e) { bundled = 1; }
    cur = prefs.getInt("cur", 0); if (cur <= bundled || !new File(up.dir(cur), "index.html").exists()) cur = 0;
    web = new WebView(this);
    web.setBackgroundColor(Color.rgb(255, 210, 63));
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
    web.addJavascriptInterface(new Voice(), "AndroidApp");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r.getUrl()); }
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onPermissionRequest(final PermissionRequest q) {
        runOnUiThread(new Runnable() { public void run() { ask(q); } });
      }
    });
    setContentView(web); full();
    open();
  }

  void open() {
    ready = false; final int v = cur;
    web.loadUrl("https://" + HOST + "/index.html");
    // 받은 게임이 12초 안에 안 켜지면 그 버전은 버리고 앱에 든 게임을 쓴다
    if (v > 0) ui.postDelayed(new Runnable() { public void run() {
      if (ready || cur != v || isFinishing()) return;
      if (!front) { ui.postDelayed(this, 12000); return; }
      prefs.edit().putInt("bad", v).putInt("cur", 0).apply(); cur = 0; open();
    } }, 12000);
  }
  boolean front;

  void check() {
    long t = android.os.SystemClock.elapsedRealtime();
    if (busy || pending > 0 || lastCheck > 0 && t - lastCheck < 120000) return;
    busy = true; lastCheck = t;
    new Thread() { public void run() {
      try { final int v = up.fetch(Math.max(cur, bundled), app, prefs.getInt("bad", 0));
        if (v > 0) ui.post(new Runnable() { public void run() { pending = v; prefs.edit().putInt("cur", v).apply(); web.evaluateJavascript("typeof mode==='undefined'||mode==='home'", new ValueCallback<String>() { public void onReceiveValue(String s) { if ("true".equals(s)) swap(); } }); } });
      } catch (Exception e) { /* 인터넷이 없거나 아직 못 받음: 지금 게임 그대로 */ }
      busy = false;
    } }.start();
  }
  void swap() {
    if (pending == 0 || isFinishing()) return; cur = pending; pending = 0; up.keepOnly(cur);
    Toast.makeText(this, "새 게임으로 바뀌었어요!", Toast.LENGTH_LONG).show(); open();
  }

  WebResourceResponse serve(android.net.Uri u) {
    String scheme = u.getScheme();
    if ("data".equals(scheme) || "blob".equals(scheme)) return null;
    if (HOST.equals(u.getHost())) {
      String p = u.getPath(); if (p == null || p.equals("/")) p = "/index.html";
      try {
        String n = p.substring(1); File f = cur > 0 && Updater.okName(n) ? new File(up.dir(cur), n) : null;
        InputStream in = f != null && f.exists() ? new FileInputStream(f) : getAssets().open("www" + p);
        HashMap<String, String> head = new HashMap<String, String>(); head.put("Cache-Control", "no-store");
        boolean text = !p.endsWith(".woff2");
        String t = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".woff2") ? "font/woff2" : "text/plain";
        return new WebResourceResponse(t, text ? "utf-8" : null, 200, "OK", head, in);
      } catch (Exception e) { /* 없는 파일 */ }
    }
    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
  }

  void ask(PermissionRequest q) {
    boolean video = Arrays.asList(q.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE);
    if (!video || !HOST.equals(q.getOrigin().getHost())) { q.deny(); return; }
    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) q.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
    else { if (waiting != null) waiting.deny(); waiting = q; requestPermissions(new String[]{Manifest.permission.CAMERA}, 1); }
  }
  @Override public void onRequestPermissionsResult(int c, String[] p, int[] g) {
    if (waiting == null) return; PermissionRequest q = waiting; waiting = null;
    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) q.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); else q.deny();
  }

  class Voice {
    @JavascriptInterface public String names() { return getString(R.string.names); }
    @JavascriptInterface public void ready() { ready = true; }
    @JavascriptInterface public void atHome() { ui.post(new Runnable() { public void run() { swap(); } }); }
    @JavascriptInterface public void say(String s) { if (ttsOk) try { tts.speak(s, TextToSpeech.QUEUE_FLUSH, null, "s"); } catch (Exception e) { } } }

  void full() { getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION); }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) full(); }
  @Override public void onBackPressed() {
    web.evaluateJavascript("window.goBack?goBack():false", new ValueCallback<String>() { public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); } });
  }
  @Override protected void onPause() { super.onPause(); front = false; web.onPause(); if (tts != null) tts.stop(); }
  @Override protected void onResume() { super.onResume(); front = true; web.onResume(); full(); check(); }
  @Override protected void onDestroy() { if (tts != null) tts.shutdown(); web.destroy(); super.onDestroy(); }
}
