(function(){
const REPO="ashmano19/ahmed-shaban-portfolio",BR="main",API=(window.STUDIO_API||"https://api.github.com")+"/repos/"+REPO;
const MAX_IMG=2400,MAX_TH=1000,MAX_VID=25*1024*1024,VID_OK=24*1024*1024; // Cloudflare Pages: أقصى حجم للملف 25MB
const C=window.StudioCore,$=id=>document.getElementById(id),app=$("app");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let TOKEN="",base="",cats=[],origCatsDoc={},origCatIds="",st=null,orig=[],cur=null,dirty=false,busy=false;
// باقي الموقع: القائمة العلوية، الداونلود، الإعدادات
const NAVD=[{type:"link",label_ar:"أعمالي",label_en:"Portfolio",href:"#gallery",show:true},{type:"link",label_ar:"تواصل معي",label_en:"Contact",href:"#contact",show:true},{type:"downloads",label_ar:"Download",label_en:"Download",show:true}];
let galBase="",navItems=[],dlItems=[],dlOrig=[],setObj={},conObj={},mnObj=null,ocObj=null,hfObj=null,rpObj=null,twObj=null,opObj=null,osObj=null,otObj=null,apObj=null,phObj=null,docs0={},KN=0;const dlFiles=new Map(),dlDocs={};
const key=()=>"k"+(KN++);
const S={up:"last",autoPub:true};try{S.up=localStorage.studioUp||"last";S.autoPub=localStorage.studioAutoPub!="0"}catch(_){}
// المجموعات: كل مجموعة بتبدأ بعنصر عليه _div (أو أول عنصر)
const gSplit=a=>{const g=[];a.forEach((o,i)=>{if(i==0||o._div)g.push([]);g[g.length-1].push(o)});return g};
const gJoin=g=>{const r=[];g.filter(x=>x.length).forEach((x,j)=>x.forEach((o,i)=>{o._div=i==0&&j>0;r.push(o)}));return r};

function toast(t,err){const d=document.createElement("div");d.className="toast"+(err?" err":"");d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),err?6000:3000)}
async function gh(path,opt={}){const r=await fetch(path.startsWith("http")?path:API+path,Object.assign({cache:"no-store"},opt,{headers:Object.assign({Authorization:"token "+TOKEN,Accept:"application/vnd.github+json"},opt.headers||{})}));
  if(!r.ok){const e=new Error("GitHub "+r.status);e.status=r.status;try{e.body=await r.text()}catch(_){}throw e}return opt.raw?r.text():r.json()}

// ---------- الدخول (نفس نافذة GitHub بتاعة /admin) ----------
function savedToken(){if(localStorage.studioToken)return localStorage.studioToken;try{const u=JSON.parse(localStorage["decap-cms-user"]||"null");if(u&&u.token)return u.token}catch(_){}return ""}
function loginView(msg){$("out").hidden=true;$("bar").hidden=true;$("tabs").hidden=true;
  let em="";try{em=localStorage.studioEmail||""}catch(_){}let id="";
  app.innerHTML=`<div class="login"><img src="/images/logo.svg" alt=""><h2>أهلاً يا أحمد 👋</h2><p>${msg||"ادخل بإيميل الأدمن، وهيوصلك عليه كود."}</p>
   <form id="lgE"><input id="lgM" type="email" dir="ltr" autocomplete="email" required placeholder="email@example.com" aria-label="إيميل الأدمن" value="${esc(em)}"><button class="gold" id="lgS">ابعت الكود</button></form>
   <form id="lgC" hidden><p id="lgT"></p><input id="lgK" dir="ltr" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required placeholder="الكود" aria-label="كود الدخول"><button class="gold" id="lgV">دخول</button><button type="button" class="lnk" id="lgB">تغيير الإيميل أو إعادة إرسال الكود</button></form>
   <p id="lgErr" class="lgerr" role="alert"></p><button type="button" class="lnk" id="lg">دخول بحساب GitHub (احتياطي)</button></div>`;
  $("lg").onclick=login;const er=t=>{$("lgErr").textContent=t||""};
  const call=async b=>{const r=await fetch("/api/studio-login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"failed");return d};
  const why=e=>({too_many:"طلبت أكواد كتير. استنى شوية وجرب تاني.",bad_code:"الكود غلط. اتأكد منه وجرب تاني.",expired:"الكود انتهى. اطلب كود جديد.",bad_email:"الإيميل مكتوب غلط.",send_failed:"ما قدرناش نبعت الكود. جرب تاني بعد دقيقة.",relink:"محتاج تدخل بحساب GitHub مرة واحدة من الزر اللي تحت، وبعدها الإيميل هيشتغل."})[e.message]||"حصلت مشكلة. جرب تاني.";
  $("lgE").onsubmit=async e=>{e.preventDefault();er();em=$("lgM").value.trim();$("lgS").disabled=true;try{id=(await call({step:"send",email:em})).id;$("lgE").hidden=true;$("lgC").hidden=false;$("lgT").textContent="لو ده إيميل الأدمن، الكود وصل عليه دلوقتي. بص في الرسائل غير المرغوبة لو مش لاقيه.";$("lgK").value="";$("lgK").focus()}catch(x){er(why(x))}finally{if($("lgS"))$("lgS").disabled=false}};
  $("lgB").onclick=()=>{er();$("lgC").hidden=true;$("lgE").hidden=false;$("lgM").focus()};
  $("lgC").onsubmit=async e=>{e.preventDefault();er();$("lgV").disabled=true;try{const d=await call({step:"verify",email:em,id,code:$("lgK").value});TOKEN=d.token;try{localStorage.studioToken=TOKEN;localStorage.studioEmail=em;localStorage.studioLinked="1"}catch(_){}start()}catch(x){er(why(x));if($("lgV"))$("lgV").disabled=false}}}
// بعد الدخول بـ GitHub: نربط الدخول بالإيميل (المفتاح بيتحفظ مشفّر على السيرفر) مرة واحدة لكل مفتاح
async function linkEmail(){try{if(!TOKEN||localStorage.studioLinked)return;const r=await fetch("/api/studio-login",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"token "+TOKEN},body:'{"step":"link"}'});if(r.ok){localStorage.studioLinked="1";toast("الدخول بإيميل الأدمن اتفعّل ✓")}}catch(_){}}
function login(){const w=window.open("/auth?provider=github&scope=repo,user","gh-login","width=600,height=720");
  if(!w){toast("المتصفح منع النافذة، اسمح بالنوافذ المنبثقة وجرب تاني",1);return}
  function onMsg(e){if(e.origin!==location.origin)return;const d=e.data;if(typeof d!="string")return;
    if(d==="authorizing:github"){w.postMessage(d,e.origin);return}
    if(d.startsWith("authorization:github:success:")){window.removeEventListener("message",onMsg);try{TOKEN=JSON.parse(d.slice(29)).token}catch(_){}
      if(TOKEN){localStorage.studioToken=TOKEN;localStorage.removeItem("studioLinked");start()}}
    else if(d.startsWith("authorization:github:error:")){window.removeEventListener("message",onMsg);toast("الدخول ما نجحش، جرب تاني",1)}}
  window.addEventListener("message",onMsg)}
$("out").onclick=()=>{if(dirty&&!confirm("في تعديلات ما اتنشرتش، تخرج برضه؟"))return;localStorage.removeItem("studioToken");localStorage.removeItem("decap-cms-user");TOKEN="";dirty=false;loginView()};

// ---------- تحميل المحتوى من GitHub ----------
async function start(){app.innerHTML=`<p class="empty">جاري تحميل المحتوى…</p>`;
  try{const repo=await gh("");if(!repo.permissions||!repo.permissions.push){loginView("الحساب ده مالوش صلاحية تعديل على الموقع.");return}
    const ref=await gh("/git/ref/heads/"+BR);base=ref.object.sha;
    const raw=p=>gh("/contents/"+p+"?ref="+base,{raw:1,headers:{Accept:"application/vnd.github.raw+json"}});
    const opt=(p,d)=>raw(p).then(JSON.parse).catch(e=>{if(e.status==404)return d;throw e});
    const [g,c,nv,dl,se,co,mn]=await Promise.all([raw("content/gallery.json"),raw("content/categories.json"),opt("content/nav.json",null),opt("content/downloads.json",{items:[]}),opt("content/settings.json",{}),opt("content/contact.json",{}),opt("content/mano.json",null)]);mnObj=mn;ocObj=await opt("content/ocaption.json",null);hfObj=await opt("content/horoof.json",null);rpObj=await opt("content/replaro.json",null);twObj=await opt("content/tahweel.json",null);opObj=await opt("content/opix.json",null);osObj=await opt("content/oshorts.json",null);otObj=await opt("content/otools.json",null);apObj=await opt("content/apps.json",null);phObj=await opt("content/phones.json",null);
    dlDocs.dl=dl;navItems=((nv&&nv.items)||NAVD).map(x=>Object.assign({},x,{_k:key()}));
    dlItems=(dl.items||[]).map(x=>Object.assign({},x,{_k:key()}));dlOrig=JSON.parse(JSON.stringify(dl.items||[]));setObj=se;conObj=co;docs0=siteDocs();if(!nv)docs0["content/nav.json"]="";
    orig=JSON.parse(g).photos||[];origCatsDoc=JSON.parse(c);cats=origCatsDoc.categories||[];origCatIds=JSON.stringify(cats);st=C.load(orig,cats);galBase=JSON.stringify(C.build(C.load(orig,cats),cats));
    $("out").hidden=false;$("bar").hidden=false;$("tabs").hidden=false;setDirty(false);route();linkEmail()}
  catch(e){if(e.status==401){localStorage.removeItem("studioToken");localStorage.removeItem("decap-cms-user");loginView("انتهت الجلسة، ادخل تاني.")}else{app.innerHTML=`<p class="empty">حصلت مشكلة في التحميل (${esc(e.message)}). حدّث الصفحة.</p>`}}}

function setDirty(v){dirty=v;const n=countNew();$("pub").disabled=!v||busy;
  $("bmsg").innerHTML=v?`عندك تعديلات لسه ما اتنشرتش${n?` · <b>${countNew()}</b> ملف جديد`:""} — دوس <b>نشر</b>`:"كل حاجة منشورة ✓"}
const allItems=()=>{const a=[];Object.values(st.by).forEach(b=>{if(b.cover)a.push(b.cover);a.push(...b.videos,...b.photos)});return a};
const pendingFiles=()=>{const f=[];allItems().forEach(o=>(o._files||[]).forEach(x=>f.push(x)));return f};
const countNew=()=>allItems().filter(o=>o._new).length+usedDlFiles().length;
window.addEventListener("beforeunload",e=>{if(dirty||adding||busy){e.preventDefault();e.returnValue=""}});

