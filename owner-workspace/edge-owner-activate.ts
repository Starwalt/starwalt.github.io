Deno.serve(async(req)=>{
 const origin=req.headers.get("origin"), allowed="https://starwalt.github.io";
 const headers={"Access-Control-Allow-Origin":allowed,"Access-Control-Allow-Headers":"content-type,apikey,authorization","Access-Control-Allow-Methods":"POST,OPTIONS","Cache-Control":"no-store","Content-Type":"application/json","Vary":"Origin"};
 const result=(status:number,body:object)=>new Response(JSON.stringify(body),{status,headers});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST"||origin!==allowed)return result(403,{error:"Not permitted"});
 try{
 const raw=await req.text();if(raw.length>4096)return result(400,{error:"Invalid request"});
 const {code,password}=JSON.parse(raw);if(typeof code!=="string"||! /^[A-Za-z0-9_-]{32}$/.test(code)||typeof password!=="string"||password.length<14||password.length>128)return result(400,{error:"Enter the activation code and a 14–128 character password."});
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(code))),x=>x.toString(16).padStart(2,"0")).join("");
 const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");if(!url||!key)return result(503,{error:"Activation unavailable"});
 const call=(path:string,body:object)=>fetch(url+path,{method:"POST",headers:{"Content-Type":"application/json",apikey:key,Authorization:"Bearer "+key},body:JSON.stringify(body)});
 const claim=await call("/rest/v1/rpc/starwalt_claim_owner",{p_hash:hash});
 if(!claim.ok)return result(503,{error:"Activation unavailable"});
 const email=await claim.json();
 if(typeof email!=="string")return result(403,{error:"Invalid, expired, or already used activation code."});
 const create=await call("/auth/v1/admin/users",{email,password,email_confirm:true});
 if(!create.ok)return result(503,{error:"Activation could not finish. Contact the project administrator; do not retry."});
 const user=await create.json();if(typeof user.id!=="string")return result(503,{error:"Activation incomplete. Contact the administrator."});
 const member=await call("/rest/v1/starwalt_owner_members",{user_id:user.id});
 if(!member.ok)return result(503,{error:"Activation incomplete. Contact the administrator."});
 return result(200,{ok:true});
 }catch{return result(400,{error:"Activation unavailable. Check your details."});}
});