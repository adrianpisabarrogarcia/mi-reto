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

    AsyncFunction("getStatus") Coroutine { ->
      when (model.checkStatus()) {
        FeatureStatus.AVAILABLE -> "available"
        FeatureStatus.DOWNLOADABLE -> "downloadable"
        FeatureStatus.DOWNLOADING -> "downloading"
        else -> "unavailable"
      }
    }

    AsyncFunction("download") Coroutine { ->
      model.download().collect { status ->
        if (status is DownloadStatus.DownloadFailed) throw status.e
      }
    }

    AsyncFunction("generate") Coroutine { prompt: String ->
      model.generateContent(prompt).candidates.firstOrNull()?.text ?: ""
    }
  }
}
