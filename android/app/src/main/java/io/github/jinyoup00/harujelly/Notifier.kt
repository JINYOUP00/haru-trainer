package io.github.jinyoup00.harujelly

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

/**
 * Asks 「지금 뭐 해요?」 / 「아직 OO 중이에요?」 at the times the web screen planned, even with the app closed.
 * Same plan and answer format as ios/HaruJelly/Notifier.swift. One alarm is set at a time; when it fires,
 * the question is shown and the next alarm is set.
 */
object Notifier {
    private const val PREFS = "haru"
    private const val NOTE_ID = 1
    private const val CH_LOUD = "ask"
    private const val CH_QUIET = "ask_quiet"

    /** A tap on the notification arrived before the page was ready. */
    @Volatile var pendingOpen = false

    private fun prefs(c: Context) = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun savedPlan(c: Context): JSONObject? =
        prefs(c).getString("plan", null)?.let { runCatching { JSONObject(it) }.getOrNull() }

    // ---- plan from the web app ----
    fun apply(c: Context, plan: JSONObject) {
        prefs(c).edit().putString("plan", plan.toString()).apply()
        // a question already answered in the app shouldn't stay in the notification list
        clearShown(c)
        scheduleNext(c)
    }

    fun clearShown(c: Context) = NotificationManagerCompat.from(c).cancel(NOTE_ID)

