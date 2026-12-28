package io.github.lochiz1516.irahanda;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintManager;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import androidx.webkit.WebViewAssetLoader;

/**
 * The Android app: one screen that shows the page from the "assets" folder.
 *
 * <p>The page, the calculations and the list of places are the same files as in the computer
 * version. scripts/copy-to-android.js puts them there.
 */
public final class MainActivity extends Activity {

    /** Not a real website: the app answers this address itself, with its own files. */
    private static final String START =
            "https://appassets.androidplatform.net/assets/src/ui/index.html";

    private WebView page;

    @SuppressLint("SetJavaScriptEnabled") // safe, because only the app's own files are shown
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        page = new WebView(this);
        page.setWebViewClient(new OwnFiles());
        page.addJavascriptInterface(new Phone(), "android");
        page.getSettings().setJavaScriptEnabled(true);
        page.getSettings().setDomStorageEnabled(true); // to remember the language
        page.getSettings().setTextZoom(100); // the page enlarges its own text, see phone/api.js

        FrameLayout screen = new FrameLayout(this);
        screen.addView(page);
        setContentView(screen);
        keepClearOfBars(screen);

        // If Android had to stop the app for a while, this brings back the last chart.
        if (saved == null || page.restoreState(saved) == null) page.loadUrl(START);
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        page.saveState(state);
    }

    /** Since Android 15, an app also gets the space behind the clock, the camera and the keyboard. */
    private static void keepClearOfBars(View screen) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) return;
        screen.setOnApplyWindowInsetsListener((view, insets) -> {
            Insets used = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            view.setPadding(used.left, used.top, used.right, used.bottom);
            return WindowInsets.CONSUMED;
        });
    }

    /** Gives the page its files, and keeps it inside the app. */
    private final class OwnFiles extends WebViewClient {
        private final WebViewAssetLoader files = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/",
                        new WebViewAssetLoader.AssetsPathHandler(MainActivity.this))
                .build();

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            return files.shouldInterceptRequest(request.getUrl());
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return true; // the app is a single page and never needs to go anywhere else
        }
    }

    /** What the page can ask the phone. See src/phone/api.js. */
    private final class Phone {
        /** The text size that is set on this phone: 1 is normal, 1.3 is large. */
        @JavascriptInterface
        public float textSize() {
            return getResources().getConfiguration().fontScale;
        }

        /**
         * Open Android's print screen, which can also save as PDF.
         *
         * @return false if this phone has no print screen
         */
        @JavascriptInterface
        public boolean print(String name) {
            if (!getPackageManager().hasSystemFeature(PackageManager.FEATURE_PRINTING)) return false;
            runOnUiThread(() -> getSystemService(PrintManager.class).print(
                    name, new A4Report(page.createPrintDocumentAdapter(name)), A4Report.PAPER));
            return true;
        }
    }
}
