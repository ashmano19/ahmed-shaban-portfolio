const T={ar:{gallery:"أعمالي",about:"من أنا",contact:"تواصل معي",view:"شاهد الأعمال",all:"الكل",back:"→ رجوع",photos:"صورة",videos:"فيديو",email:"البريد",phone:"الهاتف",whatsapp:"واتساب",instagram:"إنستجرام",facebook:"فيسبوك",behance:"بيهانس",book:"احجز الآن",bookMsg:"مرحبا، حابب أحجز جلسة تصوير"},
en:{gallery:"Portfolio",about:"About",contact:"Contact",view:"View Work",all:"All",back:"← Back",photos:"photos",videos:"videos",email:"Email",phone:"Phone",whatsapp:"WhatsApp",instagram:"Instagram",facebook:"Facebook",behance:"Behance",book:"Book Now",bookMsg:"Hi, I'd like to book a photo session"}};
let L=localStorage.lang||"ar",D={},cat="all",list=[],idx=0;const $=id=>document.getElementById(id);
const get=f=>fetch("/content/"+f+".json?"+Date.now()).then(r=>r.ok?r.json():{}).catch(()=>({}));
const esc=x=>String(x==null?"":x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const NAVD=[{type:"link",label_ar:"أعمالي",label_en:"Portfolio",href:"#gallery",show:true},{type:"link",label_ar:"تواصل معي",label_en:"Contact",href:"#contact",show:true},{type:"link",label_ar:"MANO",label_en:"MANO",href:"#/mano",show:true},{type:"downloads",label_ar:"Download",label_en:"Download",show:true}];
const IC={facebook:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.026 1.792-4.697 4.533-4.697 1.313 0 2.686.236 2.686.236v2.971h-1.513c-1.491 0-1.956.93-1.956 1.887v2.262h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/></svg>',whatsapp:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',instagram:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg>'};
Promise.all(["settings","categories","gallery","contact","downloads","featured","nav","mano","ocaption","horoof","replaro","tahweel","opix","oshorts","otools","apps","phones","carousel"].map(get)).then(([s,c,g,k,d,f,n,mn,oc,hf,rp,tw,op,os,ot,ap,ph,cl])=>{(g.photos||[]).forEach(p=>{if(p.thumb&&p.thumb[0]=="/"&&!p.thumb.includes("?"))p.thumb+="?v=2"});D={cl:new Set(cl.items||[]),clAr:cl.ar||{},mn,oc,hf,rp,tw,op,os,ot,ap,ph,f:f.items||[],s,c:c.categories||[],g:g.photos||[],k,d:d.items||[],n:Array.isArray(n.items)?n.items:NAVD};render();deepLink()});
const vkey=p=>{const u=/\.(mp4|webm|mov)(\?|$)/i.test(p.video||"")?p.video:p.image||"";return u.split("?")[0].split("/").pop().replace(/\.\w+$/,"")};
function deepLink(){const v=new URLSearchParams(location.search).get("v");if(!v)return;let i=list.findIndex(p=>vkey(p)==v);if(i<0){const it=D.g.find(p=>vkey(p)==v);if(!it||!it.category)return;history.replaceState(null,"",location.pathname+location.search+"#/category/"+encodeURIComponent(it.category));render();$("gallery").scrollIntoView();i=list.findIndex(p=>vkey(p)==v)}if(i>=0)open(i)}
function render(){const t=T[L],s=D.s;document.documentElement.lang=L;document.documentElement.dir=L=="ar"?"rtl":"ltr";
$("lang").textContent=L=="ar"?"EN":"عربي";renderShare();document.querySelectorAll("[data-i]").forEach(e=>e.textContent=t[e.dataset.i]);
$("fname").textContent=s["name_"+L];$("tagline").textContent=s["tagline_"+L];document.title=s["name_"+L];
$("heroBg").style.backgroundImage=`url(${s.hero_image})`;$("yr").textContent="2017";
renderNav();renderBook();renderLatest();
if(renderMano())return;
if(renderDl())return;
const m=location.hash.match(/^#\/category\/(.+)/);cat=m?decodeURIComponent(m[1]):null;const cc=D.c.find(c=>c.id==cat);
if(!cc)cat=null;$("back").hidden=!cat;$("back").textContent=t.back;$("gTitle").textContent=cat?cc["name_"+L]:t.gallery;
$("cards").innerHTML=cat?"":D.c.map(c=>{const ps=D.g.filter(p=>p.category==c.id);if(!ps.length)return"";const cv=ps.find(p=>p.cover)||ps[0];const it=ps.filter(p=>!p.cover),nv=it.filter(p=>p.video).length,np=it.length-nv;const cp=/^\d{1,3}% \d{1,3}%$/.test(cv.pos||"")?cv.pos:"50% 50%",cz=Math.min(3,Math.max(1,+cv.zoom||1)),cs=cv.size=="wide"||cv.size=="big"?" "+cv.size:"";return `<a class="card${cs}" href="#/category/${c.id}"><img loading="lazy" src="${cv.thumb||cv.image}" alt="" style="object-position:${cp};object-fit:${cv.fit=="contain"?"contain":"cover"};--z:${cz};transform-origin:${cp}"><div><b>${c["name_"+L]}</b><span>${[np?np+" "+t.photos:"",nv?nv+" "+t.videos:""].filter(Boolean).join(" · ")}</span></div></a>`}).join("");
list=cat?D.g.filter(p=>p.category==cat&&!p.cover):D.f;const visitorOrder=cat?mediaOrderPreference(cat):"",effectiveOrder=visitorOrder||(cc&&cc.order)||"videos",mx=cat&&effectiveOrder=="mixed";if(cat&&!mx){const pf=effectiveOrder=="photos";list=pf?[...list.filter(p=>!p.video),...list.filter(p=>p.video)]:[...list.filter(p=>p.video),...list.filter(p=>!p.video)]}$("grid").classList.toggle("feat",!cat);$("grid").classList.remove("reels");$("grid").classList.add("just");
const AR=p=>p.w&&p.h?p.w/p.h:(p.video?.5625:.8),JF='<i class="jf"></i>';
$("grid").innerHTML=list.map((p,i)=>((h=>h?(i?JF:"")+h:"")(cat&&!mx&&(i==0||!!list[i-1].video!=!!p.video)?`<h3 class="gsub">${p.video?"VIDEO":"PHOTO"}</h3>`:(cat&&i>0&&p.group!=null&&list[i-1].group!=null&&p.group!=list[i-1].group?`<hr class="gdiv">`:"")))+`<figure data-i="${i}"${p.video?' class="vid"':""} style="--ar:${AR(p).toFixed(4)}">${p.video&&p.preview?`<video muted loop playsinline autoplay preload="none" poster="${p.thumb||p.image}" data-src="${esc(ltMini(p))}"></video>`:`<img loading="lazy" decoding="async" src="${p.thumb||p.image}" alt="${p["title_"+L]||""}">`}<figcaption>${p["title_"+L]||""}</figcaption></figure>`).join("")+JF;
// لو صورة لسه بتتنشر (أو النت قطع) نعيد تحميلها تلقائيًا بدل ما تفضل فاضية
$("grid").querySelectorAll("img").forEach(im=>{let n=0;const base=im.getAttribute("src");im.addEventListener("error",()=>{if(++n>6)return;setTimeout(()=>{im.src=base+(base.includes("?")?"&":"?")+"r="+Date.now()},n*4000)})});
$("grid").querySelectorAll("figure").forEach(f=>{const p=list[+f.dataset.i];if(p.w&&p.h)return;const fix=(w,h)=>{if(w&&h)f.style.setProperty("--ar",(w/h).toFixed(4))};
  const im=f.querySelector("img");if(im){if(im.complete)fix(im.naturalWidth,im.naturalHeight);else im.addEventListener("load",()=>fix(im.naturalWidth,im.naturalHeight),{once:true})}
  else{const t=new Image();t.onload=()=>fix(t.naturalWidth,t.naturalHeight);t.src=p.thumb||p.image}});
$("grid").querySelectorAll("figure").forEach(f=>f.onclick=()=>open(+f.dataset.i));vidObs();renderMediaOrder(cat,cc);
const k=D.k,links=[["email","mailto:"+k.email,k.email],["phone","tel:"+k.phone,k.phone],["whatsapp","https://wa.me/"+k.whatsapp,"+"+k.whatsapp],["instagram",k.instagram,"@"],["facebook",k.facebook,"f"],["behance",k.behance,"b"]].filter(x=>x[1]&&!/(undefined|:|\+)$/.test(x[1])&&k[x[0]]);
$("contactBox").innerHTML=`<div class="cicons">${links.filter(x=>IC[x[0]]).map(([n,h])=>`<a class="ci" href="${esc(h)}" target="_blank" rel="noopener" aria-label="${t[n]}" title="${t[n]}">${IC[n]}</a>`).join("")}</div>`+links.filter(x=>!IC[x[0]]).map(([n,h,v])=>`<a href="${h}" target="_blank"><small>${t[n]}</small><span dir="ltr">${n=="instagram"||n=="facebook"||n=="behance"?h.replace(/https?:\/\/(www\.)?/,""):v}</span></a>`).join("")}
let VO;function vidObs(){if(VO)VO.disconnect();const vs=$("grid").querySelectorAll("video[data-src]");if(!vs.length)return;
const play=v=>{v.muted=true;v.defaultMuted=true;if(!v.src)v.src=v.dataset.src;const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{})};
if(!("IntersectionObserver"in window)){vs.forEach(play);return}
VO=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting)play(v);else if(!v.paused)v.pause()}),{rootMargin:"200px 0px"});vs.forEach(v=>{v.muted=true;v.setAttribute("muted","");VO.observe(v)})}
document.addEventListener("visibilitychange",()=>{if(!VO)return;$("grid").querySelectorAll("video[data-src]").forEach(v=>{if(document.hidden)v.pause()})});
function open(i){idx=(i+list.length)%list.length;const p=list[idx];$("lbv").innerHTML=p.video?(/\.(mp4|webm|mov)(\?|$)/i.test(p.video)?`<video src="${p.video}" controls autoplay playsinline></video>`:`<iframe src="${p.video}" allow="autoplay; fullscreen" allowfullscreen></iframe>`):"";$("lbv").hidden=!p.video;{const r=p.w&&p.h?p.w/p.h:.5625;$("lbv").style.setProperty("--lar",String(r));$("lbv").style.setProperty("--larn",String(r))}$("lbimg").hidden=!!p.video;$("lbimg").src=p.video?"":p.image;$("lbcap").textContent=p["title_"+L]||"";$("lb").classList.add("show");if(VO){VO.disconnect();VO=null}$("grid").querySelectorAll("video").forEach(v=>{v.autoplay=false;v.pause()});history.replaceState(null,"",location.pathname+"?v="+encodeURIComponent(vkey(p))+location.hash)}
$("lbx").onclick=()=>{$("lb").classList.remove("show");history.replaceState(null,"",location.pathname+location.hash);$("lbv").innerHTML="";vidObs()};$("lbp").onclick=()=>open(idx-1);$("lbs").onclick=async()=>{const u=location.href,b=$("lbs");try{if(navigator.share&&matchMedia("(pointer:coarse)").matches)await navigator.share({url:u,title:document.title});else{await navigator.clipboard.writeText(u);b.classList.add("ok");setTimeout(()=>b.classList.remove("ok"),1500)}}catch{}};$("lbn").onclick=()=>open(idx+1);
document.onkeydown=e=>{if(!$("lb").classList.contains("show"))return;if(e.key=="Escape")$("lbx").onclick();if(e.key=="ArrowLeft")open(idx-1);if(e.key=="ArrowRight")open(idx+1)};
$("lang").onclick=()=>{L=L=="ar"?"en":"ar";localStorage.lang=L;render()};

