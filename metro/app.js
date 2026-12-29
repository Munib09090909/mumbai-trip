const $=s=>document.getElementById(s),I=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons(),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),btn=(n,t,f,c='')=>'<button class="'+c+'" onclick="'+f+'">'+(n?I(n):'')+t+'</button>',panel=$('panel'),modal=$('modal'),pt=p=>p.slice(1,3),km=d=>d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km',ll=p=>pt(p).join(','),color=r=>R[r][2]==1?({WR:'#ef704c',CR:'#6851b2'}[r.slice(0,2)]):'#'+R[r][1],badge=r=>'<span class=badge style="--c:'+color(r)+'">'+esc(R[r][0])+'</span>',label=p=>esc(p[0]),desc=p=>['Metro','Local · '+p[4],'BEST bus'][p[3]]||'Mumbai',gpsName='My location'
let A=hotel,B=gateway,when='',group=3,page=0,language=+localStorage.lang||0,saved=JSON.parse(localStorage.saved||'[]'),results=[],current,filter=0,sort=0,watch=null,me,ttl,station,idx,options,network=0
const tr=(...s)=>s[language],timeOf=d=>+d.slice(11,13)*3600+ +d.slice(14)*60
function toast(s){$('toast').textContent=s;clearTimeout(ttl);ttl=setTimeout(()=>$('toast').textContent='',4500)}
function popup(title,s){modal.innerHTML='<div class=between><h2>'+title+'</h2>'+btn('x','','modal.close()')+'</div>'+s;modal.showModal();icons()}
function theme(){document.body.classList.toggle('dark',localStorage.theme==='dark');$('theme').innerHTML=I(localStorage.theme==='dark'?'sun':'moon');icons()}
$('theme').onclick=()=>{localStorage.theme=localStorage.theme==='dark'?'light':'dark';theme()}
$('lang').value=language;$('lang').onchange=e=>{localStorage.lang=language=+e.target.value;go(0)}
$('info').onclick=()=>popup('Travel data','<p>All times are IST. Community timetables, not live vehicle data. Moving trains interpolate station times. Frequency services and intermediate times are approximate. Check holiday changes, last trains, platforms and exits at the station.</p><a href="https://github.com/reclaimchennai/India_GTFS/tree/main/maharashtra/mumbai" target=_blank>India GTFS · Mumbai feeds</a><p>Metro · Reclaim City, Dec 7 2026 – Dec 7 2027<br>Local · TracksideTransport, Nov 28 2026 – May 31 2027<br>BEST · BLRTransit, Aug 19 2026 – Feb 15 2027</p><p>Fares use individual tickets per leg, second class on ordinary locals. Bus and taxi prices unavailable. Walks use straight-line distance × 1.28 at 75 m/min. Map segments are schematic. Check pedestrian access in Maps.</p><a href="https://github.com/Pandya-Productions/farepath-data" target=_blank>FarePath places · © OpenStreetMap contributors</a><a href="ODbL.txt">ODbL licence</a><a download href="places.js">Places database</a><a download href="data.js">Transit database</a><p>GPS stays on your device. Street tiles load from OpenStreetMap or CARTO.</p><button class=primary onclick="modal.close();mapSettings()">Street map settings</button><p> External directions send endpoints to Google Maps when opened. Keep the page open for alerts. Underground GPS may fail.</p>')
const map=L.map('map',{preferCanvas:true,zoomControl:false,attributionControl:false}).setView([18.971,72.83],13),lines=L.layerGroup().addTo(map),pins=L.layerGroup().addTo(map),vehicles=L.layerGroup().addTo(map)
L.control.attribution({prefix:false}).addTo(map)
let streets,providerName,loadTimer
const storageName='metromate.carto.v1'
function mapSettings(){
popup('Street map','<p>Current map · <b>'+providerName+'</b></p><p>Use CARTO Voyager on this browser. Your key is stored on this device for this website and sent to CARTO with map requests. Other pages on this same origin can access browser storage.</p><label for="cartokey">CARTO Basemaps key</label><input type="password" id="cartokey" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="cb1_…" style="background:var(--soft);padding:13px;width:100%;border-radius:10px;margin:10px 0"><p class=note role=status id=mapmsg></p>'+btn('check','Use CARTO','saveCarto()','primary')+btn('map',localStorage.getItem(storageName)?'Remove key and use OpenStreetMap':'Use OpenStreetMap','resetMap()')+'<small>For this site, restrict your key to munib09090909.github.io in the CARTO dashboard.</small>')
$('cartokey').onkeydown=e=>{if(e.key==='Enter')saveCarto()}
}
function resetMap(){localStorage.removeItem(storageName);basemap('');modal.close();toast('OpenStreetMap selected')}
function saveCarto(){
let k=$('cartokey').value.trim()
if(!/^cb1_[A-Za-z0-9_-]{10,150}$/.test(k)){$('mapmsg').textContent='Paste the key starting with cb1_, not the tile URL.';return}
localStorage.setItem(storageName,k);$('cartokey').value='';modal.close();basemap(k);toast('Loading CARTO Voyager…')
}
function basemap(k){
clearTimeout(loadTimer)
if(streets)map.removeLayer(streets)
providerName=k?'CARTO Voyager':'OpenStreetMap'
let osm='<a style="display:inline;font-size:11px" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>'
let url=k?'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key='+encodeURIComponent(k):'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
let layer=streets=L.tileLayer(url,{maxZoom:19,attribution:osm+(k?' · <a style="display:inline;font-size:11px" href="https://carto.com/attributions">© CARTO</a>':'')})
let ok=false,errors=0
function fail(){
if(streets!==layer||ok)return
if(k){basemap('');toast('CARTO unavailable. Using OpenStreetMap. Check your key or domain restrictions.')}
else $('status').textContent='Street tiles unavailable · schematic view'
}
loadTimer=setTimeout(fail,15000)
layer.on('tileload',()=>{if(layer!==streets)return;ok=true;clearTimeout(loadTimer);if($('status').textContent.includes('unavailable'))$('status').textContent='Tap a station for departures'}).on('tileerror',()=>{if(++errors>=3)fail()}).addTo(map)
}
basemap(localStorage.getItem(storageName)||'')
function mark(p,n,c){return L.marker(pt(p),{icon:L.divIcon({className:'',html:'<div class=pin style="--c:'+c+'">'+I(n)+'</div>',iconAnchor:[18,40],iconSize:[36,40]}),zIndexOffset:1000}).addTo(pins).bindTooltip(label(p),{permanent:true,direction:'right',offset:[16,-23]})}
function focus(){pins.clearLayers();mark(A,'house','#00766c');mark(B,'map-pin','#ec6246');map.fitBounds([pt(A),pt(B)],{paddingTopLeft:[55,100],paddingBottomRight:[130,90],maxZoom:14});icons()}
function toggle(){document.body.classList.toggle('mapping');$('toggle').innerHTML=document.body.classList.contains('mapping')?I('list')+' Details':I('map')+' Map';map.invalidateSize();icons()}
function hideMap(){if(document.body.classList.contains('mapping'))toggle()}
$('toggle').onclick=toggle;$('toggle').innerHTML=I('map')+' Map'
$('controls').innerHTML=btn('key-round','','mapSettings()')+btn('locate-fixed','','gps(2)')+btn('scan','','fit()')+btn('plus','','map.zoomIn()')+btn('minus','','map.zoomOut()')
function fit(){map.fitBounds(metro.map(i=>pt(S[i])),{padding:[45,55]})}
function draw(n){
network=n;lines.clearLayers();vehicles.clearLayers()
$('filters').innerHTML=['Metro','Local','Both','Trains'].map((t,i)=>btn(['tram-front','train-front','layers','radio'][i],t,'draw('+i+')',n===i?'on':'')).join('')
$('status').textContent=n===3?'Estimated positions · timetable only':'Tap a station for departures'
let seen=new Set(),stops=new Set()
for(let [r,,,s] of T){
let k=R[r][2];if(k===2||n!==2&&k!==(n===1?1:0))continue
if(k===1&&s.some((i,j)=>j&&dist(S[i],S[s[j-1]])>6500))continue
for(let j=1;j<s.length;j++){
let a=s[j-1],b=s[j],key=Math.min(a,b)*1000+Math.max(a,b)
if(seen.has(key))continue;seen.add(key);stops.add(a);stops.add(b)
L.polyline([pt(S[a]),pt(S[b])],{color:color(r),weight:k?3:5,opacity:k?.68:.95,interactive:false}).addTo(lines)
}}
for(let i of rail)if(stops.has(i)||n===1&&S[i][3]===1||n===2){
let m=L.circleMarker(pt(S[i]),{radius:5,color:color(U[i][0]),weight:2.5,fillColor:'white',fillOpacity:1}).addTo(lines).on('click',()=>showStation(i))
m.bindTooltip(label(S[i]),{permanent:map.getZoom()>=14||map.getZoom()>=12&&n===0&&i%3===0,direction:'auto'})
}
if(n===3)animate();icons()
}
for(let [j,el] of [...$('controls').children].entries())el.setAttribute('aria-label',['Street map settings','Find me','Fit network','Zoom in','Zoom out'][j]);let moving=[]
function animate(){
if(network!==3)return
vehicles.clearLayers();moving=[]
let dt=ist(),t=timeOf(dt)+new Date().getSeconds()
for(let [g,d] of service(dt.slice(0,10))){
let [r,,,s,o,trips]=g;if(R[r][2])continue
for(let [start] of trips){
let u=t-start-d;if(u<0||u>=o.at(-1))continue
let j=o.findIndex(v=>v>u),a=pt(S[s[j-1]]),b=pt(S[s[j]]),q=(u-o[j-1])/(o[j]-o[j-1]),pos=a.map((v,k)=>v+(b[k]-v)*q)
if(!map.getBounds().pad(.2).contains(pos))continue
L.marker(pos,{icon:L.divIcon({className:'',html:'<div class=train style="--c:'+color(r)+'">'+I('tram-front')+'</div>',iconSize:[27,27]})}).addTo(vehicles).bindPopup(badge(r)+'<br>Estimated · towards '+esc(g[2])+'<br>Next · '+label(S[s[j]])+' '+clock(start+d+o[j]))
}}
icons()}
setInterval(animate,10000);map.on('zoomend',()=>draw(network));map.on('moveend',animate)
function go(p){stop();page=p;hideMap();$('nav').innerHTML=[tr('Plan trip','यात्रा','મુસાફરી'),tr('Stations','स्टेशन','સ્ટેશન'),tr('Saved','सेव किए','સાચવેલ')].map((s,i)=>btn(['route','train-front','bookmark'][i],s,'go('+i+')',p===i?'on':'')).join('');if(p===0)home();if(p===1)stations();if(p===2)bookmarks();panel.scrollTop=0;icons()}
function pick(title,sub,n,action,k=0){return '<button class=list onclick="'+action+'"><span class=tile style="'+['','background:#e7f0ff;color:#356bc4','background:#fff0db;color:#b86514','background:#f1e9ff;color:#8050b9'][k%4]+'">'+I(n)+'</span><span>'+title+'<small>'+sub+'</small></span>'+I('chevron-right')+'</button>'}
function home(){panel.scrollTop=0;
panel.innerHTML='<div class=hero><h1>'+tr('Where to?','कहाँ जाना है?','ક્યાં જવું છે?')+'</h1><p>'+tr('Plan your Mumbai journey','मुंबई की यात्रा','મુંબઈની મુસાફરી')+'</p></div><div class=pad><div class=fields>'+[A,B].map((p,i)=>'<label class=field>'+I(i?'map-pin':'circle-dot')+'<small>'+(i?tr('To','तक','સુધી'):tr('From','से','થી'))+'</small><input autocomplete=off id=f'+i+' value="'+label(p)+'" onfocus="this.select();suggest('+i+',String())" oninput="suggest('+i+',this.value)" onkeydown="enter(event)"></label>').join('')+btn('arrow-up-down','','swap()','swap')+'<div class=choices id=choices></div></div><div class="between options">'+btn('clock-3',when?when.slice(5).replace('T',' '):tr('Leave now','अभी','હમણાં'),'timing()')+btn('users',group+' '+tr('riders','यात्री','મુસાફર'),'party()')+btn('locate-fixed','GPS','gps(0)')+'</div>'+btn('route',tr('Find routes','रास्ते खोजें','માર્ગ શોધો'),'plan()','primary')+'<div class=between><h3>'+tr('Quick picks','लोकप्रिय जगहें','લોકપ્રિય સ્થળો')+'</h3>'+btn('house',tr('Back to hotel','होटल वापस','હોટેલ પાછા'),'backHotel()')+'</div>'+shortcuts.slice(0,7).map((p,i)=>pick(label(p),['Apollo Bandar, Colaba','Queen’s Necklace','Juhu','Bandra West','Railway station','Western Railway','Colaba'][i],['landmark','waves','palmtree','sunset','train-front','train-front','shopping-bag'][i],'choose(1,'+i+')',i)).join('')+'<small>Hotel Firdous uses an approximate Hazrat Abbas Street pin. Use GPS at the entrance for a more accurate start.</small></div>';focus();icons()}
function swap(){[A,B]=[B,A];home()}
function backHotel(){A=B;B=hotel;when='';home();gps(0,true)}
function choose(i,j){set(i,shortcuts[j])}
function set(i,p){if(i)B=p;else A=p;home()}
function search(q,only=false){
let t=q.toLowerCase().trim(),matches=[],rank=p=>p[0].toLowerCase().startsWith(t)?0:1
for(let p of (only?ids.map(i=>S[i]):[...shortcuts,...rail.map(i=>S[i]),...places,...ids.slice(rail.length).map(i=>S[i])]))if((p[0]+' '+(p[4]||'')).toLowerCase().includes(t))matches.push(p)
return [...new Map(matches.sort((a,b)=>rank(a)-rank(b)||a[0].length-b[0].length).map(p=>[p[0]+p[3]+p[4],p])).values()].slice(0,25)}
function suggest(i,q){idx=i;options=q?search(q):[hotel,...shortcuts.slice(0,7)];$('choices').innerHTML=btn('locate-fixed','Use my location','gps('+i+')')+options.map((p,j)=>btn('map-pin',label(p)+' · '+desc(p),'set(idx,options['+j+'])')).join('');icons()}
function enter(e){if(e.key==='Enter'&&options.length)set(idx,options[0]);if(e.key==='Escape')home()}
document.addEventListener('click',e=>{if($('choices')&&!e.target.closest('.fields'))$('choices').innerHTML=''})
function timing(){popup('Departure · IST','<input id=date type=datetime-local value="'+(when||ist())+'">'+btn('calendar','Set departure','changeTime(false)','primary')+btn('clock','Leave now','changeTime(true)'))}
function changeTime(now){when=now?'':$('date').value;modal.close();home()}
function party(){popup('Travellers','<div class=between>'+btn('minus','','count(-1)')+'<b id=count>'+group+'</b>'+btn('plus','','count(1)')+'</div>'+btn('check','Done','modal.close();home()','primary'))}
function count(n){group=Math.max(1,Math.min(50,group+n));$('count').textContent=group}


