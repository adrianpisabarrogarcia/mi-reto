package expo.modules.gemininano

import com.google.mlkit.genai.common.DownloadStatus
import com.google.mlkit.genai.common.FeatureStatus
import com.google.mlkit.genai.prompt.Generation
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Puente con Gemini Nano mediante la Prompt API de ML Kit. Todo se procesa en el móvil. */
class GeminiNanoModule : Module() {
  private val model by lazy { Generation.getClient() }

  override fun definition() = ModuleDefinition {
    Name("GeminiNano")

    // Avisos de la descarga: state = started | progress | completed. `total` solo llega al empezar.
    Events("onDownload")

    AsyncFunction("getStatus") Coroutine { ->
      when (model.checkStatus()) {
        FeatureStatus.AVAILABLE -> "available"
        FeatureStatus.DOWNLOADABLE -> "downloadable"
        FeatureStatus.DOWNLOADING -> "downloading"
        else -> "unavailable"
      }
    }

    AsyncFunction("download") Coroutine { ->
      var lastSent = 0L
      model.download().collect { status ->
        when (status) {
          is DownloadStatus.DownloadStarted ->
            sendEvent("onDownload", mapOf("state" to "started", "total" to status.bytesToDownload))
          is DownloadStatus.DownloadProgress -> {
            // Como mucho cuatro avisos por segundo, para no saturar la app.
            val now = System.currentTimeMillis()
            if (now - lastSent >= 250) {
              lastSent = now
              sendEvent("onDownload", mapOf("state" to "progress", "downloaded" to status.totalBytesDownloaded))
            }
          }
          is DownloadStatus.DownloadFailed -> throw status.e
          else -> sendEvent("onDownload", mapOf("state" to "completed"))
        }
      }
    }

    // Descarga simulada para comprobar que los avisos llegan a la pantalla. No usa Gemini Nano.
    AsyncFunction("simulateDownload") Coroutine { ->
      val total = 1_000_000_000L
      sendEvent("onDownload", mapOf("state" to "started", "total" to total))
      for (step in 1..10) {
        kotlinx.coroutines.delay(400)
        sendEvent("onDownload", mapOf("state" to "progress", "downloaded" to total / 10 * step))
      }
      sendEvent("onDownload", mapOf("state" to "completed"))
    }

    AsyncFunction("generate") Coroutine { prompt: String ->
      model.generateContent(prompt).candidates.firstOrNull()?.text ?: ""
    }
  }
}
