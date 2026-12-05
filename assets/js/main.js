/* Shri Balaji Foods – shared behaviour. Static site: no build step, no dependencies. */
(function(){
"use strict";
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* ---------- Google Analytics 4 (inactive until a real Measurement ID is set) ----------
   Replace "" with your ID, e.g. "G-ABCDE12345". Leave empty to load nothing. */
var GA_ID="";
if(/^G-[A-Z0-9]{6,}$/.test(GA_ID)){
 var gs=document.createElement("script");gs.async=true;gs.src="https://www.googletagmanager.com/gtag/js?id="+GA_ID;document.head.appendChild(gs);
 window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
 window.gtag("js",new Date());window.gtag("config",GA_ID);
}

/* ---------- Legacy hash URLs (#about etc. from the old single-page version) ---------- */
var LEG={about:"/about/",products:"/products/",expertise:"/expertise/",contact:"/contact/"};
if(location.pathname==="/"&&location.hash.length>1){
 var parts=location.hash.slice(1).split("?"),k=parts[0],m=/p=(1401|1509|1718)/.exec(parts[1]||"");
 if(LEG[k]){location.replace(LEG[k]+(m?"#"+m[1]:""));return}
}

/* ---------- Generative artwork (unchanged algorithm; drawn lazily) ---------- */
function rnd(seed){var x=seed;return function(){x=(x*16807)%2147483647;return x/2147483647}}
function grain(c,x,y,len,w,a,col){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col;c.beginPath();c.ellipse(0,0,len,w,0,0,6.283);c.fill();c.restore()}
function draw(cv){
 var t=cv.dataset.art,seed=+cv.dataset.seed||7,dpr=Math.min(window.devicePixelRatio||1,2),W=cv.clientWidth||600,H=cv.clientHeight||400;
 cv.width=W*dpr;cv.height=H*dpr;var c=cv.getContext("2d");c.scale(dpr,dpr);var r=rnd(seed*977+13);
 var g=c.createLinearGradient(0,0,0,H);
 if(t==="field"){g.addColorStop(0,"#263D2D");g.addColorStop(.6,"#4a5a39");g.addColorStop(1,"#806348");c.fillStyle=g;c.fillRect(0,0,W,H);
  c.strokeStyle="rgba(217,203,178,.5)";c.lineCap="round";
  for(var i=0;i<Math.round(W/4);i++){var x=r()*W,h=H*(.3+r()*.5),b=H*(.55+r()*.5);c.lineWidth=1+r()*1.4;c.globalAlpha=.2+r()*.5;c.beginPath();c.moveTo(x,b);c.quadraticCurveTo(x+(r()-.3)*30,b-h*.6,x+10+r()*25,b-h);c.stroke();
   if(r()>.5)grain(c,x+10+r()*25,b-h,9,2.2,-1.1,"#D9CBB2")}
  c.globalAlpha=1}
 else{var cols=["#F5F1E7","#EDE5D0","#D9CBB2","#E6DCC2"];g.addColorStop(0,"#263D2D");g.addColorStop(1,"#1c2c21");c.fillStyle=g;c.fillRect(0,0,W,H);
  var n=t==="close"?90:140,big=t==="close"?1:.7;
  for(var j=0;j<n;j++){var a=t==="flow"?-.5+r()*.25+(j%7)*.02:r()*6.28,L=(t==="close"?44:30)*big*(.8+r()*.4),x2=r()*W,y2=r()*H;
   if(t==="flow"){var kk=j/n;x2=kk*W*1.1;y2=H*.15+Math.sin(kk*6+r())*H*.18+r()*H*.6}
   c.globalAlpha=.6+r()*.4;grain(c,x2,y2,L,L*.14,a,cols[(r()*4)|0])}c.globalAlpha=1}
}
function ensure(cv){if(!cv._d){cv._d=1;draw(cv)}}
var canvases=$$("canvas[data-art]");
var hero=$(".hero canvas");if(hero)ensure(hero);               /* above the fold: draw immediately */
if("IntersectionObserver" in window){
 var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){ensure(e.target);cio.unobserve(e.target)}})},{rootMargin:"250px"});
 canvases.forEach(function(cv){if(!cv._d)cio.observe(cv)});
}else{canvases.forEach(ensure)}
var rt;window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){canvases.forEach(function(cv){if(cv._d)draw(cv)})},200)});

/* ---------- Navigation, year, reveal ---------- */
var mb=$("#mb"),menu=$("#menu");
if(mb&&menu)mb.addEventListener("click",function(){var o=menu.classList.toggle("open");this.setAttribute("aria-expanded",o)});
var yr=$("#yr");if(yr)yr.textContent=new Date().getFullYear();
if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.15});$$(".rv").forEach(function(e){io.observe(e)})}else{$$(".rv").forEach(function(e){e.classList.add("in")})}

/* ---------- Contact form ---------- */
var form=$("#f");
if(form){
 var sel=$("#p");if(sel&&/^#(1401|1509|1718)$/.test(location.hash))sel.value=location.hash.slice(1);   /* /contact/#1509 pre-selects the product */
 /* To deliver enquiries, set ENDPOINT to a form service URL (e.g. Formspree, Web3Forms) that accepts a JSON POST. */
 var ENDPOINT="https://api.web3forms.com/submit";
 const ACCESS_KEY="90bb6513-2c2f-4d9b-a894-8673f6d60951";
 var setErr=function(id,m){$("#e-"+id).textContent=m;return !m};
 form.addEventListener("submit",function(ev){
  ev.preventDefault();var f=ev.target,st=$("#st"),sb=$("#sb");
  var ok=setErr("n",f.name.value.trim()?"":"Enter your name.");
  ok=setErr("m",/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())?"":"Enter a valid email address.")&&ok;
  ok=setErr("t",!f.phone.value.trim()||/^[+\d][\d\s\-()]{6,}$/.test(f.phone.value.trim())?"":"Enter a valid phone number or leave it blank.")&&ok;
  ok=setErr("g",f.message.value.trim().length>=10?"":"Write a message of at least 10 characters.")&&ok;
  if(!ok){var bad=$(".err:not(:empty)");bad.previousElementSibling.focus();return}
  var data={name:f.name.value,company:f.company.value,email:f.email.value,phone:f.phone.value,product:f.product.value,message:f.message.value,access_key:ACCESS_KEY};
  st.className="show";st.classList.remove("bad");
  if(!ENDPOINT){st.classList.add("bad");var body=encodeURIComponent("Name: "+data.name+"\nCompany: "+data.company+"\nPhone: "+data.phone+"\nProduct: "+data.product+"\n\n"+data.message);
   st.innerHTML="Online enquiry delivery is not set up yet, so your message has not been sent. <a href=\"mailto:hello@sbfrice.com?subject="+encodeURIComponent("Enquiry: "+data.product)+"&body="+body+"\">Send it by email instead</a>.";return}
  sb.disabled=true;sb.textContent="Sending…";st.textContent="Sending your enquiry…";
  fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(data)})
  .then(function(r){if(!r.ok)throw 0;f.reset();st.textContent="Thank you. Your enquiry has been sent. We will reply by email."})
  .catch(function(){st.classList.add("bad");st.innerHTML="The enquiry could not be sent. Try again, or write to <a href=\"mailto:hello@sbfrice.com\">hello@sbfrice.com</a>."})
  .finally(function(){sb.disabled=false;sb.textContent="Submit Enquiry"});
 });
}
})();
