import {classify,draftFor,withinWindow,quoteText,verifySignature} from './core.mjs';
const env=(k)=>Deno.env.get(k)||'';
const url=env('SUPABASE_URL'), key=env('SUPABASE_SERVICE_ROLE_KEY');
const table='/rest/v1/starwalt_wa_inbox';
const cors={'Access-Control-Allow-Origin':'https://starwalt.github.io','Access-Control-Allow-Headers':'authorization, apikey, content-type','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Cache-Control':'no-store'};
const json=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{...cors,'Content-Type':'application/json'}});
const fail=(msg,status=400)=>json({error:msg},status);
const eq=(s)=>encodeURIComponent(s);
async function db(path,method='GET',body,prefer='return=representation',token=key){
 const res=await fetch(url+path,{method,headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:prefer},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
 if(!res.ok)throw new Error('Database request failed');
 return res.status===204?[]:await res.json().catch(()=>[]);
}
async function owner(req){
 const token=(req.headers.get('authorization')||'').match(/^Bearer (\S+)$/i)?.[1];
 if(!token)return null;
 const r=await fetch(url+'/auth/v1/user',{headers:{apikey:key,Authorization:'Bearer '+token},signal:AbortSignal.timeout(10000)});
 if(!r.ok)return null;
 const u=await r.json();if(!u.id)return null;
 const rows=await db('/rest/v1/starwalt_owner_members?select=user_id&user_id=eq.'+eq(u.id),'GET',undefined,'return=representation',token);
 return rows[0]?.user_id===u.id?u.id:null;
}
const live=()=>env('STARWALT_WA_SEND_ENABLED')==='true'&&!!env('META_ACCESS_TOKEN')&&/^v\d+\.\d+$/.test(env('META_GRAPH_VERSION'))&&/^\d+$/.test(env('META_PHONE_NUMBER_ID'));
const ai=()=>env('STARWALT_AI_ENABLED')==='true'&&!!env('GEMINI_API_KEY')&&/^gemini-[a-z0-9.\-]+$/.test(env('GEMINI_MODEL'));
async function modelDraft(row){
 // Only service classification and language leave the system, never customer text or contact details.
 const prompt='Write one concise '+(row.language==='ta'?'Tamil':'English')+' customer-service reply for STARWALT Company about '+row.service+'. Ask for requirements or offer human review. No prices, promises, links, sensitive details, payments or credentials. Plain text only.';
 const res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+env('GEMINI_MODEL')+':generateContent',{method:'POST',headers:{'x-goog-api-key':env('GEMINI_API_KEY'),'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:350}}),signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error('AI request unavailable');
 const data=await res.json(); const draft=data.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('').trim();
 if(!draft||draft.length>2000)throw Error('AI output unavailable');
 return draft;
}
async function receive(req){
 const len=Number(req.headers.get('content-length')||0);if(len>262144)return fail('Payload too large',413);
 const raw=await req.arrayBuffer();if(raw.byteLength>262144)return fail('Payload too large',413);
 if(!await verifySignature(raw,req.headers.get('x-hub-signature-256'),env('META_APP_SECRET')))return fail('Invalid signature',401);
 if(!env('META_PHONE_NUMBER_ID'))return fail('Webhook not configured',503);
 let event;try{event=JSON.parse(new TextDecoder().decode(raw))}catch{return fail('Invalid JSON')};
 if(event.object!=='whatsapp_business_account')return fail('Invalid object');
 for(const entry of event.entry||[])for(const ch of entry.changes||[]){
  if(ch.field!=='messages'||String(ch.value?.metadata?.phone_number_id)!==env('META_PHONE_NUMBER_ID'))continue;
  for(const m of ch.value.messages||[]){
   if(typeof m.id!=='string'||m.id.length>250||!/^\d{7,15}$/.test(m.from||''))continue;
   const ms=Number(m.timestamp)*1000;if(!Number.isFinite(ms)||ms<0||ms>Date.now()+300000)continue;
   const body=m.type==='text'&&typeof m.text?.body==='string'?m.text.body.trim().slice(0,3000):'[Non-text message: human review required]';
   if(!body)continue;
   const c=classify(body);if(m.type!=='text')c.service='Support';
   await db(table+'?on_conflict=message_id','POST',{message_id:m.id,source:'whatsapp',phone:m.from,received_at:new Date(ms).toISOString(),body,...c,draft:draftFor(c.language,c.service),status:c.service==='Opt out'?'opted_out':'pending'},'resolution=ignore-duplicates,return=minimal');
  }
 }
 return json({ok:true});
}
async function patch(id,status,fields){
 const rows=await db(table+'?id=eq.'+eq(id)+'&status=eq.'+eq(status),'PATCH',fields);
 return rows[0]||null;
}
Deno.serve(async req=>{
 try{
 const u=new URL(req.url);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method==='GET'){
  const token=env('META_VERIFY_TOKEN');
  if(!token)return fail('Webhook not configured',503);
  return u.searchParams.get('hub.mode')==='subscribe'&&u.searchParams.get('hub.verify_token')===token&&u.searchParams.has('hub.challenge')?new Response(u.searchParams.get('hub.challenge'),{headers:{'Content-Type':'text/plain','Cache-Control':'no-store'}}):fail('Verification failed',403);
 }
 if(req.method!=='POST')return fail('Method not allowed',405);
 if(req.headers.has('x-hub-signature-256'))return await receive(req);
 const uid=await owner(req);if(!uid)return fail('Owner authentication required',401);
 const data=await req.json();
 if(data.action==='status')return json({live:live(),ai:ai(),webhookConfigured:!!(env('META_APP_SECRET')&&env('META_VERIFY_TOKEN')&&env('META_PHONE_NUMBER_ID'))});
 if(data.action==='test'){
  const body=typeof data.text==='string'?data.text.trim().slice(0,3000):'';if(!body)return fail('Enter a synthetic test message');
  const c=classify(body);const row=await db(table,'POST',{message_id:'test:'+crypto.randomUUID(),source:'test',received_at:new Date().toISOString(),body,...c,draft:draftFor(c.language,c.service),status:c.service==='Opt out'?'opted_out':'pending'});
  return json({row:row[0]});
 }
 if(typeof data.id!=='string'||!/^[-0-9a-f]{36}$/i.test(data.id))return fail('Invalid ID');
 const row=(await db(table+'?id=eq.'+eq(data.id)))[0];if(!row)return fail('Not found',404);
 if(data.action==='delete'){
  if(row.status==='sending'||row.status==='opted_out')return fail('Cannot delete an in-flight message or opt-out record',409);
  // Keep actual WhatsApp IDs for replay protection; redact rather than delete.
  if(row.source==='whatsapp'){if(!await patch(row.id,row.status,{body:'[Redacted by owner]',draft:'',quote_inr:null,quote_scope:null,status:'declined'}))return fail('Record changed',409);}
  else await db(table+'?id=eq.'+eq(row.id)+'&status=eq.'+eq(row.status),'DELETE');
  return json({ok:true});
 }
 if(data.action==='ai'){
  if(row.status!=='pending'||!ai()||['Opt out','Support'].includes(row.service))return fail('AI not enabled or human review required',409);
  const draft=await modelDraft(row);const updated=await patch(row.id,'pending',{draft,quote_inr:null,quote_scope:null});return updated?json({row:updated}):fail('Draft changed',409);
 }
 if(data.action==='approve'||data.action==='decline'){
  if(row.status!=='pending')return fail('Only pending drafts can be reviewed',409);
  if(data.action==='decline'){return await patch(row.id,'pending',{status:'declined'})?json({ok:true}):fail('Draft changed',409);}
  const draft=typeof data.draft==='string'?data.draft.trim():'';
  if(!draft||draft.length>1800)return fail('Enter reply text (up to 1800 characters)');
  let quote_inr=null,quote_scope=null,full=draft;
  if(data.amount!==null&&data.amount!==undefined){
   quote_inr=Number(data.amount);quote_scope=typeof data.scope==='string'?data.scope.trim():'';
   if(!Number.isFinite(quote_inr)||quote_inr<=0||quote_inr>10000000||!quote_scope||quote_scope.length>700)return fail('Enter a valid quotation amount and scope');
   full+=quoteText(row.language,quote_inr,quote_scope);
  }
  return await patch(row.id,'pending',{draft:full,quote_inr,quote_scope,status:'approved',approved_at:new Date().toISOString(),approved_by:uid})?json({ok:true}):fail('Draft changed',409);
 }
 if(data.action==='send'){
  if(!live()||data.confirm!==true||row.source!=='whatsapp'||row.status!=='approved')return fail('Live delivery disabled or separate approval missing',409);
  const recent=(await db(table+'?phone=eq.'+eq(row.phone)+'&source=eq.whatsapp&order=received_at.desc&limit=1'))[0];
  const opt=(await db(table+'?phone=eq.'+eq(row.phone)+'&status=eq.opted_out&select=id&limit=1'))[0];
  if(opt||!recent||!withinWindow(recent.received_at)||recent.id!==row.id)return fail('Opted out, newer message exists, or 24-hour reply window expired',409);
  if(!await patch(row.id,'approved',{status:'sending'}))return fail('Already processed',409);
  try{
   const r=await fetch('https://graph.facebook.com/'+env('META_GRAPH_VERSION')+'/'+env('META_PHONE_NUMBER_ID')+'/messages',{method:'POST',headers:{Authorization:'Bearer '+env('META_ACCESS_TOKEN'),'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',recipient_type:'individual',to:row.phone,type:'text',text:{preview_url:false,body:row.draft}}),signal:AbortSignal.timeout(15000)});
   const d=await r.json();if(!r.ok||!d.messages?.[0]?.id)throw Error('Delivery not confirmed');
   await patch(row.id,'sending',{status:'sent',outbound_id:d.messages[0].id});return json({ok:true});
  }catch{await patch(row.id,'sending',{status:'delivery_unknown'});return fail('Delivery not confirmed. Check Meta before any manual retry.',502);}
 }
 return fail('Unknown action');
 }catch{return fail('Request failed; no automatic retry or message delivery initiated by this handler.',500);}
});
