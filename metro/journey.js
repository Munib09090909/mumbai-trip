let dt,shown=[],selected=0
function dirs(a,b,mode='walking'){return '<a target=_blank rel=noopener href="https://www.google.com/maps/dir/?api=1&origin='+ll(a)+'&destination='+ll(b)+'&travelmode='+mode+'">'+I('navigation')+({walking:'Walking directions',driving:'Taxi route in Maps',transit:'Compare in Google Maps'}[mode])+'</a>'}
function plan(){
if($('f0')&&($('f0').value!==A[0]||$('f1').value!==B[0]))return toast('Choose a place from the suggestions first.')
if(dist(A,B)<20)return toast('Choose a different destination.')
dt=when||ist();panel.innerHTML='<div class=pad>Checking departures…</div>';panel.scrollTop=0
setTimeout(()=>{results=routes(A,B,dt);filter=0;sort=0;compare()},35)}
function compare(){stop();
let z=results.filter(x=>!filter||x.legs.every(l=>R[l.g[0]][2]===filter-1))
if(sort===1)z.sort((a,b)=>a.arrival-b.arrival)
if(sort===2)z=z.filter(x=>x.price!=null).sort((a,b)=>a.price-b.price||a.arrival-b.arrival)
let uniq=new Set();shown=z.filter(x=>{let k=x.legs.map(l=>R[l.g[0]][0]).join();if(uniq.has(k))return false;uniq.add(k);return true}).slice(0,8)
if(!filter&&!sort)for(let k of [0,1,2]){let x=z.find(x=>x.mode===k);if(x&&!shown.includes(x))shown.splice(k+1,0,x)}
let s='<div class=pad><div class=between>'+btn('pencil','Edit trip','go(0)')+btn('bookmark','Save','save()')+'</div><h2>'+label(B)+'</h2><small>From '+label(A)+' · '+dt.replace('T',' ')+' IST · '+group+' riders</small><div class="options row">'+['All','Metro','Local','Bus'].map((t,i)=>btn('',t,'filter='+i+';compare()',filter===i?'chip on':'chip')).join('')+'</div><select aria-label="Sort routes" onchange="sort=+this.value;compare()">'+['Recommended','Fastest','Cheapest · known fares'].map((t,i)=>'<option '+(i==sort?'selected':'')+' value='+i+'>'+t+'</option>').join('')+'</select><p class=note>Timetable estimates · no live delays. BEST stop times can be optimistic. Allow extra time.</p>'
s+=shown.map((x,i)=>'<button class=card onclick="details('+i+')"><div class=between><b style="font-size:20px">'+mins(x.arrival-x.time)+'</b>'+(x.price==null?'Fare unavailable':'₹'+x.price+' each · ₹'+x.price*group+' total')+'</div>'+x.legs.map(l=>badge(l.g[0])).join('')+'<small>Board '+clock(x.legs[0].dep)+' · '+label(S[x.legs[0].g[3][x.legs[0].from]])+'</small><div class=between>Arrive ~'+clock(x.arrival)+I('chevron-right')+'</div></button>').join('')||'<p class=warn>No matching trip found within 5 hours. Try another time or mode, or check Maps.</p>'
panel.innerHTML=s+dirs(A,B,'transit')+dirs(A,B,'driving')+dirs(A,B)+'<small>Search covers up to two transfers. Known fares only for price ranking. Check ticket prices before boarding.</small></div>';panel.scrollTop=0;focus();if(shown.length)plot(shown[0]);icons()}
function plot(x){pins.clearLayers();let a=A,points=[pt(a)]
function line(seq,c,dash){points.push(...seq);L.polyline(seq,{color:c,weight:dash?4:7,dashArray:dash?'5 8':null}).addTo(pins)}
for(let l of x.legs){let seq=l.g[3].slice(l.from,l.j+1).map(i=>pt(S[i]));line([pt(a),seq[0]],'#243e54',1);line(seq,color(l.g[0]));a=S[l.g[3][l.j]];for(let xy of seq)L.circleMarker(xy,{radius:4,weight:2,color:color(l.g[0]),fillOpacity:1,fillColor:'white'}).addTo(pins)}
line([pt(a),pt(B)],'#243e54',1);mark(A,'circle-dot','#00766c');mark(B,'map-pin','#ed6949');map.fitBounds(points,{paddingTopLeft:[45,80],paddingBottomRight:[100,100],maxZoom:15});icons()}
function walking(a,b){let d=dist(a,b);return d<20?'': '<div class=step><b>'+tr('Walk to ','पैदल जाएँ · ','ચાલીને જાઓ · ')+label(b)+'</b><small>~'+km(d*1.28)+' · '+mins(walk(d))+'</small>'+dirs(a,b)+'</div>'}
function details(i){
selected=i;current=shown[i];let x=current,a=A,s='<div class=pad><div class=between>'+btn('list','All routes','compare()')+btn('bookmark','Save','save()')+'</div><h2>'+label(B)+'</h2><p>'+mins(x.arrival-x.time)+' · Arrive ~'+clock(x.arrival)+'</p><small>'+dt.slice(0,10)+' · IST · estimated from schedules</small><br>'+btn('locate-fixed',watch===null?'Start GPS journey':'Stop GPS journey','track()','primary')+'<p class=note id=progress></p>'
if(A[0]===hotel[0]||B[0]===hotel[0])s+='<p class=warn>Hotel pin is approximate. Check 40 Hazrat Abbas Road, Samuel Street, Pala Gully.</p>'
for(let l of x.legs){
let [r,,h,st,o]=l.g,u=st[l.from],v=st[l.j],p=S[u],b=S[v],dep=departures(u,dt,v).filter(z=>z.g[0]===r&&z.g[2]===h&&z.t>=l.dep&&z.t<l.dep+21600),times=[...new Set(dep.map(z=>clock(z.t)))],last=dep.filter(z=>z.d===(l.dep>=86400?86400:0)).at(-1)
s+=walking(a,p)+'<div class=step>'+badge(r)+(l.price===null?'Fare unavailable':'₹'+l.price+' each')+'<p><b>'+clock(l.dep)+' · '+tr('Board at ','यहाँ चढ़ें · ','અહીં ચઢો · ')+label(p)+'</b></p>'+tr('Towards ','दिशा · ','તરફ · ')+esc(h||S[st.at(-1)][0])+(typeof l.trip[1]==='number'?'<small>Approx. every '+(l.trip[1]/60).toFixed(1)+' min</small>':l.trip[1]?' · #'+esc(l.trip[1]):'')+'<small>Departures · '+times.slice(0,3).join(' / ')+'</small>'+(last&&last.t-l.dep<1800?'<div class=warn>Near the last listed service to this terminus. Verify before travelling.</div>':'')+'<details><summary>'+ (l.j-l.from)+' stops · '+mins(l.arr-l.dep)+'</summary>'+st.slice(l.from+1,l.j+1).map((id,j)=>'<small>'+clock(l.dep+o[l.from+j+1]-o[l.from])+' · '+label(S[id])+'</small>').join('')+'</details><b>'+clock(l.arr)+' · '+tr('Get off at ','यहाँ उतरें · ','અહીં ઊતરો · ')+label(b)+'</b></div>';a=b}
panel.innerHTML=s+walking(a,B)+'<h3>'+clock(x.arrival)+' · '+label(B)+'</h3><p>'+(x.price===null?'Full fare unavailable':'₹'+x.price+' × '+group+' riders = ₹'+x.price*group)+'</p><p class=note>Check platform, exit and service changes locally. Walk distances are approximate. Routes on the map are schematic.</p>'+btn('compass','Explore nearby','nearby()')+dirs(A,B,'transit')+'</div>';panel.scrollTop=0;plot(x);icons()}
function save(){if(!saved.some(x=>ll(x[0])===ll(A)&&ll(x[1])===ll(B)))saved.push([A,B]);localStorage.saved=JSON.stringify(saved);toast('Saved on this device')}
function bookmarks(){panel.innerHTML='<div class=pad><h2>Saved trips</h2>'+(saved.map(([a,b],i)=>'<div class=between>'+pick(label(b),'From '+label(a),'bookmark','reuse('+i+')')+btn('trash-2','','removeTrip('+i+')')+'</div>').join('')||'<p class=note>Save a route to find it here.</p>')+'</div>';icons()}
function reuse(i){[A,B]=saved[i];when='';go(0)}
function removeTrip(i){saved.splice(i,1);localStorage.saved=JSON.stringify(saved);bookmarks()}
function nearby(){options=[...shortcuts,...places.filter(p=>/museum|garden|beach|fort$|temple|gallery|promenade|park$/i.test(p[0]))].filter(p=>dist(p,B)>40).sort((a,b)=>dist(a,B)-dist(b,B)).slice(0,8);popup('Near '+label(B),options.map((p,i)=>pick(label(p),km(dist(p,B))+' straight line','map-pin','modal.close();A=B;B=options['+i+'];when=String();go(0)')).join(''))}
function stations(){panel.innerHTML='<div class=pad><h2>Stations & stops</h2><input id=search placeholder="Search station or bus stop" oninput="stationList()">'+btn('locate-fixed','Nearest to me','gps(3)','chip')+'<div id=stationList></div></div>';stationList()}
function stationList(p=A){let q=$('search').value;let list=q?search(q,true).map(x=>S.indexOf(x)):near(p,rail).slice(0,30).map(x=>x[0]);$('stationList').innerHTML='<h3>'+(q?'Matches':'Nearest to '+label(p))+'</h3>'+list.map(i=>pick(label(S[i]),desc(S[i])+' · '+km(dist(p,S[i])),['tram-front','train-front','bus'][S[i][3]],'showStation('+i+')',S[i][3])).join('');icons()}
function showStation(i){stop();
station=i;hideMap();let p=S[i],now=ist(),t=timeOf(now),d=departures(i,now),groups={}
for(let z of d)if(z.d===0||z.t>=t&&z.t<t+10800)(groups[z.g[0]+'|'+z.g[2]]??=[]).push(z)
let body=Object.values(groups).sort((a,b)=>(a.find(z=>z.t>=t)?.t??1e8)-(b.find(z=>z.t>=t)?.t??1e8)).map(a=>{
let z=a[0],today=a.filter(v=>v.d===0),next=a.filter(v=>v.t>=t).slice(0,3)
return '<div class=card>'+badge(z.g[0])+'<b>'+esc(z.g[2])+'</b><p>'+(next.map(v=>clock(v.t)).join(' · ')||'No more today')+'</p><small>'+(next.length?'Next in ~'+mins(next[0].t-t):'')+(today.length?' · First '+clock(today[0].t)+' · Last '+clock(today.at(-1).t):'')+'</small></div>'}).join('')
panel.innerHTML='<div class=pad>'+btn('list','Stations','go(1)')+'<h2>'+label(p)+'</h2><small>'+desc(p)+' · timetable estimates · IST</small><div class="options row">'+btn('circle-dot','Start here','A=S[station];go(0)')+btn('map-pin','Go here','B=S[station];go(0)')+'</div><div id=board>'+ (body||'No service listed today')+'</div></div>';panel.scrollTop=0;pins.clearLayers();map.setView(pt(p),15);mark(p,'train-front','#00766c');icons()}
setInterval(()=>{if($('board')){let y=panel.scrollTop;showStation(station);panel.scrollTop=y}},60000)
function gps(k,run=false){
if(!navigator.geolocation)return toast('GPS unavailable. Choose a place manually.')
toast('Finding your position…')
navigator.geolocation.getCurrentPosition(({coords:c})=>{let p=[gpsName,c.latitude,c.longitude];toast('GPS accuracy ±'+Math.round(c.accuracy)+' m');if(k===2){locate(p);map.setView(pt(p),15)}else if(k===3){$('search').value='';stationList(p)}else{set(k,p);if(run)plan()}},()=>toast('Location unavailable. Allow GPS or choose a starting point.'),{enableHighAccuracy:true,timeout:15000})}
function locate(p){if(me)me.remove();me=L.circleMarker(pt(p),{radius:9,color:'white',weight:3,fillColor:'#2574ed',fillOpacity:1}).addTo(map)}
let alerts=new Set()
function stop(){if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null}
function track(){if(watch!==null){stop();details(selected);return}
if(!navigator.geolocation)return toast('GPS unavailable')
alerts.clear()
watch=navigator.geolocation.watchPosition(({coords:c})=>{
let p=[gpsName,c.latitude,c.longitude];locate(p)
let targets=current.legs.map(l=>S[l.g[3][l.j]]).concat([B]),target=targets.find(x=>!alerts.has(ll(x)))||B,d=dist(p,target)
if($('progress'))$('progress').textContent='GPS ±'+Math.round(c.accuracy)+' m · '+km(d)+' straight line to '+target[0]+'. Keep this screen open.'
if(d<450&&c.accuracy<180&&!alerts.has(ll(target))){alerts.add(ll(target));toast('Approaching '+target[0]);navigator.vibrate?.([300,150,300]);if('speechSynthesis'in window)speechSynthesis.speak(new SpeechSynthesisUtterance('Approaching '+target[0]))}
},()=>{stop();toast('GPS unavailable. Check location permissions.');if($('progress'))details(selected)},{enableHighAccuracy:true});details(selected)}
theme();draw(0);go(0)
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})

