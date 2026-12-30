const $=s=>document.querySelector(s),mail='wholenugsproducts@gmail.com'
const home='<a href="/" aria-label="Whole Nugs home"><img src="/assets/logo.png" alt="Whole Nugs Products"></a>'
$('header').innerHTML=home+'<nav id="nav"><a href="/#strains">Strains</a><a href="/labs/">Lab reports</a><a href="/#wholesale">Wholesale</a><button onclick="contact()">Contact</button></nav><button class="btn" onclick="contact(true)">Wholesale inquiry</button><button class="menu" aria-controls="nav" aria-expanded="false" aria-label="Menu">☰</button>'
$('footer').innerHTML=home+'<a href="mailto:'+mail+'">'+mail+'</a><button onclick="contact()">Contact us</button><b>21+ only</b><p>This product is not intended to diagnose, treat or prevent any disease &amp; has not been evaluated by the FDA. Do not use if pregnant or nursing. For a poison emergency call <a href="tel:18002221222">1-800-222-1222</a>. Not for sale for anyone under the age of 21. KEEP OUT OF REACH OF CHILDREN.</p>'
$('.menu').onclick=()=>$('.menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('.menu').setAttribute('aria-expanded',false)}
const dlg=$('dialog')
function openBox(title,content){
 dlg.setAttribute('aria-label',title)
 dlg.innerHTML='<button class="close" aria-label="Close" onclick="dlg.close()">×</button>'+content
 dlg.showModal()
}
dlg.onclose=()=>dlg.replaceChildren()
dlg.onclick=e=>{if(e.target===dlg && !dlg.matches(':hover'))dlg.close()}
let catalog=[],strains=[]
const type=i=>catalog[i].kind
function detail(i){
 const n=strains[i],s=catalog[i]
 openBox(n,'<div class="detail"><div class="shot"><img class="jar" alt=""><div class="choice"><button>3.5 g</button><button>7 g</button></div></div><div><div class="tag">'+type(i).toUpperCase()+' · PREMIUM EXOTIC FLOWER</div><h2></h2><dl class="facts"></dl><a href="/labs/?q='+encodeURIComponent(n)+'">Find lab reports</a><small class="fine">Descriptions reflect how the strain is commonly characterized. Effects vary by person and by batch.</small></div></div>')
 $('dialog h2').textContent=n
 for(const [label,text] of [['Strain profile',s.profile],['Effects',s.effects],['Best for',s.best]]){
  if(!text)continue
  const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=text;$('.facts').append(dt,dd)
 }
 const choose=j=>{
  const im=$('.jar')
  im.src=j?s.large:s.small
  im.alt=n+' '+(j?'7 g':'3.5 g')+' jar'
  document.querySelectorAll('.choice button').forEach((b,k)=>{b.setAttribute('aria-pressed',j===k);b.onclick=()=>choose(k)})
 }
 choose(1)
}
if($('#grid')){
 function filter(group){
  $('.filters').replaceChildren();$('#grid').replaceChildren()
  for(const key of ['All','Sativa','Indica','Hybrid']){
   const b=document.createElement('button');b.textContent=key;b.setAttribute('aria-pressed',key===group);b.onclick=()=>{filter(key);$('.filters [aria-pressed=true]').focus({preventScroll:true})};$('.filters').append(b)
  }
  if(!catalog.some(x=>group==='All'||x.kind===group))$('#grid').textContent='No strains in this selection.'
  strains.forEach((n,i)=>{
   if(group!=='All'&&type(i)!==group)return
   let b=document.createElement('button');b.className='item';b.innerHTML='<img loading="lazy" width="540" style="height:auto;aspect-ratio:1" alt="" src="'+catalog[i].image+'"><b>'+n+'</b><small>'+type(i)+' · 3.5 g / 7 g</small>';b.onclick=()=>detail(i);$('#grid').append(b)
  })
 }
 fetch('/catalog.json?v=202612301114').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{
 catalog=data.strains;strains=catalog.map(x=>x.name)
 $('.art img').src=data.hero
 filter('All')
 }).catch(()=>$('#grid').textContent='The collection is temporarily unavailable. Please refresh.')
}
function contact(trade=false,lab=false){
 const topic=trade?'Wholesale inquiry':lab?'Lab report request':'Contact Whole Nugs'
 openBox(topic,'<h2>'+topic+'</h2><form><label>Your name<input required autocomplete="name" name="Name" maxlength="80"></label><label>Email<input type="email" name="Email" autocomplete="email" required maxlength="120"></label>'+(trade?'<label>Business name<input name="Business" autocomplete="organization" required maxlength="100"></label><label>City and state<input name="Location" required maxlength="100"></label>':'')+'<label>'+(lab?'Strain and batch number':'Message')+'<textarea required name="Message" maxlength="700"></textarea></label><small>This opens an email draft to '+mail+'. Send it in your email app to finish.</small><button class="btn">Open email draft</button><a href="mailto:'+mail+'">'+mail+'</a></form>')
 if(lab)$('textarea').value=$('#search').value
 $('form').onsubmit=e=>{
  e.preventDefault()
  const body=[...new FormData(e.target)].map(([k,v])=>k+': '+v).join('\n')
  location.href='mailto:'+mail+'?subject='+encodeURIComponent(topic)+'&body='+encodeURIComponent(body)
 }
}
if($('#search')){
 const input=$('#search'),results=$('#results')
 input.value=new URLSearchParams(location.search).get('q')||''
 fetch('/labs/reports.json?v=202612301114').then(r=>{if(!r.ok)throw Error();return r.json()}).then(list=>{
  function render(){
   results.replaceChildren()
   const q=input.value.trim().toLowerCase()
   for(const rec of list){
    if(!(rec.strain+' '+rec.batch).toLowerCase().includes(q))continue
    const a=document.createElement('a');a.textContent=rec.strain+' · Batch '+rec.batch+' · PDF';a.href=rec.file;results.append(a)
   }
   if(!results.children.length)results.textContent=list.length?'No matching reports. Check the batch number or request a copy.':'No reports have been published yet. Request a copy using your batch number.'
  }
  input.oninput=render;render()
 }).catch(()=>results.textContent='Reports could not load. Please request a copy.')
}
