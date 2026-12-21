/* زر «انضم لنا»: دائرة صغيرة نصف شفافة في الزاوية السفلية اليسرى، تظهر بعد إدخال الاسم */
(()=>{
const start=()=>{
const C=window.CONFIG||{},WA=C.WHATSAPP_URL||"";
const css=document.createElement("style");
css.textContent=`
.jf-btn{position:fixed;left:14px;bottom:14px;z-index:40;width:48px;height:48px;padding:0;display:grid;place-items:center;border:2px solid rgba(74,37,64,.5);border-radius:50%;background:rgba(255,255,255,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#4A2540;cursor:pointer;opacity:.75;box-shadow:0 4px 12px rgba(74,37,64,.15);transition:.2s}
.jf-btn:hover,.jf-btn:focus-visible{opacity:1;background:#fff;transform:scale(1.08);box-shadow:0 0 0 4px rgba(243,158,182,.55);outline:none}
.jf-btn svg{width:24px;height:24px}
.jf-btn[hidden]{display:none}
@media(max-width:899px){.jf-btn{left:10px;bottom:calc(16px + env(safe-area-inset-bottom));width:44px;height:44px}}
.jf-bg{position:fixed;inset:0;z-index:90;background:rgba(31,53,82,.5);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px}
.jf-m{background:#fff;border-radius:28px;max-width:480px;width:100%;padding:28px 26px 26px;text-align:center;color:#26384F;font-family:'Baloo Bhaijaan 2',system-ui,sans-serif;position:relative;box-shadow:0 30px 70px rgba(0,0,0,.35);line-height:1.9}
.jf-m h2{margin:0 0 10px;font-size:28px}
.jf-m p{margin:0 0 12px}
.jf-note{background:#FFF1B8;border-radius:16px;padding:10px 14px;font-weight:700;font-size:15px}
.jf-x{position:absolute;top:12px;inset-inline-start:12px;width:40px;height:40px;border:0;border-radius:50%;background:#F1F5EA;font-size:18px;cursor:pointer}
.jf-wa{display:block;margin-top:14px;padding:14px;border-radius:18px;background:#25D366;color:#fff;font-weight:800;font-size:19px;text-decoration:none;box-shadow:0 5px 0 #168A44}
.jf-wa.off{background:#C9D3C0;color:#4B5B70;box-shadow:none}`;
document.head.append(css);
const b=document.createElement("button");
b.className="jf-btn";b.hidden=true;b.title="انضم لنا";b.setAttribute("aria-label","انضم لنا");
b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14.5h4.5"/></svg>';
document.body.append(b);
function open(){
const bg=document.createElement("div");bg.className="jf-bg";
bg.innerHTML='<div class="jf-m" role="dialog" aria-modal="true"><button class="jf-x" aria-label="إغلاق">✕</button><h2>انضم لنا</h2><p>تعالي نتعاون على الخير: نذاكر معًا، ونتبادل الملخصات والاختبارات القصيرة، ونعرف أخبار التحديات.</p><div class="jf-note">الانضمام للطالبات بعلم ولي الأمر وموافقته، والمجموعة تحت إشراف معلمة أو ولي أمر. ولا تشاركي رقم جوالك الشخصي أو صورك.</div>'+(WA?'<a class="jf-wa" href="'+WA+'" target="_blank" rel="noopener">انضمي عبر واتساب</a>':'<span class="jf-wa off">سيُضاف رابط المجموعة قريبًا</span>')+'</div>';
const close=()=>{bg.remove();document.body.style.overflow="";document.removeEventListener("keydown",esc)};
const esc=e=>{if(e.key==="Escape")close()};
bg.querySelector(".jf-x").onclick=close;bg.onclick=e=>{if(e.target===bg)close()};
document.body.append(bg);document.body.style.overflow="hidden";document.addEventListener("keydown",esc)}
b.onclick=open;
let q=0;
function sync(){const a=document.getElementById("app");b.hidden=!a||!a.dataset.v||a.dataset.v==="welcome"}
new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;sync()})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["data-v"]});
sync()};
if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
})();