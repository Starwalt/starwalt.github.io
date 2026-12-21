package com.darshan.fitness

import android.content.Context
import android.content.Intent
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.HealthConnectFeatures
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.*
import androidx.health.connect.client.aggregate.AggregateMetric
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.time.TimeRangeFilter
import androidx.work.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate
import java.time.ZoneId
import java.time.Instant
import java.util.concurrent.TimeUnit

/* Only explicitly granted read permissions are used. No writes to Health Connect. */
object HealthSync {
    private const val WORK = "fitness-health-connect"
    private val types = setOf(StepsRecord::class, DistanceRecord::class,
        ExerciseSessionRecord::class, ActiveCaloriesBurnedRecord::class, TotalCaloriesBurnedRecord::class,
        SleepSessionRecord::class, HeartRateRecord::class, RestingHeartRateRecord::class, WeightRecord::class, HydrationRecord::class)
    val readPermissions = types.map { HealthPermission.getReadPermission(it) }.toSet()
    @Volatile var message = "Health Connect is off. Connect it to import supported readings."
    fun available(c: Context) = HealthConnectClient.getSdkStatus(c) == HealthConnectClient.SDK_AVAILABLE
    fun backgroundAvailable(client: HealthConnectClient) =
        client.features.getFeatureStatus(HealthConnectFeatures.FEATURE_READ_HEALTH_DATA_IN_BACKGROUND) ==
            HealthConnectFeatures.FEATURE_STATUS_AVAILABLE

