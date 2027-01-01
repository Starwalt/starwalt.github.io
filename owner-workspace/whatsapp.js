(()=>{'use strict';
const $=id=>document.getElementById(id), make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
let generation=0,active=false,importLead,mode={};
function btn(label,action){const b=make('button',label);b.type='button';b.onclick=action;return b}
function field(label,control){const l=make('label',label);l.append(control);return l}
function note(text){$('wa-note').textContent=text}
async function action(payload,after){if(!active)return;const g=generation;try{await StarwaltCloud.waAction(payload);if(g!==generation||!active)return;if(after)after();await refresh();}catch(e){if(g===generation&&active)note(e.message)}}
async function refresh(){if(!active)return;const g=++generation;try{
 const [rows,state]=await Promise.all([StarwaltCloud.waInbox(),StarwaltCloud.waAction({action:'status'})]);
 if(!active||g!==generation)return;mode=state;$('wa-mode').textContent='Webhook: '+(state.webhookConfigured?'configured':'setup required')+' · AI: '+(state.ai?'enabled on request':'template fallback')+' · Delivery: '+(state.live?'enabled; individual approval required':'disabled');
 const cards=rows.map(render);$('wa-items').replaceChildren(...cards);note(rows.length+' recent records. '+(rows.length?'':'Create a fictional test enquiry to begin.'));
}catch(e){if(active&&g===generation)note(e.message)}}
function render(x){
 const card=make('article');card.className='draft';
 card.append(make('h3',x.service+' · '+(x.language==='ta'?'தமிழ்':'English')),make('p',x.source.toUpperCase()+' · '+x.status+' · '+new Date(x.received_at).toLocaleString()),make('p',x.phone?'WhatsApp: '+x.phone:'Fictional test — never deliverable'),make('pre',x.body));
 if(x.status==='pending'){
  const draft=make('textarea');draft.rows=5;draft.maxLength=1800;draft.value=x.draft;
  const amount=make('input');amount.type='number';amount.min='0.01';amount.max='10000000';amount.step='0.01';
  const scope=make('textarea');scope.rows=2;scope.maxLength=700;
  card.append(field('Editable proposed reply',draft),field('Optional quotation amount (INR)',amount),field('Quotation scope',scope));
  if(mode.ai&&!['Support','Opt out'].includes(x.service))card.append(btn('Generate AI draft',()=>{if(confirm('Generate a draft with the configured AI provider using only service type and language?'))action({action:'ai',id:x.id})}));
  card.append(btn('Approve draft only',()=>{if(!draft.value.trim()||draft.value.length>1800||(amount.value&&(!amount.checkValidity()||!scope.value.trim()))){note('Enter a valid reply, and quotation amount and scope if applicable.');return;}action({action:'approve',id:x.id,draft:draft.value,amount:amount.value?Number(amount.value):null,scope:scope.value})}),btn('Decline draft',()=>action({action:'decline',id:x.id})));
 }else{card.append(make('pre',x.draft));if(x.quote_inr)card.append(make('p','Approved quotation: INR '+x.quote_inr));}
 if(x.status==='approved'){
  card.append(btn('Copy approved reply',async()=>{try{await navigator.clipboard.writeText(x.draft);note('Copied. Nothing sent.')}catch{note('Select the approved reply and copy manually.')}}));
  if(mode.live&&x.source==='whatsapp')card.append(btn('Send approved WhatsApp reply',()=>{if(confirm('Send this exact approved reply to '+x.phone+' now? Meta charges may apply.'))action({action:'send',id:x.id,confirm:true})}));
 }
 if(x.source==='whatsapp'&&x.service!=='Opt out'&&x.body!=='[Redacted by owner]')card.append(btn(x.service==='Support'?'Import support ticket':'Import lead alias to CRM',async()=>{if(active)await importLead(x)}));
 if(!['sending','opted_out'].includes(x.status))card.append(btn(x.source==='test'?'Delete test':'Redact message content',()=>{if(confirm(x.source==='test'?'Delete fictional test?':'Redact message/reply and retain minimal routing ID for replay protection?'))action({action:'delete',id:x.id})}));
 return card;
}
$('wa-test').onsubmit=e=>{e.preventDefault();if(active)action({action:'test',text:$('wa-test-text').value},()=>$('wa-test').reset())};
$('wa-refresh').onclick=refresh;
window.StarwaltWA={start(fn){active=true;generation++;importLead=fn;$('whatsapp-inbox').hidden=false;$('wa-nav').hidden=false;refresh()},stop(){active=false;generation++;mode={};importLead=null;$('wa-items').replaceChildren();$('wa-mode').textContent='';$('wa-note').textContent='';$('wa-test').reset();$('whatsapp-inbox').hidden=true;$('wa-nav').hidden=true}};
})();