$("back").onclick=()=>{location.hash="#gallery"};window.onhashchange=()=>{render();const h=location.hash;if(h.startsWith("#/category"))$("gallery").scrollIntoView();else if(h=="#gallery"||h=="#contact")$(h.slice(1)).scrollIntoView()};
function renderNav(){const dl=D.d.map(x=>x.page_url?`<a href="${esc(x.page_url)}">${esc(x.title)}</a>`:x.slug?`<a href="#/download/${encodeURIComponent(x.slug)}">${esc(x.title)}</a>`:`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>`).join("");
$("navL").innerHTML=D.n.filter(x=>x&&x.show!==false).map(x=>{const lb=esc(x["label_"+L]||x.label_ar||x.label_en||"");if(x.type=="downloads"){const mn=D.mn||{},ma=(mn.show!==false?`<a href="${esc(manoUrl())}" class="dd-mano">${esc(mn["menu_"+L]||mn.menu_ar||"MANO")}</a>`:"")+((D.oc||{}).site_url&&D.oc.show!==false?`<a href="${esc(D.oc.site_url)}" class="dd-mano">${esc(D.oc["menu_"+L]||D.oc.menu_ar||"O Caption")}</a>`:"")+((D.hf||{}).site_url&&D.hf.show!==false?`<a href="${esc(D.hf.site_url)}" class="dd-mano">${esc(D.hf["menu_"+L]||D.hf.menu_ar||"حروف")}</a>`:"")+((D.rp||{}).site_url&&D.rp.show!==false?`<a href="${esc(D.rp.site_url)}" class="dd-mano">${esc(D.rp["menu_"+L]||D.rp.menu_ar||"Replaro")}</a>`:"")+((D.tw||{}).site_url&&D.tw.show!==false?`<a href="${esc(D.tw.site_url)}" class="dd-mano">${esc(D.tw["menu_"+L]||D.tw.menu_ar||"تحويل")}</a>`:"")+((D.op||{}).site_url&&D.op.show!==false?`<a href="${esc(D.op.site_url)}" class="dd-mano">${esc(D.op["menu_"+L]||D.op.menu_ar||"O Pix")}</a>`:"")+((D.os||{}).site_url&&D.os.show!==false?`<a href="${esc(D.os.site_url)}" class="dd-mano">${esc(D.os["menu_"+L]||D.os.menu_ar||"O Shorts")}</a>`:"")+((D.ot||{}).site_url&&D.ot.show!==false?`<a href="${esc(D.ot.site_url)}" class="dd-mano">${esc(D.ot["menu_"+L]||D.ot.menu_ar||"O Tools")}</a>`:"")+((D.ph||{}).site_url&&D.ph.show!==false?`<a href="${esc(D.ph.site_url)}" class="dd-mano">${esc(D.ph["menu_"+L]||D.ph.menu_ar||"MANO Phones")}</a>`:"")+((D.ap||{}).site_url&&D.ap.show!==false?`<a href="${esc(D.ap.site_url)}" class="dd-mano">${esc(D.ap["menu_"+L]||D.ap.menu_ar||"All apps")}</a>`:"");return (ma||D.d.length)?`<div class="dd" id="dd"><button class="ddb" id="ddb" aria-haspopup="true" aria-expanded="false">${lb} ▾</button><div class="ddm" id="ddm">${ma}${dl}</div></div>`:""}
const h=x.href||"#",ext=/^(https?:|mailto:|tel:)/i.test(h);return `<a href="${esc(h)}"${ext?' target="_blank" rel="noopener"':""}>${lb}</a>`}).join("");
const b=$("ddb");if(b)b.onclick=e=>{e.stopPropagation();const o=$("dd").classList.toggle("open");b.setAttribute("aria-expanded",o)}}
document.addEventListener("click",e=>{const d=$("dd");if(d&&!d.contains(e.target))d.classList.remove("open")});

