/* واجهة الترحيب الجديدة + نوافذ «عن المنصة» و«مقدمة المبادرة» و«انضم لنا»
   يعمل بجانب app.js دون تعديله: يضيف قائمة الترويسة، ويجمّل صفحة الاسم. */
(()=>{
const C=window.CONFIG||{};
const OWNER=C.OWNER||"",SCHOOL=C.SCHOOL||"",WA=C.WHATSAPP_URL||"",NAME=C.INITIATIVE_NAME||"هيّا للخير";
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const enc=s=>"data:image/svg+xml,"+encodeURIComponent(s);
const ICON_USER=enc('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6B7C93" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/></svg>');
const ICON_GO=enc('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5v6a3 3 0 0 1-3 3H5"/><path d="M9 10l-4 4 4 4"/></svg>');
const CSS=`
#top .inav{display:flex;flex-direction:row;align-items:center;justify-content:flex-end;gap:4px;flex:1;margin-inline-start:26px;min-width:0}
#top .inav .join{margin-inline-start:8px;border:2px solid #26384F;background:#fff;padding:8px 20px;box-shadow:0 3px 0 #26384F}
#top .inav button{background:none;border:0;box-shadow:none;font:700 16px 'Baloo Bhaijaan 2',system-ui,sans-serif;color:#26384F;padding:8px 14px;border-radius:12px;cursor:pointer;white-space:nowrap;width:auto;height:auto;transition:.2s}
#top .inav button:hover{background:rgba(143,193,90,.22)}
#top .inav .join:hover{background:#FFE4EF;transform:translateY(-2px)}
#top .inav.mini{flex:none;margin-inline-start:12px}
#top .inav.mini button{border:2px solid #26384F;background:#fff;box-shadow:0 3px 0 #26384F}
@media(max-width:899px){
 #top{flex-wrap:wrap;row-gap:4px}
 #top .inav{order:3;flex:0 0 100%;margin:0;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}
 #top .inav::-webkit-scrollbar{display:none}
 #top .inav .join{margin-inline-start:6px}
 #top .inav.mini{flex:none;order:0;margin-inline-start:auto}
}
/* صفحة الترحيب */
#introbg{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
#introbg svg{position:absolute;inset:0;width:100%;height:100%}
#introbg .bl{transform-box:fill-box;transform-origin:center;animation:ispin 7s linear infinite}
#introbg .bl.b2{animation-duration:10s}
#introbg .bf{position:absolute;animation:ifly 16s ease-in-out infinite alternate}
#introbg .bf svg{position:static;width:100%;height:auto;animation:iflap .5s ease-in-out infinite alternate;transform-origin:center}
@keyframes ispin{to{transform:rotate(360deg)}}
@keyframes ifly{0%{transform:translate(0,0) rotate(-6deg)}50%{transform:translate(60px,-70px) rotate(8deg)}100%{transform:translate(-30px,-20px) rotate(-4deg)}}
@keyframes iflap{to{transform:scaleX(.55)}}
body.is-welcome #app{max-width:1280px!important;display:grid!important;grid-template-columns:minmax(0,470px) minmax(0,1fr)!important;column-gap:24px!important;align-items:end!important;align-content:stretch!important;padding:0 clamp(16px,4vw,56px)!important;min-height:calc(100vh - 92px)!important;margin:0 auto!important}
body.is-welcome #app>.card{grid-column:1!important;grid-row:1!important;align-self:center!important;margin:0!important;width:100%!important;background:rgba(255,255,255,.82)!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1.5px solid rgba(255,255,255,.9)!important;border-radius:30px!important;box-shadow:0 18px 50px rgba(44,90,40,.18)!important;padding:34px 34px 26px!important;display:flex!important;flex-direction:column!important;gap:16px!important;text-align:center}
body.is-welcome #app>.card .title{margin:0!important;font-size:clamp(26px,3vw,34px)!important;color:#1F3552!important;line-height:1.5}
body.is-welcome #app>.card input{height:56px;border-radius:16px!important;border:1.5px solid #D6DEE8!important;background:#fff url("${ICON_USER}") no-repeat right 16px center!important;background-size:24px!important;padding:0 52px 0 16px!important;font:600 17px 'Baloo Bhaijaan 2',system-ui,sans-serif;color:#26384F;box-shadow:none!important;width:100%;box-sizing:border-box}
body.is-welcome #app>.card input:focus{outline:3px solid rgba(243,158,182,.55);border-color:#F39EB6!important}
body.is-welcome #app>.card .btn{height:58px;border-radius:16px!important;border:0!important;background:linear-gradient(180deg,#FF8FB0,#F2557F)!important;color:#fff!important;font:800 20px 'Baloo Bhaijaan 2',system-ui,sans-serif;box-shadow:0 6px 0 #C93D66,0 14px 24px rgba(242,85,127,.35)!important;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;transition:.15s;width:100%}
body.is-welcome #app>.card .btn::before{content:"";width:22px;height:22px;background:url("${ICON_GO}") no-repeat center/contain}
body.is-welcome #app>.card .btn:hover{transform:translateY(-2px)}
body.is-welcome #app>.card .btn:active{transform:translateY(3px);box-shadow:0 2px 0 #C93D66!important}
body.is-welcome #app>.card small{color:#4B5B70;font-weight:600;font-size:14px}
body.is-welcome #app>.card .err{color:#C93D66;min-height:0;font-weight:700}
body.is-welcome #app>.arch{grid-column:2!important;grid-row:1!important;align-self:end!important;justify-self:center!important;background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:0!important;overflow:visible!important;height:auto!important;width:auto!important;margin:0!important}
body.is-welcome #app>.arch img{height:min(calc(100vh - 150px),720px)!important;width:auto!important;max-width:100%!important;filter:drop-shadow(0 18px 20px rgba(44,90,40,.25));animation:isway 6s ease-in-out infinite alternate;transform-origin:50% 100%}
@keyframes isway{to{transform:rotate(1.2deg)}}
@media(max-width:899px){
 body.is-welcome #app{grid-template-columns:1fr!important;align-content:start!important;row-gap:14px;min-height:0!important;padding-bottom:30px!important}
 body.is-welcome #app>.arch{grid-column:1!important;grid-row:1!important;align-self:center!important}
 body.is-welcome #app>.arch img{height:min(36vh,300px)!important}
 body.is-welcome #app>.card{grid-row:2!important;padding:24px 20px 20px!important}
}
/* النوافذ */
.imbg{position:fixed;inset:0;z-index:80;background:rgba(31,53,82,.5);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;animation:ifade .2s}
@keyframes ifade{from{opacity:0}}
.im{background:#fff;border-radius:30px;max-width:620px;width:100%;max-height:90vh;overflow:auto;color:#26384F;position:relative;box-shadow:0 30px 70px rgba(0,0,0,.35);animation:ipop .3s cubic-bezier(.2,.9,.3,1.3);font-family:'Baloo Bhaijaan 2',system-ui,sans-serif;direction:rtl}
@keyframes ipop{from{transform:translateY(24px) scale(.94);opacity:0}}
.im .ix{position:absolute;top:14px;inset-inline-start:14px;width:42px;height:42px;border-radius:50%;border:0;background:#F1F5EA;font-size:20px;cursor:pointer;z-index:2}
.im .ihd{background:linear-gradient(135deg,#B8DB80,#8FC15A);padding:24px 28px 0;display:flex;gap:14px;align-items:center}
.im .ihd h2{margin:0 0 14px;font-size:clamp(26px,5vw,34px);color:#fff;text-shadow:0 2px 0 rgba(44,90,40,.45)}
.im .itabs{display:flex;flex-direction:row;gap:6px;padding:0 20px;background:linear-gradient(135deg,#B8DB80,#8FC15A)}
.im .itabs button{flex:1;border:0;background:rgba(255,255,255,.35);color:#244B1F;font:700 15px inherit;font-family:inherit;padding:10px 6px;border-radius:14px 14px 0 0;cursor:pointer}
.im .itabs button.on{background:#fff;color:#26384F}
.im .ibd{padding:22px 28px 28px;line-height:2;font-size:17px}
.im .ibd p{margin:0 0 12px}
.im .ibd h3{margin:16px 0 6px;color:#3F8A3A;font-size:18px}
.im .ibd ul{margin:0;padding-inline-start:22px}
.im .ibd li{margin-bottom:4px}
.im .iown{background:#F7F6D3;border-radius:20px;padding:14px 18px;margin-bottom:14px;display:grid;gap:2px}
.im .iown b{font-size:22px}
.im .inote{background:#FFF1B8;border-radius:16px;padding:10px 16px;font-weight:700;font-size:15px;margin:12px 0}
.im .iwa{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:14px;padding:14px;border-radius:18px;background:#25D366;color:#fff;font-weight:800;font-size:19px;text-decoration:none;box-shadow:0 5px 0 #168A44,0 12px 22px rgba(37,211,102,.35);transition:.15s}
.im .iwa:hover{transform:translateY(-2px)}
.im .iwa.off{background:#C9D3C0;color:#4B5B70;box-shadow:none;pointer-events:none}
@media(max-width:560px){.imbg{align-items:flex-end;padding:0}.im{border-radius:30px 30px 0 0;max-height:88vh}}
@media(prefers-reduced-motion:reduce){#introbg *,body.is-welcome #app>.arch img,.im{animation:none!important}}
/* تصغير محتوى التطبيق بعد تسجيل الدخول */
body:not(.is-welcome) #app{zoom:.8}`;
const st=$("style");st.textContent=CSS;document.head.append(st);

/* مشهد الطبيعة خلف صفحة الترحيب */
function turbine(x,y,h,s){const w=h/14;return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-'+w+' 0L-'+(w/2)+' -'+h+'H'+(w/2)+'L'+w+' 0Z" fill="#fff" stroke="#D5E0E8"/><g transform="translate(0 -'+h+')"><g class="bl'+(s>.8?'':' b2')+'" fill="#fff" stroke="#D5E0E8" stroke-width="1"><path d="M0 0C-4-18-4-'+(h*.5)+' 0-'+(h*.62)+'C4-'+(h*.5)+' 4-18 0 0Z"/><path d="M0 0C-4-18-4-'+(h*.5)+' 0-'+(h*.62)+'C4-'+(h*.5)+' 4-18 0 0Z" transform="rotate(120)"/><path d="M0 0C-4-18-4-'+(h*.5)+' 0-'+(h*.62)+'C4-'+(h*.5)+' 4-18 0 0Z" transform="rotate(240)"/></g><circle r="6" fill="#E8EEF2" stroke="#D5E0E8"/></g></g>'}
function tree(x,y,s,c1,c2){return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-9 0L-4 -90H4L9 0Z" fill="#8A5A3B"/><path d="M0 -60L-40 -100" stroke="#8A5A3B" stroke-width="6" stroke-linecap="round"/><g fill="'+c2+'"><circle cx="0" cy="-140" r="62"/><circle cx="-48" cy="-108" r="42"/><circle cx="48" cy="-108" r="44"/></g><g fill="'+c1+'"><circle cx="-8" cy="-150" r="46"/><circle cx="-40" cy="-115" r="30"/><circle cx="36" cy="-118" r="32"/></g></g>'}
function bush(x,y,s){return '<g transform="translate('+x+' '+y+') scale('+s+')"><g fill="#4E9A45"><ellipse cx="0" cy="-26" rx="46" ry="30"/><ellipse cx="-34" cy="-14" rx="30" ry="20"/><ellipse cx="34" cy="-14" rx="32" ry="22"/></g><g fill="#6FBE5C"><ellipse cx="-6" cy="-34" rx="30" ry="18"/></g><g><circle cx="-28" cy="-30" r="6" fill="#F2557F"/><circle cx="18" cy="-40" r="6" fill="#fff"/><circle cx="34" cy="-22" r="5" fill="#F2C14E"/></g></g>'}
const BUTTERFLY='<svg viewBox="-50 -40 100 80"><g fill="#F39EB6"><ellipse cx="-20" cy="-10" rx="22" ry="26"/><ellipse cx="20" cy="-10" rx="22" ry="26"/><ellipse cx="-14" cy="20" rx="14" ry="16" fill="#F7B9CB"/><ellipse cx="14" cy="20" rx="14" ry="16" fill="#F7B9CB"/></g><rect x="-3" y="-26" width="6" height="52" rx="3" fill="#4A2540"/></svg>';
function scenery(on){
let b=document.getElementById("introbg");
if(!on){b&&b.remove();return}
if(b)return;
b=$("div");b.id="introbg";b.setAttribute("aria-hidden","true");
b.innerHTML='<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">'+
'<path d="M0 640Q220 560 460 620T900 600T1440 560V900H0Z" fill="#D7EBB0"/>'+
'<path d="M0 730Q300 650 640 715T1440 690V900H0Z" fill="#C4E08E"/>'+
tree(70,760,.95,"#58A94C","#3F8A3A")+tree(190,745,.62,"#6FBE5C","#4E9A45")+tree(1380,750,.7,"#6FBE5C","#4E9A45")+
'<path d="M0 810Q360 750 760 800T1440 780V900H0Z" fill="#B8DB80"/>'+
bush(60,880,1.5)+bush(260,890,1)+bush(1180,890,1.1)+bush(1390,890,1.6)+
'</svg>'+
'<span class="bf" style="left:9%;top:42%;width:46px">'+BUTTERFLY+'</span><span class="bf" style="left:88%;top:70%;width:38px;animation-duration:12s">'+BUTTERFLY.replace(/#F39EB6/g,"#F2A33A").replace(/#F7B9CB/g,"#F7C67A")+'</span>';
document.body.prepend(b)}

/* النوافذ */
let tab = "about";

function body(t) {
  const d = $("div", "ibd");

  if (t === "about") {
    d.innerHTML =
      '<p>«بيئتي أمانة» منصة تعليمية تطوعية مجانية تهدف إلى توعية الطالبات بأهمية المحافظة على البيئة، وغرس السلوكيات الإيجابية تجاه الطبيعة والموارد، من خلال أنشطة وتحديات تفاعلية ممتعة.</p>' +
      '<h3>ماذا ستجدين في المنصة؟</h3>' +
      '<ul>' +
      '<li>أسئلة بيئية يومية ومعلومات مفيدة وتحديات مسلية.</li>' +
      '<li>شجرة تنمو وتزهر مع إنجاز التحديات.</li>' +
      '<li>بستان تتابعين فيه إنجازاتك وتحتفلين بإكمال أشجارك.</li>' +
      '<li>«مزرعتي»: خريطة مناطق المملكة وما تشتهر به من نباتات ومحاصيل.</li>' +
      '<li>طرق زراعة النباتات وتجارب زراعية بسيطة يمكنك تطبيقها.</li>' +
      '<li>«ركن هيا»: رسائل لطيفة وأذكار يومية.</li>' +
      '</ul>' +
      '<div class="inote">لا تحتاج المنصة إلى حساب أو تسجيل دخول؛ ويُحفظ تقدمك على جهازك فقط.</div>';
  }

  else if (t === "intro") {
    d.innerHTML =
      '<div class="iown">' +
      '<span>صاحبة المبادرة</span><b>هيا حسين حبكري</b>' +
      '<span>المعلمة المشرفة</span><b>نوف آل دغيش</b>' +
      '<span>مديرة المدرسة</span><b>عائشة حسن القحطاني</b>' +
      '<span>المدرسة</span><b>مجمع التحفيظ الأولى بنجران</b>' +
      '</div>' +
      '<p>«بيئتي أمانة» مبادرة تعليمية تطوعية أطلقتها الطالبة هيا حسين حبكري، إيمانًا منها بأن المحافظة على البيئة مسؤولية مشتركة، وأن التغيير يبدأ بخطوات صغيرة وسلوكيات يومية بسيطة.</p>' +
      '<div class="inote">مع هيا نزرع الوعي... ونحصد مستقبلًا أخضر 🌱</div>';
  }

  else if (t === "goals") {
    d.innerHTML =
      '<p>تسعى مبادرة «بيئتي أمانة» إلى بناء جيل واعٍ بأهمية البيئة، ومشجع على الممارسات الإيجابية التي تسهم في حمايتها.</p>' +
      '<h3>أهداف المبادرة</h3>' +
      '<ul>' +
      '<li>تعزيز الوعي بأهمية المحافظة على البيئة.</li>' +
      '<li>التشجيع على ترشيد استهلاك الماء والمحافظة على الموارد الطبيعية.</li>' +
      '<li>غرس حب الزراعة والاهتمام بالأشجار والنباتات.</li>' +
      '<li>التوعية بأهمية النظافة وتقليل النفايات وإعادة التدوير.</li>' +
      '<li>تشجيع الطالبات على تحويل المعلومات البيئية إلى ممارسات يومية.</li>' +
      '<li>تنمية روح المسؤولية والمشاركة الإيجابية في حماية البيئة.</li>' +
      '</ul>' +
      '<div class="inote">الاهتمام بالبيئة سلوك يعكس وعينا واحترامنا للحياة 🌿</div>';
  }

  else {
    d.innerHTML =
      '<p>تعالي نكون معًا جزءًا من التغيير! انضمي إلى مجموعة «بيئتي أمانة» لمتابعة أخبار المبادرة والتحديات البيئية، وتبادل الأفكار والمشاركة في الأنشطة.</p>' +
      (WA
        ? '<a class="iwa" href="' + WA + '" target="_blank" rel="noopener noreferrer">انضمي إلى مجموعة المبادرة عبر واتساب</a>'
        : '<span class="iwa off">رابط المجموعة غير متاح حاليًا</span>');
  }

  return d;
}

const TABS = [
  ["about", "عن المنصة"],
  ["intro", "صاحبة المبادرة"],
  ["goals", "أهداف المبادرة"],
  ["join", "انضم لنا"]
];

function openModal(t) {
  tab = t || tab;
  document.querySelector(".imbg")?.remove();

  const bg = $("div", "imbg");
  const m = $("div", "im");

  m.setAttribute("role", "dialog");
  m.setAttribute("aria-modal", "true");

  const close = () => {
    bg.remove();
    document.body.style.overflow = "";
    document.removeEventListener("keydown", esc);
  };

  const esc = e => {
    if (e.key === "Escape") close();
  };

  const x = $("button", "ix", "✕");
  x.setAttribute("aria-label", "إغلاق");
  x.onclick = close;

  const hd = $("div", "ihd");
  hd.append($("h2", 0, TABS.find(a => a[0] === tab)[1]));

  const tabs = $("div", "itabs");

  TABS.forEach(([k, n]) => {
    const b = $("button", k === tab ? "on" : "", n);
    b.onclick = () => openModal(k);
    tabs.append(b);
  });

  m.append(x, hd, tabs, body(tab));
  bg.append(m);

  bg.onclick = e => {
    if (e.target === bg) close();
  };

  document.body.append(bg);
  document.body.style.overflow = "hidden";
  document.addEventListener("keydown", esc);
  x.focus();
}

/* ترويسة الموقع */
function navFull() {
  const n = $("nav", "inav");
  n.setAttribute("aria-label", "روابط المبادرة");

  TABS.forEach(([k, label]) => {
    const b = $("button", k === "join" ? "join" : "", label);
    b.onclick = () => openModal(k);
    n.append(b);
  });

  return n;
}

function sync() {
  const a = document.getElementById("app");
  if (!a) return;

  const w = a.dataset.v === "welcome";
  const top = document.getElementById("top");

  document.body.classList.toggle("is-welcome", w);
  scenery(w);

  if (!top) return;
  const cur = top.querySelector(".inav");

  if (w && !cur) top.append(navFull());   // القائمة تظهر في الترحيب فقط
  if (!w && cur) cur.remove();            // وتُزال بعد تسجيل الدخول
}
let q = 0;
new MutationObserver(() => {
  if (q) return;

  q = requestAnimationFrame(() => {
    q = 0;
    sync();
  });
}).observe(document.body, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["data-v"]
});

sync();
})();