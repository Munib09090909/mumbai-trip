const hotel=['Hotel Firdous',18.957433,72.836233],gateway=['Gateway of India',18.92196,72.83456],shortcuts=[gateway,['Marine Drive',18.94149,72.82385],['Juhu Beach',19.096895,72.827002],['Bandra Bandstand',19.05036,72.82134],['Bandra Terminus',19.06295,72.84154],S.find(x=>x[4]=='DDR'),['Colaba Causeway',18.919,72.831],hotel]
const ids=Object.keys(U).map(Number),rail=ids.filter(i=>S[i][3]<2),metro=rail.filter(i=>!S[i][3]),dist=(a,b)=>Math.hypot((a[1]-b[1])*111200,(a[2]-b[2])*105100),walk=d=>d<20?0:Math.ceil(d*1.28/75)*60,near=(a,arr=ids)=>arr.map(i=>[i,dist(a,S[i])]).sort((a,b)=>a[1]-b[1])
const ist=()=>new Date(Date.now()+19800000).toISOString().slice(0,16),clock=t=>new Date(Math.round(t/60)*60000).toISOString().slice(11,16)+(t>=86400?' +1':''),mins=t=>Math.ceil(t/60)+' min'
function service(date){
let midnight=Date.parse(date+'T00:00Z'),list=[]
for(let d of [-1,0,1]){
let dt=new Date(midnight+d*86400000),day=+dt.toISOString().slice(0,10).replaceAll('-',''),ok={}
for(let c in C){let [mask,l,h]=C[c];ok[c]=X[c+day]?X[c+day]==1:day>=l&&day<=h&&mask[(dt.getUTCDay()+6)%7]=='1'}
for(let g of T)if(ok[g[1]])list.push([g,d*86400])
}return list}
function lower(a,v){let l=0,h=a.length;while(l<h){let m=(l+h)>>1;if(a[m][0]<v)l=m+1;else h=m}return l}
function fare(r,i,j){return F[i+'-'+j+(r.endsWith('_AC')?'ac':'')]??null}
let changes={},grid={}
for(let i of ids)(grid[Math.floor(S[i][1]*100)*10000+Math.floor(S[i][2]*100)]??=[]).push(i)
function adj(i){let n=Math.floor(S[i][1]*100)*10000+Math.floor(S[i][2]*100);return [-10001,-10000,-9999,-1,0,1,9999,10000,10001].flatMap(k=>grid[n+k]||[])}
function routes(a,b,dt){
let time=+dt.slice(11,13)*3600+dt.slice(14)*60,list=service(dt.slice(0,10)),start=near(a),end=S.map(x=>dist(x,b)),results=[]
for(let mode of [0,1,2,3]){
let allowed=i=>mode==3||S[i][3]==mode,src=start.filter(([i])=>allowed(i)),limit=mode===2?900:2200,best=[],q=[]
for(let [i,d] of src){if(d>limit)break;best[i]=q[i]={t:time+walk(d)+180,legs:[]}}
if(!src.length||!best.length)continue
let patterns=list.filter(([[r],day])=>(mode===3||R[r][2]===mode)&&(day===0||day<0&&time<10800||day>0&&time>=72000))
for(let round=0;round<(mode===2?2:3);round++){
let next=[],updates=new Set()
for(let [g,day] of patterns){
let [r,c,h,s,o,tr]=g,trip=null,from,base=Infinity
for(let j=0;j<s.length;j++){
let i=s[j],arr=base+o[j]
if(trip&&arr<(best[i]?.t??Infinity)&&arr<=time+18000){
let k=s[from],leg={g,from,j,dep:base+o[from],arr,trip,price:fare(r,k,i)}
best[i]={t:arr,legs:[...q[k].legs,leg]};updates.add(i)
}
if(q[i]&&q[i].t<base+o[j]){
let z=tr[lower(tr,q[i].t-o[j]-day)]
if(z&&z[0]+day<base){trip=z;base=z[0]+day;from=j}
}
}
}
for(let i of updates){
let {t,legs}=best[i],d=end[i]
if(d<limit&&t+walk(d)<time+18000){
let price=legs.some(l=>l.price===null)?null:legs.reduce((n,l)=>n+l.price,0)
results.push({legs,price,time,arrival:t+walk(d),mode,score:t+walk(d)+round*360+(walk(d)+walk(dist(a,S[legs[0].g[3][legs[0].from]])))*.45})
}
if(round===2)continue
let nearby=changes[i]??=adj(i).filter(k=>Math.abs(S[k][1]-S[i][1])<.006&&dist(S[i],S[k])<550)
for(let k of nearby)if(allowed(k)){
let v=t+Math.max(300,walk(dist(S[i],S[k]))+180)
if(v<(next[k]?.t??Infinity)&&(k===i||v<(best[k]?.t??Infinity)))next[k]={t:v,legs}
}
}
q=next
}
}
let seen=new Set()
return results.sort((a,b)=>a.score-b.score).filter(x=>{let key=x.legs.map(l=>l.g[0]+':'+l.g[3][l.from]+':'+l.g[3][l.j]).join();if(seen.has(key))return false;seen.add(key);return true})
}
function departures(i,dt,to){
let arr=[]
for(let [g,d] of service(dt.slice(0,10))){
let j=g[3].indexOf(i);if(j<0||j===g[3].length-1||to!=null&&!g[3].slice(j+1).includes(to))continue
for(let [t,n] of g[5])arr.push({t:t+d+g[4][j],n,g,d})
}return arr.sort((a,b)=>a.t-b.t)}


