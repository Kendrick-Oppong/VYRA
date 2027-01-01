package expo.modules.libraryartwork

import android.media.MediaMetadataRetriever
import android.net.Uri
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.security.MessageDigest

class LibraryArtworkModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("LibraryArtwork")

    AsyncFunction("getArtworkUriAsync") { sourceUri: String ->
      val context = appContext.reactContext ?: return@AsyncFunction null
      val cacheDirectory = File(context.cacheDir, "library-artwork-native")
      val cacheKey = MessageDigest.getInstance("SHA-256")
        .digest(sourceUri.toByteArray(Charsets.UTF_8))
        .joinToString("") { byte -> "%02x".format(byte) }
      val existing = sequenceOf("jpg", "png", "webp", "gif", "heic")
        .map { File(cacheDirectory, "$cacheKey.$it") }
        .firstOrNull { it.isFile && it.length() > 0 }
      if (existing != null) return@AsyncFunction Uri.fromFile(existing).toString()

      val retriever = MediaMetadataRetriever()
      try {
        retriever.setDataSource(context, Uri.parse(sourceUri))
        val bytes = retriever.embeddedPicture ?: return@AsyncFunction null
        if (bytes.isEmpty() || bytes.size > MAX_ARTWORK_BYTES) return@AsyncFunction null

        cacheDirectory.mkdirs()
        val extension = imageExtension(bytes)
        val destination = File(cacheDirectory, "$cacheKey.$extension")
        destination.writeBytes(bytes)
        Uri.fromFile(destination).toString()
      } catch (_: Exception) {
        null
      } finally {
        retriever.release()
      }
    }
  }

  private fun imageExtension(bytes: ByteArray): String = when {
    bytes.size >= 3 &&
      bytes[0] == 0xff.toByte() &&
      bytes[1] == 0xd8.toByte() &&
      bytes[2] == 0xff.toByte() -> "jpg"
    bytes.size >= 8 &&
      bytes[0] == 0x89.toByte() &&
      bytes[1] == 0x50.toByte() &&
      bytes[2] == 0x4e.toByte() &&
      bytes[3] == 0x47.toByte() -> "png"
    bytes.size >= 12 &&
      String(bytes, 0, 4, Charsets.US_ASCII) == "RIFF" &&
      String(bytes, 8, 4, Charsets.US_ASCII) == "WEBP" -> "webp"
    bytes.size >= 6 &&
      (String(bytes, 0, 6, Charsets.US_ASCII) == "GIF87a" ||
        String(bytes, 0, 6, Charsets.US_ASCII) == "GIF89a") -> "gif"
    else -> "jpg"
  }

  private companion object {
    const val MAX_ARTWORK_BYTES = 20 * 1024 * 1024
  }
}
