package com.darshan.fitness
import android.content.Context
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
object CloudSync {
 private fun renew(c:Context,auth:JSONObject){try{val key=Store.deviceKey(c)?:return;val conn=URL("https://duehzbkziwvsfnjrcsxp.supabase.co/functions/v1/darshan-fitness-api/api/auth/device").openConnection() as HttpURLConnection;try{conn.requestMethod="POST";conn.connectTimeout=15000;conn.readTimeout=15000;conn.doOutput=true;conn.setRequestProperty("Origin","https://starwalt.github.io");conn.setRequestProperty("Content-Type","application/json");conn.outputStream.use{it.write(JSONObject().put("deviceKey",key).toString().toByteArray())};if(conn.responseCode==200){val r=JSONObject(conn.inputStream.bufferedReader().use{it.readText()});if(r.optString("username")==auth.optString("user")&&Store.scope(c)==Store.scopeFor(auth.getString("user")))Store.setSession(c,r.getString("token"),r.getString("username"))}}finally{conn.disconnect()}}catch(e:Exception){}}
 @Synchronized fun sync(c:Context):String {
  val auth=Store.auth(c)?:return "Open the fitness app once to sync steps."
  val scope=Store.scopeFor(auth.getString("user"))
  val all=Store.records(c,scope);var synced=0
  for(k in all.keys().asSequence().toList()){
   if(Store.scope(c)!=scope)return "Account changed. Pending data remains in the original account."
   val r=all.getJSONObject(k);if(!r.optBoolean("pending"))continue
   try{
    val connection=URL("https://duehzbkziwvsfnjrcsxp.supabase.co/functions/v1/darshan-fitness-api/api/device/sync").openConnection() as HttpURLConnection
    connection.requestMethod="POST";connection.connectTimeout=15000;connection.readTimeout=15000;connection.doOutput=true
    connection.setRequestProperty("Origin","https://darshan-eeshwar.github.io");connection.setRequestProperty("Content-Type","application/json");connection.setRequestProperty("x-fitness-session",auth.getString("token"))
    val payload=JSONObject(r.toString()).put("deviceId",Store.deviceId(c));payload.remove("pending")
    connection.outputStream.use{it.write(payload.toString().toByteArray())};val status=connection.responseCode;connection.disconnect()
    if(status==401){renew(c,auth);return "Private session renewal attempted. Local records are retained for the next sync."}
    if(status !in 200..299)return "Activity saved on this phone. Cloud sync will retry."
    // Do not clear a newer sensor update that arrived while the request ran.
    val current=Store.records(c,scope).optJSONObject(k)
    if(current!=null&&current.optLong("updatedAt")==r.optLong("updatedAt")){current.put("pending",false);Store.putRecord(c,scope,k,current)}
    synced++
   }catch(e:Exception){return "Activity saved on this phone. Waiting for network."}
  }
  return if(synced>0)"Activity synced to your fitness account." else "Cloud sync is up to date."
 }
}
