package com.dosapp

import android.media.AudioManager
import android.media.ToneGenerator
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class BeepModule(
    reactContext: ReactApplicationContext
) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "BeepModule"

    @ReactMethod
    fun playBeep() {
        val tone = ToneGenerator(
            AudioManager.STREAM_MUSIC,
            100
        )

        tone.startTone(
            ToneGenerator.TONE_PROP_BEEP,
            200
        )

        android.os.Handler(
            android.os.Looper.getMainLooper()
        ).postDelayed({
            tone.release()
        }, 350)
    }
}