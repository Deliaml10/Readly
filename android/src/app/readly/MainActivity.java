package app.readly;

import android.app.Activity;
import android.os.Bundle;
import android.util.AtomicFile;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

/** Muestra la estantería (assets/index.html) y guarda los libros en un archivo privado del móvil. */
public class MainActivity extends Activity {
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xFF1C0C13);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Store(new File(getFilesDir(), "libros.json")), "ReadlyNative");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    /** Atrás cierra primero la ficha o el formulario abierto. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.readlyBack ? readlyBack() : false", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String closed) {
                if (!"true".equals(closed)) finish();
            }
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    static class Store {
        private final AtomicFile file;

        Store(File f) { file = new AtomicFile(f); }

        @JavascriptInterface
        public synchronized String load() {
            try {
                return new String(file.readFully(), "UTF-8");
            } catch (IOException e) {
                return null; // primera vez: todavía no hay libros
            }
        }

        @JavascriptInterface
        public synchronized boolean save(String json) {
            FileOutputStream out = null;
            try {
                out = file.startWrite();
                out.write(json.getBytes("UTF-8"));
                file.finishWrite(out);
                return true;
            } catch (IOException e) {
                if (out != null) file.failWrite(out);
                return false;
            }
        }
    }
}
