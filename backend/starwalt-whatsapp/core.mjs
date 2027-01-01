export function classify(body) {
 const text=body.toLowerCase();
 const language= /[\u0B80-\u0BFF]|\b(tamil|vanakkam)\b/.test(text)?'ta':'en';
 const service=/^(stop|unsubscribe|opt out|நிறுத்து|வேண்டாம்)[.!\s]*$/i.test(text.trim())?'Opt out':/\b(refund|billing|password|otp|urgent|support|error|down|broken|issue|security)\b|சிக்கல்|உதவி|பிழை|பணம்/.test(text)?'Support':/\b(ai|automation|chatbot|whatsapp)\b|தானியங்கி/.test(text)?'AI automation':/\b(marketing|seo|advertising|ads)\b|விளம்பரம்|சந்தைப்படுத்தல்/.test(text)?'Marketing':/\b(website|web|app|ecommerce)\b|இணையதளம்|செயலி/.test(text)?'Website':/\b(training|course|learn|java)\b|பயிற்சி|படிப்பு/.test(text)?'Training':'General';
 return {language,service};
}
export function draftFor(language,service){
 if(service==='Opt out')return '';
 const ta=language==='ta';
 const head=ta?'வணக்கம்! STARWALT நிறுவனத்தைத் தொடர்பு கொண்டதற்கு நன்றி. ':'Hello! Thank you for contacting STARWALT Company. ';
 const copy={
 'Website':['Could you share the business type, pages or features needed, and target launch date? We will review your requirements and prepare a quotation.','உங்கள் வணிக வகை, தேவையான பக்கங்கள் அல்லது அம்சங்கள், தொடங்கும் தேதியைத் தெரிவிக்கவும். தேவைகளைப் பார்த்து விலை மதிப்பீடு தயாரிப்போம்.'],
 'Marketing':['Please share your business type, target audience, goals and approximate budget. We will review and propose a plan.','உங்கள் வணிக வகை, இலக்கு வாடிக்கையாளர்கள், நோக்கம் மற்றும் தோராயமான பட்ஜெட்டைத் தெரிவிக்கவும்.'],
 'AI automation':['Which business process would you like to automate, and which channels do you use? We can review scope and prepare a quotation.','எந்த வணிகச் செயல்முறையைத் தானியங்கியாக்க வேண்டும்? எந்த சேனல்களைப் பயன்படுத்துகிறீர்கள்? தேவைகளைப் பார்த்து விலை மதிப்பீடு தயாரிப்போம்.'],
 'Training':['Which course and preferred schedule are you interested in? Our team will confirm availability.','எந்தப் பாடநெறி மற்றும் நேரம் விருப்பம் என்பதைத் தெரிவிக்கவும். குழு கிடைக்கும் நேரத்தை உறுதி செய்யும்.'],
 'Support':['Our team will review this. Please share the public page URL and a short description; never share passwords, OTPs or payment details.','எங்கள் குழு இதைப் பரிசீலிக்கும். பொதுவான இணையதள முகவரி மற்றும் சிக்கலைச் சுருக்கமாகத் தெரிவிக்கவும். கடவுச்சொல், OTP அல்லது பணப் பரிவர்த்தனை விவரங்களைப் பகிர வேண்டாம்.'],
 'General':['How can we assist with websites, marketing, AI automation, training or support? Please share a brief requirement.','இணையதளம், விளம்பரம், AI தானியக்கம், பயிற்சி அல்லது உதவி — உங்கள் தேவையைச் சுருக்கமாகத் தெரிவிக்கவும்.']
 };
 return head+(copy[service]||copy.General)[ta?1:0];
}
export function withinWindow(at,now=Date.now()){const age=now-Date.parse(at);return Number.isFinite(age)&&age>=0&&age<24*60*60*1000}
export function quoteText(language,amount,scope){return language==='ta'? '\n\nவிலை மதிப்பீடு: ₹'+amount.toFixed(2)+'\nபணி: '+scope+'\nஇறுதி ஒப்பந்தம் மற்றும் வரிகள் தனியாக உறுதி செய்யப்படும்.':'\n\nProposed quotation: INR '+amount.toFixed(2)+'\nScope: '+scope+'\nFinal terms and any applicable taxes to be confirmed.'}
export async function verifySignature(raw,signature,secret){
 if(!secret||!/^sha256=[0-9a-f]{64}$/.test(signature||''))return false;
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 const bytes=Uint8Array.from(signature.slice(7).match(/../g),x=>parseInt(x,16));
 return crypto.subtle.verify('HMAC',key,bytes,raw);
}
