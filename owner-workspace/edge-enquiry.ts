Deno.serve(async(req)=>{
 const allowed='https://starwalt.github.io', headers={'Access-Control-Allow-Origin':allowed,'Access-Control-Allow-Headers':'content-type,apikey','Access-Control-Allow-Methods':'POST,OPTIONS','Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
 const respond=(status:number,data:object)=>new Response(JSON.stringify(data),{status,headers});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST'||req.headers.get('origin')!==allowed)return respond(403,{error:'Not permitted'});
 try {
 const raw=await req.text();if(raw.length>10000)return respond(400,{error:'Request too large'});
 const d=JSON.parse(raw), types=['Business website','Digital marketing','AI and automation','Training','Customer support','Other'];
 const valid=(x:unknown,max:number)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
 if(d.website||d.consent!==true||!valid(d.alias,120)||!valid(d.email,180)||!/^\S+@\S+\.\S+$/.test(d.email)||!types.includes(d.request_type)||!valid(d.message,1500))return respond(400,{error:'Check all fields and contact consent.'});
 const url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');if(!url||!key)return respond(503,{error:'Inbox unavailable. Use the alternative contact form.'});
 const r=await fetch(url+'/rest/v1/rpc/starwalt_receive_enquiry',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({p_alias:d.alias.trim(),p_email:d.email.trim(),p_type:d.request_type,p_message:d.message.trim()})});
 if(!r.ok||await r.json()!==true)return respond(503,{error:'Inbox temporarily unavailable. Use the alternative contact form or WhatsApp.'});
 return respond(200,{ok:true});
 }catch{return respond(400,{error:'Could not submit. Check your details.'});}
});