function md(s){const esc=x=>x.replace(/&/g,"&amp;").replace(/</g,"&lt;");const inl=x=>esc(x).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
let h="",ul=false;for(const l of (s||"").split("\n")){const t=l.trim();if(!t.startsWith("- ")&&ul){h+="</ul>";ul=false}
let m;if(m=t.match(/^!\[(.*?)\]\((.+?)\)$/))h+=`<img src="${m[2]}" alt="${esc(m[1])}" loading="lazy">`;else if(m=t.match(/^(#{1,4}) (.*)/))h+=`<h${m[1].length+1}>${inl(m[2])}</h${m[1].length+1}>`;
else if(t.startsWith("- ")){if(!ul){h+="<ul>";ul=true}h+=`<li>${inl(t.slice(2))}</li>`}else if(t)h+=`<p>${inl(t)}</p>`}return h+(ul?"</ul>":"")}
function renderDl(){const m=location.hash.match(/^#\/download\/(.+)/),pg=$("dlpage");if(!m){pg.hidden=true;document.body.classList.remove("dlmode");return false}
{const it=D.d.find(o=>o&&o.slug==decodeURIComponent(m[1]));if(it&&it.page_url){location.replace(it.page_url);return true}}
const x=D.d.find(i=>i.slug==decodeURIComponent(m[1]));if(!x){pg.hidden=true;document.body.classList.remove("dlmode");return false}
document.body.classList.add("dlmode");pg.hidden=false;const ar=L=="ar";
pg.innerHTML=`<button class="back" onclick="location.hash='#gallery'">${T[L].back}</button><h1>${x.title}</h1>${x.cover?`<img class="dlcover" src="${x.cover}" alt="">`:""}${x.video?`<div class="vid"><iframe src="${x.video}" allowfullscreen loading="lazy"></iframe></div>`:""}<div class="dlbody">${md(x.body)}</div>${x.download_url?`<a class="dlbtn" href="${x.download_url}" target="_blank" rel="noopener">⬇ ${ar?"رابط التحميل":"Download"}</a>`:""}`;
window.scrollTo(0,0);return true}

(function(){const h=$("hero");if(!h||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
let tx=0,ty=0,x=0,y=0,z=0,last=-1e9,vis=true,run=false,asked=false;const now=()=>performance.now();
const set=(a,b)=>{tx=Math.max(-1,Math.min(1,a));ty=Math.max(-1,Math.min(1,b));last=now();go()};
h.addEventListener("pointermove",e=>{if(e.pointerType!="mouse")return;const r=h.getBoundingClientRect();set((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1)});
h.addEventListener("pointerleave",()=>{last=-1e9});
addEventListener("deviceorientation",e=>{if(e.gamma==null)return;set(e.gamma/25,(e.beta-45)/25)});
const DOE=window.DeviceOrientationEvent;if(DOE&&typeof DOE.requestPermission=="function")h.addEventListener("touchend",()=>{if(asked)return;asked=true;DOE.requestPermission().catch(()=>{})},{once:true});
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis)go()}).observe(h);
function go(){if(!run&&vis){run=true;requestAnimationFrame(tick)}}
function tick(t){if(!vis||document.hidden){run=false;return}
const idle=now()-last>2500;let gx=tx,gy=ty;if(idle){gx=Math.sin(t/4200)*.55;gy=Math.cos(t/5300)*.4}
x+=(gx-x)*.06;y+=(gy-y)*.06;z=(Math.sin(t/6000)+1)/2;
h.style.setProperty("--mx",x.toFixed(4));h.style.setProperty("--my",y.toFixed(4));h.style.setProperty("--z",z.toFixed(4));requestAnimationFrame(tick)}
document.addEventListener("visibilitychange",go);go()})();

/* MANO: صفحة مستقلة على https://mano-plugin.pages.dev — الرابط القديم #/mano بيحوّل لها */
const manoUrl=()=>(D.mn||{}).site_url||"https://mano-plugin.pages.dev";
function renderMano(){if(location.hash=="#/mano"){location.replace(manoUrl());return true}return false}

/* احجز الآن: زر في الهيرو + زر عائم، بيفتح واتساب برسالة جاهزة */
function renderBook(){const t=T[L],s=D.s||{},wa=String((D.k||{}).whatsapp||"").replace(/\D+/g,""),h=$("bookH"),f=$("bookF");if(!h||!f)return;
if(!wa){h.hidden=f.hidden=true;return}
const lb=s["book_"+L]||t.book,msg=s["book_msg_"+L]||s.book_msg_ar||t.bookMsg,u="https://wa.me/"+wa+"?text="+encodeURIComponent(msg);
h.hidden=f.hidden=false;h.href=f.href=u;h.textContent=lb;f.innerHTML=IC.whatsapp+"<span>"+esc(lb)+"</span>";f.setAttribute("aria-label",lb+" — "+t.whatsapp)}
function mediaOrderPreference(id){try{return localStorage.getItem("portfolio-media-order:"+id)||""}catch{return ""}}
function renderMediaOrder(id,cc){
 let panel=document.getElementById("mediaOrder");
 if(!panel){panel=document.createElement("div");panel.id="mediaOrder";panel.className="media-order";panel.setAttribute("role","group");$("grid").before(panel)}
 const items=id?D.g.filter(p=>p.category==id&&!p.cover):[];
 panel.hidden=!id||!items.some(p=>p.video)||!items.some(p=>!p.video);
 if(panel.hidden){panel.replaceChildren();return}
 const ar=L=="ar",selected=mediaOrderPreference(id)||"original";
 panel.setAttribute("aria-label",ar?"ترتيب عرض الأعمال":"Media display order");
 panel.innerHTML='<span>'+(ar?"ترتيب العرض:":"Show first:")+'</span>'+[["original",ar?"الأصلي":"Original"],["photos",ar?"الصور أولًا":"Photos first"],["videos",ar?"الفيديو أولًا":"Videos first"]].map(([value,label])=>'<button type="button" data-order="'+value+'" aria-pressed="'+(selected==value)+'">'+label+'</button>').join("");
 panel.querySelectorAll("button").forEach(button=>button.onclick=()=>{try{button.dataset.order=="original"?localStorage.removeItem("portfolio-media-order:"+id):localStorage.setItem("portfolio-media-order:"+id,button.dataset.order)}catch{}render()});
}
(function(){const style=document.createElement("style");style.textContent='.media-order{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:16px 0 24px;color:inherit}.media-order[hidden]{display:none}.media-order>span{font-size:14px;opacity:.75}.media-order button{font:inherit;line-height:1.5;padding:9px 17px;border:1px solid #847044;border-radius:999px;background:transparent;color:inherit;cursor:pointer;transition:background .15s,color .15s}.media-order button[aria-pressed="true"]{background:#d7b46a;border-color:#d7b46a;color:#17130d}.media-order button:hover{border-color:#e7ca8c}.media-order button:focus-visible{outline:2px solid #e7ca8c;outline-offset:3px}';document.head.appendChild(style)})();

/* أحدث الفيديوهات + أحدث الصور: كاروسيلين تحت الألبومات، بيتحدّثوا لوحدهم من gallery.json — وقت الرفع مكتوب جوه اسم الملف (base36) */
const ltTime=p=>{const m=((p.video||"")+" "+(p.image||"")).match(/\/([a-z0-9]{8})-\d+\.\w+/);const t=m?parseInt(m[1],36):0;return t>15e11&&t<Date.now()+864e5?t:0};
const ltSrc=p=>p.preview||(/\.(mp4|webm|mov)(\?|$)/i.test(p.video||"")?p.video:"");
/* نسخ خفيفة بطول الفيديو كامل في images/carousel لو موجودة، غير كده نسخة الاستوديو (mini) أو الأصلي */
const ltMini=p=>{const f=ltSrc(p).split("?")[0].split("/").pop();return D.cl.has(f.replace(/\.\w+$/,""))?"/images/carousel/"+f+"?v=3":p.mini||ltSrc(p)};
const ltAr=p=>p.w&&p.h?p.w/p.h:D.clAr[p.image]||0;
/* كل الأعمال من كل الألبومات من غير حد. البداية: 3 لفّات فيها كل ألبوم مرة (الأحدث الأول)، وبعدها الباقي مخلوط ومفيش اتنين من نفس الألبوم ورا بعض (حتى عند اللفة) */
function ltPick(ok){const per=3,rnd=a=>{for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 const by={},ids=new Set(D.c.map(c=>c.id));D.g.forEach((p,i)=>{if(!p.cover&&ok(p)&&ids.has(p.category))(by[p.category]=by[p.category]||[]).push({p,i,t:ltTime(p)})});
 const groups=Object.values(by).map(a=>{a.sort((x,y)=>y.t-x.t||x.i-y.i);const rest=a.slice(1,20),v=[a[0],...(a[0].p.video?rest:rnd(rest))].slice(0,per),s=new Set(v);return{c:a[0].p.category,v:v.map(x=>x.p),left:rnd(a.filter(x=>!s.has(x)).map(x=>x.p))}});
 let best=[],top=-1;for(let k=0;k<150;k++){const out=[];for(let r=0;r<per;r++)out.push(...rnd(groups.filter(g=>g.v[r])).map(g=>g.v[r]));
  let gap=out.length;out.forEach((p,i)=>{for(let d=1;d<gap&&i+d<out.length;d++)if(out[i+d].category==p.category){gap=d;break}});if(gap>top){top=gap;best=out}}
 /* توزيع متساوي: كل ألبوم متفرّق على طول الشريط بنسبة عدد أعماله */
 const at={},N=groups.reduce((s,g)=>s+g.left.length,0);best.forEach((p,i)=>at[p.category]=i);groups.forEach(g=>{g.n=g.left.length;g.u=Math.random();g.k=0});const due=g=>(g.k+g.u)/g.n;
 for(let q=0;q<N;q++){const a=groups.filter(g=>g.left.length),far=d=>a.filter(g=>best.length-(at[g.c]??-9)>d),c=[far(2).concat(far(1).filter(g=>due(g)<q/N)),far(1),a].find(x=>x.length),g=c.reduce((x,y)=>due(y)<due(x)?y:x);at[g.c]=best.length;g.k++;best.push(g.left.pop())}
 /* لو فضل اتنين جنب بعض: ننقل واحد لمكان بعيد عن نوعه */
 for(let i=best.length-1;i>24;i--){const c=best[i].category;if(best[i-1].category!=c)continue;for(let j=i-2;j>24;j--)if(best[j].category!=c&&best[j-1].category!=c){best.splice(j,0,...best.splice(i,1));i++;break}}
 for(let i=best.length-1,j=i-1;i>1&&best[i].category==best[0].category&&j>0;j--)if(best[j].category!=best[0].category&&best[j].category!=best[i-1].category&&best[j-1].category!=best[i].category&&best[j+1].category!=best[i].category){[best[i],best[j]]=[best[j],best[i]];break}
 return best}
const ltCalm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,ltBusy=()=>$("lb").classList.contains("show");
function ltMake(id,ok,name){const s=$(id);if(!s)return null;const tr=s.querySelector(".lt-track"),[prev,next]=s.querySelectorAll(".lt-nav button"),dir=()=>document.documentElement.dir=="rtl"?1:-1;
 const m={items:[],key:"",x:0,push:0,v:0,vis:false,on:false,last:0,drag:null,moved:false,hold:0,pos:[],w:[],W:1,h:0},at={},cards=new Map();let row=null,mk=null;
 /* الكروت الظاهرة بس (وشوية حواليها) هي اللي موجودة في الصفحة، فالعدد مهما كبر الموقع خفيف */
 const size=()=>{const cs=getComputedStyle(tr),h=tr.clientHeight,g=parseFloat(cs.getPropertyValue("--g"))||18;const i=first(),off=m.h?(m.x-m.pos[i])/(m.w[i]+g):0;m.h=h;let x=0;m.items.forEach((p,k)=>{m.pos[k]=x;m.w[k]=Math.round(h*(m.ar[k]||ltAr(p)||(p.video?.5625:.75)));x+=m.w[k]+g});m.W=x||1;m.x=m.pos[i]+off*(m.w[i]+g)||0;cards.forEach((c,k)=>c.style.width=m.w[k]+"px")};
 const first=()=>{let a=0,b=m.pos.length-1;while(a<b){const c=(a+b+1)>>1;m.pos[c]<=m.x?a=c:b=c-1}return a};
 const lay=()=>{if(!row||!m.items.length)return;const n=m.items.length,V=tr.clientWidth,keep=new Set(),put=(k,o)=>{if(keep.has(k))return;keep.add(k);let c=cards.get(k);if(!c){c=mk(k);cards.set(k,c);row.append(c)}if(c._o!==o){c._o=o;c.style.insetInlineStart=o+"px"}c._in=o+m.w[k]>m.x+20&&o<m.x+V-20};
  let i=first(),o=m.pos[i],k=i;const B=Math.min(V,900);for(let c=0;c<n&&o<m.x+V+B;c++){put(k,o);o+=m.w[k]+(k+1<n?m.pos[k+1]-m.pos[k]-m.w[k]:m.W-m.pos[k]-m.w[k]);k=(k+1)%n}
  k=i;o=m.pos[i];for(let c=0;c<n&&o>m.x-B;c++){k=(k-1+n)%n;o-=k+1<n?m.pos[k+1]-m.pos[k]:m.W-m.pos[k];put(k,o)}
  let ch=false;cards.forEach((c,k)=>{if(!keep.has(k)){const v=c.querySelector("video");if(v&&v.src){v.pause();v.ontimeupdate=null;v.removeAttribute("src");v.load()}c.remove();cards.delete(k);ch=true}else if(c._was!==c._in){c._was=c._in;ch=true}});
  row.style.transform=`translate3d(${(m.x*dir()).toFixed(2)}px,0,0)`;if(ch)sync()};
 /* الفيديوهات شغالة لوحدها ومن غير صوت، بس اللي ظاهر منها على الشاشة عشان النت والبطارية */
 const sync=()=>{const off=document.hidden||s.hidden||!m.vis||ltBusy()||ltCalm();cards.forEach((c,k)=>{const v=c.querySelector("video");if(!v)return;if(off||!c._in){if(!v.paused)v.pause();return}
  v.muted=true;if(!v.src){v.onplaying=()=>v.classList.add("on");v.ontimeupdate=()=>{if(!v.paused)at[k]=v.currentTime};v.onloadedmetadata=()=>{if(at[k]>1&&at[k]<v.duration)v.currentTime=at[k]};v.src=v.dataset.src}if(v.paused){const r=v.play();if(r)r.catch(()=>{})}})};
 /* حركة مستمرة: بتبطّأ تحت الماوس، والسحب بالإيد والأسهم شغالين في نفس الوقت */
 const frame=now=>{if(!row||!m.h||s.hidden||!m.vis||document.hidden){m.on=false;return}
  const dt=Math.min(.05,(now-m.last)/1000||0);m.last=now;const W=m.W;
  const still=m.drag||now<m.hold||ltBusy()||tr.querySelector(":focus-visible")||ltCalm(),goal=still?0:s.matches(":hover")&&matchMedia("(hover:hover)").matches?24:72;
  m.v+=(goal-m.v)*Math.min(1,dt*5);const p=m.push*(1-Math.exp(-dt*7));m.push-=p;m.x=((m.x+m.v*dt+p)%W+W)%W;
  lay();requestAnimationFrame(frame)};
 const run=()=>{if(m.on||!m.vis)return;m.on=true;m.last=performance.now();requestAnimationFrame(frame)};
 m.sync=sync;
 m.render=()=>{const ar=L=="ar";s.hidden=/^#\/category\//.test(location.hash);if(!m.items.length){m.items=ltPick(ok);m.ar=[]}if(!m.items.length)s.hidden=true;if(s.hidden)return;
  s.querySelector("h2").textContent=name[L]||name.ar;prev.setAttribute("aria-label",ar?"السابق":"Previous");next.setAttribute("aria-label",ar?"التالي":"Next");
  if(m.key!=L){m.key=L;const nm=id=>(D.c.find(c=>c.id==id)||{})["name_"+L]||"";
   tr.innerHTML='<div class="lt-row"></div>';row=tr.firstElementChild;cards.clear();
   mk=n=>{const p=m.items[n],c=document.createElement("button");c.type="button";c.className="lt-card";c.tabIndex=-1;c.style.width=m.w[n]+"px";c.setAttribute("aria-label",nm(p.category)+(p.video?" — "+T[L].videos:""));
    c.innerHTML=`<img decoding="async" draggable="false" src="${esc(p.thumb||p.image)}" alt="">${p.video?`<video muted loop playsinline preload="none" data-src="${esc(ltMini(p))}"></video>`:""}<span>${esc(nm(p.category))}</span>`;
    if(!m.ar[n]&&!ltAr(p)){const im=c.firstChild;im.addEventListener("load",()=>{if(im.naturalWidth){m.ar[n]=im.naturalWidth/im.naturalHeight;size();lay()}},{once:true})}
    c.onclick=()=>{if(!m.moved)location.hash="#/category/"+encodeURIComponent(p.category)};return c};
   m.x=m.push=0;m.h=0}
  if(tr.clientHeight&&tr.clientHeight!=m.h)size();lay();
  run()};
 new ResizeObserver(()=>{if(row&&tr.clientHeight&&!s.hidden){size();lay()}}).observe(tr);new IntersectionObserver(es=>{m.vis=es[es.length-1].isIntersecting;sync();run()},{rootMargin:"100px"}).observe(s);document.addEventListener("visibilitychange",()=>{sync();run()});new MutationObserver(sync).observe($("lb"),{attributes:true,attributeFilter:["class"]});
 const go=d=>{m.push+=d*tr.clientWidth*.8;m.hold=performance.now()+1200};
 next.onclick=()=>go(-dir());prev.onclick=()=>go(dir());
 tr.addEventListener("pointerdown",e=>{if(e.button)return;m.drag={id:e.pointerId,x:e.clientX,t:e.timeStamp,v:0};m.moved=false;m.push=0});
 addEventListener("pointermove",e=>{const d=m.drag;if(!d||d.id!=e.pointerId)return;const dx=e.clientX-d.x;if(!m.moved&&Math.abs(dx)<6)return;m.moved=true;d.v=.7*d.v+.3*dx/Math.max(1,e.timeStamp-d.t);d.t=e.timeStamp;d.x=e.clientX;m.x+=dx*dir()});
 const up=e=>{const d=m.drag;if(!d||d.id!=e.pointerId)return;m.drag=null;if(m.moved&&e.timeStamp-d.t<80)m.push=d.v*260*dir();m.hold=performance.now()+800;setTimeout(()=>m.moved=false,0)};addEventListener("pointerup",up);addEventListener("pointercancel",up);
 tr.addEventListener("wheel",e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();m.x-=e.deltaX*dir();m.hold=performance.now()+600},{passive:false});
 tr.addEventListener("dragstart",e=>e.preventDefault());
 tr.addEventListener("keydown",e=>{if(ltBusy()||e.key!="ArrowLeft"&&e.key!="ArrowRight")return;e.preventDefault();(e.key=="ArrowLeft"?prev:next).click()});
 return m}
let LTS;
function renderLatest(){if(!LTS)LTS=[ltMake("latest",p=>ltSrc(p),{ar:"أحدث الفيديوهات",en:"Latest Videos"}),ltMake("latestPhotos",p=>!p.video&&!p.preview&&p.image,{ar:"أحدث الصور",en:"Latest Photos"})].filter(Boolean);LTS.forEach(m=>m.render())}

/* اللوجو: بيمشي ناحية القائمة على قد النزول في الصفحة — أول الصفحة في مكانه، وآخرها جنب القائمة */
(function(){const g=document.querySelector(".nav .logo"),n=document.querySelector(".nav nav");if(!g||!n)return;let gap=0,sign=-1,x=0,on=false,last=0;const calm=matchMedia("(prefers-reduced-motion: reduce)");
 const measure=()=>{const a=g.parentElement.getBoundingClientRect().left+g.offsetLeft,b=a+g.offsetWidth,r=n.getBoundingClientRect(),left=a>r.left;sign=left?-1:1;gap=Math.max(0,(left?a-r.right:r.left-b)-(innerWidth<700?14:28));go()};
 const goal=()=>{const m=document.documentElement.scrollHeight-innerHeight;return m>0?gap*Math.min(1,Math.max(0,scrollY/m)):0};
 const put=()=>{const d=devicePixelRatio||1,v=Math.round(x*d)/d;g.style.transform=v?`translateX(${sign*v}px)`:"none"};
 const step=t=>{const dt=Math.min(.05,(t-last)/1000||0);last=t;const to=goal();x+=(to-x)*(1-Math.exp(-dt*9));if(Math.abs(to-x)<.4){x=to;on=false}put();if(on)requestAnimationFrame(step)};
 const go=()=>{if(calm.matches){x=0;put();return}if(!on){on=true;last=performance.now();requestAnimationFrame(step)}};
 addEventListener("scroll",go,{passive:true});const ro=new ResizeObserver(measure);[n,g,g.parentElement,document.body].forEach(e=>ro.observe(e));new MutationObserver(measure).observe(document.documentElement,{attributes:true,attributeFilter:["dir"]});measure()})();

/* تنعيم حواف اللوجو نص بيكسل على الشاشات العادية (الشاشات العالية الدقة مش محتاجاه) — بيتحسب من جديد مع الزوم */
(function(){const r=document.documentElement.style,h=document.querySelector(".hl");
 const set=()=>{const d=devicePixelRatio||1,b=d<1.5?.52/d:0,w=h?h.getBoundingClientRect().width:0;r.setProperty("--soft",b?`blur(${b.toFixed(3)}px)`:"none");r.setProperty("--softH",b&&w?`blur(${(b*366/w).toFixed(3)}px)`:"none")};
 addEventListener("resize",set);set()})();

/* لمعة وميل أزرار التواصل مع الماوس */
(function(){const b=document.getElementById("contactBox");if(!b||!matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches)return;
 b.addEventListener("pointermove",e=>{const a=e.target.closest("a.ci");if(!a)return;const r=a.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,s=a.style;s.setProperty("--x",x*100+"%");s.setProperty("--y",y*100+"%");s.setProperty("--ry",(x-.5)*22+"deg");s.setProperty("--rx",(.5-y)*22+"deg")});
 b.addEventListener("pointerout",e=>{const a=e.target.closest("a.ci");if(a&&!a.contains(e.relatedTarget))["--x","--y","--rx","--ry"].forEach(k=>a.style.removeProperty(k))})})();
/* مشاركة الموقع: الرابط والباركود */
const SHT={ar:{b:"مشاركة الموقع",p:"امسح الباركود بالكاميرا أو ابعت الرابط",c:"نسخ",ok:"اتنسخ ✓",w:"واتساب",s:"حفظ الباركود",m:"مشاركة",x:"إغلاق",q:"باركود موقع أحمد شعبان",t:"أعمال أحمد شعبان في التصوير والمونتاج"},
en:{b:"Share this site",p:"Scan the QR code or send the link",c:"Copy",ok:"Copied ✓",w:"WhatsApp",s:"Save QR code",m:"Share",x:"Close",q:"QR code for Ahmed Shaban's site",t:"Ahmed Shaban's photography and video work"}},SHU="https://ahmedshaban-ph.com/";
function renderShare(){const t=SHT[L];$("shb").title=t.b;$("shb").setAttribute("aria-label",t.b);$("shx").setAttribute("aria-label",t.x);$("shQ").alt=t.q;
$("shT").textContent=t.b;$("shP").textContent=t.p;$("shC").textContent=t.c;$("shW").textContent=t.w;$("shS").textContent=t.s;$("shM").textContent=t.m;$("shM").hidden=!navigator.share;
$("shW").href="https://wa.me/?text="+encodeURIComponent(t.t+"\n"+SHU)}
(function(){const d=$("shd");let tm;$("shb").onclick=()=>{d.showModal();const r=document.documentElement;if(innerWidth==r.clientWidth)r.style.overflow="hidden"};
d.addEventListener("close",()=>{document.documentElement.style.overflow=""});$("shx").onclick=()=>d.close();d.onclick=e=>{if(e.target==d)d.close()};
$("shM").onclick=()=>navigator.share({title:SHT[L].t,url:SHU}).catch(()=>{});
$("shC").onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(SHU)}catch{const i=document.createElement("textarea");i.value=SHU;d.append(i);i.select();ok=document.execCommand("copy");i.remove()}
if(!ok)return;$("shC").textContent=SHT[L].ok;clearTimeout(tm);tm=setTimeout(()=>{$("shC").textContent=SHT[L].c},2000)}})();
