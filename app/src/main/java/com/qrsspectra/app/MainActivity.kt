package com.qrsspectra.app

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import java.io.InputStream

class MainActivity : Activity() {

    private var sharedImageBase64: String? = null
    private var webView: WebView? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Initialize high-yield hybrid WebView container
        webView = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            webViewClient = WebViewClient()
            
            // Add Javascript Bridge Interface for the React/TypeScript app to call
            addJavascriptInterface(AndroidShareBridge(), "AndroidShareHandler")
        }

        setContentView(webView)

        // Handle the incoming intent if launched from the Android system share sheet
        handleIncomingIntent(intent)

        // Load the live hosted production URL or local dev server URL
        webView?.loadUrl("https://qrs-spectra.web.app") // Fallback URL, typically configured dynamically
    }

    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)
        setIntent(intent)
        intent?.let { handleIncomingIntent(it) }
    }

    private fun handleIncomingIntent(intent: Intent) {
        val action = intent.action
        val type = intent.type

        if (Intent.ACTION_SEND == action && type != null) {
            if (type.startsWith("image/")) {
                val imageUri = intent.getParcelableExtra<Uri>(Intent.EXTRA_STREAM)
                if (imageUri != null) {
                    processSharedImageUri(imageUri)
                }
            }
        }
    }

    private fun processSharedImageUri(uri: Uri) {
        try {
            val inputStream: InputStream? = contentResolver.openInputStream(uri)
            val bytes = inputStream?.readBytes()
            inputStream?.close()

            if (bytes != null) {
                val mimeType = contentResolver.getType(uri) ?: "image/jpeg"
                val base64Data = Base64.encodeToString(bytes, Base64.NO_WRAP)
                
                // Construct standard clinical Data URL
                sharedImageBase64 = "data:$mimeType;base64,$base64Data"

                // Inject dynamic Javascript event to notify active React web app instantly
                webView?.post {
                    webView?.evaluateJavascript(
                        "window.dispatchEvent(new CustomEvent('androidSharedImage', { detail: { dataUrl: '$sharedImageBase64' } }));",
                        null
                    )
                }
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    // Inner class representing the secure JavaScript bridge
    inner class AndroidShareBridge {
        @JavascriptInterface
        fun getSharedImage(): String? {
            return sharedImageBase64
        }

        @JavascriptInterface
        fun clearSharedImage() {
            sharedImageBase64 = null
        }
    }
}