// ---------- الشاشات ----------
function route(){app.oninput=app.onchange=app.onclick=null;const h=location.hash,tab=/^#nav/.test(h)?"nav":/^#dl/.test(h)?"dl":/^#set/.test(h)?"set":/^#works/.test(h)?"works":/^#promo/.test(h)?"promo":"cats";
  document.querySelectorAll("#tabs a").forEach(a=>a.classList.toggle("on",a.dataset.t==(tab=="works"?"dl":tab)));cur=null;
  if(tab=="works"&&window.MANOWorks)window.MANOWorks(app);else if(tab=="promo"&&window.MANOPromotionReview)window.MANOPromotionReview(app,TOKEN||savedToken());else if(tab=="nav")navView();else if(tab=="set")setView();else if(tab=="dl"){const m=h.match(/^#dl\/(.+)/);m?dlEdit(decodeURIComponent(m[1])):dlList()}
  else{const m=h.match(/^#c\/(.+)/);cur=m&&st.by[decodeURIComponent(m[1])]?decodeURIComponent(m[1]):null;cur?catView():homeView()}window.scrollTo(0,0)}
window.onhashchange=()=>{if(st)route()};
const src=o=>o._url||o.thumb||o.image;
function homeView(){
  app.innerHTML=`<div class="head"><h2>اختار القائمة</h2></div><p class="hint">اسحب أي قائمة عشان تغيّر ترتيبها في الموقع (على الموبايل: اضغط مطوّل وبعدين اسحب) — وبعدين دوس نشر</p><div class="cards" id="cards">${cats.map(c=>{const b=st.by[c.id],n=C.counts(b),cv=b.cover||b.photos[0]||b.videos[0],cst=cv&&cv.cover?`object-position:${cv.pos||"50% 50%"};object-fit:${cv.fit||"cover"};transform:scale(${cv.zoom||1});transform-origin:${cv.pos||"50% 50%"}`:"",nw=[b.cover,...b.videos,...b.photos].filter(o=>o&&o._new).length;
    return `<div class="card" data-id="${esc(c.id)}" role="link" tabindex="0">${cv?`<img src="${esc(src(cv))}" data-full="${esc(cv.image||"")}" alt="" draggable="false" decoding="async" style="${cst}">`:""}${nw?`<i>${nw} جديد</i>`:""}<span class="cvbs"><button class="cvb" data-ce="${esc(c.id)}" title="ضبط مكان وحجم الغلاف">✎ ضبط</button><button class="cvb" data-cv="${esc(c.id)}" title="اختار غلاف من صور القائمة أو ارفع من جهازك">🖼 غلاف</button><button class="cvb dl" data-dc="${esc(c.id)}" title="احذف القائمة">🗑</button></span><div><b>${esc(c.name_ar)}</b><span>${n.p} صورة · ${n.v} فيديو</span></div></div>`}).join("")}<div class="addc" id="addCat" role="button" tabindex="0"><b>＋</b><span>قائمة جديدة</span></div></div>`;
  const g=$("cards");g.querySelectorAll("img").forEach(im=>im.onerror=()=>{if(im.dataset.full&&im.src.indexOf(im.dataset.full)<0)im.src=im.dataset.full});
  $("addCat").onclick=()=>catForm();$("addCat").onkeydown=e=>{if(e.key=="Enter")catForm()};
  g.onclick=e=>{const dc=e.target.closest("[data-dc]");if(dc){e.stopPropagation();catDel(dc.dataset.dc);return}const cb=e.target.closest("[data-cv]");if(cb){e.stopPropagation();coverPick(cb.dataset.cv);return}const ce=e.target.closest("[data-ce]");if(ce){e.stopPropagation();coverEdit(ce.dataset.ce);return}const c=e.target.closest(".card");if(c)location.hash="#c/"+encodeURIComponent(c.dataset.id)};
  g.onkeydown=e=>{const c=e.target.closest(".card");if(c&&e.key=="Enter")c.click()};
  sortable(g,ids=>{ids=ids.filter(Boolean);if(ids.join()===cats.map(c=>c.id).join())return;cats=ids.map(id=>cats.find(c=>c.id==id));setDirty(true);homeView()},".card")}
function tile(o,i,kind){const d=i>0&&o._div,on=SEL.has(o._id);return `<div class="t${d?" div":""}${o._new?" new":""}${on?" sel":""}" data-id="${o._id}"><img loading="lazy" src="${esc(src(o))}" alt="">${kind=="v"?`<span class="vb">▶ فيديو</span>`:""}<span class="ck" title="تحديد">✓</span>
  <div class="bt">${kind=="v"?`<button data-a="preview" title="معاينة الفيديو" aria-label="معاينة الفيديو">▶</button><button data-a="poster" title="غيّر غلاف الفيديو من جهازك">🖼</button>`:""}${i>0?`<button data-a="div" title="${d?"إلغاء الخط الذهبي":"بداية مجموعة جديدة (خط ذهبي قبلها)"}">✂</button>`:""}<button data-a="cover" title="اجعلها صورة الغلاف">★</button><button class="x" data-a="del" title="حذف">✕</button></div></div>`}
function catView(){const c=cats.find(x=>x.id==cur),b=st.by[cur],n=C.counts(b);if(catView._c!==cur){catView._c=cur;SEL.clear();selAnchor=null}
  app.innerHTML=`<div class="head"><a class="ghost" href="#">→ القوائم</a><h2>${esc(c.name_ar)} <button class="ghost" id="catRn" style="font-size:.8rem;padding:2px 12px">✎ الاسم</button> <small style="font-size:.9rem;color:#CEA111">${n.p} صورة · ${n.v} فيديو</small></h2>
    <div class="cov">${b.cover?`<img src="${esc(src(b.cover))}" alt="">`:""}<span>صورة الغلاف</span><button class="ghost" id="cvUp">🖼 اختار / ارفع غلاف</button><button class="ghost" id="cvEd">✎ ضبط الغلاف</button></div>
    <button class="ghost" id="selT">☑ تحديد الكل</button></div>
  ${`<div class="selbar" id="selbar" hidden><b id="selN"></b><button data-s="all">تحديد الكل</button><button data-s="none">إلغاء التحديد</button><button data-s="grp">▦ مجموعة جديدة منهم</button><button data-s="top">⇡ للأول</button><button data-s="end">⇣ للآخر</button>
    <select id="selMv"><option value="">نقل إلى قائمة…</option>${cats.filter(x=>x.id!=cur).map(x=>`<option value="${esc(x.id)}">${esc(x.name_ar)}</option>`).join("")}</select><button data-s="del" class="red">🗑 حذف المحدد</button></div>`}
  <div class="drop" id="drop"><b>اسحب الصور والفيديوهات هنا</b><small>أو دوس عشان تختار من جهازك — تقدر تختار كذا ملف مرة واحدة (الفيديوهات الكبيرة بتتضغط تلقائيًا)</small></div>
  <div class="opts"><label>الملفات الجديدة تتضاف في: <select id="upT"><option value="last">آخر مجموعة</option><option value="newEnd">مجموعة جديدة في الآخر</option><option value="newStart">مجموعة جديدة في الأول</option></select></label>
    <span class="hint" style="margin:0">أو استخدم «＋ ضيف هنا» جوه أي مجموعة · «＋ مجموعة جديدة» تحت كل قسم</span></div>
  <p class="hint">🖱 دوس على أي صورة تتحدد (ودوسة تانية تلغيها) · اسحب الماوس على الصور عشان تحدد كذا صورة مرة واحدة · <b>Shift</b>+دوسة تحدد من-لحد · اسحب صورة <b>محددة</b> عشان تنقل كل المحدد مع بعض · <b>Delete</b> حذف · <b>Ctrl+A</b> الكل · <b>Esc</b> إلغاء<br>✂ يبدأ مجموعة جديدة من الصورة دي · ★ غلاف القائمة · ✕ حذف · المحدد تقدر تعمله «مجموعة جديدة» من شريط التحديد</p>
  <div class="ordbar"><span>العرض في الموقع:</span><button class="ghost${!c.order?" on":""}" data-ord="videos">🎬 الفيديو فوق</button><button class="ghost${c.order=="photos"?" on":""}" data-ord="photos">🖼 الصور فوق</button><button class="ghost${c.order=="mixed"?" on":""}" data-ord="mixed">🔀 صور وفيديو مع بعض</button></div>
  ${(()=>{if(c.order=="mixed")return `<h3 class="sub">PHOTO · VIDEO</h3>${secHtml(b.photos,"photos","m")}`;const V=`<h3 class="sub">VIDEO</h3>${secHtml(b.videos,"videos","v")}`,P=`<h3 class="sub">PHOTO</h3>${secHtml(b.photos,"photos","p")}`;return c.order=="photos"?P+V:V+P})()}`;
  app.querySelectorAll(".t").forEach(t=>{const o=[...b.videos,...b.photos].find(x=>x._id==t.dataset.id),im=t.querySelector("img"),set=(w,h)=>{if(w&&h)t.style.setProperty("--ar",(w/h).toFixed(4))};if(o)set(o.w,o.h);if(im){if(im.complete)set(im.naturalWidth,im.naturalHeight);else im.addEventListener("load",()=>set(im.naturalWidth,im.naturalHeight),{once:true})}});
  $("upT").value=S.up;$("upT").onchange=e=>{S.up=e.target.value;try{localStorage.studioUp=S.up}catch(_){}};
  app.querySelectorAll("[data-g]").forEach(x=>x.onclick=()=>grpAct(x.dataset.ga,x.dataset.k,+x.dataset.g));
  app.querySelectorAll("[data-ng]").forEach(x=>x.onclick=()=>choose("image/*,video/*",true,fs=>addFiles(fs,{mode:"newEnd"})));
  $("catRn").onclick=()=>catForm(cur);
  app.querySelectorAll("[data-ord]").forEach(x=>x.onclick=()=>{const v=x.dataset.ord,was=c.order||"videos";if(was==v)return;
    if(v=="mixed"){const G=was=="photos"?[...gSplit(b.photos),...gSplit(b.videos)]:[...gSplit(b.videos),...gSplit(b.photos)];b.photos=gJoin(G);b.videos=[]}
    else if(was=="mixed"){const a=b.photos;b.videos=gJoin(gSplit(a.filter(o=>o.video)));b.photos=gJoin(gSplit(a.filter(o=>!o.video)))}
    if(v=="videos")delete c.order;else c.order=v;SEL.clear();setDirty(true);
    toast(v=="photos"?"الصور هتظهر فوق الفيديو — دوس نشر":v=="mixed"?"الصور والفيديو بقوا مع بعض — رتّبهم زي ما تحب ودوس نشر":"الفيديو هيظهر فوق الصور — دوس نشر");catView()});$("cvUp").onclick=()=>coverPick(cur);$("cvEd").onclick=()=>coverEdit(cur);$("selT").onclick=()=>bulk("all");
  document.querySelectorAll(".selbar [data-s]").forEach(x=>x.onclick=()=>bulk(x.dataset.s));$("selMv").onchange=e=>{if(e.target.value)bulk("move",e.target.value)};selUpd();
  const dr=$("drop");dr.onclick=()=>{pick=null;$("fi").click()};
  dr.ondragover=e=>{e.preventDefault();dr.classList.add("on")};dr.ondragleave=()=>dr.classList.remove("on");
  dr.ondrop=e=>{e.preventDefault();e.stopPropagation();dr.classList.remove("on");addFiles([...e.dataTransfer.files])};
  app.querySelectorAll(".ghd").forEach(h=>{h.ondragover=e=>{if(e.dataTransfer.types.includes("Files")){e.preventDefault();h.classList.add("on")}};h.ondragleave=()=>h.classList.remove("on");
    h.ondrop=e=>{e.preventDefault();e.stopPropagation();h.classList.remove("on");addFiles([...e.dataTransfer.files],{mode:"into",k:h.dataset.k,g:+h.dataset.gi})}});
  [["gv","videos"],["gp","photos"]].forEach(([id,k])=>{const g=$(id);if(!g)return;
    g.onclick=e=>{if(app._marq&&Date.now()-app._marq<300)return;const bt=e.target.closest("button[data-a]");if(!bt){const t=e.target.closest(".t");if(t)selClick(t.dataset.id,e);return}const t=bt.closest(".t"),o=b[k].find(x=>x._id==t.dataset.id);act(bt.dataset.a,o,k)};
    sortable(g,(ids,dragged)=>{const gi={};let j=-1;[...g.children].forEach(x=>{if(x.classList.contains("ghd"))j++;else if(x.matches(".t"))gi[x.dataset.id]=Math.max(0,j)});
      if(dragged&&SEL.has(dragged)&&SEL.size>1){const grp=b[k].map(x=>x._id).filter(id=>SEL.has(id));if(grp.length>1){
        const rest=ids.filter(id=>!SEL.has(id)||id==dragged),at=rest.indexOf(dragged);rest.splice(at,1,...grp);ids=rest;grp.forEach(id=>gi[id]=gi[dragged])}}
      const before=b[k].map(x=>x._id+":"+(x._div?1:0)).join(),G=[];ids.forEach(id=>{const o=b[k].find(x=>x._id==id);(G[gi[id]]=G[gi[id]]||[]).push(o)});
      const nb=gJoin(G.filter(Boolean));if(nb.map(x=>x._id+":"+(x._div?1:0)).join()===before)return;b[k]=nb;setDirty(true);catView()})})}
function secHtml(arr,k,kind){if(!arr.length)return `<p class="empty">مفيش ${kind=="v"?"فيديوهات":kind=="m"?"حاجة":"صور"} في القائمة دي.</p><div class="gadd"><button class="ghost" data-ng="${k}">＋ ضيف ${kind=="v"?"فيديوهات":kind=="m"?"صور وفيديوهات":"صور"}</button></div>`;
  const G=gSplit(arr);let i=0;
  return `<div class="grid" id="${k=="videos"?"gv":"gp"}">${G.map((g,j)=>`<div class="ghd" data-k="${k}" data-gi="${j}"><b>مجموعة ${j+1}</b><small>${kind=="m"?(v=>[g.length-v&&`${g.length-v} صورة`,v&&`${v} فيديو`].filter(Boolean).join(" · "))(g.filter(o=>o.video).length):`${g.length} ${kind=="v"?"فيديو":"صورة"}`}</small><span>
    <button class="ghost" data-g="${j}" data-ga="add" data-k="${k}" title="ضيف ملفات في آخر المجموعة دي">＋ ضيف هنا</button><button class="ghost" data-g="${j}" data-ga="sel" data-k="${k}">☑ تحديد</button>
    ${j>0?`<button class="ghost" data-g="${j}" data-ga="up" data-k="${k}" title="طلّع المجموعة فوق">⇡</button>`:""}${j<G.length-1?`<button class="ghost" data-g="${j}" data-ga="down" data-k="${k}" title="نزّل المجموعة تحت">⇣</button>`:""}
    ${j>0?`<button class="ghost" data-g="${j}" data-ga="merge" data-k="${k}" title="ادمجها مع المجموعة اللي قبلها">⤒ دمج</button>`:""}<button class="ghost red" data-g="${j}" data-ga="del" data-k="${k}" title="احذف المجموعة بكل اللي فيها">🗑</button></span></div>`+g.map(o=>tile(o,i++,o.video?"v":"p")).join("")).join("")}</div>
  <div class="gadd"><button class="ghost" data-ng="${k}">＋ مجموعة جديدة</button></div>`}
function grpAct(a,k,j){const b=st.by[cur],G=gSplit(b[k]);if(!G[j])return;
  if(a=="add"){choose("image/*,video/*",true,fs=>addFiles(fs,{mode:"into",k,g:j}));return}
  if(a=="sel"){G[j].forEach(o=>SEL.add(o._id));return selUpd()}
  if(a=="del"){if(!confirm(`تحذف المجموعة ${j+1} (${G[j].length} عنصر)؟`))return;G.splice(j,1)}
  else if(a=="up"&&j>0)[G[j-1],G[j]]=[G[j],G[j-1]];
  else if(a=="down"&&j<G.length-1)[G[j+1],G[j]]=[G[j],G[j+1]];
  else if(a=="merge"&&j>0){G[j-1].push(...G[j]);G.splice(j,1)}
  b[k]=gJoin(G);setDirty(true);catView()}
// إفلات ملفات في أي حتة في صفحة القائمة = إضافة (بدل ما المتصفح يفتح الملف ويسيب الاستوديو)
addEventListener("dragover",e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes("Files"))e.preventDefault()});
addEventListener("drop",e=>{if(!e.dataTransfer||!e.dataTransfer.files.length)return;e.preventDefault();if(cur&&/^#c\//.test(location.hash)){const t=e.target.closest&&e.target.closest("#gv .t,#gp .t");let tg;
  if(t){const g=t.parentNode;let j=-1;for(const x of g.children){if(x.classList.contains("ghd"))j++;if(x===t)break}tg={mode:"into",k:g.id=="gv"?"videos":"photos",g:Math.max(0,j)}}
  addFiles([...e.dataTransfer.files],tg)}else toast("افتح القائمة الأول وبعدين اسحب الملفات جواها",1)});
// ---------- تحديد زي سطح المكتب: دوسة، Ctrl، Shift، مربع بالماوس، كيبورد ----------
let selAnchor=null;
const selOrder=()=>{const b=st.by[cur],c=cats.find(x=>x.id==cur);return b?(c&&c.order!="videos"&&c.order?[...b.photos,...b.videos]:[...b.videos,...b.photos]).map(o=>o._id):[]};
function selUpd(){document.querySelectorAll("#app .t").forEach(t=>t.classList.toggle("sel",SEL.has(t.dataset.id)));
  const bar=$("selbar");if(bar){bar.hidden=!SEL.size;const n=$("selN");if(n)n.textContent=SEL.size+" محدد"}}
function selClick(id,e){if(e.shiftKey&&selAnchor){const o=selOrder(),a=o.indexOf(selAnchor),z=o.indexOf(id);if(a>=0&&z>=0){if(!(e.ctrlKey||e.metaKey))SEL.clear();o.slice(Math.min(a,z),Math.max(a,z)+1).forEach(x=>SEL.add(x))}}
  else{SEL.has(id)?SEL.delete(id):SEL.add(id);selAnchor=id}
  selUpd()}
// مربع التحديد: اسحب في أي مكان فاضي في صفحة القائمة
document.addEventListener("pointerdown",e=>{if(!cur||!/^#c\//.test(location.hash)||e.button>0||e.pointerType!="mouse")return;
  if(e.target.closest("button,a,input,select,textarea,label,.drop,.selbar,.cved,.ck,.top,.tabs,.bar,.toast,.cov"))return;
  const onT=e.target.closest(".t");if(onT&&SEL.has(onT.dataset.id))return;      // سحب صورة محددة = نقل المحدد
  e.preventDefault();
  const sx=e.pageX,sy=e.pageY,base=(onT||e.ctrlKey||e.metaKey||e.shiftKey)?new Set(SEL):new Set();let box=null,raf=0,lx=e.clientX,ly=e.clientY;
  const tiles=[...document.querySelectorAll("#app .t")];
  const upd=()=>{raf=0;const x1=Math.min(sx,lx+scrollX),x2=Math.max(sx,lx+scrollX),y1=Math.min(sy,ly+scrollY),y2=Math.max(sy,ly+scrollY);
    Object.assign(box.style,{left:x1+"px",top:y1+"px",width:x2-x1+"px",height:y2-y1+"px"});
    SEL=new Set(base);tiles.forEach(t=>{const r=t.getBoundingClientRect(),ax=r.left+scrollX,ay=r.top+scrollY;if(ax<x2&&ax+r.width>x1&&ay<y2&&ay+r.height>y1)SEL.add(t.dataset.id)});selUpd()};
  const mv=ev=>{lx=ev.clientX;ly=ev.clientY;if(!box){if(Math.hypot(ev.pageX-sx,ev.pageY-sy)<5)return;box=document.createElement("div");box.className="marq";document.body.appendChild(box);document.body.classList.add("noselect")}
    ev.preventDefault();if(ly<80)scrollBy(0,-20);else if(ly>innerHeight-110)scrollBy(0,20);if(!raf)raf=requestAnimationFrame(upd)};
  const up=()=>{removeEventListener("pointermove",mv);removeEventListener("pointerup",up);document.body.classList.remove("noselect");
    if(box){box.remove();if(SEL.size)selAnchor=[...SEL].pop();app._marq=Date.now()}else if(!onT&&!(e.ctrlKey||e.metaKey||e.shiftKey)&&SEL.size){SEL.clear();selUpd()}};
  addEventListener("pointermove",mv,{passive:false});addEventListener("pointerup",up)});
addEventListener("keydown",e=>{if(!cur||!/^#c\//.test(location.hash)||e.target.closest("input,textarea,select,[contenteditable]")||document.querySelector(".cved"))return;
  if((e.key=="Delete"||e.key=="Backspace")&&SEL.size){e.preventDefault();bulk("del")}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=="a"){e.preventDefault();bulk("all")}
  else if(e.key=="Escape"&&SEL.size){SEL.clear();selUpd()}});
// ترتيب بالسحب (ماوس، وعلى الموبايل: اضغط مطوّل وبعدين اسحب)
function sortable(g,done,sel,vert){sel=sel||".t";
  g.addEventListener("click",e=>{if(g._dragged){e.preventDefault();e.stopPropagation();g._dragged=false}},true);
  g.addEventListener("contextmenu",e=>{if(e.target.closest(sel))e.preventDefault()});
  g.addEventListener("pointerdown",e=>{const t=e.target.closest(sel);if(t&&sel==".t"&&e.pointerType=="mouse"&&!t.classList.contains("sel"))return;if(!t||t.parentNode!==g||e.target.closest("button,input,textarea,select,label")||e.button>0)return;
    const sx=e.clientX,sy=e.clientY,touch=e.pointerType!="mouse";let timer=0,on=false,fly=null,dx=0,dy=0;
    const begin=()=>{on=true;const r=t.getBoundingClientRect();dx=sx-r.left;dy=sy-r.top;fly=t.cloneNode(true);fly.classList.add("fly");
      if(t.classList.contains("sel")){const n=g.querySelectorAll(sel+".sel").length;if(n>1){const bd=document.createElement("b");bd.className="flyn";bd.textContent=n;fly.appendChild(bd);g.querySelectorAll(sel+".sel").forEach(x=>{if(x!==t)x.classList.add("ghostT")})}}
      Object.assign(fly.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"});document.body.appendChild(fly);t.classList.add("ghostT");if(navigator.vibrate)navigator.vibrate(15)};
    if(touch)timer=setTimeout(begin,280);
    const tm=ev=>{if(on)ev.preventDefault()};
    const mv=ev=>{if(!on){if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<6)return;if(touch){end();return}begin()}
      ev.preventDefault();fly.style.left=ev.clientX-dx+"px";fly.style.top=ev.clientY-dy+"px";
      if(ev.clientY<70)scrollBy(0,-18);else if(ev.clientY>innerHeight-130)scrollBy(0,18);
      const o=(document.elementFromPoint(ev.clientX,ev.clientY)||{closest:()=>null}).closest(sel);if(!o||o===t||o.parentNode!==g)return;
      const r=o.getBoundingClientRect(),rtl=getComputedStyle(g).direction=="rtl",mid=ev.clientX<r.left+r.width/2;
      const before=vert?ev.clientY<r.top+r.height/2:r.top>t.getBoundingClientRect().bottom||r.bottom<t.getBoundingClientRect().top?(rtl?!mid:mid):(o.compareDocumentPosition(t)&4?true:false);
      g.insertBefore(t,before?o:o.nextSibling)};
    const end=()=>{clearTimeout(timer);removeEventListener("pointermove",mv);removeEventListener("pointerup",end);removeEventListener("pointercancel",end);t.removeEventListener("touchmove",tm);
      if(on){on=false;g._dragged=true;setTimeout(()=>g._dragged=false,400);fly.remove();g.querySelectorAll(".ghostT").forEach(x=>x.classList.remove("ghostT"));done([...g.children].filter(x=>x.matches(sel)).map(x=>x.dataset.id),t.dataset.id)}};
    addEventListener("pointermove",mv,{passive:false});addEventListener("pointerup",end);addEventListener("pointercancel",end);t.addEventListener("touchmove",tm,{passive:false})})}
function act(a,o,k){const b=st.by[cur];
  if(a=="preview"){previewVideo(o);return}
  if(a=="del"){if(!confirm("تحذف العنصر ده؟"))return;const i=b[k].indexOf(o);if(o._div&&b[k][i+1]&&!b[k][i+1]._div)b[k][i+1]._div=true;b[k].splice(i,1);if(b.cover&&o._new&&b.cover.image==o.image)b.cover._files=(o._files||[]).filter(f=>"/"+f.path==o.image||"/"+f.path==o.thumb)}
  else if(a=="div")o._div=!o._div;
  else if(a=="poster"){posterUpload(o);return}
  else if(a=="cover"){coverFrom(cur,o);toast("تم تغيير صورة الغلاف")}
  setDirty(true);catView()}
function previewVideo(o){if(!o||!o.video)return;const d=document.createElement("div");d.className="mediapreview";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","معاينة الفيديو");
  d.innerHTML=`<div class="mediapreview-box"><div class="mediapreview-head"><b>${esc(o.title_ar||"معاينة الفيديو")}</b><button type="button" class="ghost" aria-label="إغلاق المعاينة">✕</button></div><video controls autoplay playsinline src="${esc(o.video)}"></video></div>`;
  const close=()=>{d.querySelector("video").pause();d.remove();document.removeEventListener("keydown",onKey)};const onKey=e=>{if(e.key=="Escape")close()};
  d.querySelector("button").onclick=close;d.onclick=e=>{if(e.target===d)close()};document.addEventListener("keydown",onKey);document.body.appendChild(d);d.querySelector("video").play().catch(()=>{})}
// ---------- إضافة / تسمية / حذف القوائم ----------
function catForm(id){const c=id?cats.find(x=>x.id==id):null;const d=document.createElement("div");d.className="cved";
  d.innerHTML=`<div class="cvbox" style="width:min(460px,100%)"><h3>${c?"اسم القائمة":"قائمة جديدة"}</h3>
   <div class="form"><label>الاسم بالعربي<input id="cn_ar" value="${esc(c?c.name_ar:"")}" placeholder="مثلاً: تصوير منتجات"></label>
   <label>الاسم بالإنجليزي<input id="cn_en" dir="ltr" value="${esc(c?c.name_en:"")}" placeholder="e.g. Product Photography"></label>
   ${c?"":`<p class="hint">القائمة بتظهر في الموقع أول ما تضيف فيها صور أو فيديوهات وتدوس نشر.</p>`}</div>
   <div class="cvrow"><span style="flex:1"></span><button class="ghost" id="cnNo">إلغاء</button><button class="gold" id="cnOk">${c?"حفظ":"إضافة"}</button></div></div>`;
  document.body.appendChild(d);const A=d.querySelector("#cn_ar"),E=d.querySelector("#cn_en");A.focus();
  d.querySelector("#cnNo").onclick=()=>d.remove();d.onclick=e=>{if(e.target==d)d.remove()};
  const ok=()=>{const ar=A.value.trim(),en=E.value.trim();if(!ar){toast("اكتب اسم القائمة بالعربي",1);return}
    if(c){c.name_ar=ar;c.name_en=en||ar;const b=st.by[c.id];[b.cover,...b.videos,...b.photos].forEach(o=>{if(o){o.title_ar=c.name_ar;o.title_en=c.name_en}})}
    else{let base=C.slugify(en)||"list",nid=base,n=2;while(cats.some(x=>x.id==nid))nid=base+"-"+(n++);cats.push({id:nid,name_ar:ar,name_en:en||ar});st.by[nid]={cover:null,videos:[],photos:[]};id=nid}
    d.remove();setDirty(true);toast(c?"اتغيّر الاسم — دوس نشر":"اتضافت القائمة — ضيف فيها صور وبعدين دوس نشر");location.hash="#c/"+encodeURIComponent(id);route()};
  d.querySelector("#cnOk").onclick=ok;d.addEventListener("keydown",e=>{if(e.key=="Enter")ok();if(e.key=="Escape")d.remove()})}
function catDel(id){const c=cats.find(x=>x.id==id),n=C.counts(st.by[id]);if(!c)return;
  if(!confirm(`تحذف قائمة «${c.name_ar}»${n.p+n.v?` وكل اللي فيها (${n.p} صورة و ${n.v} فيديو)`:""}؟\nالحذف بيتنفذ في الموقع لما تدوس نشر.`))return;
  cats=cats.filter(x=>x.id!=id);delete st.by[id];setDirty(true);toast("اتحذفت القائمة — دوس نشر");homeView()}
// ---------- محرر الغلاف: مكان الصورة (اسحب)، تكبير، ملء/احتواء، وحجم الكارت في الموقع ----------
function coverEdit(cid){const c=cats.find(x=>x.id==cid),b=st.by[cid];let cv=b.cover;
  if(!cv){const f=b.photos[0]||b.videos[0];if(!f){toast("ضيف صور للقائمة الأول",1);return}
    cv=b.cover={_id:"c"+Date.now(),category:cid,title_ar:c.name_ar,title_en:c.name_en,cover:true,image:f.image,thumb:f.thumb||f.image,_url:f._url,_files:[]}}
  const P=(cv.pos||"50% 50%").split(" ").map(v=>parseFloat(v)),S0={x:isNaN(P[0])?50:P[0],y:isNaN(P[1])?50:P[1],z:+cv.zoom||1,fit:cv.fit||"cover",size:cv.size||"normal"},v=Object.assign({},S0);
  const d=document.createElement("div");d.className="cved";
  d.innerHTML=`<div class="cvbox"><h3>غلاف «${esc(c.name_ar)}»</h3><p class="hint">اسحب الصورة عشان تختار الجزء اللي يظهر · العجلة أو السلايدر للتكبير</p>
   <div class="cvstage"><div class="cvcard" id="cvC"><img id="cvI" src="${esc(src(cv))}" alt="" draggable="false"><div><b>${esc(c.name_ar)}</b><span>معاينة زي الموقع</span></div></div></div>
   <div class="cvrow"><label>تكبير <input type="range" id="cvZ" min="1" max="3" step="0.01"></label><b id="cvZv"></b></div>
   <div class="cvrow"><span>طريقة العرض</span><label class="sw"><input type="radio" name="cvf" value="cover"> ملء الكارت</label><label class="sw"><input type="radio" name="cvf" value="contain"> الصورة كاملة</label></div>
   <div class="cvrow"><span>حجم الكارت في الموقع</span><label class="sw"><input type="radio" name="cvs" value="normal"> عادي</label><label class="sw"><input type="radio" name="cvs" value="wide"> عريض</label><label class="sw"><input type="radio" name="cvs" value="big"> كبير</label></div>
   <div class="cvrow"><button class="ghost" id="cvRe">↺ رجّع الافتراضي</button><span style="flex:1"></span><button class="ghost" id="cvNo">إلغاء</button><button class="gold" id="cvOk">تم</button></div></div>`;
  document.body.appendChild(d);const C_=d.querySelector("#cvC"),I=d.querySelector("#cvI"),Z=d.querySelector("#cvZ");
  const draw=()=>{C_.className="cvcard "+v.size;I.style.objectPosition=v.x.toFixed(1)+"% "+v.y.toFixed(1)+"%";I.style.objectFit=v.fit;I.style.transform="scale("+v.z+")";I.style.transformOrigin=v.x+"% "+v.y+"%";
    Z.value=v.z;d.querySelector("#cvZv").textContent=Math.round(v.z*100)+"%";d.querySelectorAll("[name=cvf]").forEach(r=>r.checked=r.value==v.fit);d.querySelectorAll("[name=cvs]").forEach(r=>r.checked=r.value==v.size)};
  Z.oninput=()=>{v.z=+Z.value;draw()};d.querySelectorAll("[name=cvf]").forEach(r=>r.onchange=()=>{v.fit=r.value;draw()});d.querySelectorAll("[name=cvs]").forEach(r=>r.onchange=()=>{v.size=r.value;draw()});
  C_.onwheel=e=>{e.preventDefault();v.z=Math.max(1,Math.min(3,+(v.z*(e.deltaY<0?1.05:1/1.05)).toFixed(3)));draw()};
  C_.onpointerdown=e=>{e.preventDefault();const r=C_.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,x0=v.x,y0=v.y;C_.setPointerCapture(e.pointerId);
    C_.onpointermove=ev=>{v.x=Math.max(0,Math.min(100,x0-(ev.clientX-sx)/r.width*100/v.z));v.y=Math.max(0,Math.min(100,y0-(ev.clientY-sy)/r.height*100/v.z));draw()};
    C_.onpointerup=()=>{C_.onpointermove=null}};
  d.querySelector("#cvRe").onclick=()=>{Object.assign(v,{x:50,y:50,z:1,fit:"cover",size:"normal"});draw()};
  d.querySelector("#cvNo").onclick=()=>d.remove();d.onclick=e=>{if(e.target==d)d.remove()};
  d.querySelector("#cvOk").onclick=()=>{const pos=Math.round(v.x)+"% "+Math.round(v.y)+"%";
    if(pos=="50% 50%")delete cv.pos;else cv.pos=pos;if(v.z>1.001)cv.zoom=+v.z.toFixed(2);else delete cv.zoom;
    if(v.fit=="contain")cv.fit="contain";else delete cv.fit;if(v.size!="normal")cv.size=v.size;else delete cv.size;
    d.remove();setDirty(true);toast("اتضبط الغلاف — دوس نشر");route()};
  draw()}
// ---------- أغلفة + تحديد متعدد ----------
let SEL=new Set();
async function makeImg(file,dir,name){const im=await decode(file),big=await enc(canvasOf(im.el,im.w,im.h,MAX_IMG),.85),th=await enc(canvasOf(im.el,im.w,im.h,MAX_TH),.78);
  const ip=`${dir}/${name}.${big.ext}`,tp=`${dir}/t/${name}.${th.ext}`;return {image:"/"+ip,thumb:"/"+tp,_url:URL.createObjectURL(th.blob),_files:[{path:ip,blob:big.blob},{path:tp,blob:th.blob}]}}
function coverFrom(cid,o){const c=cats.find(x=>x.id==cid),b=st.by[cid];if(!b.cover)b.cover={_id:"c"+Date.now(),category:cid,title_ar:c.name_ar,title_en:c.name_en,cover:true};
  b.cover.image=o.image;b.cover.thumb=o.thumb||o.image;b.cover._url=o._url;b.cover._files=[];if(o.w&&o.h){b.cover.w=o.w;b.cover.h=o.h}else{delete b.cover.w;delete b.cover.h}}
// اختيار غلاف القائمة: من صور/فيديوهات القائمة نفسها أو رفع من الجهاز
function coverPick(cid){if(busy)return;const c=cats.find(x=>x.id==cid),b=st.by[cid];if(!c||!b)return;const items=[...b.videos,...b.photos];
  const d=document.createElement("div");d.className="cved";
  d.innerHTML=`<div class="cvp"><div class="cvph"><b>غلاف «${esc(c.name_ar)}»</b><button class="gold" id="cpUp">⬆ ارفع صورة من جهازك</button><button class="ghost" id="cpX">✕</button></div>
  <p class="hint" style="margin:0 0 10px">أو اختار من صور وفيديوهات القائمة:</p>
  <div class="cvpg">${items.length?items.map(o=>`<button class="cvpi${b.cover&&b.cover.image==o.image?" on":""}" data-id="${o._id}" title="اختارها غلاف"><img src="${esc(src(o))}" alt="" loading="lazy">${o.video?'<span class="vb">▶</span>':""}</button>`).join(""):`<p class="empty">القائمة لسه فاضية — ارفع غلاف من جهازك.</p>`}</div></div>`;
  document.body.appendChild(d);const close=()=>d.remove();d.onclick=e=>{if(e.target==d)close()};$("cpX").onclick=close;
  $("cpUp").onclick=()=>{close();coverUpload(cid)};
  d.querySelectorAll(".cvpi").forEach(x=>x.onclick=()=>{const o=items.find(i=>i._id==x.dataset.id);if(!o)return;coverFrom(cid,o);close();setDirty(true);toast("اتغيّر غلاف «"+c.name_ar+"» — دوس نشر");route()})}
function coverUpload(cid){if(busy)return;choose("image/*",false,async fs=>{const f=fs[0];if(!f)return;
  try{const c=cats.find(x=>x.id==cid),b=st.by[cid];const r=await makeImg(f,"images/uploads/s/"+cid+"/cover","c"+Date.now().toString(36));
    if(!b.cover)b.cover={_id:"c"+Date.now(),category:cid,title_ar:c.name_ar,title_en:c.name_en,cover:true};Object.assign(b.cover,r,{_new:1});
    setDirty(true);toast("اتغيّر غلاف «"+c.name_ar+"» — دوس نشر");route()}catch(e){toast("ما قدرتش أقرا الصورة دي",1)}})}
function posterUpload(o){if(busy)return;choose("image/*",false,async fs=>{const f=fs[0];if(!f)return;
  try{const im=await decode(f),p=await enc(canvasOf(im.el,im.w,im.h,720),.8),pp=`images/uploads/s/${cur}/v/p${Date.now().toString(36)}.${p.ext}`;
    o.image="/"+pp;o.thumb="/"+pp;o._url=URL.createObjectURL(p.blob);o._new=1;o._files=(o._files||[]).filter(x=>"/"+x.path==o.video||"/"+x.path==o.mini).concat([{path:pp,blob:p.blob}]);
    setDirty(true);toast("اتغيّر غلاف الفيديو — دوس نشر");catView()}catch(e){toast("ما قدرتش أقرا الصورة دي",1)}})}
function bulk(a,arg){const b=st.by[cur],ks=["videos","photos"];
  if(a=="all"){ks.forEach(k=>b[k].forEach(o=>SEL.add(o._id)));return selUpd()}
  if(a=="none"){SEL.clear();return selUpd()}
  if(!SEL.size){toast("حدد عناصر الأول",1);return}
  const n=SEL.size;
  if(a=="del"){if(!confirm(`تحذف ${n} عنصر؟`))return;
    ks.forEach(k=>{const keep=[];let carry=false;b[k].forEach(o=>{if(SEL.has(o._id)){if(o._div)carry=true;return}if(carry){o._div=true;carry=false}keep.push(o)});b[k]=keep});toast(`اتحذف ${n} عنصر — دوس نشر`)}
  else if(a=="grp")ks.forEach(k=>{const mv=b[k].filter(o=>SEL.has(o._id));if(!mv.length)return;const G=gSplit(b[k]).map(g=>g.filter(o=>!SEL.has(o._id)));G.push(mv);b[k]=gJoin(G)});
  else if(a=="top"||a=="end")ks.forEach(k=>{const s1=b[k].filter(o=>SEL.has(o._id)),s2=b[k].filter(o=>!SEL.has(o._id));s1.forEach(o=>o._div=false);b[k]=a=="top"?s1.concat(s2):s2.concat(s1)});
  else if(a=="move"){const t=cats.find(x=>x.id==arg),tb=st.by[arg];if(!t||!tb)return;
    const mv=[];ks.forEach(k=>{mv.push(...b[k].filter(o=>SEL.has(o._id)));b[k]=gJoin(gSplit(b[k]).map(g=>g.filter(o=>!SEL.has(o._id))))});
    mv.forEach(o=>{o.category=arg;o.title_ar=t.name_ar;o.title_en=t.name_en});
    (t.order=="mixed"?[["photos",mv]]:[["videos",mv.filter(o=>o.video)],["photos",mv.filter(o=>!o.video)]]).forEach(([k,a])=>{if(!a.length)return;const G=gSplit(tb[k]);G.push(a);tb[k]=gJoin(G)});
    toast(`اتنقل ${n} عنصر لـ «${t.name_ar}» — دوس نشر`)}
  SEL.clear();setDirty(true);catView()}
$("fi").onchange=e=>{const fs=[...e.target.files];e.target.value="";if(pick){const p=pick;pick=null;p(fs)}else addFiles(fs)};
let pick=null;function choose(accept,multi,cb){const f=$("fi");f.accept=accept;f.multiple=!!multi;pick=cb;f.click();setTimeout(()=>{f.accept="image/*,video/*";f.multiple=true},0)}

// ---------- تجهيز الملفات في المتصفح ----------
function canvasOf(srcEl,w,h,max){const [W,H]=C.fitSize(w,h,max),cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(srcEl,0,0,W,H);return cv}
function enc(cv,q){return new Promise(res=>cv.toBlob(b=>{if(b&&b.type=="image/webp")res({blob:b,ext:"webp"});else cv.toBlob(j=>res({blob:j,ext:"jpg"}),"image/jpeg",q)},"image/webp",q))}
async function decode(file){if(window.createImageBitmap){try{const bm=await createImageBitmap(file,{imageOrientation:"from-image"});return {el:bm,w:bm.width,h:bm.height}}catch(_){}}
  return new Promise((res,rej)=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>res({el:im,w:im.naturalWidth,h:im.naturalHeight});im.onerror=()=>rej(new Error("img"));im.src=u})}
// لقطة الغلاف: بنستنى الصورة تترسم فعلًا بعد كل قفزة، ولو طلعت سودا بنجرب وقت تاني وناخد أوضح لقطة
async function frame(file){const v=document.createElement("video"),u=URL.createObjectURL(file),wait=ms=>new Promise(r=>setTimeout(r,ms));
  const on=(ev,ms)=>new Promise((res,rej)=>{const end=f=>{clearTimeout(t);v.removeEventListener(ev,ok);v.removeEventListener("error",bad);f()},ok=()=>end(res),bad=()=>end(()=>rej(new Error("vid"))),t=setTimeout(bad,ms);v.addEventListener(ev,ok);v.addEventListener("error",bad)});
  v.muted=true;v.playsInline=true;v.preload="auto";const meta=on("loadedmetadata",20000);v.src=u;await meta;
  const d=isFinite(v.duration)&&v.duration>0?v.duration:3,small=document.createElement("canvas");small.width=small.height=24;const sx=small.getContext("2d",{willReadFrequently:true});
  const light=()=>{sx.fillStyle="#000";sx.fillRect(0,0,24,24);sx.drawImage(v,0,0,24,24);const a=sx.getImageData(0,0,24,24).data;let s=0;for(let i=0;i<a.length;i+=4)s+=a[i]*.3+a[i+1]*.59+a[i+2]*.11;return s/576};
  let best=null,bl=-1;
  for(const t of [Math.min(1,d/3),Math.min(2,d/2),d*.25,d*.5,d*.75]){
    const sk=on("seeked",best?6000:20000);v.currentTime=t;try{await sk}catch(e){if(best)break;throw e}
    let l=0;for(let k=0;k<6;k++){if(v.readyState>=2)l=light();if(l>24)break;await wait(80)}
    if(l>bl){bl=l;best=canvasOf(v,v.videoWidth,v.videoHeight,720)}
    if(l>24)break}
  const w=v.videoWidth,h=v.videoHeight;v.removeAttribute("src");v.load();if(!best||!w)throw new Error("vid");return {el:best,w,h,url:u}}
let adding=false,queue=[],vpT=0,vpStart=0;
const VEXT=/\.(mp4|mov|m4v|webm|mkv|avi|3gp)$/i,isVid=f=>f.type.startsWith("video/")||VEXT.test(f.name);
// لوحة تقدم واضحة في نص الشاشة أثناء تجهيز/ضغط الفيديوهات
function vpShow(on){let d=$("vp");if(!on){if(d)d.remove();clearInterval(vpT);return}
  if(d)return;d=document.createElement("div");d.id="vp";d.innerHTML=`<div class="vpb"><b id="vpT">جاري تجهيز الملفات…</b><span id="vpN"></span><div class="vpbar"><i id="vpI"></i></div><small id="vpE"></small>
  <label class="vpa"><input type="checkbox" id="vpP" ${S.autoPub?"checked":""}> انشر لوحده أول ما يخلص</label>
  <p>تقدر تصغّر اللوحة وتكمل شغلك في الاستوديو، أو تروح لأي برنامج أو تاب تاني — هيكمل. بس ما تقفلش التاب نفسه.</p>
  <div class="vpk"><button class="gold" id="vpM">⇲ صغّرها وكمّل شغلك</button><button class="ghost" id="vpX">إلغاء</button></div></div><button class="vpmini" id="vpS"></button>`;document.body.appendChild(d);
  $("vpP").onchange=e=>{S.autoPub=e.target.checked;try{localStorage.studioAutoPub=S.autoPub?"1":"0"}catch(_){}};
  $("vpM").onclick=()=>d.classList.add("min");$("vpS").onclick=()=>d.classList.remove("min");
  $("vpX").onclick=()=>{cancelled=true;queue=[];if(vctl.cancel)vctl.cancel().catch?.(()=>{});import("/studio/ffmpeg/compress.js?v=17").then(m=>m.abort&&m.abort()).catch(()=>{});$("vpT").textContent="بلغي…"};
  vpStart=Date.now();clearInterval(vpT);vpT=setInterval(vpTick,1000)}
let vpP=0,cancelled=false;
function vpSet(t,n,p){if(!$("vp"))return;if(t!=null){$("vpT").textContent=t;$("vpS").textContent="⏳ "+t}if(n!=null)$("vpN").textContent=n;if(p!=null){vpP=p;$("vpI").style.width=Math.round(p*100)+"%"}vpTick()}
function vpTick(){const e=$("vpE");if(!e)return;const s=Math.round((Date.now()-vpStart)/1000),f=x=>Math.floor(x/60)+":"+String(x%60).padStart(2,"0");
  let t="الوقت: "+f(s);if(vpP>.03&&s>8)t+=" · فاضل تقريبًا "+f(Math.max(0,Math.round(s/vpP-s)));e.textContent=t}
async function addFiles(files,tgt){tgt=tgt||{mode:S.up};const cid=tgt.cid||cur,c=cats.find(x=>x.id==cid),b=st.by[cid];if(!c)return;tgt.cid=cid;
  const all=files;files=files.filter(f=>/^image\//.test(f.type)||isVid(f)||/\.(jpe?g|png|webp|heic|gif)$/i.test(f.name));
  if(files.length<all.length)toast("الملفات دي نوعها مش مدعوم: "+all.filter(f=>!files.includes(f)).map(f=>f.name).join("، "),1);
  if(!files.length)return;
  if(adding){queue.push(...files.map(f=>(f._t=tgt,f)));toast(`اتضافوا للطابور (${queue.length}) — هيتجهزوا بعد اللي شغالين`);return}
  if(busy)return toast("استنى لحد ما النشر يخلص",1);
  adding=true;busy=true;cancelled=false;setDirty(dirty);let unlock=null;if(navigator.locks)navigator.locks.request("studio-work",()=>new Promise(r=>unlock=r)).catch(()=>{});const stamp=Date.now().toString(36),added={videos:[],photos:[]},bad=[],seq=[];
  const hasVid=files.some(isVid);if(hasVid)vpShow(true);
  for(let i=0;i<files.length&&!cancelled;i++){const f=files[i],cnt=`${f.name} — ملف ${i+1} من ${files.length} · ${(f.size/1048576).toFixed(1)}MB`;
    $("bmsg").textContent=`جاري تجهيز ${i+1} من ${files.length}…`;showProg(i/files.length);vpSet("جاري تجهيز الملف…",cnt,i/files.length);
    const name=stamp+"-"+(i+1),dir="images/uploads/s/"+cid;
    try{const o={_id:"n"+stamp+i,_new:1,category:cid,title_ar:c.name_ar,title_en:c.name_en};
      if(isVid(f)){
        let vf=f,fr=null,ext="mp4";
        if(f.size<=VID_OK&&(/mp4/.test(f.type)||/\.(mp4|m4v)$/i.test(f.name))){vpSet("بقرا الفيديو…");try{fr=await frame(f)}catch(_){}}
        if(!fr){try{vf=await squeeze(f,i,files.length,cnt)}catch(e){if(!cancelled)bad.push(f.name+" ("+vidErr(e)+")");continue}
          fr=await frame(vf)}
        const p=await enc(canvasOf(fr.el,fr.w,fr.h,720),.8);
        const vp=`${dir}/v/${name}.${ext}`,pp=`${dir}/v/${name}.${p.ext}`;
        Object.assign(o,{w:fr.w,h:fr.h,image:"/"+pp,thumb:"/"+pp,video:"/"+vp,preview:"/"+vp,_url:URL.createObjectURL(p.blob),_files:[{path:vp,blob:vf},{path:pp,blob:p.blob}]});const mb=await mini(vf);if(cancelled)continue;if(mb){const mp=`${dir}/v/${name}-m.mp4`;o.mini="/"+mp;o._files.push({path:mp,blob:mb})}added.videos.push(o);seq.push(o)}
      else{const im=await decode(f),big=await enc(canvasOf(im.el,im.w,im.h,MAX_IMG),.85),th=await enc(canvasOf(im.el,im.w,im.h,MAX_TH),.78);
        const ip=`${dir}/${name}.${big.ext}`,tp=`${dir}/t/${name}.${th.ext}`;
        Object.assign(o,{w:im.w,h:im.h,image:"/"+ip,thumb:"/"+tp,_url:URL.createObjectURL(th.blob),_files:[{path:ip,blob:big.blob},{path:tp,blob:th.blob}]});added.photos.push(o);seq.push(o)}}
    catch(e){console.warn(e);bad.push(f.name+(/heic/i.test(f.name)?" (HEIC مش مدعوم في المتصفح — حوّلها JPG)":""))}}
  // «ضيف هنا» بصور جوه مجموعة فيديو (أو العكس) = القائمة تبقى صور وفيديو مع بعض تلقائيًا، والملفات تدخل نفس المجموعة
  if(tgt.mode=="into"&&c.order!="mixed"&&seq.some(o=>!!o.video!=(tgt.k=="videos"))){
    const pf=c.order=="photos",first=pf?"photos":"videos",off=tgt.k==first?0:gSplit(b[first]).length;
    b.photos=gJoin(pf?[...gSplit(b.photos),...gSplit(b.videos)]:[...gSplit(b.videos),...gSplit(b.photos)]);b.videos=[];c.order="mixed";
    tgt={mode:"into",k:"photos",g:tgt.g+off,cid};toast("القائمة بقت «صور وفيديو مع بعض» — الصور اتضافت جنب الفيديو")}
  if(c.order=="mixed"){added.photos=seq;added.videos=[]}
  ["videos","photos"].forEach(k=>{const a=added[k];if(!a.length)return;
    a.forEach(o=>o._div=false);const G=gSplit(b[k]);
    if(tgt.mode=="newStart")G.unshift(a);else if(tgt.mode=="newEnd")G.push(a);
    else if(tgt.mode=="into"&&tgt.k==k&&G[tgt.g])G[tgt.g].push(...a);else if(G.length)G[G.length-1].push(...a);else G.push(a);
    b[k]=gJoin(G)});
  adding=false;busy=false;showProg(-1);if(bad.length)toast("الملفات دي ما اتضافتش: "+bad.join("، "),1);
  const got=seq.length,gv=seq.filter(o=>o.video).length;
  if(got){setDirty(true);toast(`اتضاف ${got-gv} صورة و ${gv} فيديو`+(S.autoPub&&hasVid?" — بنشر دلوقتي…":" — دوس نشر"))}else setDirty(dirty);
  if(location.hash=="#c/"+cid)catView();
  if(queue.length&&!cancelled){if(unlock)unlock();const q=queue.splice(0),t0=q[0]._t;return addFiles(q,t0)}
  if(got&&hasVid&&S.autoPub&&!cancelled){vpSet("بنشر على الموقع…","",1);try{await $("pub").onclick()}catch(_){}}
  vpShow(false);if(unlock)unlock()}
// ضغط/تحويل الفيديو لـ mp4 أقل من 24MB (ffmpeg.wasm بيتحمل بس لما نحتاجه)
let vmod=null;
let fmod=null,vctl={};
// نسخة الكاروسيل الخفيفة — لو ما نفعتش الفيديو بيترفع عادي من غيرها
async function mini(vf){vpSet("بعمل نسخة خفيفة للكاروسيل…");let t;try{if(!fmod)fmod=import("/studio/fast.js?v=20");const m=await fmod,b=await Promise.race([m.miniClip(vf,vctl),new Promise((_,rej)=>t=setTimeout(()=>{if(vctl.cancel)vctl.cancel().catch?.(()=>{});rej(new Error("timeout"))},300000))]);return b.size>1000&&b.size<vf.size?b:null}catch(e){console.warn("mini",e);return null}finally{clearTimeout(t);vctl={}}}
async function squeeze(f,i,n,cnt){const tag=n>1?` ${i+1} من ${n}`:"";vpSet(`بضغط الفيديو${tag}…`,cnt,0);
  try{if(!fmod)fmod=import("/studio/fast.js?v=20");const fm=await fmod;vpStart=Date.now();
    return await fm.fastCompress(f,(p,pass)=>{const t=`بضغط الفيديو${tag}… ${Math.round(p*100)}%`+(pass>1?" (محاولة أصغر)":"");$("bmsg").textContent=t;showProg((i+p)/n);vpSet(t,null,p)},vctl)}
  catch(e){vctl={};if(cancelled)throw e;if(e&&e.message=="toobig")throw e;console.warn("fast compress → ffmpeg",e)}
  vpSet("بحمّل أداة الضغط الاحتياطية (أبطأ)…",cnt,0);
  if(!vmod)vmod=import("/studio/ffmpeg/compress.js?v=17");let m;try{m=await vmod}catch(e){vmod=null;throw new Error("load")}
  return m.compressVideo(f,s=>{const pc=Math.round((s.p||0)*100);
    const t=s.phase=="load"?`بحمّل أداة ضغط الفيديو (أول مرة بس)… ${pc}%`:s.phase=="probe"?`بجهّز الفيديو${tag}…`:`بضغط الفيديو${tag}… ${pc}%`+(s.pass>1?" (محاولة أصغر)":"");
    $("bmsg").textContent=t;showProg(s.phase=="enc"?(i+(s.p||0))/n:i/n);
    if(s.phase=="load"){vpSet(t,null,s.p||0)}else{if(s.phase=="probe")vpStart=Date.now();vpSet(t,null,s.phase=="enc"?(s.p||0):0)}})}
function vidErr(e){const m=e&&e.message||"";return m=="toobig"?"طويل جدًا — حتى بعد الضغط أكبر من 25MB، قصّه وجرب تاني":m=="load"?"ما قدرتش أحمّل أداة الضغط، اتأكد من النت وجرب تاني":m=="novideo"?"مفيهوش فيديو يتقري":"ما قدرتش أضغط الفيديو ده"}
function showProg(x){$("prog").hidden=x<0;$("progi").style.width=Math.round(Math.max(0,x)*100)+"%"}

// ---------- باقي الموقع (القائمة العلوية · داونلود · الإعدادات) ----------
const strip=o=>{const r={};for(const k in o)if(k[0]!="_")r[k]=o[k];return r};
function siteDocs(){
  const dl=dlItems.map(x=>{const r=C.clean(x);if(x._ed){const im=[...new Set([r.cover,...C.bodyImgs(r.body)].filter(Boolean))];if(im.length)r.images=im;else delete r.images}return r});
  return {"content/nav.json":JSON.stringify({items:navItems.map(x=>{const r=strip(x);r.show=x.show!==false;return r})},null,2),
    "content/downloads.json":JSON.stringify(Object.assign({},dlDocs.dl||{},{items:dl}),null,2),
    "content/settings.json":JSON.stringify(setObj,null,2),"content/contact.json":JSON.stringify(conObj,null,2),...(mnObj?{"content/mano.json":JSON.stringify(mnObj,null,2)}:{}),...(ocObj?{"content/ocaption.json":JSON.stringify(ocObj,null,2)}:{}),...(hfObj?{"content/horoof.json":JSON.stringify(hfObj,null,2)}:{}),...(rpObj?{"content/replaro.json":JSON.stringify(rpObj,null,2)}:{}),...(twObj?{"content/tahweel.json":JSON.stringify(twObj,null,2)}:{}),...(opObj?{"content/opix.json":JSON.stringify(opObj,null,2)}:{}),...(osObj?{"content/oshorts.json":JSON.stringify(osObj,null,2)}:{}),...(otObj?{"content/otools.json":JSON.stringify(otObj,null,2)}:{}),...(apObj?{"content/apps.json":JSON.stringify(apObj,null,2)}:{}),...(phObj?{"content/phones.json":JSON.stringify(phObj,null,2)}:{})}}
function usedDlFiles(){const u=new Set();dlItems.forEach(x=>C.dlPaths(x).forEach(p=>u.add(p.slice(1))));return [...dlFiles.keys()].filter(p=>u.has(p)&&!dlFiles.get(p).done)}
const dsrc=p=>{const f=p&&dlFiles.get(String(p).replace(/^\//,""));return f?f.url:p};
const touch=()=>setDirty(true);

// القائمة العلوية
function navView(){
  app.innerHTML=`<div class="head"><h2>القائمة العلوية</h2><button class="ghost" id="addL">+ رابط جديد</button></div>
  <p class="hint">اسحب ⋮⋮ عشان تغيّر الترتيب (على الموبايل: اضغط مطوّل وبعدين اسحب) · شيل علامة «ظاهر» عشان تخفي الرابط من غير ما تمسحه<br>الرابط ممكن يكون جزء من الصفحة (‎#gallery‎ = أعمالي، ‎#contact‎ = تواصل) أو أي لينك ‎https://…‎</p>
  <div class="rows" id="rows">${navItems.map(x=>`<div class="row${x.show===false?" off":""}" data-id="${x._k}"><span class="hd" title="اسحب">⋮⋮</span>
    <input data-k="label_ar" value="${esc(x.label_ar)}" placeholder="الاسم بالعربي"><input data-k="label_en" dir="ltr" value="${esc(x.label_en)}" placeholder="English name">
    ${x.type=="downloads"?`<span class="fix">⬇ قائمة الداونلود — بتعرض مشاركاتك</span>`:`<input data-k="href" dir="ltr" value="${esc(x.href)}" placeholder="#gallery أو https://…">`}
    <label class="sw"><input type="checkbox" data-k="show" ${x.show===false?"":"checked"}> ظاهر</label>${x.type=="downloads"?`<span class="xs"></span>`:`<button class="x" data-a="del" title="حذف">✕</button>`}</div>`).join("")}</div>`;
  const g=$("rows"),it=el=>navItems.find(x=>x._k==el.closest(".row").dataset.id);
  g.oninput=e=>{const k=e.target.dataset.k;if(!k)return;const o=it(e.target);o[k]=k=="show"?e.target.checked:e.target.value;if(k=="show")e.target.closest(".row").classList.toggle("off",!o.show);touch()};
  g.onclick=e=>{const b=e.target.closest("button[data-a=del]");if(!b)return;const o=it(b);if(!confirm(`تمسح «${o.label_ar||o.href||"الرابط"}»؟`))return;navItems.splice(navItems.indexOf(o),1);touch();navView()};
  $("addL").onclick=()=>{navItems.push({type:"link",label_ar:"رابط جديد",label_en:"New link",href:"https://",show:true,_k:key()});touch();navView();const r=g.lastElementChild||$("rows").lastElementChild;const i=$("rows").lastElementChild.querySelector("input");i.focus();i.select()};
  sortable(g,ids=>{if(ids.join()===navItems.map(x=>x._k).join())return;navItems=ids.map(id=>navItems.find(x=>x._k==id));touch();navView()},".row",true)}

// الداونلود: قائمة المشاركات
function dlList(){
  app.innerHTML=`<div class="head"><h2>مشاركات الداونلود</h2><button class="ghost" id="addP">+ مشاركة جديدة</button></div>
  <p class="hint">دي المشاركات اللي بتظهر في قائمة Download فوق. اسحب عشان تغيّر الترتيب · دوس على أي مشاركة عشان تعدّلها</p>
  ${mnObj?`<h3 class="sub">MANO</h3><div class="cards"><div class="card dcard" id="mnCard" role="link" tabindex="0"><img src="https://mano-plugin.pages.dev/images/og.jpg" alt="" draggable="false">${mnObj.show===false?`<i>مخفي</i>`:""}<div><b>${esc(mnObj.menu_ar||"MANO")}</b><span>${esc((mnObj.site_url||"https://mano-plugin.pages.dev").replace(/^https?:\/\//,""))} · إضافة DaVinci Resolve</span></div></div></div><h3 class="sub">المشاركات</h3>`:""}
  ${dlItems.length?`<div class="cards" id="dcards">${dlItems.map(x=>`<div class="card dcard" data-id="${x._k}" role="link" tabindex="0">${x.cover?`<img src="${esc(dsrc(x.cover))}" alt="" draggable="false">`:`<span class="nocov">بدون غلاف</span>`}<div><b>${esc(x.title||"بدون عنوان")}</b><span>${x.page_url?"صفحة مستقلة "+esc(x.page_url):x.slug?"صفحة تحميل":x.url?"رابط خارجي":"—"}${x.download_url?" · ⬇ فيه تحميل":""}</span></div></div>`).join("")}</div>`:`<p class="empty">لسه مفيش مشاركات. دوس «مشاركة جديدة».</p>`}`;
  $("addP").onclick=()=>{const o={_k:key(),_ed:1,title:"",slug:"",cover:"",body:"",download_url:""};dlItems.unshift(o);touch();location.hash="#dl/"+o._k};
  if($("mnCard")){$("mnCard").onclick=()=>location.hash="#dl/mano";$("mnCard").onkeydown=e=>{if(e.key=="Enter")location.hash="#dl/mano"}}
  if(mnObj&&ocObj){const box=$("mnCard").parentNode,d=document.createElement("div");d.className="card dcard";d.id="ocCard";d.tabIndex=0;d.setAttribute("role","link");d.innerHTML=`<img src="https://o-caption.pages.dev/app-style.webp" alt="" draggable="false">${ocObj.show===false?"<i>مخفي</i>":""}<div><b>${esc(ocObj.menu_ar||"O Caption")}</b><span>${esc((ocObj.site_url||"https://o-caption.pages.dev").replace(/^https?:\/\//,""))} · كابشن مجاني لدافنشي</span></div>`;box.appendChild(d);d.onclick=()=>location.hash="#dl/ocaption";d.onkeydown=e=>{if(e.key=="Enter")location.hash="#dl/ocaption"}}
  if(mnObj&&hfObj){const box=$("mnCard").parentNode,d=document.createElement("div");d.className="card dcard";d.id="hfCard";d.tabIndex=0;d.setAttribute("role","link");d.innerHTML=`<img src="${esc((hfObj.site_url||"https://horoof.manostudio.stream").replace(/\/$/,""))}/card.svg" alt="" draggable="false">${hfObj.show===false?"<i>مخفي</i>":""}<div><b>${esc(hfObj.menu_ar||"حروف")}</b><span>${esc((hfObj.site_url||"").replace(/^https?:\/\//,""))} · أدوات النص العربي</span></div>`;box.appendChild(d);d.onclick=()=>location.hash="#dl/horoof";d.onkeydown=e=>{if(e.key=="Enter")location.hash="#dl/horoof"}}
  if(mnObj&&rpObj){const box=$("mnCard").parentNode,d=document.createElement("div");d.className="card dcard";d.id="rpCard";d.tabIndex=0;d.setAttribute("role","link");d.innerHTML=`<img src="/images/replaro-card.png" alt="" draggable="false">${rpObj.show===false?"<i>مخفي</i>":""}<div><b>${esc(rpObj.menu_ar||"Replaro")}</b><span>${esc((rpObj.site_url||"").replace(/^https?:\/\//,""))} · رد تلقائي على تعليقات إنستقرام</span></div>`;box.appendChild(d);d.onclick=()=>location.hash="#dl/replaro";d.onkeydown=e=>{if(e.key=="Enter")location.hash="#dl/replaro"}}
  if(mnObj&&twObj){const box=$("mnCard").parentNode,d=document.createElement("div");d.className="card dcard";d.id="twCard";d.tabIndex=0;d.setAttribute("role","link");d.innerHTML=`<img src="/images/tahweel-card.png" alt="" draggable="false">${twObj.show===false?"<i>مخفي</i>":""}<div><b>${esc(twObj.menu_ar||"تحويل")}</b><span>${esc((twObj.site_url||"").replace(/^https?:\/\//,""))} · تحويل الصور وPDF داخل المتصفح</span></div>`;box.appendChild(d);d.onclick=()=>location.hash="#dl/tahweel";d.onkeydown=e=>{if(e.key=="Enter")location.hash="#dl/tahweel"}}
  if(mnObj&&opObj){const box=$("mnCard").parentNode,d=document.createElement("div");d.className="card dcard";d.id="opCard";d.tabIndex=0;d.setAttribute("role","link");d.innerHTML=`<img src="/images/opix-card.png" alt="" draggable="false">${opObj.show===false?"<i>مخفي</i>":""}<div><b>${esc(opObj.menu_ar||"O Pix")}</b><span>${esc((opObj.site_url||"").replace(/^https?:\/\//,""))} · صور منتجات جاهزة للمتجر</span></div>`;box.appendChild(d);d.onclick=()=>location.hash="#dl/opix";d.onkeydown=e=>{if(e.key=="Enter")location.hash="#dl/opix"}}
  if(mnObj&&osObj){const box=$("mnCard").parentNode,d=document.createElement("div");d.className="card dcard";d.id="osCard";d.tabIndex=0;d.setAttribute("role","link");d.innerHTML=`<img src="/images/oshorts-card.jpg" alt="" draggable="false">${osObj.show===false?"<i>مخفي</i>":""}<div><b>${esc(osObj.menu_ar||"O Shorts")}</b><span>${esc((osObj.site_url||"").replace(/^https?:\/\//,""))} · شورتس من الفيديوهات الطويلة</span></div>`;box.appendChild(d);d.onclick=()=>location.hash="#dl/oshorts";d.onkeydown=e=>{if(e.key=="Enter")location.hash="#dl/oshorts"}}
  if(mnObj&&otObj){const box=$("mnCard").parentNode,d=document.createElement("div");d.className="card dcard";d.id="otCard";d.tabIndex=0;d.setAttribute("role","link");d.innerHTML=`<img src="/images/otools-card.png" alt="" draggable="false">${otObj.show===false?"<i>مخفي</i>":""}<div><b>${esc(otObj.menu_ar||"O Tools")}</b><span>${esc((otObj.site_url||"").replace(/^https?:\/\//,""))} · أدوات مجانية لصنّاع المحتوى</span></div>`;box.appendChild(d);d.onclick=()=>location.hash="#dl/otools";d.onkeydown=e=>{if(e.key=="Enter")location.hash="#dl/otools"}}
  if(mnObj&&apObj){const box=$("mnCard").parentNode,d=document.createElement("div");d.className="card dcard";d.id="apCard";d.tabIndex=0;d.setAttribute("role","link");d.innerHTML=`<img src="/images/apps-card.png" alt="" draggable="false">${apObj.show===false?"<i>مخفي</i>":""}<div><b>${esc(apObj.menu_ar||"MANO STUDIO Apps")}</b><span>${esc((apObj.site_url||"").replace(/^https?:\/\//,""))} · كل البرامج والمواقع</span></div>`;box.appendChild(d);d.onclick=()=>location.hash="#dl/apps";d.onkeydown=e=>{if(e.key=="Enter")location.hash="#dl/apps"}}
  if(mnObj&&phObj){const box=$("mnCard").parentNode,d=document.createElement("div");d.className="card dcard";d.id="phCard";d.tabIndex=0;d.setAttribute("role","link");d.innerHTML=`<img src="/images/phones-card.png" alt="" draggable="false">${phObj.show===false?"<i>مخفي</i>":""}<div><b>${esc(phObj.menu_ar||"MANO Phones")}</b><span>${esc((phObj.site_url||"").replace(/^https?:\/\//,""))} · موبايلات أندرويد على الكمبيوتر</span></div>`;box.appendChild(d);d.onclick=()=>location.hash="#dl/phones";d.onkeydown=e=>{if(e.key=="Enter")location.hash="#dl/phones"}}
  if(mnObj){const box=$("mnCard").parentNode;[...box.children].filter(c=>c.querySelector(":scope>i")).forEach(c=>box.appendChild(c))}
  const g=$("dcards");if(!g)return;
  g.querySelectorAll("img").forEach(im=>im.onerror=()=>im.remove());
  g.onclick=e=>{const c=e.target.closest(".card");if(c)location.hash="#dl/"+c.dataset.id};g.onkeydown=e=>{const c=e.target.closest(".card");if(c&&e.key=="Enter")c.click()};
  sortable(g,ids=>{if(ids.join()===dlItems.map(x=>x._k).join())return;dlItems=ids.map(id=>dlItems.find(x=>x._k==id));touch();dlList()},".card")}

// الداونلود: تعديل مشاركة
// MANO: كل بيانات صفحة MANO (موقع mano-plugin بيقراها من content/mano.json هنا)
const MNG=[["القائمة في موقعك",["show","menu_ar","menu_en","site_url"]],["الأساسيات",["trial_days"]],
 ["أول الصفحة",["badge_ar","badge_en","hero_title_ar","hero_title_en","hero_accent_ar","hero_accent_en","tagline_ar","tagline_en"]],
 ["الاشتراك",["plan_ar","plan_en","price_ar","price_en","period_ar","period_en"]],["آخر الصفحة",["cta_title_ar","cta_title_en","cta_accent_ar","cta_accent_en","cta_text_ar","cta_text_en"]],
 ["قوائم قصيرة (كل سطر عنصر)",["chips_ar","chips_en","flow_ar","flow_en","steps_ar","steps_en"]],["المميزات",["features"]],["لقطات من جوه الأداة",["shots"]],["فيديوهات",["videos"]],["أسئلة",["faq"]],
 ["تواصل",["whatsapp","instagram","author_ar","author_en","portfolio_url"]]];
const MNL={show:"ظاهر في قائمة Download",menu_ar:"الاسم في القائمة (عربي)",menu_en:"الاسم في القائمة (English)",site_url:"رابط موقع MANO",version:"رقم الإصدار",download_url:"رابط التحميل",file_size:"حجم الملف",subscribe_url:"رابط الاشتراك (Stripe)",trial_days:"أيام التجربة المجانية",
 badge_ar:"الشارة (عربي)",badge_en:"الشارة (English)",hero_title_ar:"العنوان (عربي)",hero_title_en:"العنوان (English)",hero_accent_ar:"الجزء الذهبي من العنوان (عربي)",hero_accent_en:"الجزء الذهبي (English)",tagline_ar:"الوصف (عربي)",tagline_en:"الوصف (English)",
 plan_ar:"اسم الباقة (عربي)",plan_en:"اسم الباقة (English)",price_ar:"السعر (عربي)",price_en:"السعر (English)",period_ar:"المدة (عربي)",period_en:"المدة (English)",
 cta_title_ar:"العنوان (عربي)",cta_title_en:"العنوان (English)",cta_accent_ar:"الجزء الذهبي (عربي)",cta_accent_en:"الجزء الذهبي (English)",cta_text_ar:"النص (عربي)",cta_text_en:"النص (English)",
 chips_ar:"الشرايط (عربي)",chips_en:"الشرايط (English)",flow_ar:"خطوات البداية (عربي)",flow_en:"خطوات البداية (English)",steps_ar:"خطوات التثبيت (عربي)",steps_en:"خطوات التثبيت (English)",
 whatsapp:"واتساب (رقم دولي)",instagram:"رابط إنستجرام",author_ar:"اسم المطوّر (عربي)",author_en:"اسم المطوّر (English)",portfolio_url:"رابط موقعك",
 icon:"أيقونة",title_ar:"العنوان (عربي)",title_en:"العنوان (English)",desc_ar:"الوصف (عربي)",desc_en:"الوصف (English)",image:"الصورة (مسار في موقع MANO)",caption_ar:"الاسم (عربي)",caption_en:"الاسم (English)",
 q_ar:"السؤال (عربي)",q_en:"السؤال (English)",a_ar:"الإجابة (عربي)",a_en:"الإجابة (English)",mp4:"فيديو mp4",webm:"فيديو webm",poster:"صورة الغلاف"};
const MNTPL={features:{icon:"✦",title_ar:"",title_en:"",desc_ar:"",desc_en:""},shots:{image:"images/",caption_ar:"",caption_en:"",desc_ar:"",desc_en:""},videos:{mp4:"",webm:"",poster:"",caption_ar:"",caption_en:"",desc_ar:"",desc_en:""},faq:{q_ar:"",q_en:"",a_ar:"",a_en:""}};
let reviewBadgeTimer=0;function refreshReviewBadges(){const w=app.querySelector("#worksBadge"),p=app.querySelector("#promoBadge");if(!w&&!p){clearTimeout(reviewBadgeTimer);return}clearTimeout(reviewBadgeTimer);const t=TOKEN||savedToken();if(t&&p)fetch("/api/promotion-requests",{headers:{Authorization:"Bearer "+t},cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{if(p.isConnected&&d)p.hidden=!(+d.pending>0)}).catch(()=>{});if(w&&window.MANOWorksBadge)window.MANOWorksBadge().then(n=>{if(w.isConnected&&n!=null)w.hidden=!(n>0)}).catch(()=>{});reviewBadgeTimer=setTimeout(refreshReviewBadges,60000)}
// إحصائيات MANO: التحميلات من GitHub (كل إصدار) + زوار موقع MANO (من /api/stats، للمالك بس)
async function mnStats(){const box=$("mnStatsBody");if(!box)return;box.style.opacity=".7";box.textContent="جاري التحميل…";
  const H=TOKEN?{Authorization:"token "+TOKEN}:{},n=v=>Number(v||0).toLocaleString("ar-EG"),site="https://manostudio.stream";   // stats always come from the live MANO Studio site
  const ic={dl:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',day:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    wk:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',mo:'<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',all:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>'};
  const svg=k=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic[k]}</svg>`;
  const css=`<style>.mx{display:grid;gap:12px}.mx-hero{position:relative;overflow:hidden;display:flex;align-items:center;gap:16px;padding:18px 20px;border-radius:16px;border:1px solid #e8b43b55;background:radial-gradient(400px 140px at 90% 0,#e8b43b26,transparent 70%),linear-gradient(135deg,#1a140a,#0e0d0b)}
.mx-hero b{font-size:2.3rem;line-height:1;color:#ffd45b;font-weight:800}.mx-hero small{display:block;opacity:.7;margin-top:6px}.mx-ic{width:44px;height:44px;border-radius:13px;display:grid;place-items:center;flex:none;color:#1a1204;background:linear-gradient(#ffe28a,#e8b43b);box-shadow:0 6px 20px #e8b43b44}
.mx-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}@media(max-width:760px){.mx-grid{grid-template-columns:1fr 1fr}}
.mx-k{padding:14px;border-radius:14px;background:linear-gradient(180deg,#ffffff0a,#ffffff03);border:1px solid #ffffff14;transition:.2s}.mx-k:hover{border-color:#e8b43b66;transform:translateY(-2px)}
.mx-k .mx-ic{width:30px;height:30px;border-radius:9px;color:#ffd45b;background:#e8b43b1a;box-shadow:none}.mx-k b{display:block;font-size:1.6rem;color:#ffd45b;margin:10px 0 2px;font-weight:800}.mx-k small{opacity:.6;font-size:.8rem}.mx-k span{font-size:.82rem;opacity:.85}
.mx-chart{padding:14px 16px 10px;border-radius:14px;background:#0d0c0a;border:1px solid #ffffff12}.mx-chart h4{margin:0 0 10px;font-size:.85rem;opacity:.75;display:flex;justify-content:space-between}
.mx-bars{display:flex;align-items:flex-end;gap:6px;height:120px}.mx-bars div{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}
.mx-bars i{width:100%;border-radius:6px 6px 2px 2px;background:linear-gradient(#ffd45b,#a07a2c);box-shadow:0 0 14px #e8b43b33;transform-origin:bottom;animation:mxUp .8s cubic-bezier(.2,.8,.2,1) both}.mx-bars em{font-style:normal;font-size:.68rem;opacity:.55}.mx-bars small{font-size:.7rem;color:#ffd45b}
@keyframes mxUp{from{transform:scaleY(0)}}.mx-bars div:hover i{filter:brightness(1.2)}</style>`;
  let dl="",vis="",gh={davinci:0,premiere:0,aftereffects:0,studio:0};
  try{const r=await fetch("https://api.github.com/repos/ashmano19/mano-library/releases?per_page=100",{headers:H});if(!r.ok)throw 0;
    const rel=await r.json();
    for(const x of rel){const k=/^mano-v/.test(x.tag_name)?"davinci":/^mano-premiere/.test(x.tag_name)?"premiere":/^mano-ae-/.test(x.tag_name)?"aftereffects":/^mano-studio/.test(x.tag_name)?"studio":"";
      if(k)gh[k]+=x.assets.filter(a=>/\.(zip|exe|dmg)$/i.test(a.name)).reduce((s,b)=>s+b.download_count,0)}
    const tot=rel.filter(x=>/^mano-v/.test(x.tag_name)).reduce((a,x)=>a+x.assets.filter(a=>/\.zip$/i.test(a.name)).reduce((s,b)=>s+b.download_count,0),0);
    dl=""}
  catch(_){dl=`<small style="color:#e0806a">ما قدرت أجيب عدد التحميلات من GitHub.</small>`}
  try{const r=await fetch(site+"/api/stats",{headers:H});const d=await r.json();if(!r.ok)throw d.error||r.status;
    const days=(d.daily||[]),mx=Math.max(1,...days.map(x=>x.visitors));
    const k=(ico,t,v,sub)=>`<div class="mx-k"><span class="mx-ic">${svg(ico)}</span><b>${v}</b><span>${t}</span><br><small>${sub||""}</small></div>`;
    const D=d.downloads;
    const per=D?`<style>.mx-ed{position:relative;padding:16px 16px 14px;border-radius:16px;background:radial-gradient(120% 90% at 100% 0,color-mix(in srgb,var(--c) 16%,transparent),transparent 60%),linear-gradient(180deg,#24101899,#12070b);border:1px solid #ffffff14;overflow:hidden;transition:.2s}.mx-ed:hover{border-color:var(--c);transform:translateY(-2px)}.mx-ed .mxe-h{display:flex;align-items:center;gap:8px;font-size:.85rem;color:#e9dcc6;font-weight:700}.mx-ed .mxe-h i{width:10px;height:10px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c)}.mx-ed .mxe-t{background:none!important;width:auto!important;height:auto!important;border:0!important;padding:0!important;font-size:2.1rem;font-weight:800;color:#fff3d6;line-height:1.1;margin:12px 0 0;letter-spacing:.01em}.mx-ed .mxe-tl{font-size:.72rem;color:#a99a80}.mx-ed .mxe-r{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.mx-ed .mxe-c{padding:9px 10px;border-radius:11px;background:#ffffff08;border:1px solid #ffffff10}.mx-ed .mxe-c>div{font-size:1.15rem;font-weight:800;color:var(--c)}.mx-ed .mxe-c span{font-size:.7rem;color:#a99a80}.mx-ed .mxe-bar{height:4px;border-radius:4px;background:#ffffff10;margin-top:12px;overflow:hidden}.mx-ed .mxe-bar>b{margin:0!important;font-size:0!important;display:block;height:100%;background:var(--c);border-radius:4px}</style><div class="mx-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[["davinci","DaVinci Resolve","#f2c14e"],["premiere","Premiere Pro","#9b8cff"],["aftereffects","After Effects","#9999ff"]].map(([key,lab,col])=>{const tot=Math.max(gh[key]||0,+D.all[key]||0),td=+D.today[key]||0,wk=+D.d7[key]||0;return `<div class="mx-ed" style="--c:${col}"><div class="mxe-h"><i></i>${lab}</div><div class="mxe-t">${n(tot)}</div><div class="mxe-tl">إجمالي التحميلات</div><div class="mxe-r"><div class="mxe-c"><div>${n(td)}</div><span>النهارده</span></div><div class="mxe-c"><div>${n(wk)}</div><span>آخر 7 أيام</span></div></div><div class="mxe-bar" title="النهارده من آخر 7 أيام"><b style="width:${wk?Math.max(4,Math.round(100*td/wk)):0}%"></b></div></div>`}).join("")}</div><small style="opacity:.55">عدّاد MANO للتحميلات${D.since?" من "+esc(D.since):" (بيبدأ من أول تحميل)"}</small>`:"";
    vis=per+`<div class="mx-grid">${k("day","زوار اليوم",n(d.today.visitors),n(d.today.views)+" مشاهدة")}${k("wk","آخر 7 أيام",n(d.d7.visitors),n(d.d7.views)+" مشاهدة")}${k("mo","آخر 30 يوم",n(d.d30.visitors),n(d.d30.views)+" مشاهدة")}${k("all","من البداية",n(d.all.visitors),d.since?"من "+esc(d.since):"")}</div>`+mnLeads(d.leads,n,d.phone)
      +(days.length?`<div class="mx-chart"><h4><span>الزوار يوميًا</span><span>آخر ${n(days.length)} يوم</span></h4><div class="mx-bars">${days.map((x,i)=>`<div title="${esc(x.day)} · ${x.visitors} زائر · ${x.views} مشاهدة"><small>${n(x.visitors)}</small><i style="height:${Math.max(4,Math.round(x.visitors/mx*90))}px;animation-delay:${i*40}ms"></i><em>${esc(String(x.day).slice(5))}</em></div>`).join("")}</div></div>`:"")}
  catch(e){vis=`<small style="display:block;color:#e0806a">عدد الزوار مش متاح الحين${e===403||e=="forbidden"?" (الحساب مش حساب المالك)":""}.</small>`}
  box.style.opacity="1";box.innerHTML=css+`<div class="mx">${dl}${vis}</div>`}
// إيميلات زوار الجوال: اللي طلبوا رابط التحميل على الإيميل من موقع MANO (site_leads، من /api/stats للمالك بس)
function mnLeads(L,n,P){if(!L)return "";const list=L.list||[],today=new Date().toISOString().slice(0,10),wk=new Date(Date.now()-6*864e5).toISOString().slice(0,10);
  const td=list.filter(x=>x.day===today).length,w=list.filter(x=>x.day>=wk).length,src=x=>x.src==="meta"||x.src==="ig"||x.src==="instagram"?"إعلان إنستغرام":x.src&&x.src!=="site"?esc(x.src):"الموقع";
  const csv="data:text/csv;charset=utf-8,"+encodeURIComponent("email,day,source"+String.fromCharCode(10)+list.map(x=>[x.email,x.day,x.src||""].join(",")).join(String.fromCharCode(10)));
  return `<style>.mx-ld{padding:16px 16px 14px;border-radius:16px;border:1px solid #2fd08a55;background:radial-gradient(420px 140px at 100% 0,#2fd08a22,transparent 70%),linear-gradient(180deg,#0f1a14,#0b0d0b)}.mx-ld .h{display:flex;align-items:center;gap:10px}.mx-ld .h .mx-ic{color:#06240f;background:linear-gradient(#7cf0b0,#2fd08a);box-shadow:0 6px 20px #2fd08a44}.mx-ld .h b{font-size:2.1rem;line-height:1;color:#7cf0b0;font-weight:800}.mx-ld .h small{display:block;opacity:.7;margin-top:4px}.mx-ld .r{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.mx-ld .r>div{padding:9px 10px;border-radius:11px;background:#ffffff08;border:1px solid #ffffff10}.mx-ld .r b{display:block;font-size:1.15rem;color:#7cf0b0}.mx-ld .r span{font-size:.72rem;opacity:.7}.mx-ld .r.t4{grid-template-columns:repeat(4,minmax(0,1fr))}@media(max-width:760px){.mx-ld .r.t4{grid-template-columns:1fr 1fr}}.mx-ld .r small{display:block;font-size:.66rem;opacity:.5;margin-top:3px}.mx-ld details{margin-top:12px}.mx-ld summary{cursor:pointer;font-size:.85rem;opacity:.85}.mx-ld table{width:100%;border-collapse:collapse;margin-top:8px;font-size:.8rem}.mx-ld td{padding:6px 4px;border-top:1px solid #ffffff10}.mx-ld td:first-child{direction:ltr;text-align:left}.mx-ld .csv{display:inline-block;margin-top:10px;font-size:.8rem;color:#7cf0b0}</style><div class="mx-ld"><div class="h"><span class="mx-ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3 7 9 6 9-6"/></svg></span><div><b>${n(L.count)}</b><small>إيميل طلبوا رابط التحميل من الجوال</small></div></div>
<div class="r"${L.sent!=null?' style="grid-template-columns:1fr 1fr 1fr"':""}>${L.sent!=null?`<div><b>${n(L.sent)}</b><span>اتبعتلهم الرابط ✅</span></div>`:""}<div><b>${n(td)}</b><span>النهارده</span></div><div><b>${n(w)}</b><span>آخر 7 أيام</span></div></div>
${P?`<div class="r t4">${[["shown","الشاشة اتفتحت"],["wa","بعتوه واتساب"],["copy","نسخوا الرابط"],["any","حمّلوا على الجوال"]].map(([k,l])=>`<div><b>${n(P.all[k])}</b><span>${l}</span><small>${n(P.today[k])} النهارده · ${n(P.d7[k])} آخر 7 أيام</small></div>`).join("")}</div>`:""}
${list.length?`<details><summary>عرض الإيميلات (${n(list.length)})</summary><table>${list.slice(0,100).map(x=>`<tr><td>${esc(x.email)}</td><td>${esc(x.day)}</td><td>${src(x)}</td><td>${x.sent?"✅":"⏳"}</td></tr>`).join("")}</table><a class="csv" href="${csv}" download="mano-emails.csv">⬇ تنزيل القائمة (CSV)</a></details>`:""}<div class="fu" style="margin-top:12px;padding-top:12px;border-top:1px solid #ffffff14"><b style="font-size:.9rem;color:#7cf0b0">📨 إيميل تذكير «لسه ما جربتش MANO؟»</b><small style="display:block;opacity:.7;margin:4px 0 8px">اتبعت لـ ${n(L.fu||0)} · ألغوا الاشتراك ${n(L.unsub||0)} · بيتبعت مرة واحدة لكل إيميل</small><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="fuTest" type="email" placeholder="إيميلك للتجربة" dir="ltr" style="flex:1;min-width:180px;padding:7px 10px;border-radius:9px;border:1px solid #ffffff26;background:#0006;color:#fff"><button type="button" class="ghost" onclick="mnFollow(1)">ابعت تجربة</button><button type="button" class="ghost" style="border-color:#2fd08a;color:#7cf0b0" onclick="mnFollow(0)">ابعت للكل</button></div><small id="fuMsg" style="display:block;margin-top:6px;color:#7cf0b0"></small></div></div>`}
async function mnFollow(test){const m=$("fuMsg"),H={"Content-Type":"application/json"};if(TOKEN)H.Authorization="token "+TOKEN;
  if(test){const e=$("fuTest").value.trim();if(!e){m.textContent="اكتب إيميلك الأول";return}m.textContent="ببعت…";try{const r=await(await fetch("https://manostudio.stream/api/followup",{method:"POST",headers:H,body:JSON.stringify({test:e})})).json();m.textContent=r.ok?"✅ اتبعت — شوف صندوق الوارد (أو السبام)":"❌ ما اتبعتش";}catch(_){m.textContent="❌ ما اتبعتش"}return}
  if(!confirm("هبعت إيميل التذكير لكل اللي لسه ما وصلهمش. متأكد؟"))return;let tot=0;try{for(;;){m.textContent=`ببعت… ${tot}`;const r=await(await fetch("https://manostudio.stream/api/followup",{method:"POST",headers:H,body:JSON.stringify({all:true})})).json();if(!r.ok){m.textContent="❌ حصلت مشكلة";return}tot+=r.sent;if(!r.left||!(r.sent+r.failed))break}m.textContent=`✅ اتبعت لـ ${tot}`;mnStats()}catch(_){m.textContent="❌ حصلت مشكلة"}}
window.mnFollow=mnFollow;
function mnEdit(){const m=mnObj;if(!m){location.hash="#dl";return}
  const long=k=>/^(desc|tagline|cta_text|a)_/.test(k),ltr=k=>/_en$|url|^(mp4|webm|poster|image|version|whatsapp|file_size)$/.test(k);
  const fld=(k,v,path)=>{const lb=esc(MNL[k]||k),p=esc(path);
    if(typeof v=="boolean")return `<label class="sw" style="font-weight:700"><input type="checkbox" data-p="${p}" ${v?"checked":""}> ${lb}</label>`;
    if(Array.isArray(v)&&!v.some(x=>x&&typeof x=="object"))return `<label>${lb}<textarea data-p="${p}" data-t="lines" rows="${Math.max(3,v.length+1)}" style="min-height:0"${ltr(k)?' dir="ltr"':""}>${esc(v.join("\n"))}</textarea></label>`;
    if(typeof v=="number")return `<label>${lb}<input data-p="${p}" data-t="num" dir="ltr" value="${esc(v)}"></label>`;
    return long(k)?`<label>${lb}<textarea data-p="${p}" rows="3" style="min-height:0"${ltr(k)?' dir="ltr"':""}>${esc(v)}</textarea></label>`:`<label>${lb}<input data-p="${p}" value="${esc(v)}"${ltr(k)?' dir="ltr"':""}></label>`};
  const pair=(ks,obj,pre)=>{let h="",i=0;while(i<ks.length){const a=ks[i],b=ks[i+1];
    if(b&&a.endsWith("_ar")&&b==a.slice(0,-3)+"_en"&&!(Array.isArray(obj[a])&&obj[a].some(x=>x&&typeof x=="object"))){h+=`<div class="two">${fld(a,obj[a]??"",pre+a)}${fld(b,obj[b]??"",pre+b)}</div>`;i+=2}
    else{h+=fld(a,obj[a]??"",pre+a);i++}}return h};
  const list=k=>{const arr=m[k]||[],keys=[...new Set([].concat(...arr.map(o=>Object.keys(o)),Object.keys(MNTPL[k]||{})))];
    return `<div class="rows">${arr.map((o,i)=>`<div class="mnitem"><div class="mnbar"><b>${i+1}</b><span style="flex:1"></span><button class="xs" data-mv="${k}:${i}:-1" title="فوق">↑</button><button class="xs" data-mv="${k}:${i}:1" title="تحت">↓</button><button class="x" data-rm="${k}:${i}" title="حذف">✕</button></div>${pair(keys,o,k+"."+i+".")}</div>`).join("")}</div><button class="ghost" data-add="${k}">+ إضافة</button>`};
  const used=new Set([].concat(...MNG.map(g=>g[1])));const other=Object.keys(m).filter(k=>!used.has(k)&&k!="cms_url");
  const groups=MNG.concat(other.length?[["أخرى",other]]:[]);
  app.innerHTML=`<style>/* MANO page wears the MANO site palette: wine black, rose glow, gold */
.mnx{--w0:#090406;--w1:#1a0a10;--w2:#2a0f1a;--rose:#e5577e;--gold:#e8b43b;--gold-l:#ffd45b;--txt:#f6ecd2;margin:-6px -10px 0;padding:6px 10px 10px;border-radius:22px;
 background:radial-gradient(900px 380px at 90% -10%,#5a1a2f66,transparent 60%),radial-gradient(700px 300px at 0% 100%,#e8b43b14,transparent 60%),var(--w0)}
.mnx .head h2{color:var(--gold-l)}.mnx .ghost{border-color:#e8b43b66;color:var(--gold-l)}
.mnx #mnStats{border-color:#e5577e44!important;background:linear-gradient(160deg,#21101a,#0d0608)!important;box-shadow:0 20px 50px #0008,inset 0 1px #ffffff10}
.mnx .mx-hero{border-color:#e5577e55;background:radial-gradient(420px 150px at 90% 0,#e5577e2e,transparent 70%),linear-gradient(135deg,#24101a,#0e0709)}
.mnx .mx-k{background:linear-gradient(180deg,#2a0f1a99,#14080c);border-color:#e5577e2a}.mnx .mx-k:hover{border-color:#ffd45b88}
.mnx .mx-chart{background:#0e0609;border-color:#e5577e22}.mnx .mx-bars i{background:linear-gradient(#ffd45b,#e5577e);box-shadow:0 0 16px #e5577e44}
.mnx details.mng{border-color:#e5577e2a;background:linear-gradient(180deg,#1a0a1066,#0d060899)}.mnx details.mng summary{color:var(--gold-l)}
.mnx-acts{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px}@media(max-width:700px){.mnx-acts{grid-template-columns:1fr}}
.mnx-act{position:relative;display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:18px;text-decoration:none;color:var(--txt);overflow:hidden;
 border:1px solid #e5577e3a;background:linear-gradient(150deg,#2a0f1a,#12070b);box-shadow:0 12px 30px #0008,inset 0 1px #ffffff12;transition:transform .25s cubic-bezier(.2,.8,.2,1),border-color .25s,box-shadow .25s}
.mnx-act:hover{transform:translateY(-3px);border-color:#ffd45b99;box-shadow:0 18px 40px #000a,0 0 30px #e5577e33}
.mnx-act:after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,#ffffff1c 50%,transparent 65%);transform:translateX(-120%);transition:transform .7s}
.mnx-act:hover:after{transform:translateX(120%)}
.mnx-act .ic{width:46px;height:46px;border-radius:14px;flex:none;display:grid;place-items:center;font-size:20px;background:linear-gradient(#ffe28a,#e8b43b);color:#1a0a04;box-shadow:0 6px 18px #e8b43b44}
.mnx-act.rose .ic{background:linear-gradient(#ff8fae,#e5577e);box-shadow:0 6px 18px #e5577e55;color:#fff}
.mnx-act b{display:block;font-size:1rem;color:var(--gold-l)}.mnx-act.rose b{color:#ffb3c6}.mnx-act small{display:block;opacity:.7;font-size:.8rem;margin-top:2px}
.mnx-act .go{margin-inline-start:auto;font-size:18px;opacity:.6;transition:.25s}.mnx-act:hover .go{opacity:1;transform:translateX(-4px)}
.mnx-act .review-dot{position:absolute;top:10px;inset-inline-start:10px}</style><div class="mnx"><div class="head"><a class="ghost" href="#dl">→ الداونلود</a><h2>MANO</h2><a class="ghost" href="https://manostudio.stream" target="_blank" rel="noopener">فتح موقع MANO ↗</a></div>
  <p class="hint">كل بيانات صفحة MANO. أي تعديل هنا + نشر = يظهر في موقع MANO خلال دقيقة (الصفحة بتقرا البيانات من موقعك).</p>
  <div id="mnStats" style="margin:14px 0 18px;padding:16px 18px;border:1px solid #c9a23a55;border-radius:14px;background:linear-gradient(160deg,#1c1a14,#121212)"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px"><b style="color:#e8b43b">📊 إحصائيات MANO</b><button type="button" class="ghost" id="mnStatsGo" style="padding:4px 14px">تحديث ↻</button></div><div id="mnStatsBody" style="opacity:.7">جاري التحميل…</div></div><div id="mnNews" style="margin:0 0 18px;padding:16px 18px;border:1px solid #e8b43b55;border-radius:14px;background:linear-gradient(160deg,#1c1a14,#121212)"><b style="color:#e8b43b">📣 ابعت تحديث لمستخدمين MANO</b><small id="nwCount" style="display:block;opacity:.7;margin:4px 0 10px">بيوصل لكل اللي سجّلوا في MANO بإيميلهم + اللي طلبوا رابط التحميل</small><input id="nwSub" placeholder="عنوان الإيميل — مثلًا: ميزة جديدة في MANO 🎉" style="width:100%;box-sizing:border-box;margin-bottom:8px;padding:9px 11px;border-radius:9px;border:1px solid #ffffff26;background:#0006;color:#fff"><textarea id="nwBody" rows="6" placeholder="اكتب الرسالة. سطر فاضي = فقرة جديدة. لو حطيت رابط لوحده في سطر هيبقى زرار «جربها دلوقتي»." style="width:100%;box-sizing:border-box;padding:9px 11px;border-radius:9px;border:1px solid #ffffff26;background:#0006;color:#fff;font:inherit;line-height:1.7"></textarea><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><input id="nwTest" type="email" placeholder="إيميلك للتجربة" dir="ltr" style="flex:1;min-width:180px;padding:7px 10px;border-radius:9px;border:1px solid #ffffff26;background:#0006;color:#fff"><button type="button" class="ghost" onclick="mnNews(1)">ابعت تجربة</button><button type="button" class="ghost" style="border-color:#e8b43b;color:#ffd45b" onclick="mnNews(0)">ابعت للكل</button></div><small id="nwMsg" style="display:block;margin-top:6px;color:#ffd45b"></small></div>
  <div class="form"><div class="fl">طلبات المبدعين <small style="opacity:.6;font-weight:400">طلبات الاستخدام المجاني من المبدعين.</small><div class="mnx-acts"><a class="mnx-act rose" href="#promo"><span class="ic">🎬</span><span><b>مراجعة الفيديوهات</b><small>طلبات «اعمل فيديو وخذ MANO مجانًا»</small></span><span class="go">←</span><span class="review-dot" id="promoBadge" hidden></span></a></div></div>
  ${groups.map(([t,ks])=>`<details class="mng" open><summary>${esc(t)}</summary><div class="form">${ks.some(k=>Array.isArray(m[k])&&m[k].some(x=>x&&typeof x=="object")||MNTPL[k])?ks.map(list).join(""):pair(ks.filter(k=>k in m||!["videos","portfolio_url"].includes(k)),m,"")}</div></details>`).join("")}</div></div>`;
  refreshReviewBadges();const open=[...app.querySelectorAll("details.mng")].map(d=>d.open);mnStats();$("mnStatsGo").onclick=mnStats;
  const setp=(path,val)=>{const ps=path.split(".");let o=m;for(let i=0;i<ps.length-1;i++)o=o[ps[i]];o[ps[ps.length-1]]=val;touch()};
  app.oninput=app.onchange=e=>{const el=e.target,p=el.dataset.p;if(!p)return;
    setp(p,el.type=="checkbox"?el.checked:el.dataset.t=="lines"?el.value.split("\n").map(x=>x.trim()).filter(Boolean):el.dataset.t=="num"?(+el.value||0):el.value)};
  const redraw=()=>{const op=[...app.querySelectorAll("details.mng")].map(d=>d.open),y=scrollY;mnEdit();app.querySelectorAll("details.mng").forEach((d,i)=>d.open=op[i]);scrollTo(0,y)};
  app.onclick=e=>{const a=e.target.closest("[data-add]"),r=e.target.closest("[data-rm]"),v=e.target.closest("[data-mv]");
    if(a){const k=a.dataset.add;m[k]=m[k]||[];m[k].push(JSON.parse(JSON.stringify(MNTPL[k]||{})));touch();redraw()}
    else if(r){const [k,i]=r.dataset.rm.split(":");if(!confirm("تحذف العنصر ده؟"))return;m[k].splice(+i,1);touch();redraw()}
    else if(v){const [k,i,d]=v.dataset.mv.split(":"),a_=m[k],j=+i+ +d;if(j<0||j>=a_.length)return;[a_[+i],a_[j]]=[a_[j],a_[+i]];touch();redraw()}}}
// إحصائيات O Caption: من موقعها نفسه (/api/caption?e=stats، للمالك بس) — زوار، تحميلات، فتح الأداة، الإعلانات
async function ocStats(){const box=$("ocStatsBody");if(!box)return;box.style.opacity=".7";box.textContent="جاري التحميل…";
  const H=TOKEN?{Authorization:"token "+TOKEN}:{},n=v=>Number(v||0).toLocaleString("ar-EG"),site=((ocObj&&ocObj.site_url)||"https://o-caption.pages.dev").replace(/\/$/,"");
  const ic={dl:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',app:'<rect x="3" y="4" width="18" height="14" rx="3"/><path d="M8 21h8M12 18v3"/>',ad:'<path d="M3 11v2a2 2 0 0 0 2 2h2l5 4V5L7 9H5a2 2 0 0 0-2 2z"/><path d="M16 9a4 4 0 0 1 0 6"/>',
    day:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    wk:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',mo:'<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',all:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>'};
  const svg=k=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic[k]}</svg>`;
  const css=`<style>.ox{display:grid;gap:12px}.ox-top{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}@media(max-width:860px){.ox-top{grid-template-columns:1fr}}
.ox-ed{position:relative;padding:16px;border-radius:16px;overflow:hidden;border:1px solid #ffffff14;transition:.2s;
  background:radial-gradient(120% 90% at 100% 0,color-mix(in srgb,var(--c) 18%,transparent),transparent 60%),linear-gradient(180deg,#1a1436cc,#0f0b20)}
.ox-ed:hover{border-color:var(--c);transform:translateY(-2px)}.ox-h{display:flex;align-items:center;gap:8px;font-size:.85rem;font-weight:700;color:#e6defc}
.ox-h i{width:10px;height:10px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c)}.ox-big{font-size:2.3rem;line-height:1.1;font-weight:800;margin:10px 0 2px;color:#fff}
.ox-sub{opacity:.65;font-size:.8rem}.ox-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.ox-pair div{padding:10px 12px;border-radius:12px;background:#ffffff08;border:1px solid #ffffff12}
.ox-pair b{display:block;font-size:1.25rem;color:var(--c);font-weight:800}.ox-pair small{opacity:.6;font-size:.75rem}
.ox-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}@media(max-width:760px){.ox-grid{grid-template-columns:1fr 1fr}}
.ox-k{padding:14px;border-radius:14px;background:linear-gradient(180deg,#ffffff0a,#ffffff03);border:1px solid #a993ff2e;transition:.2s}.ox-k:hover{border-color:#a993ff88;transform:translateY(-2px)}
.ox-ic{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;color:#c9b8ff;background:#7a5cff22}.ox-k b{display:block;font-size:1.6rem;color:#c9b8ff;margin:10px 0 2px;font-weight:800}
.ox-k small{opacity:.6;font-size:.8rem}.ox-k span{font-size:.82rem;opacity:.85}
.ox-chart{padding:14px 16px 10px;border-radius:14px;background:#0b0818;border:1px solid #ffffff12}.ox-chart h4{margin:0 0 10px;font-size:.85rem;opacity:.75;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px}
.ox-leg{display:flex;gap:12px;font-weight:400}.ox-leg i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-inline-end:5px;vertical-align:middle}
.ox-bars{display:flex;align-items:flex-end;gap:6px;height:130px}.ox-bars div{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}
.ox-col{display:flex;gap:2px;align-items:flex-end;width:100%;justify-content:center}.ox-col i{flex:1;max-width:10px;border-radius:4px 4px 1px 1px;transform-origin:bottom;animation:oxUp .8s cubic-bezier(.2,.8,.2,1) both}
.ox-bars em{font-style:normal;font-size:.68rem;opacity:.55}@keyframes oxUp{from{transform:scaleY(0)}}</style>`;
  try{const r=await fetch(site+"/api/caption?e=stats",{headers:H,cache:"no-store"});const d=await r.json();if(!r.ok)throw d.error||r.status;
    const A={view:0,click:0};(d.ads||[]).forEach(x=>{A[x.kind]=(A[x.kind]||0)+x.n});
    const ed=(c,t,big,bs,a,al,b,bl)=>`<div class="ox-ed" style="--c:${c}"><div class="ox-h"><i></i>${t}</div><div class="ox-big">${big}</div><div class="ox-sub">${bs}</div>
      <div class="ox-pair"><div><b>${a}</b><small>${al}</small></div><div><b>${b}</b><small>${bl}</small></div></div></div>`;
    const top=`<div class="ox-top">${ed("#ffb02e","التحميلات",n(d.all.downloads),"إجمالي التحميلات",n(d.today.downloads),"النهارده",n(d.d7.downloads),"آخر 7 أيام")}
      ${ed("#2fd08a","فتح الأداة",n(d.all.users),"أجهزة فتحت O Caption",n(d.today.users),"النهارده",n(d.d7.users),"آخر 7 أيام")}
      ${ed("#a993ff","الإعلانات (30 يوم)",n(A.view),"مشاهدات بنرات الرعاة",n(A.click),"ضغطات",A.view?(100*A.click/A.view).toFixed(1)+"%":"–","نسبة الضغط")}</div>`;
    const k=(ico,t,v,sub)=>`<div class="ox-k"><span class="ox-ic">${svg(ico)}</span><b>${v}</b><span>${t}</span><br><small>${sub||""}</small></div>`;
    const grid=`<div class="ox-grid">${k("day","زوار اليوم",n(d.today.visitors),n(d.today.views)+" مشاهدة")}${k("wk","آخر 7 أيام",n(d.d7.visitors),n(d.d7.views)+" مشاهدة")}${k("mo","آخر 30 يوم",n(d.d30.visitors),n(d.d30.views)+" مشاهدة")}${k("all","من البداية",n(d.all.visitors),n(d.all.opens)+" مرة فتح للأداة")}</div>`;
    const days=d.daily||[],mx=Math.max(1,...days.map(x=>Math.max(x.visitors,x.downloads,x.users)));
    const bar=(v,c,i)=>`<i style="height:${Math.max(3,Math.round(v/mx*100))}px;background:${c};animation-delay:${i*40}ms"></i>`;
    const chart=days.length?`<div class="ox-chart"><h4><span>كل يوم (آخر ${n(days.length)} يوم)</span><span class="ox-leg"><span><i style="background:#a993ff"></i>زوار</span><span><i style="background:#ffb02e"></i>تحميلات</span><span><i style="background:#2fd08a"></i>فتح الأداة</span></span></h4>
      <div class="ox-bars">${days.map((x,i)=>`<div title="${esc(x.day)} · ${x.visitors} زائر · ${x.downloads} تحميل · ${x.users} فتح"><span class="ox-col">${bar(x.visitors,"#a993ff",i)}${bar(x.downloads,"#ffb02e",i)}${bar(x.users,"#2fd08a",i)}</span><em>${esc(String(x.day).slice(5))}</em></div>`).join("")}</div></div>`:"";
    box.style.opacity="1";box.innerHTML=css+`<div class="ox">${top}${grid}${chart}</div>`}
  catch(e){box.style.opacity="1";box.innerHTML=`<small style="display:block;color:#e0806a">الإحصائيات مش متاحة الحين${e===403||e=="forbidden"?" (الحساب مش حساب المالك)":""}.</small>`}}

// O Caption: its own site (o-caption.pages.dev), shown next to MANO in the Download menu
function ocEdit(){const o=ocObj;if(!o){location.hash="#dl";return}const site=o.site_url||"https://o-caption.pages.dev";
  app.innerHTML=`<div class="head"><a class="ghost" href="#dl">→ الداونلود</a><h2>O Caption</h2><a class="ghost" href="${esc(site)}" target="_blank" rel="noopener">فتح موقع O Caption ↗</a></div>
  <p class="hint">أداة الكابشن المجانية. أي تعديل هنا + نشر = يظهر في قائمة Download خلال دقيقة.</p>
  <div id="ocStats" style="margin:14px 0 18px;padding:16px 18px;border:1px solid #a993ff55;border-radius:14px;background:linear-gradient(160deg,#17122e,#0e0b1c)"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px"><b style="color:#c9b8ff">📊 إحصائيات O Caption</b><button type="button" class="ghost" id="ocStatsGo" style="padding:4px 14px">تحديث ↻</button></div><div id="ocStatsBody" style="opacity:.7">جاري التحميل…</div></div>
  <div class="mnx"><div class="mnitem" style="padding:16px">
    <label class="sw" style="font-weight:700"><input type="checkbox" id="ocShow" ${o.show!==false?"checked":""}> ظاهر في قائمة Download</label>
    <div class="two"><label>الاسم في القائمة (عربي)<input id="ocAr" value="${esc(o.menu_ar||"")}"></label><label>الاسم في القائمة (English)<input id="ocEn" dir="ltr" value="${esc(o.menu_en||"")}"></label></div>
    <label>رابط موقع O Caption<input id="ocUrl" dir="ltr" value="${esc(site)}"></label>
    <p class="hint" style="margin-top:12px">📊 الإحصائيات (زوار، تحميلات، فتح الأداة، الإعلانات): <a href="${esc(site.replace(/\/$/,""))}/stats" target="_blank" rel="noopener">${esc(site.replace(/^https?:\/\//,"").replace(/\/$/,""))}/stats ↗</a></p>
  </div></div>`;
  const up=()=>{o.show=$("ocShow").checked;o.menu_ar=$("ocAr").value.trim();o.menu_en=$("ocEn").value.trim();o.site_url=$("ocUrl").value.trim()||"https://o-caption.pages.dev";touch()};
  ["ocShow","ocAr","ocEn","ocUrl"].forEach(id=>{$(id).oninput=up;$(id).onchange=up})
  $("ocStatsGo").onclick=ocStats;ocStats()}
// حروف: أدوات النص العربي (horoof.manostudio.stream) — بطاقة جنب MANO و O Caption، وإحصائياتها من موقعها (/api/horoof?e=stats، للمالك بس)
async function hfStats(){const box=$("hfStatsBody");if(!box)return;box.style.opacity=".7";box.textContent="جاري التحميل…";
  const H=TOKEN?{Authorization:"token "+TOKEN}:{},n=v=>Number(v||0).toLocaleString("ar-EG"),site=((hfObj&&hfObj.site_url)||"https://horoof.manostudio.stream").replace(/\/$/,"");
  const css=`<style>.hx{display:grid;gap:12px}.hx-top{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}@media(max-width:760px){.hx-top{grid-template-columns:1fr 1fr}}
.hx-k{padding:14px;border-radius:14px;background:linear-gradient(180deg,#ffffff0a,#ffffff03);border:1px solid #ffb02e33}.hx-k b{display:block;font-size:1.6rem;color:#ffd27a;margin:4px 0 2px;font-weight:800}
.hx-k span{font-size:.82rem;opacity:.85}.hx-k small{display:block;opacity:.6;font-size:.78rem}
.hx-t{width:100%;border-collapse:collapse;font-size:.88rem}.hx-t td,.hx-t th{padding:7px 8px;border-bottom:1px solid #ffffff12;text-align:start}.hx-t th{opacity:.65;font-weight:600}
.hx-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:760px){.hx-two{grid-template-columns:1fr}}
.hx-box{padding:12px 14px;border-radius:14px;background:#0b0818;border:1px solid #ffffff12}.hx-box h4{margin:0 0 6px;font-size:.85rem;opacity:.75}
.hx-bars{display:flex;align-items:flex-end;gap:6px;height:120px}.hx-bars div{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}
.hx-col{display:flex;gap:2px;align-items:flex-end;width:100%;justify-content:center}.hx-col i{flex:1;max-width:10px;border-radius:4px 4px 1px 1px}.hx-bars em{font-style:normal;font-size:.68rem;opacity:.55}</style>`;
  try{const r=await fetch(site+"/api/horoof?e=stats",{headers:H,cache:"no-store"});const d=await r.json();if(!r.ok)throw d.error||r.status;
    const k=(t,v,sub)=>`<div class="hx-k"><span>${t}</span><b>${v}</b><small>${sub||""}</small></div>`;
    const top=`<div class="hx-top">${k("زوار اليوم",n(d.today.visitors),n(d.today.uses)+" استخدام")}${k("آخر 7 أيام",n(d.d7.visitors),n(d.d7.uses)+" استخدام")}${k("آخر 30 يوم",n(d.d30.visitors),n(d.d30.uses)+" استخدام")}${k("من البداية",n(d.all.visitors),n(d.all.uses)+" استخدام")}</div>`;
    const TN={fix:"تصليح العربي",zakhrafa:"زخرفة",fonts:"خطوط عربية",finder:"تعرّف على الخط"},PN={home:"الرئيسية",fix:"تصليح العربي",zakhrafa:"زخرفة",fonts:"خطوط عربية",finder:"تعرّف على الخط",about:"من نحن",privacy:"الخصوصية"};
    const f=(l,key,v)=>(l||[]).find(x=>x[key]==v)||{};
    const tools=`<div class="hx-box"><h4>الأدوات (آخر 30 يوم)</h4><table class="hx-t"><tr><th>الأداة</th><th>استخدام</th></tr>${Object.keys(TN).map(t=>`<tr><td>${TN[t]}</td><td>${n(f(d.d30.tools,"tool",t).n)}</td></tr>`).join("")}</table></div>`;
    const pages=`<div class="hx-box"><h4>الصفحات (آخر 30 يوم)</h4><table class="hx-t"><tr><th>الصفحة</th><th>زوار</th><th>مشاهدات</th></tr>${Object.keys(PN).map(p=>{const x=f(d.d30.pages,"page",p);return `<tr><td>${PN[p]}</td><td>${n(x.visitors)}</td><td>${n(x.views)}</td></tr>`}).join("")}</table></div>`;
    const days=d.daily||[],mx=Math.max(1,...days.map(x=>Math.max(x.visitors,x.uses)));
    const bar=(v,c)=>`<i style="height:${Math.max(3,Math.round(v/mx*100))}px;background:${c}"></i>`;
    const chart=days.length?`<div class="hx-box"><h4>كل يوم: <span style="color:#a993ff">زوار</span> · <span style="color:#ffb02e">استخدام</span></h4><div class="hx-bars">${days.map(x=>`<div title="${esc(x.day)} · ${x.visitors} زائر · ${x.uses} استخدام"><span class="hx-col">${bar(x.visitors,"#a993ff")}${bar(x.uses,"#ffb02e")}</span><em>${esc(String(x.day).slice(5))}</em></div>`).join("")}</div></div>`:"";
    box.style.opacity="1";box.innerHTML=css+`<div class="hx">${top}<div class="hx-two">${tools}${pages}</div>${chart}</div>`}
  catch(e){box.style.opacity="1";box.innerHTML=`<small style="display:block;color:#e0806a">الإحصائيات مش متاحة الحين${e===403||e=="forbidden"?" (الحساب مش حساب المالك)":""}.</small>`}}
function hfEdit(){const o=hfObj;if(!o){location.hash="#dl";return}const site=o.site_url||"https://horoof.manostudio.stream";
  app.innerHTML=`<div class="head"><a class="ghost" href="#dl">→ الداونلود</a><h2>حروف</h2><a class="ghost" href="${esc(site)}" target="_blank" rel="noopener">فتح موقع حروف ↗</a></div>
  <p class="hint">موقع أدوات النص العربي المجانية. أي تعديل هنا + نشر = يظهر في قائمة Download خلال دقيقة.</p>
  <div style="margin:14px 0 18px;padding:16px 18px;border:1px solid #ffb02e55;border-radius:14px;background:linear-gradient(160deg,#1e1608,#0e0b1c)"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px"><b style="color:#ffd27a">📊 إحصائيات حروف</b><button type="button" class="ghost" id="hfStatsGo" style="padding:4px 14px">تحديث ↻</button></div><div id="hfStatsBody" style="opacity:.7">جاري التحميل…</div></div>
  <div class="mnx"><div class="mnitem" style="padding:16px">
    <label class="sw" style="font-weight:700"><input type="checkbox" id="hfShow" ${o.show!==false?"checked":""}> ظاهر في قائمة Download</label>
    <div class="two"><label>الاسم في القائمة (عربي)<input id="hfAr" value="${esc(o.menu_ar||"")}"></label><label>الاسم في القائمة (English)<input id="hfEn" dir="ltr" value="${esc(o.menu_en||"")}"></label></div>
    <label>رابط موقع حروف<input id="hfUrl" dir="ltr" value="${esc(site)}"></label>
  </div></div>`;
  const up=()=>{o.show=$("hfShow").checked;o.menu_ar=$("hfAr").value.trim();o.menu_en=$("hfEn").value.trim();o.site_url=$("hfUrl").value.trim()||"https://horoof.manostudio.stream";touch()};
  ["hfShow","hfAr","hfEn","hfUrl"].forEach(id=>{$(id).oninput=up;$(id).onchange=up})
  $("hfStatsGo").onclick=hfStats;hfStats()}
// Replaro: رد تلقائي على تعليقات إنستقرام — بطاقة جنب MANO و O Caption و حروف، وإحصائياتها من موقعها (/api/stats، للمالك بس)
async function rpStats(){const box=$("rpStatsBody");if(!box)return;box.style.opacity=".7";box.textContent="جاري التحميل…";
  const H=TOKEN?{Authorization:"token "+TOKEN}:{},n=v=>Number(v||0).toLocaleString("ar-EG"),site=((rpObj&&rpObj.site_url)||"https://replaro.manostudio.stream").replace(/\/$/,"");
  const css=`<style>.hx{display:grid;gap:12px}.hx-top{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}@media(max-width:760px){.hx-top{grid-template-columns:1fr 1fr}}
.hx-k{padding:14px;border-radius:14px;background:linear-gradient(180deg,#ffffff0a,#ffffff03);border:1px solid #ffb02e33}.hx-k b{display:block;font-size:1.6rem;color:#ffd27a;margin:4px 0 2px;font-weight:800}
.hx-k span{font-size:.82rem;opacity:.85}.hx-k small{display:block;opacity:.6;font-size:.78rem}
.hx-box{padding:12px 14px;border-radius:14px;background:#0b0818;border:1px solid #ffffff12}.hx-box h4{margin:0 0 6px;font-size:.85rem;opacity:.75}
.hx-bars{display:flex;align-items:flex-end;gap:6px;height:120px}.hx-bars div{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}
.hx-col{display:flex;gap:2px;align-items:flex-end;width:100%;justify-content:center}.hx-col i{flex:1;max-width:10px;border-radius:4px 4px 1px 1px}.hx-bars em{font-style:normal;font-size:.68rem;opacity:.55}</style>`;
  try{const r=await fetch(site+"/api/stats",{headers:H,cache:"no-store"});const d=await r.json();if(!r.ok)throw d.error||r.status;
    const k=(t,v,sub)=>`<div class="hx-k"><span>${t}</span><b>${v}</b><small>${sub||""}</small></div>`;
    const top=`<div class="hx-top">${k("المستخدمين",n(d.users),"+"+n(d.new_users_7d)+" آخر 7 أيام")}${k("مشتركين Pro",n(d.pro),"$"+n(d.mrr_usd)+" شهرياً")}${k("حسابات إنستقرام",n(d.ig_accounts),n(d.active_automations)+" أتمتة شغّالة من "+n(d.automations))}${k("رسائل اليوم",n(d.today.dms),n(d.today.comments)+" تعليق")}</div>`;
    const top2=`<div class="hx-top">${k("رسائل آخر 7 أيام",n(d.d7.dms),n(d.d7.comments)+" تعليق")}${k("رسائل آخر 30 يوم",n(d.d30.dms),n(d.d30.comments)+" تعليق")}</div>`;
    const days=d.daily||[],mx=Math.max(1,...days.map(x=>Math.max(x.comments,x.dms)));
    const bar=(v,c)=>`<i style="height:${Math.max(3,Math.round(v/mx*100))}px;background:${c}"></i>`;
    const chart=days.length?`<div class="hx-box"><h4>كل يوم: <span style="color:#a993ff">تعليقات</span> · <span style="color:#ffb02e">رسائل</span></h4><div class="hx-bars">${days.map(x=>`<div title="${esc(x.day)} · ${x.comments} تعليق · ${x.dms} رسالة"><span class="hx-col">${bar(x.comments,"#a993ff")}${bar(x.dms,"#ffb02e")}</span><em>${esc(String(x.day).slice(5))}</em></div>`).join("")}</div></div>`:"";
    box.style.opacity="1";box.innerHTML=css+`<div class="hx">${top}${top2}${chart}</div>`}
  catch(e){box.style.opacity="1";box.innerHTML=`<small style="display:block;color:#e0806a">الإحصائيات مش متاحة الحين${e===403||e=="forbidden"?" (الحساب مش حساب المالك)":" — الموقع لسه مش منشور أو مش واصل"}.</small>`}}
function rpEdit(){const o=rpObj;if(!o){location.hash="#dl";return}const site=o.site_url||"https://replaro.manostudio.stream";
  app.innerHTML=`<div class="head"><a class="ghost" href="#dl">→ الداونلود</a><h2>${esc(o.menu_ar||"Replaro")}</h2><a class="ghost" href="${esc(site)}" target="_blank" rel="noopener">فتح الموقع ↗</a></div>
  <p class="hint">موقع الرد التلقائي على تعليقات إنستقرام. أي تعديل هنا + نشر = يظهر في قائمة Download خلال دقيقة.</p>
  <div style="margin:14px 0 18px;padding:16px 18px;border:1px solid #ffb02e55;border-radius:14px;background:linear-gradient(160deg,#1e1608,#0e0b1c)"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px"><b style="color:#ffd27a">📊 إحصائيات ${esc(o.menu_ar||"Replaro")}</b><button type="button" class="ghost" id="rpStatsGo" style="padding:4px 14px">تحديث ↻</button></div><div id="rpStatsBody" style="opacity:.7">جاري التحميل…</div></div>
  <div class="mnx"><div class="mnitem" style="padding:16px">
    <label class="sw" style="font-weight:700"><input type="checkbox" id="rpShow" ${o.show!==false?"checked":""}> ظاهر في قائمة Download</label>
    <div class="two"><label>الاسم في القائمة (عربي)<input id="rpAr" value="${esc(o.menu_ar||"")}"></label><label>الاسم في القائمة (English)<input id="rpEn" dir="ltr" value="${esc(o.menu_en||"")}"></label></div>
    <label>رابط الموقع<input id="rpUrl" dir="ltr" value="${esc(site)}"></label>
  </div></div>`;
  const up=()=>{o.show=$("rpShow").checked;o.menu_ar=$("rpAr").value.trim();o.menu_en=$("rpEn").value.trim();o.site_url=$("rpUrl").value.trim()||"https://replaro.manostudio.stream";touch()};
  ["rpShow","rpAr","rpEn","rpUrl"].forEach(id=>{$(id).oninput=up;$(id).onchange=up})
  $("rpStatsGo").onclick=rpStats;rpStats()}
// تحويل: أدوات تحويل الصور وPDF — بطاقة جنب MANO و O Caption و حروف و Replaro، وإحصائياتها من موقعها (/api/use?e=stats، للمالك بس)
async function twStats(){const box=$("twStatsBody");if(!box)return;box.style.opacity=".7";box.textContent="جاري التحميل…";
  const H=TOKEN?{Authorization:"token "+TOKEN}:{},n=v=>Number(v||0).toLocaleString("ar-EG"),site=((twObj&&twObj.site_url)||"https://tahweel.manostudio.stream").replace(/\/$/,"");
  const css=`<style>.hx{display:grid;gap:12px}.hx-top{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}@media(max-width:760px){.hx-top{grid-template-columns:1fr 1fr}}
.hx-k{padding:14px;border-radius:14px;background:linear-gradient(180deg,#ffffff0a,#ffffff03);border:1px solid #ffb02e33}.hx-k b{display:block;font-size:1.6rem;color:#ffd27a;margin:4px 0 2px;font-weight:800}
.hx-k span{font-size:.82rem;opacity:.85}.hx-k small{display:block;opacity:.6;font-size:.78rem}
.hx-t{width:100%;border-collapse:collapse;font-size:.88rem}.hx-t td,.hx-t th{padding:7px 8px;border-bottom:1px solid #ffffff12;text-align:start}.hx-t th{opacity:.65;font-weight:600}
.hx-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:760px){.hx-two{grid-template-columns:1fr}}
.hx-box{padding:12px 14px;border-radius:14px;background:#0b0818;border:1px solid #ffffff12}.hx-box h4{margin:0 0 6px;font-size:.85rem;opacity:.75}
.hx-bars{display:flex;align-items:flex-end;gap:6px;height:120px}.hx-bars div{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}
.hx-col{display:flex;gap:2px;align-items:flex-end;width:100%;justify-content:center}.hx-col i{flex:1;max-width:10px;border-radius:4px 4px 1px 1px}.hx-bars em{font-style:normal;font-size:.68rem;opacity:.55}</style>`;
  try{const r=await fetch(site+"/api/use?e=stats",{headers:H,cache:"no-store"});const d=await r.json();if(!r.ok)throw d.error||r.status;
    const k=(t,x)=>`<div class="hx-k"><span>${t}</span><b>${n(x.visitors||x.views)}</b><small>${n(x.views)} مشاهدة · ${n(x.uses)} تحويل · ${n((x.downloads||{}).total)} تحميل برنامج</small></div>`;
    const top=`<div class="hx-top">${k("زوار اليوم",d.today)}${k("آخر 7 أيام",d.d7)}${k("آخر 30 يوم",d.d30)}${k("من البداية",d.all)}</div>`;
    const dl=(x,key)=>(x&&x.downloads||{})[key]||0,dk=(t,key)=>`<div class="hx-k" style="border-color:#2fd08a40"><span>${t}</span><b style="color:#7fe8b5">${n(dl(d.all,key))}</b><small>اليوم ${n(dl(d.today,key))} · 7 أيام ${n(dl(d.d7,key))} · 30 يوم ${n(dl(d.d30,key))}</small></div>`;
    const dls=`<div class="hx-box"><h4>⬇️ تحميلات البرنامج (من البداية)</h4><div class="hx-top">${dk("المجموع","total")}${dk("ويندوز","windows")}${dk("ماك","mac")}${dk("أندرويد","android")}</div></div>`;
    const PN={"/":"الرئيسية","/about/":"من نحن","/privacy/":"الخصوصية","/image-converter/":"محوّل الصور","/compress-image/":"ضغط الصور","/resize-image/":"تغيير حجم الصور","/jpg-to-pdf/":"صور إلى PDF","/merge-pdf/":"دمج PDF","/split-pdf/":"تقسيم PDF","/pdf-to-jpg/":"PDF إلى JPG","/pdf-to-png/":"PDF إلى PNG"};
    const nm=p=>PN[p]||String(p).replace(/^\/|\/$/g,"").replace(/-to-/," ← ").toUpperCase();
    const rows=(d.d30.pages||[]).filter(x=>x.views||x.uses).slice(0,12);
    const tools=`<div class="hx-box"><h4>الأدوات الأكثر استخداماً (آخر 30 يوم)</h4><table class="hx-t"><tr><th>الأداة</th><th>تحويل</th></tr>${rows.filter(x=>x.uses).sort((a,b)=>b.uses-a.uses).map(x=>`<tr><td>${esc(nm(x.page))}</td><td>${n(x.uses)}</td></tr>`).join("")||"<tr><td colspan=2 style='opacity:.6'>لسه ما في استخدام</td></tr>"}</table></div>`;
    const pages=`<div class="hx-box"><h4>الصفحات (آخر 30 يوم)</h4><table class="hx-t"><tr><th>الصفحة</th><th>مشاهدات</th></tr>${rows.map(x=>`<tr><td>${esc(nm(x.page))}</td><td>${n(x.views)}</td></tr>`).join("")||"<tr><td colspan=2 style='opacity:.6'>لسه ما في زيارات</td></tr>"}</table></div>`;
    const days=d.daily||[],mx=Math.max(1,...days.map(x=>Math.max(x.visitors||x.views,x.uses,x.downloads||0)));
    const bar=(v,c)=>`<i style="height:${Math.max(3,Math.round(v/mx*100))}px;background:${c}"></i>`;
    const chart=days.length?`<div class="hx-box"><h4>كل يوم: <span style="color:#a993ff">زوار</span> · <span style="color:#ffb02e">تحويل</span> · <span style="color:#2fd08a">تحميل برنامج</span></h4><div class="hx-bars">${days.map(x=>`<div title="${esc(x.day)} · ${x.visitors||x.views} زائر · ${x.uses} تحويل · ${x.downloads||0} تحميل"><span class="hx-col">${bar(x.visitors||x.views,"#a993ff")}${bar(x.uses,"#ffb02e")}${bar(x.downloads||0,"#2fd08a")}</span><em>${esc(String(x.day).slice(5))}</em></div>`).join("")}</div></div>`:"";
    box.style.opacity="1";box.innerHTML=css+`<div class="hx">${top}${dls}<div class="hx-two">${tools}${pages}</div>${chart}</div>`}
  catch(e){box.style.opacity="1";box.innerHTML=`<small style="display:block;color:#e0806a">الإحصائيات مش متاحة الحين${e===403||e=="forbidden"?" (الحساب مش حساب المالك)":""}.</small>`}}
function twEdit(){const o=twObj;if(!o){location.hash="#dl";return}const site=o.site_url||"https://tahweel.manostudio.stream";
  app.innerHTML=`<div class="head"><a class="ghost" href="#dl">→ الداونلود</a><h2>${esc(o.menu_ar||"تحويل")}</h2><a class="ghost" href="${esc(site)}" target="_blank" rel="noopener">فتح الموقع ↗</a></div>
  <p class="hint">أدوات مجانية لتحويل الصور وPDF داخل المتصفح بدون رفع. أي تعديل هنا + نشر = يظهر في قائمة Download خلال دقيقة.</p>
  <div style="margin:14px 0 18px;padding:16px 18px;border:1px solid #ffb02e55;border-radius:14px;background:linear-gradient(160deg,#1e1608,#0e0b1c)"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px"><b style="color:#ffd27a">📊 إحصائيات تحويل</b><button type="button" class="ghost" id="twStatsGo" style="padding:4px 14px">تحديث ↻</button></div><div id="twStatsBody" style="opacity:.7">جاري التحميل…</div></div>
  <div class="mnx"><div class="mnitem" style="padding:16px">
    <label class="sw" style="font-weight:700"><input type="checkbox" id="twShow" ${o.show!==false?"checked":""}> ظاهر في قائمة Download</label>
    <div class="two"><label>الاسم في القائمة (عربي)<input id="twAr" value="${esc(o.menu_ar||"")}"></label><label>الاسم في القائمة (English)<input id="twEn" dir="ltr" value="${esc(o.menu_en||"")}"></label></div>
    <label>رابط الموقع<input id="twUrl" dir="ltr" value="${esc(site)}"></label>
  </div></div>`;
  const up=()=>{o.show=$("twShow").checked;o.menu_ar=$("twAr").value.trim();o.menu_en=$("twEn").value.trim();o.site_url=$("twUrl").value.trim()||"https://tahweel.manostudio.stream";touch()};
  ["twShow","twAr","twEn","twUrl"].forEach(id=>{$(id).oninput=up;$(id).onchange=up})
  $("twStatsGo").onclick=twStats;twStats()}
async function otStats(){const box=$("otStatsBody");if(!box)return;box.style.opacity=".7";box.textContent="جاري التحميل…";
  const H=TOKEN?{Authorization:"token "+TOKEN}:{},n=v=>Number(v||0).toLocaleString("ar-EG"),site=((otObj&&otObj.site_url)||"https://tools.manostudio.stream").replace(/\/$/,"");
  const css=`<style>.hx{display:grid;gap:12px}.hx-top{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}@media(max-width:760px){.hx-top{grid-template-columns:1fr 1fr}}
.hx-k{padding:14px;border-radius:14px;background:linear-gradient(180deg,#ffffff0a,#ffffff03);border:1px solid #ffb02e33}.hx-k b{display:block;font-size:1.6rem;color:#ffd27a;margin:4px 0 2px;font-weight:800}
.hx-k span{font-size:.82rem;opacity:.85}.hx-k small{display:block;opacity:.6;font-size:.78rem}
.hx-t{width:100%;border-collapse:collapse;font-size:.88rem}.hx-t td,.hx-t th{padding:7px 8px;border-bottom:1px solid #ffffff12;text-align:start}.hx-t th{opacity:.65;font-weight:600}
.hx-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:760px){.hx-two{grid-template-columns:1fr}}
.hx-box{padding:12px 14px;border-radius:14px;background:#0b0818;border:1px solid #ffffff12}.hx-box h4{margin:0 0 6px;font-size:.85rem;opacity:.75}
.hx-bars{display:flex;align-items:flex-end;gap:6px;height:120px}.hx-bars div{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}
.hx-col{display:flex;gap:2px;align-items:flex-end;width:100%;justify-content:center}.hx-col i{flex:1;max-width:10px;border-radius:4px 4px 1px 1px}.hx-bars em{font-style:normal;font-size:.68rem;opacity:.55}</style>`;
  try{const r=await fetch(site+"/api/use?e=stats",{headers:H,cache:"no-store"});const d=await r.json();if(!r.ok)throw d.error||r.status;
    const k=(t,x)=>`<div class="hx-k"><span>${t}</span><b>${n(x.visitors||x.views)}</b><small>${n(x.views)} مشاهدة · ${n(x.uses)} استخدام</small></div>`;
    const top=`<div class="hx-top">${k("زوار اليوم",d.today)}${k("آخر 7 أيام",d.d7)}${k("آخر 30 يوم",d.d30)}${k("من البداية",d.all)}</div>`;
        const PN={"/":"الرئيسية","/about/":"من نحن","/privacy/":"الخصوصية","/engagement-rate-calculator/":"حاسبة التفاعل","/character-counter/":"عداد الحروف","/social-media-sizes/":"المقاسات والقوالب","/youtube-thumbnail-downloader/":"ثمبنيل يوتيوب"};const PN0={"/image-converter/":"محوّل الصور","/compress-image/":"ضغط الصور","/resize-image/":"تغيير حجم الصور","/jpg-to-pdf/":"صور إلى PDF","/merge-pdf/":"دمج PDF","/split-pdf/":"تقسيم PDF","/pdf-to-jpg/":"PDF إلى JPG","/pdf-to-png/":"PDF إلى PNG"};
    const nm=p=>PN[p]||String(p).replace(/^\/|\/$/g,"");
    const rows=(d.d30.pages||[]).filter(x=>x.views||x.uses).slice(0,12);
    const tools=`<div class="hx-box"><h4>الأدوات الأكثر استخداماً (آخر 30 يوم)</h4><table class="hx-t"><tr><th>الأداة</th><th>استخدام</th></tr>${rows.filter(x=>x.uses).sort((a,b)=>b.uses-a.uses).map(x=>`<tr><td>${esc(nm(x.page))}</td><td>${n(x.uses)}</td></tr>`).join("")||"<tr><td colspan=2 style='opacity:.6'>لسه ما في استخدام</td></tr>"}</table></div>`;
    const pages=`<div class="hx-box"><h4>الصفحات (آخر 30 يوم)</h4><table class="hx-t"><tr><th>الصفحة</th><th>مشاهدات</th></tr>${rows.map(x=>`<tr><td>${esc(nm(x.page))}</td><td>${n(x.views)}</td></tr>`).join("")||"<tr><td colspan=2 style='opacity:.6'>لسه ما في زيارات</td></tr>"}</table></div>`;
    const days=d.daily||[],mx=Math.max(1,...days.map(x=>Math.max(x.visitors||x.views,x.uses,x.downloads||0)));
    const bar=(v,c)=>`<i style="height:${Math.max(3,Math.round(v/mx*100))}px;background:${c}"></i>`;
    const chart=days.length?`<div class="hx-box"><h4>كل يوم: <span style="color:#a993ff">زوار</span> · <span style="color:#ffb02e">استخدام</span></h4><div class="hx-bars">${days.map(x=>`<div title="${esc(x.day)} · ${x.visitors||x.views} زائر · ${x.uses} استخدام"><span class="hx-col">${bar(x.visitors||x.views,"#a993ff")}${bar(x.uses,"#ffb02e")}</span><em>${esc(String(x.day).slice(5))}</em></div>`).join("")}</div></div>`:"";
    box.style.opacity="1";box.innerHTML=css+`<div class="hx">${top}<div class="hx-two">${tools}${pages}</div>${chart}</div>`}
  catch(e){box.style.opacity="1";box.innerHTML=`<small style="display:block;color:#e0806a">الإحصائيات مش متاحة الحين${e===403||e=="forbidden"?" (الحساب مش حساب المالك)":""}.</small>`}}
function otEdit(){const o=otObj;if(!o){location.hash="#dl";return}const site=o.site_url||"https://tools.manostudio.stream";
  app.innerHTML=`<div class="head"><a class="ghost" href="#dl">→ الداونلود</a><h2>${esc(o.menu_ar||"O Tools")}</h2><a class="ghost" href="${esc(site)}" target="_blank" rel="noopener">فتح الموقع ↗</a></div>
  <p class="hint">أدوات مجانية لصنّاع المحتوى (معدل التفاعل، عداد الحروف، المقاسات، ثمبنيل يوتيوب) داخل المتصفح. أي تعديل هنا + نشر = يظهر في قائمة Download خلال دقيقة.</p>
  <div style="margin:14px 0 18px;padding:16px 18px;border:1px solid #ffb02e55;border-radius:14px;background:linear-gradient(160deg,#1e1608,#0e0b1c)"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px"><b style="color:#ffd27a">📊 إحصائيات O Tools</b><button type="button" class="ghost" id="otStatsGo" style="padding:4px 14px">تحديث ↻</button></div><div id="otStatsBody" style="opacity:.7">جاري التحميل…</div></div>
  <div class="mnx"><div class="mnitem" style="padding:16px">
    <label class="sw" style="font-weight:700"><input type="checkbox" id="otShow" ${o.show!==false?"checked":""}> ظاهر في قائمة Download</label>
    <div class="two"><label>الاسم في القائمة (عربي)<input id="otAr" value="${esc(o.menu_ar||"")}"></label><label>الاسم في القائمة (English)<input id="otEn" dir="ltr" value="${esc(o.menu_en||"")}"></label></div>
    <label>رابط الموقع<input id="otUrl" dir="ltr" value="${esc(site)}"></label>
  </div></div>`;
  const up=()=>{o.show=$("otShow").checked;o.menu_ar=$("otAr").value.trim();o.menu_en=$("otEn").value.trim();o.site_url=$("otUrl").value.trim()||"https://tools.manostudio.stream";touch()};
  ["otShow","otAr","otEn","otUrl"].forEach(id=>{$(id).oninput=up;$(id).onchange=up})
  $("otStatsGo").onclick=otStats;otStats()}
// إحصائيات O Pix: من موقعها نفسه (/api/opix?e=stats، للمالك بس) — زوار، صور اتجهّزت، تحميلات ZIP، مشاهد بالذكاء الاصطناعي
async function opStats(){const box=$("opStatsBody");if(!box)return;box.style.opacity=".7";box.textContent="جاري التحميل…";
  const H=TOKEN?{Authorization:"token "+TOKEN}:{},n=v=>Number(v||0).toLocaleString("ar-EG"),site="https://o-pix.pages.dev";   // always the Pages address: it answers whether or not the custom domain is set up
  const css=`<style>.px{display:grid;gap:12px}.px-top{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}@media(max-width:760px){.px-top{grid-template-columns:1fr 1fr}}
.px-k{padding:14px;border-radius:14px;background:linear-gradient(180deg,#ffffff0a,#ffffff03);border:1px solid #ff5a1f33;min-width:0}.px-k b{display:block;font-size:1.6rem;color:#ff8a5c;margin:4px 0 2px;font-weight:800}
.px-k span{display:block;font-size:.82rem;opacity:.85}.px-k small{display:block;opacity:.6;font-size:.78rem;line-height:1.5}
.px-t{width:100%;border-collapse:collapse;font-size:.88rem}.px-t td,.px-t th{padding:7px 8px;border-bottom:1px solid #ffffff12;text-align:start}.px-t th{opacity:.65;font-weight:600}
.px-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:760px){.px-two{grid-template-columns:1fr}}
.px-box{padding:12px 14px;border-radius:14px;background:#120a06;border:1px solid #ffffff12}.px-box h4{margin:0 0 6px;font-size:.85rem;opacity:.75}
.px-bars{display:flex;align-items:flex-end;gap:6px;height:120px}.px-bars div{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}
.px-col{display:flex;gap:2px;align-items:flex-end;width:100%;justify-content:center}.px-col i{flex:1;max-width:10px;border-radius:4px 4px 1px 1px}.px-bars em{font-style:normal;font-size:.68rem;opacity:.55}</style>`;
  try{const r=await fetch(site+"/api/opix?e=stats",{headers:H,cache:"no-store"});const d=await r.json();if(!r.ok)throw d.error||r.status;
    const k=(t,v,sub)=>`<div class="px-k"><span>${t}</span><b>${v}</b><small>${sub||""}</small></div>`;
    const sub=x=>`${n(x.photos)} صورة · ${n(x.zip)} تحميل ZIP · ${n(x.scene)} مشهد`;
    const top=`<div class="px-top">${k("زوار اليوم",n(d.today.visitors),sub(d.today))}${k("آخر 7 أيام",n(d.d7.visitors),sub(d.d7))}${k("آخر 30 يوم",n(d.d30.visitors),sub(d.d30))}${k("من البداية",n(d.all.visitors),sub(d.all))}</div>`;
    const PN={home:"الصفحة العربية",en:"English page",privacy:"الخصوصية"},f=(l,key,v)=>(l||[]).find(x=>x[key]==v)||{};
    const use=`<div class="px-box"><h4>الاستخدام (آخر 30 يوم)</h4><table class="px-t"><tr><th></th><th>العدد</th></tr>
      <tr><td>صور اتجهّزت</td><td>${n(d.d30.photos)}</td></tr><tr><td>دفعات (مرات تشغيل)</td><td>${n(d.d30.batch)}</td></tr><tr><td>تحميل ZIP</td><td>${n(d.d30.zip)}</td></tr><tr><td>مشاهد بالذكاء الاصطناعي</td><td>${n(d.d30.scene)}</td></tr></table></div>`;
    const pages=`<div class="px-box"><h4>الصفحات (آخر 30 يوم)</h4><table class="px-t"><tr><th>الصفحة</th><th>زوار</th><th>مشاهدات</th></tr>${Object.keys(PN).map(p=>{const x=f(d.d30.pages,"page",p);return `<tr><td>${PN[p]}</td><td>${n(x.visitors)}</td><td>${n(x.views)}</td></tr>`}).join("")}</table></div>`;
    const days=d.daily||[],mx=Math.max(1,...days.map(x=>Math.max(x.visitors,x.photos,x.scenes)));
    const bar=(v,c)=>`<i style="height:${Math.max(3,Math.round(v/mx*100))}px;background:${c}"></i>`;
    const chart=days.length?`<div class="px-box"><h4>كل يوم: <span style="color:#a993ff">زوار</span> · <span style="color:#ff8a5c">صور</span> · <span style="color:#2fd08a">مشاهد</span></h4><div class="px-bars">${days.map(x=>`<div title="${esc(x.day)} · ${x.visitors} زائر · ${x.photos} صورة · ${x.scenes} مشهد"><span class="px-col">${bar(x.visitors,"#a993ff")}${bar(x.photos,"#ff8a5c")}${bar(x.scenes,"#2fd08a")}</span><em>${esc(String(x.day).slice(5))}</em></div>`).join("")}</div></div>`:"";
    box.style.opacity="1";box.innerHTML=css+`<div class="px">${top}<div class="px-two">${use}${pages}</div>${chart}<small style="opacity:.6">💰 أرباح AdSense تظهر في لوحة AdSense نفسها (الإعلانات شغّالة على الموقع بعد ربط الدومين).</small></div>`}
  catch(e){box.style.opacity="1";box.innerHTML=`<small style="display:block;color:#e0806a">الإحصائيات مش متاحة الحين${e===403||e=="forbidden"?" (الحساب مش حساب المالك)":" — الموقع مش واصل"}.</small>`}}
// O Pix: صور منتجات جاهزة للمتجر (pix.manostudio.stream) — بطاقة جنب MANO و O Caption و حروف و Replaro
function opEdit(){const o=opObj;if(!o){location.hash="#dl";return}const site=o.site_url||"https://pix.manostudio.stream";
  app.innerHTML=`<div class="head"><a class="ghost" href="#dl">→ الداونلود</a><h2>${esc(o.menu_ar||"O Pix")}</h2><a class="ghost" href="${esc(site)}" target="_blank" rel="noopener">فتح الموقع ↗</a></div>
  <p class="hint">أداة تجهيز صور المنتجات للمتاجر. أي تعديل هنا + نشر = يظهر في قائمة Download خلال دقيقة.</p>
  <div style="margin:14px 0 18px;padding:16px 18px;border:1px solid #ff5a1f55;border-radius:14px;background:linear-gradient(160deg,#1f0f08,#0e0b1c)"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px"><b style="color:#ff8a5c">📊 إحصائيات O Pix</b><button type="button" class="ghost" id="opStatsGo" style="padding:4px 14px">تحديث ↻</button></div><div id="opStatsBody" style="opacity:.7">جاري التحميل…</div></div>
  <div class="mnx"><div class="mnitem" style="padding:16px">
    <label class="sw" style="font-weight:700"><input type="checkbox" id="opShow" ${o.show!==false?"checked":""}> ظاهر في قائمة Download</label>
    <div class="two"><label>الاسم في القائمة (عربي)<input id="opAr" value="${esc(o.menu_ar||"")}"></label><label>الاسم في القائمة (English)<input id="opEn" dir="ltr" value="${esc(o.menu_en||"")}"></label></div>
    <label>رابط الموقع<input id="opUrl" dir="ltr" value="${esc(site)}"></label>
  </div></div>`;
  const up=()=>{o.show=$("opShow").checked;o.menu_ar=$("opAr").value.trim();o.menu_en=$("opEn").value.trim();o.site_url=$("opUrl").value.trim()||"https://pix.manostudio.stream";touch()};
  ["opShow","opAr","opEn","opUrl"].forEach(id=>{$(id).oninput=up;$(id).onchange=up})
  $("opStatsGo").onclick=opStats;opStats()}
// إحصائيات O Shorts: من موقعها نفسه (/api/stats?e=stats، للمالك بس) — زوار، فيديوهات، شورتس، تحميلات، مشتركين Pro
async function osStats(){const box=$("osStatsBody");if(!box)return;box.style.opacity=".7";box.textContent="جاري التحميل…";
  const H=TOKEN?{Authorization:"token "+TOKEN}:{},n=v=>Number(v||0).toLocaleString("ar-EG"),site="https://o-shorts.pages.dev";   // the Pages address answers with or without the custom domain
  const css=`<style>.px{display:grid;gap:12px}.px-top{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}@media(max-width:760px){.px-top{grid-template-columns:1fr 1fr}}
.px-k{padding:14px;border-radius:14px;background:linear-gradient(180deg,#ffffff0a,#ffffff03);border:1px solid #ff2d5533;min-width:0}.px-k b{display:block;font-size:1.6rem;color:#ff5c7c;margin:4px 0 2px;font-weight:800}
.px-k span{display:block;font-size:.82rem;opacity:.85}.px-k small{display:block;opacity:.6;font-size:.78rem;line-height:1.5}
.px-t{width:100%;border-collapse:collapse;font-size:.88rem}.px-t td,.px-t th{padding:7px 8px;border-bottom:1px solid #ffffff12;text-align:start}.px-t th{opacity:.65;font-weight:600}
.px-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:760px){.px-two{grid-template-columns:1fr}}
.px-box{padding:12px 14px;border-radius:14px;background:#14070b;border:1px solid #ffffff12}.px-box h4{margin:0 0 6px;font-size:.85rem;opacity:.75}
.px-bars{display:flex;align-items:flex-end;gap:6px;height:120px}.px-bars div{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}
.px-col{display:flex;gap:2px;align-items:flex-end;width:100%;justify-content:center}.px-col i{flex:1;max-width:10px;border-radius:4px 4px 1px 1px}.px-bars em{font-style:normal;font-size:.68rem;opacity:.55}</style>`;
  try{const r=await fetch(site+"/api/stats?e=stats",{headers:H,cache:"no-store"});const d=await r.json();if(!r.ok)throw d.error||r.status;
    const k=(t,v,sub)=>`<div class="px-k"><span>${t}</span><b>${v}</b><small>${sub||""}</small></div>`;
    const sub=x=>`${n(x.videos)} فيديو · ${n(x.clips)} شورت · ${n(x.exports)} تحميل`;
    const top=`<div class="px-top">${k("زوار اليوم",n(d.today.visitors),sub(d.today))}${k("آخر 7 أيام",n(d.d7.visitors),sub(d.d7))}${k("آخر 30 يوم",n(d.d30.visitors),sub(d.d30))}${k("من البداية",n(d.all.visitors),sub(d.all))}</div>`;
    const s=d.subs||{};
    const use=`<div class="px-box"><h4>الاستخدام (آخر 30 يوم)</h4><table class="px-t"><tr><th></th><th>العدد</th></tr>
      <tr><td>فيديوهات اتحللت</td><td>${n(d.d30.videos)}</td></tr><tr><td>دقايق فيديو</td><td>${n(d.d30.minutes)}</td></tr><tr><td>شورتس اتطلعت</td><td>${n(d.d30.clips)}</td></tr><tr><td>شورتس اتحملت</td><td>${n(d.d30.exports)}</td></tr><tr><td>تفريغ على جهاز الزائر</td><td>${n(d.d30.local)}</td></tr></table></div>`;
    const pro=`<div class="px-box"><h4>اشتراك Pro</h4><table class="px-t"><tr><td>مشتركين حاليًا</td><td>${n(s.active)}</td></tr><tr><td>اشتركوا من البداية</td><td>${n(s.ever)}</td></tr><tr><td>فتحوا صفحة الدفع (30 يوم)</td><td>${n(d.d30.checkout)}</td></tr></table></div>`;
    const days=d.daily||[],mx=Math.max(1,...days.map(x=>Math.max(x.visitors,x.videos,x.clips)));
    const bar=(v,c)=>`<i style="height:${Math.max(3,Math.round(v/mx*100))}px;background:${c}"></i>`;
    const chart=days.length?`<div class="px-box"><h4>كل يوم: <span style="color:#a993ff">زوار</span> · <span style="color:#ff5c7c">فيديوهات</span> · <span style="color:#2fd08a">شورتس</span></h4><div class="px-bars">${days.map(x=>`<div title="${esc(x.day)} · ${x.visitors} زائر · ${x.videos} فيديو · ${x.clips} شورت"><span class="px-col">${bar(x.visitors,"#a993ff")}${bar(x.videos,"#ff5c7c")}${bar(x.clips,"#2fd08a")}</span><em>${esc(String(x.day).slice(5))}</em></div>`).join("")}</div></div>`:"";
    box.style.opacity="1";box.innerHTML=css+`<div class="px">${top}<div class="px-two">${use}${pro}</div>${chart}<small style="opacity:.6">💰 أرباح AdSense في لوحة AdSense، وفلوس الاشتراكات في لوحة Paddle.</small></div>`}
  catch(e){box.style.opacity="1";box.innerHTML=`<small style="display:block;color:#e0806a">الإحصائيات مش متاحة الحين${e===403||e=="forbidden"?" (الحساب مش حساب المالك)":" — الموقع لسه ما اتنشرش"}.</small>`}}
// O Shorts: شورتس من الفيديوهات الطويلة والبودكاست (shorts.manostudio.stream) — بطاقة جنب باقي الأدوات
function osEdit(){const o=osObj;if(!o){location.hash="#dl";return}const site=o.site_url||"https://shorts.manostudio.stream";
  app.innerHTML=`<div class="head"><a class="ghost" href="#dl">→ الداونلود</a><h2>${esc(o.menu_ar||"O Shorts")}</h2><a class="ghost" href="${esc(site)}" target="_blank" rel="noopener">فتح الموقع ↗</a></div>
  <p class="hint">موقع استخراج الشورتس من الفيديوهات الطويلة (مجاني + Pro). أي تعديل هنا + نشر = يظهر في قائمة Download خلال دقيقة.</p>
  <div style="margin:14px 0 18px;padding:16px 18px;border:1px solid #ff2d5555;border-radius:14px;background:linear-gradient(160deg,#1f0810,#0e0b1c)"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px"><b style="color:#ff5c7c">📊 إحصائيات O Shorts</b><button type="button" class="ghost" id="osStatsGo" style="padding:4px 14px">تحديث ↻</button></div><div id="osStatsBody" style="opacity:.7">جاري التحميل…</div></div>
  <div class="mnx"><div class="mnitem" style="padding:16px">
    <label class="sw" style="font-weight:700"><input type="checkbox" id="osShow" ${o.show!==false?"checked":""}> ظاهر في قائمة Download</label>
    <div class="two"><label>الاسم في القائمة (عربي)<input id="osAr" value="${esc(o.menu_ar||"")}"></label><label>الاسم في القائمة (English)<input id="osEn" dir="ltr" value="${esc(o.menu_en||"")}"></label></div>
    <label>رابط الموقع<input id="osUrl" dir="ltr" value="${esc(site)}"></label>
  </div></div>`;
  const up=()=>{o.show=$("osShow").checked;o.menu_ar=$("osAr").value.trim();o.menu_en=$("osEn").value.trim();o.site_url=$("osUrl").value.trim()||"https://shorts.manostudio.stream";touch()};
  ["osShow","osAr","osEn","osUrl"].forEach(id=>{$(id).oninput=up;$(id).onchange=up})
  $("osStatsGo").onclick=osStats;osStats()}
async function apStats(){const box=$("apStatsBody");if(!box)return;box.style.opacity=".7";box.textContent="جاري التحميل…";
  const H=TOKEN?{Authorization:"token "+TOKEN}:{},n=v=>Number(v||0).toLocaleString("ar-EG"),site=((apObj&&apObj.site_url)||"https://apps.manostudio.stream").replace(/\/$/,"");
  const css=`<style>.hx{display:grid;gap:12px}.hx-top{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}@media(max-width:760px){.hx-top{grid-template-columns:1fr 1fr}}
.hx-k{padding:14px;border-radius:14px;background:linear-gradient(180deg,#ffffff0a,#ffffff03);border:1px solid #ffb02e33}.hx-k b{display:block;font-size:1.6rem;color:#ffd27a;margin:4px 0 2px;font-weight:800}
.hx-k span{font-size:.82rem;opacity:.85}.hx-k small{display:block;opacity:.6;font-size:.78rem}
.hx-t{width:100%;border-collapse:collapse;font-size:.88rem}.hx-t td,.hx-t th{padding:7px 8px;border-bottom:1px solid #ffffff12;text-align:start}.hx-t th{opacity:.65;font-weight:600}
.hx-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:760px){.hx-two{grid-template-columns:1fr}}
.hx-box{padding:12px 14px;border-radius:14px;background:#0b0818;border:1px solid #ffffff12}.hx-box h4{margin:0 0 6px;font-size:.85rem;opacity:.75}
.hx-bars{display:flex;align-items:flex-end;gap:6px;height:120px}.hx-bars div{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}
.hx-col{display:flex;gap:2px;align-items:flex-end;width:100%;justify-content:center}.hx-col i{flex:1;max-width:10px;border-radius:4px 4px 1px 1px}.hx-bars em{font-style:normal;font-size:.68rem;opacity:.55}</style>`;
  try{const r=await fetch(site+"/api/use?e=stats",{headers:H,cache:"no-store"});const d=await r.json();if(!r.ok)throw d.error||r.status;
    const k=(t,x)=>`<div class="hx-k"><span>${t}</span><b>${n(x.visitors||x.views)}</b><small>${n(x.views)} مشاهدة · ${n(x.uses)} نقرة على البرامج</small></div>`;
    const top=`<div class="hx-top">${k("زوار اليوم",d.today)}${k("آخر 7 أيام",d.d7)}${k("آخر 30 يوم",d.d30)}${k("من البداية",d.all)}</div>`;
        const PN={"/":"الصفحة العربية","/en/":"الصفحة الإنجليزية","/mano":"MANO","/caption":"O Caption","/shorts":"O Shorts","/pix":"O Pix","/tahweel":"تحويل","/horoof":"حروف","/otools":"O Tools","/replaro":"Replaro","/runner":"اللعبة"};const PN0={"/image-converter/":"محوّل الصور","/compress-image/":"ضغط الصور","/resize-image/":"تغيير حجم الصور","/jpg-to-pdf/":"صور إلى PDF","/merge-pdf/":"دمج PDF","/split-pdf/":"تقسيم PDF","/pdf-to-jpg/":"PDF إلى JPG","/pdf-to-png/":"PDF إلى PNG"};
    const nm=p=>PN[p]||String(p).replace(/^\/|\/$/g,"");
    const rows=(d.d30.pages||[]).filter(x=>x.views||x.uses).slice(0,20);
    const tools=`<div class="hx-box"><h4>البرامج الأكثر نقراً (آخر 30 يوم)</h4><table class="hx-t"><tr><th>البرنامج</th><th>نقرات</th></tr>${rows.filter(x=>x.uses).sort((a,b)=>b.uses-a.uses).map(x=>`<tr><td>${esc(nm(x.page))}</td><td>${n(x.uses)}</td></tr>`).join("")||"<tr><td colspan=2 style='opacity:.6'>لسه ما في نقرات</td></tr>"}</table></div>`;
    const pages=`<div class="hx-box"><h4>الصفحات (آخر 30 يوم)</h4><table class="hx-t"><tr><th>الصفحة</th><th>مشاهدات</th></tr>${rows.filter(x=>x.views).map(x=>`<tr><td>${esc(nm(x.page))}</td><td>${n(x.views)}</td></tr>`).join("")||"<tr><td colspan=2 style='opacity:.6'>لسه ما في زيارات</td></tr>"}</table></div>`;
    const days=d.daily||[],mx=Math.max(1,...days.map(x=>Math.max(x.visitors||x.views,x.uses,x.downloads||0)));
    const bar=(v,c)=>`<i style="height:${Math.max(3,Math.round(v/mx*100))}px;background:${c}"></i>`;
    const chart=days.length?`<div class="hx-box"><h4>كل يوم: <span style="color:#a993ff">زوار</span> · <span style="color:#ffb02e">نقرات</span></h4><div class="hx-bars">${days.map(x=>`<div title="${esc(x.day)} · ${x.visitors||x.views} زائر · ${x.uses} نقرة"><span class="hx-col">${bar(x.visitors||x.views,"#a993ff")}${bar(x.uses,"#ffb02e")}</span><em>${esc(String(x.day).slice(5))}</em></div>`).join("")}</div></div>`:"";
    box.style.opacity="1";box.innerHTML=css+`<div class="hx">${top}<div class="hx-two">${tools}${pages}</div>${chart}</div>`}
  catch(e){box.style.opacity="1";box.innerHTML=`<small style="display:block;color:#e0806a">الإحصائيات مش متاحة الحين${e===403||e=="forbidden"?" (الحساب مش حساب المالك)":""}.</small>`}}
function apEdit(){const o=apObj;if(!o){location.hash="#dl";return}const site=o.site_url||"https://apps.manostudio.stream";
  app.innerHTML=`<div class="head"><a class="ghost" href="#dl">→ الداونلود</a><h2>${esc(o.menu_ar||"MANO STUDIO Apps")}</h2><a class="ghost" href="${esc(site)}" target="_blank" rel="noopener">فتح الموقع ↗</a></div>
  <p class="hint">موقع يجمع كل برامج ومواقع MANO STUDIO في مكان واحد (عربي وإنجليزي). الإحصائيات: الزوار ومين بيدوس على أنهي برنامج. أي تعديل هنا + نشر = يظهر في قائمة Download خلال دقيقة.</p>
  <div style="margin:14px 0 18px;padding:16px 18px;border:1px solid #ffb02e55;border-radius:14px;background:linear-gradient(160deg,#1e1608,#0e0b1c)"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px"><b style="color:#ffd27a">📊 إحصائيات موقع كل البرامج</b><button type="button" class="ghost" id="apStatsGo" style="padding:4px 14px">تحديث ↻</button></div><div id="apStatsBody" style="opacity:.7">جاري التحميل…</div></div>
  <div class="mnx"><div class="mnitem" style="padding:16px">
    <label class="sw" style="font-weight:700"><input type="checkbox" id="apShow" ${o.show!==false?"checked":""}> ظاهر في قائمة Download</label>
    <div class="two"><label>الاسم في القائمة (عربي)<input id="apAr" value="${esc(o.menu_ar||"")}"></label><label>الاسم في القائمة (English)<input id="apEn" dir="ltr" value="${esc(o.menu_en||"")}"></label></div>
    <label>رابط الموقع<input id="apUrl" dir="ltr" value="${esc(site)}"></label>
  </div></div>`;
  const up=()=>{o.show=$("apShow").checked;o.menu_ar=$("apAr").value.trim();o.menu_en=$("apEn").value.trim();o.site_url=$("apUrl").value.trim()||"https://apps.manostudio.stream";touch()};
  ["apShow","apAr","apEn","apUrl"].forEach(id=>{$(id).oninput=up;$(id).onchange=up})
  $("apStatsGo").onclick=apStats;apStats()}
async function phStats(){const box=$("phStatsBody");if(!box)return;box.style.opacity=".7";box.textContent="جاري التحميل…";
  const H=TOKEN?{Authorization:"token "+TOKEN}:{},n=v=>Number(v||0).toLocaleString("ar-EG"),site=((phObj&&phObj.site_url)||"https://phones.manostudio.stream").replace(/\/$/,"");
  try{const r=await fetch(site+"/api/stats",{headers:H,cache:"no-store"});const d=await r.json();if(!r.ok)throw d.error||r.status;
    const today=new Date().toISOString().slice(0,10),since=k=>new Date(Date.now()-k*864e5).toISOString().slice(0,10);
    const sum=(kind,from)=>(d.days||[]).filter(x=>x.kind==kind&&x.day>=from).reduce((a,x)=>a+x.n,0);
    const K=[["visit","زيارات الموقع"],["download","تنزيلات البرنامج"],["app_open","مرات فتح البرنامج"],["app_setup","تثبيت أندرويد"],["checkout","فتح صفحة الدفع"]];
    const row=([k,t])=>`<tr><td>${t}</td><td>${n(sum(k,today))}</td><td>${n(sum(k,since(6)))}</td><td>${n(sum(k,since(29)))}</td></tr>`;
    const subs=(d.subs||[]).map(x=>`<span style="margin-inline-end:14px">${esc(x.status)}: <b style="color:#ffd27a">${n(x.n)}</b></span>`).join("")||"<span style='opacity:.6'>لسه ما في مشتركين</span>";
    box.style.opacity="1";box.innerHTML=`<table class="hx-t" style="width:100%;border-collapse:collapse;font-size:.9rem"><tr style="opacity:.65"><th style="text-align:start">العدّاد</th><th style="text-align:start">اليوم</th><th style="text-align:start">7 أيام</th><th style="text-align:start">30 يوم</th></tr>${K.map(row).join("")}</table><div style="margin-top:12px">💳 الاشتراكات: ${subs}</div>`}
  catch(e){box.style.opacity="1";box.innerHTML=`<small style="display:block;color:#e0806a">الإحصائيات مش متاحة الحين${e=="forbidden"?" (الحساب مش حساب المالك)":""}.</small>`}}
function phEdit(){const o=phObj;if(!o){location.hash="#dl";return}const site=o.site_url||"https://phones.manostudio.stream";
  app.innerHTML=`<div class="head"><a class="ghost" href="#dl">→ الداونلود</a><h2>${esc(o.menu_ar||"MANO Phones")}</h2><a class="ghost" href="${esc(site)}" target="_blank" rel="noopener">فتح الموقع ↗</a></div>
  <p class="hint">برنامج ويندوز بيشغّل لحد 20 موبايل أندرويد، كل موبايل بحساب جوجل. مجاني لموبايلين، و Pro بـ 10$ في الشهر. أي تعديل هنا + نشر = يظهر في قائمة Download خلال دقيقة.</p>
  <div style="margin:14px 0 18px;padding:16px 18px;border:1px solid #7c5cff66;border-radius:14px;background:linear-gradient(160deg,#120f2a,#07161c)"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px"><b style="color:#a5b4fc">📊 إحصائيات MANO Phones</b><button type="button" class="ghost" id="phStatsGo" style="padding:4px 14px">تحديث ↻</button></div><div id="phStatsBody" style="opacity:.7">جاري التحميل…</div></div>
  <div class="mnx"><div class="mnitem" style="padding:16px">
    <label class="sw" style="font-weight:700"><input type="checkbox" id="phShow" ${o.show!==false?"checked":""}> ظاهر في قائمة Download</label>
    <div class="two"><label>الاسم في القائمة (عربي)<input id="phAr" value="${esc(o.menu_ar||"")}"></label><label>الاسم في القائمة (English)<input id="phEn" dir="ltr" value="${esc(o.menu_en||"")}"></label></div>
    <label>رابط الموقع<input id="phUrl" dir="ltr" value="${esc(site)}"></label>
  </div></div>`;
  const up=()=>{o.show=$("phShow").checked;o.menu_ar=$("phAr").value.trim();o.menu_en=$("phEn").value.trim();o.site_url=$("phUrl").value.trim()||"https://phones.manostudio.stream";touch()};
  ["phShow","phAr","phEn","phUrl"].forEach(id=>{$(id).oninput=up;$(id).onchange=up})
  $("phStatsGo").onclick=phStats;phStats()}
function dlEdit(k){if(k=="mano")return mnEdit();if(k=="ocaption")return ocEdit();if(k=="horoof")return hfEdit();if(k=="replaro")return rpEdit();if(k=="opix")return opEdit();if(k=="oshorts")return osEdit();if(k=="otools")return otEdit();if(k=="apps")return apEdit();if(k=="phones")return phEdit();if(k=="tahweel")return twEdit();const x=dlItems.find(i=>i._k==k);if(!x){location.hash="#dl";return}
  app.innerHTML=`<div class="head"><a class="ghost" href="#dl">→ كل المشاركات</a><h2>${x.title?esc(x.title):"مشاركة جديدة"}</h2><button class="ghost red" id="delP">حذف المشاركة</button></div>
  <div class="form">
   <label>العنوان<input id="f_title" value="${esc(x.title)}" placeholder="مثلاً: حزمة تأثيرات نصوص عربية"></label>
   <div class="two"><label>الرابط المختصر للصفحة (إنجليزي)<input id="f_slug" dir="ltr" value="${esc(x.slug)}" placeholder="my-pack"><small>العنوان في المتصفح هيبقى ‎/#/download/<b id="sl">${esc(x.slug||"…")}</b>‎</small></label>
   <label>أو رابط خارجي بدل الصفحة (اختياري)<input id="f_url" dir="ltr" value="${esc(x.url)}" placeholder="https://…"><small>لو حطيت رابط هنا وسبت الرابط المختصر فاضي، الزرار هيفتح الرابط ده على طول</small></label></div>
   <label>صفحة مستقلة للبوست (اختياري)<input id="f_page" dir="ltr" value="${esc(x.page_url)}" placeholder="/arabic-text-effects/"><small>لو مليان، زرار البوست في قائمة Download هيفتح الصفحة المستقلة دي (زي MANO)، والرابط القديم ‎/#/download/…‎ هيحوّل عليها</small></label>
   <div class="fl">صورة الغلاف<div class="covbox">${x.cover?`<img src="${esc(dsrc(x.cover))}" alt="">`:`<span class="nocov">مفيش غلاف</span>`}<div><button class="ghost" id="cov">${x.cover?"غيّر الغلاف":"ارفع غلاف"}</button>${x.cover?` <button class="ghost red" id="covx">شيل الغلاف</button>`:""}</div></div></div>
   <div class="fl">النص<div class="tb"><button data-i="img">🖼 صورة</button><button data-i="h">عنوان</button><button data-i="li">• نقطة</button><button data-i="b">عريض</button><button data-i="lnk">🔗 لينك</button><span></span><button id="pv" class="pvb">👁 معاينة</button></div>
    <textarea id="f_body" rows="16" placeholder="اكتب شرح المشاركة هنا…">${esc(x.body)}</textarea><div class="pv dlbody" id="pvb" hidden></div>
    <small>كل سطر فقرة · ## في أول السطر = عنوان · - في أول السطر = نقطة · **كلام** = عريض · زرار «صورة» بيرفع صورة ويحطها مكان المؤشر</small></div>
   <div class="fl">التحميل<div class="two"><label>رابط التحميل (Google Drive أو غيره)<input id="f_dl" dir="ltr" value="${esc(x.download_url)}" placeholder="https://drive.google.com/…"></label>
    <div><button class="ghost" id="upf">⬆ أو ارفع ملف (لحد 25MB)</button><small id="fn">${x.download_url&&/^\/files\//.test(x.download_url)?"ملف مرفوع: "+esc(x.download_url.split("/").pop()):""}</small></div></div></div>
   <label>فيديو يوتيوب (اختياري — لينك embed)<input id="f_video" dir="ltr" value="${esc(x.video)}" placeholder="https://www.youtube.com/embed/…"></label>
  </div>`;
  const bind=(id,f,after)=>{$(id).oninput=e=>{x[f]=e.target.value;x._ed=1;touch();if(after)after()}};
  bind("f_title","title");bind("f_url","url");bind("f_page","page_url");bind("f_dl","download_url",()=>$("fn").textContent="");bind("f_video","video");bind("f_body","body");
  $("f_slug").oninput=e=>{const v=e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g,"-");if(v!==e.target.value)e.target.value=v;x.slug=v;x._ed=1;$("sl").textContent=v||"…";touch()};
  $("f_title").onblur=()=>{if(!x.slug&&!x.url){const s=C.slugify(x.title)||"post-"+Date.now().toString(36);x.slug=uniq(s,x);$("f_slug").value=x.slug;$("sl").textContent=x.slug;touch()}};
  $("delP").onclick=()=>{if(!confirm("تمسح المشاركة دي نهائي؟ (هتتمسح من الموقع لما تدوس نشر)"))return;dlItems.splice(dlItems.indexOf(x),1);touch();location.hash="#dl"};
  $("cov").onclick=()=>choose("image/*",false,async fs=>{const p=await dlImg(fs[0]);if(p){x.cover=p;x._ed=1;touch();dlEdit(k)}});
  if($("covx"))$("covx").onclick=()=>{x.cover="";x._ed=1;touch();dlEdit(k)};
  $("upf").onclick=()=>choose("*/*",false,fs=>{const f=fs[0];if(!f)return;if(f.size>MAX_VID){toast("الملف أكبر من 25MB — ارفعه على Google Drive وحط الرابط",1);return}
    const p=`files/s/dl/${Date.now().toString(36)}-${(f.name.replace(/[^\w.\-]+/g,"-").replace(/^-+/,"")||"file")}`;dlFiles.set(p,{blob:f,url:""});x.download_url="/"+p;x._ed=1;$("f_dl").value=x.download_url;$("fn").textContent="ملف مرفوع: "+f.name;touch();toast("اتضاف الملف — دوس نشر")});
  const ta=$("f_body"),ins=(a,b="")=>{const s=ta.selectionStart,e=ta.selectionEnd,v=ta.value,sel=v.slice(s,e);ta.value=v.slice(0,s)+a+sel+b+v.slice(e);ta.focus();ta.selectionStart=ta.selectionEnd=s+a.length+sel.length;x.body=ta.value;x._ed=1;touch()};
  const nl=()=>{const s=ta.selectionStart;return s>0&&ta.value[s-1]!="\n"?"\n":""};
  app.querySelector(".tb").onclick=e=>{const b=e.target.closest("button[data-i]");if(!b)return;e.preventDefault();const i=b.dataset.i;
    if(i=="h")ins(nl()+"## ");else if(i=="li")ins(nl()+"- ");else if(i=="b")ins("**","**");else if(i=="lnk"){const u=prompt("حط اللينك:","https://");if(u)ins("[","]("+u+")")}
    else if(i=="img"){const pos=[ta.selectionStart,ta.selectionEnd];choose("image/*",true,async fs=>{let t="";for(const f of fs){const p=await dlImg(f);if(p)t+=`\n![صورة](${p})\n`}if(t){ta.selectionStart=pos[0];ta.selectionEnd=pos[1];ins(t)}})}};
  $("pv").onclick=e=>{e.preventDefault();const p=$("pvb"),on=p.hidden;p.hidden=!on;ta.hidden=on;$("pv").textContent=on?"✎ رجوع للكتابة":"👁 معاينة";if(on)p.innerHTML=C.md(x.body,dsrc)}}
function uniq(s,self){let o=s,n=2;while(dlItems.some(i=>i!==self&&i.slug==o))o=s+"-"+(n++);return o}
async function dlImg(f){if(!f)return null;try{$("bmsg").textContent="جاري تجهيز الصورة…";const im=await decode(f),big=await enc(canvasOf(im.el,im.w,im.h,1800),.85);
  const p=`images/uploads/s/dl/${Date.now().toString(36)}${Math.random().toString(36).slice(2,5)}.${big.ext}`;dlFiles.set(p,{blob:big.blob,url:URL.createObjectURL(big.blob)});setDirty(true);return "/"+p}
  catch(e){toast("الصورة دي ما اتفتحتش: "+f.name,1);setDirty(dirty);return null}}

// الإعدادات
function setView(){const F=[["s","name_ar","الاسم (عربي)"],["s","name_en","الاسم (إنجليزي)",1],["s","tagline_ar","النص تحت اللوجو (عربي)"],["s","tagline_en","النص تحت اللوجو (إنجليزي)",1],["s","book_ar","كلمة زر الحجز (عربي) — فاضي = احجز الآن"],["s","book_en","كلمة زر الحجز (إنجليزي) — فاضي = Book Now",1],["s","book_msg_ar","رسالة واتساب الجاهزة (عربي) — فاضي = مرحبا، حابب أحجز جلسة تصوير"],["s","book_msg_en","رسالة واتساب الجاهزة (إنجليزي) — فاضي = نفس العربي",1],
  ["k","whatsapp","رقم واتساب (بالكود الدولي من غير + — مثلاً 971504046867)",1],["k","instagram","لينك إنستجرام",1],["k","facebook","لينك فيسبوك (اختياري)",1],["k","behance","لينك بيهانس (اختياري)",1],["k","email","الإيميل (اختياري)",1],["k","phone","رقم الهاتف (اختياري)",1]];
  app.innerHTML=`<div class="head"><h2>الإعدادات</h2></div><div class="form">
   <h3 class="sub">الواجهة</h3><div class="two">${F.slice(0,4).map(f=>fld(f)).join("")}</div>
   <h3 class="sub">زر «احجز الآن»</h3><p class="hint">الزر بيفتح واتساب على الرقم اللي تحت، والرسالة بتكون مكتوبة جاهزة.</p><div class="two">${F.slice(4,8).map(f=>fld(f)).join("")}</div>
   <h3 class="sub">التواصل</h3><p class="hint">واتساب وإنستجرام بيظهروا كأيقونات ذهبي في «تواصل معي». أي خانة فاضية مش هتظهر في الموقع.</p><div class="two">${F.slice(8).map(f=>fld(f)).join("")}</div></div>`;
  app.querySelectorAll("[data-o]").forEach(i=>i.oninput=()=>{const o=i.dataset.o=="s"?setObj:conObj;let v=i.value;if(i.dataset.f=="whatsapp"){v=v.replace(/\D+/g,"");if(v!==i.value)i.value=v}o[i.dataset.f]=v;touch()})}
const fld=([o,f,l,ltr])=>`<label>${l}<input data-o="${o}" data-f="${f}"${ltr?' dir="ltr"':""} value="${esc((o=="s"?setObj:conObj)[f])}"></label>`;

// ---------- النشر: كوميت واحد (blobs → tree → commit → ref) ----------
const b64=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(",")[1]);r.onerror=rej;r.readAsDataURL(blob)});
$("pub").onclick=async()=>{if(busy||!dirty)return;
  const bad=dlItems.find(x=>!String(x.title||"").trim()||(!x.slug&&!x.url));if(bad){toast("في مشاركة داونلود ناقصها عنوان أو رابط مختصر — كمّلها الأول",1);location.hash="#dl/"+bad._k;return}
  const dup=dlItems.find((x,i)=>x.slug&&dlItems.findIndex(y=>y.slug==x.slug)!=i);if(dup){toast("في مشاركتين بنفس الرابط المختصر «"+dup.slug+"» — غيّر واحد منهم",1);location.hash="#dl/"+dup._k;return}
  busy=true;$("pub").disabled=true;
  try{const files=pendingFiles().concat(usedDlFiles().map(p=>({path:p,blob:dlFiles.get(p).blob}))),tree=[];let done=0;
    const one=async f=>{const sha=(await gh("/git/blobs",{method:"POST",body:JSON.stringify({content:await b64(f.blob),encoding:"base64"})})).sha;tree.push({path:f.path,mode:"100644",type:"blob",sha});done++;
      $("bmsg").textContent=`جاري رفع الملفات ${done} من ${files.length}…`;showProg(done/(files.length+1))};
    const q=files.slice();await Promise.all([0,1,2].map(async()=>{while(q.length)await one(q.shift())}));
    $("bmsg").textContent="جاري النشر…";
    const out=C.build(st,cats);if(JSON.stringify(out)!==galBase)tree.push({path:"content/gallery.json",mode:"100644",type:"blob",content:JSON.stringify(out,null,2)});
    const catJson=JSON.stringify(Object.assign({},origCatsDoc,{categories:cats}),null,2);if(JSON.stringify(cats)!==origCatIds)tree.push({path:"content/categories.json",mode:"100644",type:"blob",content:catJson});
    C.orphans(orig,out.photos).forEach(p=>tree.push({path:p,mode:"100644",type:"blob",sha:null}));
    const sd=siteDocs();Object.keys(sd).forEach(p=>{if(sd[p]!==docs0[p])tree.push({path:p,mode:"100644",type:"blob",content:sd[p]})});
    const dlNow=JSON.parse(sd["content/downloads.json"]).items;C.dlOrphans(dlOrig,dlNow).forEach(p=>tree.push({path:p,mode:"100644",type:"blob",sha:null}));
    const head=(await gh("/git/ref/heads/"+BR+"?t="+Date.now())).object.sha;     // آخر نسخة في GitHub (حتى لو اتعدّل من مكان تاني)
    const bc=await gh("/git/commits/"+head);
    if(head!==base){const have=new Set();   // ملفات اتمسحت في النسخة الأحدث: ما نمسحهاش تاني
      const full=await gh("/git/trees/"+bc.tree.sha+"?recursive=1");(full.tree||[]).forEach(x=>have.add(x.path));
      for(let i=tree.length-1;i>=0;i--)if(tree[i].sha===null&&!have.has(tree[i].path))tree.splice(i,1)}
    const t=await gh("/git/trees",{method:"POST",body:JSON.stringify({base_tree:bc.tree.sha,tree})});
    const cm=await gh("/git/commits",{method:"POST",body:JSON.stringify({message:"تحديث الموقع من الاستوديو",tree:t.sha,parents:[head]})});
    await gh("/git/refs/heads/"+BR,{method:"PATCH",body:JSON.stringify({sha:cm.sha,force:false})});
    base=cm.sha;orig=out.photos;galBase=JSON.stringify(out);docs0=sd;dlOrig=JSON.parse(JSON.stringify(dlNow));dlItems.forEach(x=>delete x._ed);[...dlFiles.keys()].forEach(p=>{if(usedDlFiles().includes(p))dlFiles.get(p).done=1});origCatIds=JSON.stringify(cats);allItems().forEach(o=>{delete o._new;delete o._files});busy=false;showProg(-1);setDirty(false);
    toast("تم النشر ✓ الموقع هيتحدث خلال دقيقة أو اتنين");route()}
  catch(e){busy=false;showProg(-1);setDirty(true);
    toast(e.status==422?"الموقع اتعدّل من مكان تاني. حدّث الصفحة وجرب تاني.":e.status==401?"انتهت الجلسة، اخرج وادخل تاني.":"النشر ما نجحش ("+e.message+"). جرب تاني.",1)}};

TOKEN=savedToken();TOKEN?start():loginView();
})();

// تحديثات MANO بالإيميل (manostudio.stream/api/news، للمالك بس)
async function mnNewsCall(b){const H={"Content-Type":"application/json"};if(TOKEN)H.Authorization="token "+TOKEN;return(await fetch("https://manostudio.stream/api/news",{method:"POST",headers:H,body:JSON.stringify(b)})).json()}
async function mnNewsCount(){const c=$("nwCount");if(!c)return;try{const r=await mnNewsCall({count:true});if(r.total!=null)c.textContent=`هيوصل لـ ${Number(r.total).toLocaleString("ar-EG")} إيميل (مسجّلين في MANO + طلبوا رابط التحميل) · كل تحديث بيوصل لكل شخص مرة واحدة`}catch(_){}}
async function mnNews(test){const m=$("nwMsg"),subject=$("nwSub").value.trim(),body=$("nwBody").value.trim();if(!subject||!body){m.textContent="اكتب العنوان والرسالة الأول";return}
  if(test){const e=$("nwTest").value.trim();if(!e){m.textContent="اكتب إيميلك للتجربة";return}m.textContent="ببعت…";try{const r=await mnNewsCall({test:e,subject,body});m.textContent=r.ok?"✅ اتبعت — شوف صندوق الوارد (أو السبام)":"❌ ما اتبعتش"}catch(_){m.textContent="❌ ما اتبعتش"}return}
  if(!confirm(`هبعت «${subject}» لكل المستخدمين. متأكد؟`))return;let tot=0;try{for(;;){m.textContent=`ببعت… ${tot}`;const r=await mnNewsCall({send:true,subject,body});if(!r.ok){m.textContent="❌ حصلت مشكلة: "+(r.error||"");return}tot+=r.sent;
    if(r.quota){m.textContent=`✅ اتبعت لـ ${tot} النهارده — وصلنا للحد اليومي، دوس «ابعت للكل» تاني بكرة بنفس العنوان ويكمّل الباقي (${r.left})`;return}if(!r.left||!(r.sent+r.failed))break}m.textContent=`✅ اتبعت لـ ${tot}`}catch(_){m.textContent="❌ حصلت مشكلة"}}
window.mnNews=mnNews;setTimeout(mnNewsCount,1500);document.addEventListener("click",e=>{if(e.target&&e.target.id=="mnStatsGo")mnNewsCount()});