    fun schedule(c: Context) {
        val request = PeriodicWorkRequestBuilder<HealthWorker>(6, TimeUnit.HOURS)
            .setConstraints(Constraints.Builder().setRequiresBatteryNotLow(true).build()).build()
        WorkManager.getInstance(c).enqueueUniquePeriodicWork(WORK, ExistingPeriodicWorkPolicy.KEEP, request)
    }
    fun stop(c: Context) = WorkManager.getInstance(c).cancelUniqueWork(WORK)
    suspend fun importAndSync(c: Context, days: Int, background: Boolean): Boolean = withContext(Dispatchers.IO) {
        val scope = Store.scope(c) ?: return@withContext false
        if (!Store.healthEnabled(c) || !available(c)) return@withContext false
        try {
            val client = HealthConnectClient.getOrCreate(c)
            val granted = client.permissionController.getGrantedPermissions()
            if (background && (!backgroundAvailable(client) || HealthPermission.PERMISSION_READ_HEALTH_DATA_IN_BACKGROUND !in granted)) {
                message = "Background access not granted. Open the app to import health data."
                return@withContext false
            }
            val metrics = mutableSetOf<AggregateMetric<*>>()
            fun include(permission: String, metric: AggregateMetric<*>) { if(permission in granted) metrics.add(metric) }
            include(HealthPermission.getReadPermission(StepsRecord::class), StepsRecord.COUNT_TOTAL)
            include(HealthPermission.getReadPermission(DistanceRecord::class), DistanceRecord.DISTANCE_TOTAL)
            include(HealthPermission.getReadPermission(ExerciseSessionRecord::class), ExerciseSessionRecord.EXERCISE_DURATION_TOTAL)
            include(HealthPermission.getReadPermission(ActiveCaloriesBurnedRecord::class), ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL)
            include(HealthPermission.getReadPermission(TotalCaloriesBurnedRecord::class), TotalCaloriesBurnedRecord.ENERGY_TOTAL)
            include(HealthPermission.getReadPermission(SleepSessionRecord::class), SleepSessionRecord.SLEEP_DURATION_TOTAL)
            include(HealthPermission.getReadPermission(HeartRateRecord::class), HeartRateRecord.BPM_AVG)
            include(HealthPermission.getReadPermission(RestingHeartRateRecord::class), RestingHeartRateRecord.BPM_AVG)
            include(HealthPermission.getReadPermission(WeightRecord::class), WeightRecord.WEIGHT_AVG)
            include(HealthPermission.getReadPermission(HydrationRecord::class), HydrationRecord.VOLUME_TOTAL)
            if (metrics.isEmpty()) { message = "No health read permissions granted."; return@withContext false }
            val zone = ZoneId.systemDefault()
            var imported = 0
            for (offset in 0 until days.coerceIn(1,30)) {
                if (Store.scope(c) != scope || !Store.healthEnabled(c)) return@withContext false
                val date = LocalDate.now(zone).minusDays(offset.toLong())
                val start = date.atStartOfDay(zone).toInstant()
                val end = date.plusDays(1).atStartOfDay(zone).toInstant()
                val boundedEnd = minOf(end, Instant.now())
                if (!boundedEnd.isAfter(start)) continue
                val result = client.aggregate(AggregateRequest(metrics, TimeRangeFilter.between(start, boundedEnd)))
                val row = JSONObject().put("date", date.toString()).put("source","health_connect").put("hours",JSONArray(List(24){0}))
                fun put(name:String, value:Number?, max:Double, min:Double=0.0) {
                    if(value != null && value.toDouble().isFinite() && value.toDouble() in min..max) row.put(name,value)
                }
                if(StepsRecord.COUNT_TOTAL in metrics) put("steps",result[StepsRecord.COUNT_TOTAL],200000.0)
                if(DistanceRecord.DISTANCE_TOTAL in metrics) put("distanceKm",result[DistanceRecord.DISTANCE_TOTAL]?.inKilometers,1000.0)
                if(ExerciseSessionRecord.EXERCISE_DURATION_TOTAL in metrics) put("activeMinutes",result[ExerciseSessionRecord.EXERCISE_DURATION_TOTAL]?.toMinutes(),1440.0)
                if(ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL in metrics) put("activeCalories",result[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.inKilocalories,20000.0)
                if(TotalCaloriesBurnedRecord.ENERGY_TOTAL in metrics) put("totalCalories",result[TotalCaloriesBurnedRecord.ENERGY_TOTAL]?.inKilocalories,30000.0)
                if(SleepSessionRecord.SLEEP_DURATION_TOTAL in metrics) put("sleepHours",result[SleepSessionRecord.SLEEP_DURATION_TOTAL]?.toMillis()?.div(3600000.0),24.0)
                if(HeartRateRecord.BPM_AVG in metrics) put("heartRate",result[HeartRateRecord.BPM_AVG],300.0,20.0)
                if(RestingHeartRateRecord.BPM_AVG in metrics) put("restingHeartRate",result[RestingHeartRateRecord.BPM_AVG],300.0,20.0)
                if(WeightRecord.WEIGHT_AVG in metrics) put("weightKg",result[WeightRecord.WEIGHT_AVG]?.inKilograms,400.0,20.0)
                if(HydrationRecord.VOLUME_TOTAL in metrics) put("waterMl",result[HydrationRecord.VOLUME_TOTAL]?.inLiters?.times(1000),20000.0)
                if(row.length() <= 3) continue
                val key = date.toString()+"_health"
                val previous = Store.records(c,scope).optJSONObject(key)
                // Retain historical fields if a provider omits data or permission was withdrawn.
                val merged = if(previous == null) JSONObject() else JSONObject(previous.toString())
                for(k in row.keys()) merged.put(k,row.get(k))
                val unchanged = previous != null && row.keys().asSequence().all { k -> previous.opt(k).toString() == row.opt(k).toString() }
                if(!unchanged && Store.scope(c)==scope && Store.healthEnabled(c)) {
                    merged.put("updatedAt",System.currentTimeMillis()).put("pending",true)
                    Store.putRecord(c,scope,key,merged)
                    imported++
                }
            }
            message = if(imported>0) "$imported days imported from Health Connect. "+CloudSync.sync(c) else "Health Connect checked. No new daily totals. "+CloudSync.sync(c)
            true
        } catch(e: Exception) {
            message = "Health Connect import interrupted. Local records are retained; check permissions and try again."
            false
        }
    }
}
class HealthWorker(c:Context,params:WorkerParameters):CoroutineWorker(c,params) {
    override suspend fun doWork():Result {
        if (!Store.healthEnabled(applicationContext)) return Result.success()
        HealthSync.importAndSync(applicationContext,3,true)
        // A periodic job retries on its next scheduled run, without repeatedly prompting.
        return Result.success()
    }
}
