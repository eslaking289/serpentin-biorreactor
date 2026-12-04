package com.thermabio.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.util.Base64;
import android.util.Log;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Locale;

/** Runs the self-contained v12 bioreactor app natively on Android phones and tablets. */
public final class MainActivity extends Activity {
    private static final String TAG = "ThermaBio";
    private static final String APP_PAGE = "file:///android_asset/serpentin-calc.html";
    private static final int DARK_BG = Color.rgb(5, 20, 13);
    private static final int LIGHT_BG = Color.rgb(230, 245, 236);
    private static final int REQ_SAVE_PDF = 4012;

    private WebView webView;
    private float safeTopDp = 0f;
    private float safeRightDp = 0f;
    private float safeBottomDp = 0f;
    private float safeLeftDp = 0f;
    private boolean pageReady = false;
    private byte[] pendingPdfBytes = null;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        }

        webView = new WebView(this);
        webView.setBackgroundColor(DARK_BG);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setOnApplyWindowInsetsListener((view, insets) -> {
            float density = Math.max(1f, getResources().getDisplayMetrics().density);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                android.graphics.Insets box = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                safeTopDp = box.top / density;
                safeRightDp = box.right / density;
                safeBottomDp = box.bottom / density;
                safeLeftDp = box.left / density;
            } else {
                safeTopDp = insets.getSystemWindowInsetTop() / density;
                safeRightDp = insets.getSystemWindowInsetRight() / density;
                safeBottomDp = insets.getSystemWindowInsetBottom() / density;
                safeLeftDp = insets.getSystemWindowInsetLeft() / density;
            }
            pushSafeInsetsToWeb();
            return insets;
        });

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);

        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage message) {
                if (message.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                    Log.e(TAG, "WEBVIEW_JS_ERROR: " + message.message()
                            + " (" + message.sourceId() + ":" + message.lineNumber() + ")");
                }
                return true;
            }
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                if (!APP_PAGE.equals(url)) return;
                pageReady = true;
                pushSafeInsetsToWeb();
                view.evaluateJavascript(
                        "document.readyState === 'complete' && "
                                + "!!document.querySelector('.app') && "
                                + "(!!window.BiorreactorApp || typeof window.startBiorreactorApp === 'function')",
                        result -> {
                            if ("true".equals(result)) {
                                Log.i(TAG, "WEBVIEW_READY");
                            } else {
                                Log.e(TAG, "WEBVIEW_CONTENT_NOT_READY: " + result);
                            }
                        });
            }

            @Override
            public void onReceivedError(
                    WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    Log.e(TAG, "MAIN_FRAME_LOAD_ERROR: " + error.getDescription());
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !APP_PAGE.equals(request.getUrl().toString());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !APP_PAGE.equals(url);
            }
        });

        setContentView(webView);
        // Some Android 16 vendor builds return a null decor view until the activity
        // content is attached. Resolve the insets controller only after setContentView.
        applySystemBarTheme(false);
        webView.requestApplyInsets();
        webView.loadUrl(APP_PAGE);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        if (webView != null) {
            webView.requestApplyInsets();
        }
    }

    private void pushSafeInsetsToWeb() {
        if (!pageReady || webView == null) return;
        String js = String.format(
                Locale.US,
                "(function(){if(window.ThermaBioNative&&window.ThermaBioNative.setSafeInsets){"
                        + "window.ThermaBioNative.setSafeInsets(%.1f,%.1f,%.1f,%.1f);}})()",
                safeTopDp, safeRightDp, safeBottomDp, safeLeftDp);
        webView.evaluateJavascript(js, null);
    }

    @SuppressWarnings("deprecation")
    private void applySystemBarTheme(boolean light) {
        int bg = light ? LIGHT_BG : DARK_BG;
        getWindow().setStatusBarColor(bg);
        getWindow().setNavigationBarColor(bg);
        if (webView != null) {
            webView.setBackgroundColor(bg);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                controller.setSystemBarsAppearance(light ? mask : 0, mask);
            }
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            View decor = getWindow().getDecorView();
            int flags = decor.getSystemUiVisibility();
            if (light) {
                flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            } else {
                flags &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            }
            decor.setSystemUiVisibility(flags);
        }
    }

    private void printCurrentPage() {
        if (webView == null) return;
        PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
        if (printManager == null) return;
        String jobName = "Biorreactor-ThermaBio";
        printManager.print(
                jobName,
                webView.createPrintDocumentAdapter(jobName),
                new PrintAttributes.Builder().build());
    }

    private void promptSavePdf(String filename, String base64) {
        if (base64 == null || base64.isEmpty()) return;
        try {
            pendingPdfBytes = Base64.decode(base64, Base64.DEFAULT);
        } catch (IllegalArgumentException ignored) {
            pendingPdfBytes = null;
            return;
        }
        String safeName = (filename != null && !filename.trim().isEmpty())
                ? filename.trim()
                : "biorreactor-resultados.pdf";
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/pdf");
        intent.putExtra(Intent.EXTRA_TITLE, safeName);
        startActivityForResult(intent, REQ_SAVE_PDF);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_SAVE_PDF) {
            byte[] bytes = pendingPdfBytes;
            pendingPdfBytes = null;
            if (resultCode == RESULT_OK && data != null && bytes != null) {
                Uri uri = data.getData();
                if (uri != null) {
                    try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                        if (os != null) {
                            os.write(bytes);
                            os.flush();
                        }
                    } catch (IOException ignored) {
                        // User can retry export if storage write failed.
                    }
                }
            }
        }
    }

    private final class AndroidBridge {
        @JavascriptInterface
        public void onThemeChange(String theme) {
            boolean light = "light".equalsIgnoreCase(theme);
            runOnUiThread(() -> applySystemBarTheme(light));
        }

        @JavascriptInterface
        public void print() {
            runOnUiThread(MainActivity.this::printCurrentPage);
        }

        @JavascriptInterface
        public void savePdf(String filename, String base64) {
            runOnUiThread(() -> promptSavePdf(filename, base64));
        }

        @JavascriptInterface
        public void onCambio(String json) {
            // Optional calculation state hook for native extensions.
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.stopLoading();
            webView.removeJavascriptInterface("AndroidBridge");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