    private fun alarmIntent(c: Context, at: Long): PendingIntent =
        PendingIntent.getBroadcast(
            c, 0, Intent(c, AskReceiver::class.java).putExtra("t", at),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

    /** Sets the alarm for the next asking time today, or clears it when the day is off or over. */
    fun scheduleNext(c: Context) {
        val am = c.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        am.cancel(alarmIntent(c, 0))
        val p = savedPlan(c) ?: return
        if (!p.optBoolean("on") || !p.optBoolean("ask") || p.isNull("until")) return
        val until = p.optInt("until")
        val step = maxOf(30, p.optInt("every", 60))
        val day0 = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
        }.timeInMillis
        val now = System.currentTimeMillis()
        val minutesNow = ((now - day0) / 60000).toInt()
        var minute = (minutesNow / step + 1) * step
        while (minute < until * 30) {
            if (!inSleep(minute / 30, p)) {
                val at = day0 + minute * 60000L
                // inexact but allowed while the phone dozes: no special alarm permission needed
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarmIntent(c, at))
                return
            }
            minute += step
        }
    }

    private fun inSleep(i: Int, p: JSONObject): Boolean {
        val b = p.optInt("bed")
        val w = p.optInt("wake")
        if (b == w) return false
        return if (b > w) (i >= b || i < w) else (i >= b && i < w)
    }

    private fun channels(c: Context) {
        val nm = c.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.createNotificationChannel(NotificationChannel(CH_LOUD, L10n.t("channel"), NotificationManager.IMPORTANCE_HIGH))
        // 「조용히 알림 보내기」: no sound or vibration
        nm.createNotificationChannel(
            NotificationChannel(CH_QUIET, L10n.t("channelQuiet"), NotificationManager.IMPORTANCE_LOW).apply {
                setSound(null, null)
                enableVibration(false)
            },
        )
    }

    /** Shows the question with up to three buttons (Android's limit): 「네, 계속 OO」, the most used other activity, 「다른 거 해요」. */
    fun show(c: Context, t: Long) {
        val p = savedPlan(c) ?: return
        if (!p.optBoolean("on") || !p.optBoolean("ask")) return
        if (Build.VERSION.SDK_INT >= 33 &&
            c.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED
        ) return
        channels(c)
        val act = if (p.isNull("act")) null else p.optString("act")
        val open = PendingIntent.getActivity(
            c, 1, Intent(c, MainActivity::class.java).putExtra("ask", true).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val b = NotificationCompat.Builder(c, if (p.optBoolean("quiet")) CH_QUIET else CH_LOUD)
            .setSmallIcon(R.drawable.ic_stat_jelly)
            .setColor(0xFFF2B33D.toInt())
            .setContentTitle(if (act != null) L10n.still(act) else L10n.t("ask"))
            .setContentText(if (act != null) L10n.t("contBody") else L10n.t("askBody"))
            .setWhen(t).setShowWhen(true)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setPriority(if (p.optBoolean("quiet")) NotificationCompat.PRIORITY_LOW else NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(open)
        var req = 10
        fun answer(extra: Intent.() -> Unit): PendingIntent =
            PendingIntent.getBroadcast(
                c, req++, Intent(c, AnswerReceiver::class.java).putExtra("t", t).apply(extra),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
            )
        var room = 2
        if (act != null) {
            b.addAction(0, L10n.same(act), answer { putExtra("same", true) })
            room--
        }
        val buttons = p.optJSONArray("buttons") ?: JSONArray()
        var i = 0
        while (room > 0 && i < buttons.length()) {
            val x = buttons.getJSONObject(i++)
            val cat = x.optString("c")
            val s = x.optString("s")
            b.addAction(0, L10n.act(s), answer { putExtra("c", cat); putExtra("s", s) })
            room--
        }
        b.addAction(0, L10n.t("other"), open)
        NotificationManagerCompat.from(c).notify(NOTE_ID, b.build())
    }

    // ---- answers from the notification ----
    /** 「네, 계속」 */
    fun keepSame(c: Context, t: Long) = enqueue(c, JSONObject().put("t", t).put("same", true))

    /** An activity picked on the notification. */
    fun pick(c: Context, cat: String, s: String, t: Long) {
        enqueue(c, JSONObject().put("t", t).put("c", cat).put("s", s))
        // keep the next questions right even if the app stays closed
        val p = savedPlan(c) ?: return
        val old = p.optJSONObject("cur")
        val rest = JSONArray()
        if (old != null && !(old.optString("c") == cat && old.optString("s") == s)) rest.put(old)
        val buttons = p.optJSONArray("buttons") ?: JSONArray()
        for (i in 0 until buttons.length()) {
            val x = buttons.getJSONObject(i)
            if (rest.length() < 6 && !(x.optString("c") == cat && x.optString("s") == s)) rest.put(x)
        }
        p.put("cur", JSONObject().put("c", cat).put("s", s))
        p.put("act", if (s == "친구") "사교" else s)
        p.put("buttons", rest)
        apply(c, p)
    }

    private fun enqueue(c: Context, item: JSONObject) {
        val q = queue(c)
        q.put(item)
        prefs(c).edit().putString("queue", q.toString()).apply()
        MainActivity.current?.flush()
    }

    fun queue(c: Context): JSONArray =
        prefs(c).getString("queue", null)?.let { runCatching { JSONArray(it) }.getOrNull() } ?: JSONArray()

    fun clearQueue(c: Context) = prefs(c).edit().remove("queue").apply()
}

/** The asking time has come. */
class AskReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, intent: Intent) {
        val t = intent.getLongExtra("t", 0L).takeIf { it > 0 } ?: System.currentTimeMillis()
        val app = MainActivity.current
        if (app != null && app.inFront) {
            // while the app is open, the question shows only inside the app
            Notifier.pendingOpen = true
            app.openAsk()
        } else {
            Notifier.show(c, t)
        }
        Notifier.scheduleNext(c)
    }
}

/** A button on the notification was pressed. */
class AnswerReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, intent: Intent) {
        val t = intent.getLongExtra("t", System.currentTimeMillis())
        if (intent.getBooleanExtra("same", false)) {
            Notifier.keepSame(c, t)
        } else {
            val cat = intent.getStringExtra("c")
            val s = intent.getStringExtra("s")
            if (cat != null && s != null) Notifier.pick(c, cat, s, t)
        }
        Notifier.clearShown(c)
    }
}

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, intent: Intent) {
        Notifier.scheduleNext(c)
    }
}
