package com.manada.mar;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import org.json.JSONObject;

// Muestra el juego (una página web guardada en el teléfono) y baja versiones nuevas desde GitHub.
// El juego vive siempre en la misma dirección inventada, así las partidas guardadas sobreviven a las actualizaciones.
public class MainActivity extends Activity {
    static final String BASE = "https://raw.githubusercontent.com/Nicolas-a11y-maker/manada-de-mar/main/";
    static final String CASA = "manada.local";
    private WebView web;
    private SharedPreferences pref;
    private File juego;          // null: se usa el juego que venía dentro de la app
    private int version;         // versión del juego que se está mostrando
    private int app;             // versión de la app instalada
    private volatile boolean ocupado;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) try { // android.jar 23 no conoce este campo
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.getClass().getField("layoutInDisplayCutoutMode").setInt(lp, 1);
            getWindow().setAttributes(lp);
        } catch (ReflectiveOperationException e) { /* queda una franja negra junto a la cámara */ }
        pref = getSharedPreferences("app", MODE_PRIVATE);
        try { app = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { app = 1; }
        elegir();
        web = new WebView(this);
        web.setBackgroundColor(0xFF14213D);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new Casa());
        web.addJavascriptInterface(new Puente(), "ManadaAndroid");
        setContentView(web);
        cargar();
    }

    // Usa la versión descargada si es más nueva que la app. Si falló al abrir dos veces, vuelve a la de fábrica.
    private void elegir() {
        int v = pref.getInt("version", 0), fallos = pref.getInt("fallos", 0);
        File d = new File(getFilesDir(), "juego-" + v);
        if (v > app && fallos < 2 && new File(d, "index.html").isFile()) { juego = d; version = v; }
        else { juego = null; version = app; }
        File[] viejos = getFilesDir().listFiles();
        if (viejos != null) for (File f : viejos) if (f.getName().startsWith("juego-") && !f.equals(juego)) Paquete.borrar(f);
    }

    private void cargar() {
        if (juego != null) pref.edit().putInt("fallos", pref.getInt("fallos", 0) + 1).commit();
        web.loadUrl("https://" + CASA + "/index.html");
    }

    private class Casa extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !CASA.equals(Uri.parse(url).getHost()); }
        // La página nunca sale a internet: todo se sirve desde el teléfono.
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            String p = r.getUrl().getPath();
            if (CASA.equals(r.getUrl().getHost()) && p != null && !p.contains("..")) try {
                p = p.substring(1);
                InputStream in = juego != null ? new FileInputStream(new File(juego, p)) : getAssets().open(p);
                return new WebResourceResponse(tipo(p), "utf-8", in);
            } catch (IOException e) { /* cae al 404 */ }
            return new WebResourceResponse("text/plain", "utf-8", 404, "No existe", null, new ByteArrayInputStream(new byte[0]));
        }
    }

    static String tipo(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".png")) return "image/png";
        return "application/octet-stream";
    }

    private void decir(final String js) {
        runOnUiThread(new Runnable() { public void run() { if (!isDestroyed()) web.evaluateJavascript(js, null); } });
    }

    private JSONObject ultima() throws Exception {
        return new JSONObject(new String(Paquete.traer(BASE + "version.json?t=" + System.currentTimeMillis(), null, 65536, 1500), "UTF-8"));
    }

    class Puente {
        // El juego dibujó su primera imagen: esta versión funciona.
        @JavascriptInterface public void listo() { pref.edit().putInt("fallos", 0).apply(); }

        // 0: gira con el teléfono, 1: siempre vertical, 2: siempre horizontal
        @JavascriptInterface public void girar(final int modo) {
            runOnUiThread(new Runnable() { public void run() {
                setRequestedOrientation(modo == 1 ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT : modo == 2 ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_FULL_SENSOR);
            } });
        }

        @JavascriptInterface public void buscar() {
            new Thread() { public void run() {
                try {
                    JSONObject v = ultima();
                    decir("window.manadaUpdate(" + (v.getInt("code") > version ? v.toString() : "null") + ")");
                } catch (Exception e) { decir("window.manadaError('No pude buscar actualizaciones. Revisa tu internet.')"); }
            } }.start();
        }

        @JavascriptInterface public void instalar() {
            if (ocupado) return;
            ocupado = true;
            new Thread() { public void run() {
                try {
                    JSONObject v = ultima();
                    if (v.optInt("appMinima", 1) > app) { // hace falta la app nueva, no solo el juego
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(BASE + "ManadaDeMar.apk")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                        decir("window.manadaError('Esta versión se instala con el archivo que se está descargando.')");
                        return;
                    }
                    final int n = v.getInt("code");
                    if (n <= version) { decir("window.manadaUpdate(null)"); return; }
                    byte[] zip = Paquete.traer(BASE + v.optString("zip", "juego.zip"), v.getString("sha256"), Paquete.TOPE, 1500);
                    Paquete.abrir(zip, v.getString("sha256"), new File(getFilesDir(), "juego-" + n));
                    pref.edit().putInt("version", n).putInt("fallos", 0).commit();
                    runOnUiThread(new Runnable() { public void run() { elegir(); web.clearCache(true); cargar(); } });
                } catch (Exception e) {
                    decir("window.manadaError(" + JSONObject.quote("No se pudo actualizar: " + e.getMessage() + ".") + ")");
                } finally { ocupado = false; }
            } }.start();
        }
    }

    @Override public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (f) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
    // Atrás pausa el juego; si ya está en pausa, sale.
    @Override public void onBackPressed() {
        web.evaluateJavascript("!!(window.manadaAtras&&window.manadaAtras())", new android.webkit.ValueCallback<String>() {
            public void onReceiveValue(String r) { if (!"true".equals(r)) finish(); }
        });
    }
}
