/* ---------- Things the owner changes ---------- */
// Sample items and prices until the owner sends the real menu.
const MENU=[
 {g:'Breakfast',items:[
  {id:'full',n:'Full breakfast',d:'Bacon, sausage, egg, beans, tomato, mushrooms and toast',p:850},
  {id:'small',n:'Small breakfast',d:'Bacon, sausage, egg and beans',p:600},
  {id:'veg',n:'Veggie breakfast',d:'Veggie sausage, egg, beans, tomato, mushrooms and toast',p:750}]},
 {g:'Hot sandwiches',sauce:1,items:[
  {id:'bacon',n:'Bacon',p:400},{id:'saus',n:'Sausage',p:400},{id:'egg',n:'Fried egg',p:350},
  {id:'best',n:'Bacon, sausage and egg',p:550}]},
 {g:'Cold sandwiches',items:[
  {id:'ham',n:'Ham salad',p:400},{id:'chz',n:'Cheese and pickle',p:380},{id:'tuna',n:'Tuna mayo',p:400},{id:'eggm',n:'Egg mayo',p:380}]},
 {g:'Hot drinks',drink:1,items:[
  {id:'tea',n:'Tea',p:180},{id:'cof',n:'Coffee',p:220},{id:'choc',n:'Hot chocolate',p:280}]}
];
// Minutes after midnight, by weekday (0 = Sunday). To be confirmed by the owner.
const HOURS={2:[420,870],3:[420,870],4:[420,870],5:[420,870],6:[420,870]};
const SHUT=['12-25','12-26','01-01'];   // month-day
const STAMPS=5;                         // five windows on the top deck
/* ---------------------------------------------- */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const gbp=p=>'£'+(p/100).toFixed(2);
const ITEM={};MENU.forEach(g=>g.items.forEach(i=>ITEM[i.id]={...i,sauce:g.sauce,drink:g.drink}));
// Draft storage: this phone only. The live version swaps these two lines for the database.
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('rb_'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('rb_'+k,JSON.stringify(v))}catch{}};
const pad=n=>String(n).padStart(2,'0');
const hm=m=>{const h=Math.floor(m/60),x=m%60;return (h%12||12)+(x?':'+pad(x):'')+(h<12?'am':'pm')};
function london(){const p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).forEach(x=>p[x.type]=+x.value);return{day:Date.UTC(p.year,p.month-1,p.day),min:p.hour*60+p.minute}}
function openOn(day){const d=new Date(day);return SHUT.includes(pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate()))?null:HOURS[d.getUTCDay()]||null}
function dayName(day,today){const n=Math.round((day-today)/864e5);return n===0?'Today':n===1?'Tomorrow':new Date(day).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short',timeZone:'UTC'})}
function status(){const t=london(),h=openOn(t.day);
 if(h&&t.min>=h[0]&&t.min<h[1])return{open:true,text:'Open now until '+hm(h[1])};
 for(let i=0;i<9;i++){const d=t.day+i*864e5,o=openOn(d);if(o&&(i||t.min<o[0]))return{open:false,text:'Shut now. Back '+dayName(d,t.day).replace(/^To/,'to')+' at '+hm(o[0])}}
 return{open:false,text:'Shut now'}}
function slots(){const t=london(),out=[];for(let i=0;i<10&&out.length<2;i++){const d=t.day+i*864e5,o=openOn(d);if(!o)continue;const a=[];for(let m=o[0]+15;m<=o[1]-15;m+=15)if(i||m>=t.min+20)a.push(m);if(a.length)out.push({label:dayName(d,t.day),times:a})}return out}
const cleanMob=v=>{let d=v.replace(/\D/g,'');if(d.startsWith('0044'))d=d.slice(4);else if(d.startsWith('44'))d=d.slice(2);if(d[0]!=='0')d='0'+d;return /^07\d{9}$/.test(d)?d.slice(0,5)+' '+d.slice(5):''};
function person(p,visit){const all=load('people',[]);let x=all.find(a=>a.mobile===p.mobile);
 if(!x){x={mobile:p.mobile,visits:0,stamps:0,spent:0,texts:false,joined:Date.now(),last:0};all.unshift(x)}
 for(const k in p)if(p[k]!==''&&p[k]!=null&&!(k==='texts'&&!p[k]))x[k]=p[k];
 if(visit){if(!visit.demo){x.visits++;x.spent+=visit.total||0}x.last=Date.now();if(x.pass)x.stamps=visit.free?0:Math.min(STAMPS,x.stamps+1)}
 save('people',all);return x}
