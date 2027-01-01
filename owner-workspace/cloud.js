(function(root){'use strict';
const URL="https://tjivkxeqtlpjtngvttfo.supabase.co", API="sb_publishable_STM56ShMqq2ibFfhFyJOrg_73WC2GfL", EMAIL='starwaltcompany@gmail.com';
let session=null;
async function request(path,method='GET',body,token,prefer){
 const headers={apikey:API,'Content-Type':'application/json'};if(token)headers.Authorization='Bearer '+token;if(prefer)headers.Prefer=prefer;
 let response;try{response=await fetch(URL+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});}catch{throw Error('Cloud connection unavailable. No data was changed.');}
 let data=null;try{data=await response.json()}catch{}
 if(!response.ok)throw Error(response.status===401?'Session expired or credentials invalid. Sign in again.':response.status===409?'Cloud already exists or changed. Lock and sign in again.':'Cloud request failed. Check your credentials or connection.');
 return data;
}
async function activate(code,password){
 const response=await fetch(URL+'/functions/v1/starwalt-owner-activate',{method:'POST',headers:{apikey:API,'Content-Type':'application/json'},body:JSON.stringify({code,password}),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
 const data=await response.json();if(!response.ok||!data.ok)throw Error(data.error||'Activation failed.');return true;
}
async function signIn(password){
 session=null;const data=await request('/auth/v1/token?grant_type=password','POST',{email:EMAIL,password});
 if(!data?.access_token||!data.user?.id)throw Error('Could not sign in.');
 const membership=await request('/rest/v1/starwalt_owner_members?select=user_id&limit=1','GET',undefined,data.access_token);
 if(membership?.[0]?.user_id!==data.user.id)throw Error('This account is not authorized as the STARWALT owner.');
 session={token:data.access_token,id:data.user.id};
}
function requireSession(){if(!session)throw Error('Sign in to the cloud first.');return session}
async function load(){const a=requireSession();const rows=await request('/rest/v1/starwalt_vault?select=ciphertext,revision&limit=1','GET',undefined,a.token);return rows?.[0]||null}
async function create(ciphertext){const a=requireSession();const rows=await request('/rest/v1/starwalt_vault','POST',{user_id:a.id,ciphertext,revision:1},a.token,'return=representation');if(rows?.length!==1)throw Error('Cloud vault not created.');return rows[0].revision}
async function save(ciphertext,revision){const a=requireSession();const rows=await request('/rest/v1/starwalt_vault?user_id=eq.'+encodeURIComponent(a.id)+'&revision=eq.'+revision,'PATCH',{ciphertext,revision:revision+1,updated_at:new Date().toISOString()},a.token,'return=representation');if(rows?.length!==1)throw Error('Cloud changed on another device. Lock and sign in again before editing.');return rows[0].revision}
function logout(){const old=session;session=null;if(old)request('/auth/v1/logout?scope=local','POST',{},old.token).catch(()=>{});}
async function inbox(){const a=requireSession();return await request('/rest/v1/starwalt_enquiries?select=id,created_at,alias,email,request_type,message,consent,reviewed&order=created_at.desc&limit=200','GET',undefined,a.token)}
async function review(id){const a=requireSession();const rows=await request('/rest/v1/starwalt_enquiries?id=eq.'+encodeURIComponent(id),'PATCH',{reviewed:true},a.token,'return=representation');if(rows?.length!==1)throw Error('Enquiry not available.')}
async function remove(id){const a=requireSession();const rows=await request('/rest/v1/starwalt_enquiries?id=eq.'+encodeURIComponent(id),'DELETE',undefined,a.token,'return=representation');if(rows?.length!==1)throw Error('Enquiry not available.')}
async function waInbox(){const a=requireSession();return request('/rest/v1/starwalt_wa_inbox?select=*&order=created_at.desc&limit=100','GET',undefined,a.token)}
async function waAction(body){const a=requireSession();const r=await fetch(URL+'/functions/v1/starwalt-whatsapp-agent',{method:'POST',headers:{apikey:API,Authorization:'Bearer '+a.token,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});const data=await r.json().catch(()=>null);if(!r.ok)throw Error(data?.error||'WhatsApp agent request failed.');return data;}
root.StarwaltCloud={activate,signIn,load,create,save,logout,inbox,review,remove,waInbox,waAction};
})(globalThis);