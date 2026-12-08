package io.github.jinyoup00.harujelly

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.window.OnBackInvokedDispatcher
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import com.android.installreferrer.api.InstallReferrerClient
import com.android.installreferrer.api.InstallReferrerStateListener
import org.json.JSONObject

/**
 * The 하루젤리 web screen, with a bridge so the app can ask at the planned times and hand answers back.
 * The web screen talks to `window.webkit.messageHandlers.haru` (as in the iPhone app); here that name
 * is a small script that passes each message to [Bridge].
 */
class MainActivity : Activity() {
    companion object {
        const val HOME = "https://jinyoup00.github.io/haru-trainer/"
        const val HOST = "jinyoup00.github.io"
        private val BEIGE = Color.rgb(251, 247, 239)

        /** The open screen, if any (set on create, cleared on destroy). */
        @Volatile var current: MainActivity? = null
    }

    private lateinit var web: WebView
    @Volatile var inFront = false
        private set
    private var askedPermission = false

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        current = this

        val root = FrameLayout(this)
        root.setBackgroundColor(BEIGE)
        web = WebView(this)
        web.setBackgroundColor(BEIGE)
        web.overScrollMode = View.OVER_SCROLL_NEVER
        root.addView(web, ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        setContentView(root)

        // the screen is drawn edge to edge on new Android versions: keep the web screen clear of the bars and keyboard
        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowCompat.getInsetsController(window, root).apply {
            isAppearanceLightStatusBars = true
            isAppearanceLightNavigationBars = true
        }
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
            v.setPadding(bars.left, bars.top, bars.right, maxOf(bars.bottom, ime.bottom))
            WindowInsetsCompat.CONSUMED
        }

        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            setSupportZoom(false)
            builtInZoomControls = false
            textZoom = 100
            cacheMode = WebSettings.LOAD_DEFAULT
        }
        web.addJavascriptInterface(Bridge(), "HaruAndroid")

        val version = runCatching {
            val info = packageManager.getPackageInfo(packageName, 0)
            val code = if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else @Suppress("DEPRECATION") info.versionCode.toLong()
            "${info.versionName} ($code)"
        }.getOrDefault("")
        val shim = "window.HARU_LANG='${L10n.lang}';window.HARU_APPVER='$version';window.HARU_HAPTIC=1;window.HARU_ANDROID=1;" +
            "window.webkit=window.webkit||{};window.webkit.messageHandlers=window.webkit.messageHandlers||{};" +
            "window.webkit.messageHandlers.haru={postMessage:function(o){try{HaruAndroid.post(JSON.stringify(o))}catch(e){}}};"
        val atStart = WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)
        if (atStart) WebViewCompat.addDocumentStartJavaScript(web, shim, setOf("https://$HOST"))

        web.webViewClient = object : WebViewClient() {
            override fun onPageStarted(view: WebView, url: String?, favicon: android.graphics.Bitmap?) {
                // very old WebView: the next best moment
                if (!atStart && url != null && Uri.parse(url).host == HOST) view.evaluateJavascript(shim, null)
            }

            // links to other sites open in the browser
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val url = request.url
                if (url.host == HOST) return false
                runCatching { startActivity(Intent(Intent.ACTION_VIEW, url)) }
                return true
            }
        }

        if (Build.VERSION.SDK_INT >= 33) {
            onBackInvokedDispatcher.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT) { goBack() }
        }

        if (savedInstanceState == null) web.loadUrl(HOME) else web.restoreState(savedInstanceState)
        if (intent?.getBooleanExtra("ask", false) == true) Notifier.pendingOpen = true
        giftFromLink(intent)
        giftFromInstall()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        if (intent.getBooleanExtra("ask", false)) {
            Notifier.pendingOpen = true
            openAsk()
        }
        giftFromLink(intent)
        giveGift()
    }

    override fun onResume() {
        super.onResume()
        inFront = true
        web.onResume()
        Notifier.clearShown(this)
        flush()
        if (Notifier.pendingOpen) openAsk()
    }

    override fun onPause() {
        inFront = false
        web.onPause()
        super.onPause()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    override fun onDestroy() {
        if (current === this) current = null
        web.destroy()
        super.onDestroy()
    }

    /** Back closes an open sheet on the web screen first; otherwise the app goes to the background. */
    private fun goBack() {
        web.evaluateJavascript(
            "(function(){var x=document.querySelector('[data-shx],[data-shdone]');if(x){x.click();return 1}return 0})()",
        ) { r -> if (r != "1") moveTaskToBack(true) }
    }

    @Suppress("GestureBackNavigation") // Android 13+ goes through the callback registered in onCreate
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() = goBack()

    /** Hand answers picked on the notification to the web screen. */
    fun flush() = runOnUiThread {
        val q = Notifier.queue(this)
        if (q.length() == 0) return@runOnUiThread
        web.evaluateJavascript("window.haruNative ? window.haruNative.apply($q) : -1") { r ->
            val n = r?.toIntOrNull() ?: -1
            if (n >= 0) Notifier.clearQueue(this)
        }
    }

    /** Show the question inside the app (asking time came while open, or the notification was tapped). */
    fun openAsk() = runOnUiThread {
        web.evaluateJavascript("window.haruNative ? (document.dispatchEvent(new CustomEvent('haru-ask')), 1) : -1") { r ->
            if (r == "1") Notifier.pendingOpen = false
        }
    }

    // ---- 선물 코드 ----
    private fun prefs() = getSharedPreferences("haru", MODE_PRIVATE)

    private fun cleanCode(raw: String?): String? =
        raw?.trim()?.takeIf { it.matches(Regex("[A-Za-z0-9]{4,32}")) }

    /** harujelly://gift?code=CODE : the web screen asks before using it. */
    private fun giftFromLink(intent: Intent?) {
        val uri = intent?.data ?: return
        if (uri.scheme != "harujelly" || uri.host != "gift") return
        val code = cleanCode(uri.getQueryParameter("code")) ?: return
        prefs().edit().putString("gift", code).putBoolean("giftAuto", false).apply()
    }

    /** First launch after installing from a gift link (Play referrer "gift=CODE"): use it without asking. */
    private fun giftFromInstall() {
        if (prefs().getBoolean("refChecked", false)) return
        val client = InstallReferrerClient.newBuilder(this).build()
        runCatching {
            client.startConnection(object : InstallReferrerStateListener {
                override fun onInstallReferrerSetupFinished(code: Int) {
                    if (code == InstallReferrerClient.InstallReferrerResponse.OK) {
                        val ref = runCatching { client.installReferrer.installReferrer }.getOrNull().orEmpty()
                        val gift = cleanCode(Uri.parse("x://x?$ref").getQueryParameter("gift"))
                        val e = prefs().edit().putBoolean("refChecked", true)
                        if (gift != null && prefs().getString("gift", null) == null) e.putString("gift", gift).putBoolean("giftAuto", true)
                        e.apply()
                        giveGift()
                    } else if (code == InstallReferrerClient.InstallReferrerResponse.FEATURE_NOT_SUPPORTED) {
                        prefs().edit().putBoolean("refChecked", true).apply()
                    }
                    runCatching { client.endConnection() }
                }

                override fun onInstallReferrerServiceDisconnected() {}
            })
        }
    }

    /** Hand a waiting gift code to the web screen, once. */
    fun giveGift() = runOnUiThread {
        val code = cleanCode(prefs().getString("gift", null)) ?: return@runOnUiThread
        val auto = prefs().getBoolean("giftAuto", false)
        web.evaluateJavascript("window.haruGift ? (window.haruGift('$code'${if (auto) ", true" else ""}), 1) : -1") { r ->
            if (r == "1") prefs().edit().remove("gift").remove("giftAuto").apply()
        }
    }

    private fun askNotificationPermission() {
        if (Build.VERSION.SDK_INT < 33 || askedPermission) return
        if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return
        askedPermission = true
        requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
    }

    inner class Bridge {
        @JavascriptInterface
        fun post(json: String) {
            val body = runCatching { JSONObject(json) }.getOrNull() ?: return
            runOnUiThread {
                // only the 하루젤리 screen may talk to the app
                if (Uri.parse(web.url ?: "").host != HOST) return@runOnUiThread
                when (body.optString("type")) {
                    "ready" -> {
                        flush()
                        giveGift()
                        if (Notifier.pendingOpen) openAsk()
                    }
                    "schedule" -> {
                        Notifier.apply(this@MainActivity, body)
                        if (body.optBoolean("on") && body.optBoolean("ask")) askNotificationPermission()
                    }
                    "haptic" -> web.performHapticFeedback(
                        if (body.optString("style") == "light") HapticFeedbackConstants.CLOCK_TICK else HapticFeedbackConstants.LONG_PRESS,
                    )
                    "asked" -> Notifier.clearShown(this@MainActivity)
                    // "store" (이용권), "noise" and "shareImage" are not in the Android app yet
                }
            }
        }
    }
}
