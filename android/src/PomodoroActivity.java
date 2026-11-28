package app.fanqie.pomodoro;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class PomodoroActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/Pomodoro.html";
    private WebView page;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().setStatusBarColor(Color.rgb(25, 24, 25));
        getWindow().setNavigationBarColor(Color.rgb(25, 24, 25));
        page = new WebView(this);
        page.setBackgroundColor(Color.rgb(25, 24, 25));
        page.getSettings().setJavaScriptEnabled(true);
        page.getSettings().setDomStorageEnabled(true);
        page.getSettings().setAllowFileAccess(false);
        page.getSettings().setAllowContentAccess(false);
        page.setWebViewClient(new LocalPageClient(this));
        setContentView(page);
        if (saved == null || page.restoreState(saved) == null) page.loadUrl(HOME);
    }

    static String assetName(Uri uri) {
        if (!"https".equals(uri.getScheme()) || !HOST.equals(uri.getHost())) return null;
        String path = uri.getPath();
        if ("/Pomodoro.html".equals(path)) return "Pomodoro.html";
        if ("/Guide.html".equals(path)) return "Guide.html";
        return null;
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        page.saveState(outState);
        super.onSaveInstanceState(outState);
    }

    @Override
    public void onBackPressed() {
        if (page.canGoBack()) page.goBack();
        else super.onBackPressed();
    }
}

final class LocalPageClient extends WebViewClient {
    private static final String RESEARCH = "https://doi.org/10.1371/journal.pone.0272460";
    private final Activity activity;

    LocalPageClient(Activity activity) {
        this.activity = activity;
    }
    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        String asset = PomodoroActivity.assetName(request.getUrl());
        if (asset != null) {
            try {
                return new WebResourceResponse("text/html", "UTF-8", activity.getAssets().open(asset));
            } catch (IOException ignored) {
                // The app contains only the two assets served by this client.
            }
        }
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    @Override
    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        if (PomodoroActivity.assetName(request.getUrl()) != null) return false;
        if (request.isForMainFrame() && request.hasGesture() && RESEARCH.equals(request.getUrl().toString())) {
            try {
                activity.startActivity(new Intent(Intent.ACTION_VIEW, request.getUrl()));
            } catch (ActivityNotFoundException ignored) {
                Toast.makeText(activity, activity.getString(R.string.no_browser), Toast.LENGTH_SHORT).show();
            }
        }
        return true;
    }
}
