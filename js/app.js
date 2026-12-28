/* Tyre Man ERP prototype v1.0 (Nov 2026). Front-end only: sample data in memory, resets on reload. See README.md. */
const TM_LOGO='assets/tyreman-logo.png';
/* ================= utilities ================= */
const $=s=>document.querySelector(s);
const $$=s=>document.querySelectorAll(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nf=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
const rs=v=>(v<0?'−':'')+'Rs '+nf.format(Math.abs(Math.round(v)));
const rsK=v=>{const a=Math.abs(v);const s=a>=1e6?(a/1e6).toFixed(a>=1e7?1:2).replace(/\.?0+$/,'')+'M':a>=1e3?Math.round(a/1e3)+'k':Math.round(a)+'';return (v<0?'−':'')+'Rs '+s};
const pct=(a,b)=>b?(a/b*100):0;
const pf=v=>v.toFixed(1)+'%';
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fd=s=>{const[y,m,d]=s.split('-');return `${+d} ${MONTHS[+m-1]} ${y}`};
const fds=s=>{const[,m,d]=s.split('-');return `${+d} ${MONTHS[+m-1]}`};
const iso=d=>d.toISOString().slice(0,10);
const addDays=(s,n)=>iso(new Date(new Date(s+'T00:00:00Z').getTime()+n*864e5));
const daysBetween=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
const TODAY=(()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)})(), START='2026-10-01';
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=mulberry(20261129);
const pick=a=>a[Math.floor(R()*a.length)];
const rand=(a,b)=>a+R()*(b-a);
const ri=(a,b)=>Math.floor(rand(a,b+1));
const wpick=list=>{let t=R()*list.reduce((s,x)=>s+x[1],0);for(const x of list){t-=x[1];if(t<=0)return x[0]}return list[list.length-1][0]};
const r100=v=>Math.round(v/100)*100;
const CATS=['Tyres','Rims','Oils & Parts','Services'];
const CATC={'Tyres':'var(--s1)','Rims':'var(--s2)','Oils & Parts':'var(--s3)','Services':'var(--s4)'};
const CHANNELS=['Shop','Online','Dealer'];
const ICON={
  ok:'<svg viewBox="0 0 12 12"><path d="M2.5 6.2l2.2 2.2 4.8-4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  warn:'<svg viewBox="0 0 12 12"><path d="M6 1.5l4.8 8.5H1.2z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 5v2.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  x:'<svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  clock:'<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 3.5V6l1.8 1.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  truck:'<svg viewBox="0 0 12 12"><path d="M1 3h6v5H1zM7 5h2.4L11 6.6V8H7z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><circle cx="3" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="9" r="1" fill="currentColor"/></svg>'
};

/* ================= master data ================= */
// Tyres: cost = target landed cost per tyre; price = retail; dealer = wholesale price
const SKUS=[
 {sku:'BFG-KO3-2656517',cat:'Tyres',brand:'BFGoodrich',name:'All-Terrain T/A KO3',size:'265/65 R17',spec:'120/117S',fits:['Toyota Fortuner','Toyota Hilux Revo','Toyota Prado'],cost:58000,price:72000,w:7,reorder:16},
 {sku:'BFG-KO3-2657016',cat:'Tyres',brand:'BFGoodrich',name:'All-Terrain T/A KO3',size:'265/70 R16',spec:'121/118S',fits:['Toyota Hilux Revo','Toyota Prado'],cost:54000,price:67500,w:3,reorder:8},
 {sku:'BFG-KO3-2856018',cat:'Tyres',brand:'BFGoodrich',name:'All-Terrain T/A KO3',size:'285/60 R18',spec:'118/115S',fits:['Toyota Land Cruiser V8'],cost:68000,price:86000,w:3,reorder:8},
 {sku:'BFG-TT-2656018',cat:'Tyres',brand:'BFGoodrich',name:'Trail-Terrain T/A',size:'265/60 R18',spec:'110T',fits:['Toyota Fortuner'],cost:56000,price:70000,w:3,reorder:8},
 {sku:'BFG-AC-2155517',cat:'Tyres',brand:'BFGoodrich',name:'Advantage Control',size:'215/55 R17',spec:'94V',fits:['Honda Civic RS','Toyota Corolla Altis'],cost:32000,price:40500,w:4,reorder:12},
 {sku:'TRC-2753519',cat:'Tyres',brand:'Tercelo',name:'Sport UHP',size:'275/35 R19',spec:'100Y XL',fits:['Mercedes-Benz C63','BMW 3 Series'],cost:33000,price:43000,w:1.5,reorder:8},
 {sku:'TRC-2454018',cat:'Tyres',brand:'Tercelo',name:'Sport UHP',size:'245/40 R18',spec:'97W XL',fits:['Mercedes-Benz C63','BMW 3 Series'],cost:26000,price:34500,w:1.5,reorder:8},
 {sku:'TRC-2254518',cat:'Tyres',brand:'Tercelo',name:'Sport UHP',size:'225/45 R18',spec:'95W XL',fits:['Honda Civic RS','BMW 3 Series'],cost:21500,price:28500,w:4,reorder:12},
 {sku:'TRC-2055516',cat:'Tyres',brand:'Tercelo',name:'Comfort Touring',size:'205/55 R16',spec:'91V',fits:['Honda Civic Reborn','Toyota Corolla Altis'],cost:15500,price:20500,w:8,reorder:24},
 {sku:'TRC-1856015',cat:'Tyres',brand:'Tercelo',name:'Comfort Touring',size:'185/60 R15',spec:'84H',fits:['Toyota Yaris','Changan Alsvin'],cost:12800,price:16800,w:6,reorder:20},
 {sku:'LL-GM-1956515',cat:'Tyres',brand:'Linglong',name:'Green-Max HP010',size:'195/65 R15',spec:'91H',fits:['Toyota Corolla GLi'],cost:11500,price:15200,w:10,reorder:32},
 {sku:'LL-GM-1856515',cat:'Tyres',brand:'Linglong',name:'Green-Max HP010',size:'185/65 R15',spec:'88H',fits:['Honda City','Toyota Yaris'],cost:10800,price:14300,w:8,reorder:24},
 {sku:'LL-GM-1756514',cat:'Tyres',brand:'Linglong',name:'Green-Max HP010',size:'175/65 R14',spec:'82H',fits:['Toyota Vitz','Suzuki Swift'],cost:9400,price:12500,w:6,reorder:20},
 {sku:'LL-CM-1656514',cat:'Tyres',brand:'Linglong',name:'Comfort Master',size:'165/65 R14',spec:'79T',fits:['Suzuki Cultus','Suzuki WagonR'],cost:8600,price:11400,w:8,reorder:24},
 {sku:'LL-CM-1556513',cat:'Tyres',brand:'Linglong',name:'Comfort Master',size:'155/65 R13',spec:'73T',fits:['Daihatsu Mira','Suzuki Alto'],cost:7200,price:9600,w:8,reorder:24},
 {sku:'LL-CM-1458013',cat:'Tyres',brand:'Linglong',name:'Comfort Master',size:'145/80 R13',spec:'75T',fits:['Suzuki Alto'],cost:6900,price:9200,w:10,reorder:32},
 {sku:'LL-CW-2656517',cat:'Tyres',brand:'Linglong',name:'Crosswind A/T',size:'265/65 R17',spec:'112T',fits:['Toyota Fortuner','Toyota Hilux Revo','Toyota Prado'],cost:29000,price:37500,w:5,reorder:16},
 {sku:'LL-CW-2256517',cat:'Tyres',brand:'Linglong',name:'Crosswind HP010',size:'225/65 R17',spec:'102H',fits:['Kia Sportage','Hyundai Tucson','Haval H6'],cost:18500,price:24500,w:6,reorder:20},
 // Rims: priced per set of 4
 {sku:'RIM-14-4100',cat:'Rims',brand:'Rota',name:'Grid 14" Gunmetal',size:'14×6.0 · 4×100 · ET35',spec:'Set of 4',fits:['Suzuki Alto','Suzuki Cultus','Suzuki WagonR','Daihatsu Mira','Toyota Vitz'],cost:46000,price:62000,w:5,reorder:6},
 {sku:'RIM-15-4100',cat:'Rims',brand:'Lenso',name:'Project D 15" Black machined',size:'15×6.5 · 4×100 · ET40',spec:'Set of 4',fits:['Honda City','Toyota Yaris','Toyota Vitz','Suzuki Swift'],cost:58000,price:78000,w:4,reorder:5},
 {sku:'RIM-16-5114',cat:'Rims',brand:'Japan Racing',name:'JR11 16" Silver',size:'16×7.0 · 5×114.3 · ET42',spec:'Set of 4',fits:['Honda Civic Reborn','Toyota Corolla GLi','Toyota Corolla Altis'],cost:72000,price:96000,w:4,reorder:5},
 {sku:'RIM-17-5114',cat:'Rims',brand:'Japan Racing',name:'JR18 17" Matte black',size:'17×7.5 · 5×114.3 · ET45',spec:'Set of 4',fits:['Honda Civic RS','Toyota Corolla Altis','Kia Sportage','Hyundai Tucson','Haval H6'],cost:96000,price:128000,w:3,reorder:4},
 {sku:'RIM-18-6139',cat:'Rims',brand:'Lenso',name:'MX Kraken 18" Matte bronze',size:'18×9.0 · 6×139.7 · ET20',spec:'Set of 4',fits:['Toyota Fortuner','Toyota Hilux Revo','Toyota Prado'],cost:148000,price:195000,w:3,reorder:4},
 {sku:'RIM-19-5112',cat:'Rims',brand:'Japan Racing',name:'JR28 19" Hyper silver',size:'19×8.5 · 5×112 · ET35',spec:'Set of 4',fits:['Mercedes-Benz C63','BMW 3 Series'],cost:165000,price:220000,w:1,reorder:2},
 {sku:'RIM-20-5150',cat:'Rims',brand:'Lenso',name:'Conquista 20" Gloss black',size:'20×8.5 · 5×150 · ET45',spec:'Set of 4',fits:['Toyota Land Cruiser V8'],cost:235000,price:310000,w:1,reorder:2},
 // Oils & parts
 {sku:'OIL-SH-HX8-4',cat:'Oils & Parts',brand:'Shell',name:'Helix HX8 5W-30, 4L',size:'4 litre',spec:'Synthetic',fits:[],cost:8400,price:10900,w:8,reorder:30},
 {sku:'OIL-TO-Q9-4',cat:'Oils & Parts',brand:'Total',name:'Quartz 9000 5W-40, 4L',size:'4 litre',spec:'Synthetic',fits:[],cost:9800,price:12600,w:5,reorder:20},
 {sku:'OIL-ZIC-X9-4',cat:'Oils & Parts',brand:'ZIC',name:'X9 5W-30, 4L',size:'4 litre',spec:'Synthetic',fits:[],cost:8900,price:11500,w:6,reorder:24},
 {sku:'OIL-TY-0W20-4',cat:'Oils & Parts',brand:'Toyota Genuine',name:'Motor oil 0W-20, 4L',size:'4 litre',spec:'Hybrid / new engines',fits:[],cost:10200,price:13400,w:3,reorder:12},
 {sku:'PRT-VALVE-4',cat:'Oils & Parts',brand:'Schrader',name:'Tubeless valve stems (pack of 4)',size:'Pack of 4',spec:'',fits:[],cost:350,price:800,w:10,reorder:80},
 {sku:'PRT-TPMS',cat:'Oils & Parts',brand:'Schrader',name:'TPMS sensor',size:'Each',spec:'433 MHz',fits:[],cost:6500,price:9500,w:2,reorder:12},
 {sku:'PRT-LOCK',cat:'Oils & Parts',brand:'McGard',name:'Wheel lock nut set',size:'Set',spec:'M12×1.5',fits:[],cost:7500,price:11000,w:2,reorder:10},
 {sku:'PRT-NUTS-20',cat:'Oils & Parts',brand:'Tyre Man',name:'Chrome lug nuts (20 pcs)',size:'Set of 20',spec:'M12×1.5',fits:[],cost:3200,price:5000,w:3,reorder:15},
 {sku:'PRT-HUBRING',cat:'Oils & Parts',brand:'Tyre Man',name:'Hub-centric rings (set of 4)',size:'Set of 4',spec:'',fits:[],cost:1200,price:2500,w:3,reorder:20},
];
// review data set: smaller volumes, so reorder levels are scaled down too
// review data set: a small product list with small reorder levels
{const KEEP={'LL-GM-1956515':10,'LL-GM-1856515':8,'LL-CM-1458013':10,'LL-CM-1656514':8,'LL-CW-2656517':8,'RIM-15-4100':2,'RIM-16-5114':3,'OIL-SH-HX8-4':8,'PRT-VALVE-4':10};
 const kept=SKUS.filter(s=>s.sku in KEEP);kept.forEach(s=>s.reorder=KEEP[s.sku]);SKUS.splice(0,SKUS.length,...kept)}
const SKU=id=>SKUS.find(s=>s.sku===id);
const skuName=s=>s.cat==='Tyres'?`${s.brand} ${s.size}`:s.cat==='Rims'?`${s.brand} ${s.name}`:`${s.brand} ${s.name}`;
const SERVICES={fit:{desc:'Fitting & balancing',price:600},align:{desc:'Wheel alignment',price:2500},n2:{desc:'Nitrogen fill',price:400},oil:{desc:'Oil change labour',price:800},rimfit:{desc:'Rim fitting & balancing',price:3000}};
const CARS=[['Suzuki Alto',.12],['Suzuki Cultus',.06],['Suzuki WagonR',.05],['Daihatsu Mira',.05],['Suzuki Swift',.04],['Toyota Vitz',.05],['Toyota Yaris',.07],['Honda City',.08],['Toyota Corolla GLi',.09],['Toyota Corolla Altis',.06],['Honda Civic Reborn',.07],['Honda Civic RS',.05],['Toyota Fortuner',.06],['Toyota Hilux Revo',.05],['Toyota Prado',.03],['Toyota Land Cruiser V8',.03],['Kia Sportage',.04],['Hyundai Tucson',.03],['Haval H6',.03],['Changan Alsvin',.03],['Mercedes-Benz C63',.01],['BMW 3 Series',.01]];
const CITIES=[['Lahore',.26],['Islamabad',.15],['Rawalpindi',.08],['Faisalabad',.08],['Multan',.08],['Hyderabad',.07],['Peshawar',.07],['Sialkot',.05],['Gujranwala',.05],['Quetta',.04],['Sukkur',.03],['Karachi (other areas)',.04]];
const COURIERS=[['TCS',.35],['Leopards',.3],['M&P',.2],['Trax',.15]];
const DEALERS=[['Al-Madina Tyres','Lahore'],['Shah Tyre House','Multan'],['Peshawar Auto Wheels','Peshawar'],['Hyderabad Tyre Centre','Hyderabad'],['Capital Wheel Point','Islamabad'],['Faisal Tyre Mart','Faisalabad'],['Sialkot Tyre Hub','Sialkot']];
const FN=['Ahmed','Ali','Hamza','Usman','Bilal','Zain','Saad','Omer','Hassan','Fahad','Danish','Kamran','Asad','Rizwan','Sana','Ayesha','Junaid','Talha','Haris','Shoaib','Faraz','Arsalan','Waleed','Taimoor','Mehwish','Areeba'];
const LN=['Khan','Malik','Qureshi','Sheikh','Siddiqui','Mirza','Abbasi','Baig','Hashmi','Jafri','Memon','Ansari','Rizvi','Shah','Butt'];
const SHOP_STAFF=['Asif','Rehan','Kashif'];
const phone=()=>`03${ri(0,4)}${ri(0,9)}-${ri(1000000,9999999)}`;
const cust=()=>({name:pick(FN)+' '+pick(LN),phone:phone()});
const RETAIL_POOL=Array.from({length:70},cust);

/* ================= vendors ================= */
const VENDOR_TYPES=['Tyre manufacturer','Tyre brand distributor','Rim manufacturer','Local supplier – oils','Local supplier – parts','Freight forwarder','Customs duties & taxes','Clearing agent','Transporter','Other'];
const COST_TYPES=['Freight forwarder','Customs duties & taxes','Clearing agent','Transporter'];
const VENDORS=[
 {id:'V-01',name:'Linglong Tyre Pakistan',type:'Tyre brand distributor',city:'Karachi',contact:'Kamran Sheikh',phone:'0321-2004417',terms:'40% advance, balance in 30 days'},
 {id:'V-02',name:'Wheel World Traders',type:'Local supplier – parts',city:'Karachi',contact:'Saleem Memon',phone:'0300-8231944',terms:'Cash on delivery'},
 {id:'V-03',name:'Metro Lubricants',type:'Local supplier – oils',city:'Karachi',contact:'Imran Siddiqui',phone:'0321-2245518',terms:'15 days credit'},
 {id:'V-07',name:'Seahawk Freight & Logistics',type:'Freight forwarder',city:'Karachi',contact:'Adnan Shah',phone:'0333-3109876',terms:'Paid on arrival'},
 {id:'V-08',name:'Pakistan Customs (WeBOC)',type:'Customs duties & taxes',city:'Karachi',contact:'—',phone:'—',terms:'Paid before release'},
 {id:'V-09',name:'Al-Hamd Clearing Agency',type:'Clearing agent',city:'Karachi (KICT)',contact:'Naveed Ahmed',phone:'0345-2027713',terms:'Paid on clearance'},
 {id:'V-10',name:'Karachi Goods Transport',type:'Transporter',city:'Karachi',contact:'Rafiq',phone:'0312-7764021',terms:'Cash'},
];
const VEN=id=>VENDORS.find(v=>v.id===id);
const COMP_VENDOR={'Sea freight & insurance':'V-07','Customs duties & taxes':'V-08','Port & clearing agent':'V-09','Transport to warehouse':'V-10'};
const vpay=[];let vpSeq=1;
/* ================= shipments, lots, stock moves ================= */
const ships=[], lots=[], moves=[], orders=[], expenses=[], payments=[];
let seq={SO:10001,EX:501,CL:301};
const nid=p=>`${p}-${seq[p]++}`;
function dotFor(date,monthsBack){const d=new Date(new Date(date)-monthsBack*30.4*864e5);const start=new Date(Date.UTC(d.getUTCFullYear(),0,1));const wk=Math.max(1,Math.min(52,Math.ceil(((d-start)/864e5+1)/7)));return String(wk).padStart(2,'0')+String(d.getUTCFullYear()).slice(2)}
function dotDate(dot){const wk=+dot.slice(0,2),y=2000+ +dot.slice(2);return iso(new Date(Date.UTC(y,0,1)+(wk-1)*7*864e5))}
const dotAgeM=dot=>daysBetween(dotDate(dot),TODAY)/30.4;
// type: Import (FOB + freight + duties + clearing + transport), Local (price + transport), Opening
function addShipment({id,vendor,origin,type,arrived,items,dutyRate=.43,label}){
  const supplier=VEN(vendor).name;
  const sh={id,vendor,supplier,origin,type,arrived,label,lines:[],costs:{}};
  const factor=type==='Import'?1+.065+dutyRate+.02+.01:type==='Local'?1.015:1;
  let fob=0;
  items.forEach(([sku,qty,dot])=>{if(qty<=0)return;const s=SKU(sku);const unit=Math.round(s.cost*rand(.97,1.03)/factor*factor);const fobUnit=unit/factor;fob+=fobUnit*qty;
    const lot={id:`${id}/${sku}`,ship:id,sku,qty,used:0,unit,base:fobUnit,date:arrived,dot:s.cat==='Tyres'?(typeof dot==='number'?dotFor(arrived,dot):dot):null};lots.push(lot);sh.lines.push(lot.id)});
  if(type==='Import')sh.costs={'Supplier invoice (FOB)':fob,'Sea freight & insurance':fob*.065,'Customs duties & taxes':fob*dutyRate,'Port & clearing agent':fob*.02,'Transport to warehouse':fob*.01};
  else if(type==='Local')sh.costs={'Supplier invoice':fob,'Transport to warehouse':fob*.015};
  else sh.costs={'Opening stock value':fob};
  sh.total=Object.values(sh.costs).reduce((a,b)=>a+b,0);
  // payment schedule
  const sched=type==='Import'?{'Supplier invoice (FOB)':-28,'Sea freight & insurance':-12,'Customs duties & taxes':-2,'Port & clearing agent':0,'Transport to warehouse':0}:{'Supplier invoice':0,'Transport to warehouse':0};
  if(type!=='Opening')Object.entries(sh.costs).forEach(([k,v])=>{const vid=COMP_VENDOR[k]||vendor;payments.push({id:`${id}·${k}`,ship:id,vendor:vid,date:addDays(arrived,sched[k]??0),comp:k,amount:v,paid:v,supplier:VEN(vid).name})});
  ships.push(sh);return sh;
}
const lotLeft=l=>l.qty-l.used;
function stockOf(sku,date=TODAY){return lots.filter(l=>l.sku===sku&&l.date<=date).reduce((s,l)=>s+lotLeft(l),0)}
function take(sku,qty,date,ref,kind,reason){
  const L=lots.filter(l=>l.sku===sku&&l.date<=date&&lotLeft(l)>0).sort((a,b)=>a.date<b.date?-1:1);
  if(L.reduce((s,l)=>s+lotLeft(l),0)<qty)return null;
  let left=qty,cost=0;const used=[];
  for(const l of L){if(!left)break;const q=Math.min(left,lotLeft(l));l.used+=q;left-=q;cost+=q*l.unit;moves.push({lot:l.id,ship:l.ship,sku,ref,date,qty:q,cost:q*l.unit,kind,reason:reason||''});used.push({lot:l.id,ship:l.ship,qty:q,unit:l.unit,dot:l.dot})}
  return{cost,used};
}
// sizing helper: split a total across SKUs of a brand by demand weight
function split(filter,total,dotMonths){const L=SKUS.filter(filter);const W=L.reduce((s,x)=>s+x.w,0);return L.map(s=>[s.sku,Math.max(4,Math.round(total*s.w/W/2)*2),dotMonths])}



/* ================= order generation ================= */
function fitSkus(car,cat){return SKUS.filter(s=>s.cat===cat&&s.fits.includes(car))}
function chooseFit(car,cat,qty,date){const opts=fitSkus(car,cat).filter(s=>stockOf(s.sku,date)>=qty);if(!opts.length)return null;return wpick(opts.map(s=>[s,s.w]))}
function buildOrder({date,channel,customer,phone,city,car,lines,staff,courier,dealer,fixedStatus}){
  const o={id:nid('SO'),date,channel,customer,phone,city,car,lines,staff:staff||'',dealer:!!dealer};
  o.revenue=lines.reduce((s,l)=>s+l.qty*l.price,0);
  o.cogs=lines.reduce((s,l)=>s+(l.cost||0),0);
  o.byCat={};lines.forEach(l=>{o.byCat[l.cat]=(o.byCat[l.cat]||0)+l.qty*l.price});
  o.cogsCat={};lines.forEach(l=>{o.cogsCat[l.cat]=(o.cogsCat[l.cat]||0)+(l.cost||0)});
  const age=daysBetween(date,TODAY);
  if(channel==='Online'){
    const tyres=lines.filter(l=>l.cat==='Tyres').reduce((s,l)=>s+l.qty,0),rims=lines.filter(l=>l.cat==='Rims').reduce((s,l)=>s+l.qty,0);
    const local=city.startsWith('Karachi');
    o.delivery={courier:local?'Tyre Man rider':courier,cn:local?'—':`${courier.slice(0,2).toUpperCase()}${ri(1000000,9999999)}`,cost:r100((local?500:1400)*tyres+(local?1500:4500)*rims+(lines.some(l=>l.cat==='Oils & Parts')?350:0))};
    o.status=fixedStatus||(age>6?(R()<.035?'Returned':'Delivered'):age>=2?(R()<.6?'Delivered':'In transit'):(R()<.5?'Packed':'In transit'));
    o.pay=R()<.65?'COD':'Bank transfer';
    if(o.status==='Returned'){o.delivery.cost*=2;o.returned={revenue:o.revenue,cogs:o.cogs};o.lines.forEach(l=>{if(l.used)l.used.forEach(u=>{const lot=lots.find(x=>x.id===u.lot);lot.used-=u.qty;moves.push({lot:u.lot,ship:u.ship,sku:l.sku,ref:o.id,date:addDays(date,ri(5,9)),qty:-u.qty,cost:-u.qty*u.unit,kind:'return',reason:'Customer refused COD, returned to stock'})})});o.revenue=0;o.cogs=0;o.byCat={};o.cogsCat={};o.paid=0;o.payStatus='Returned'}
    else if(o.pay==='COD'){o.paid=0;o.payStatus=o.status==='Delivered'?(age>8?'Paid':'With courier'):'Not collected'}
    else{o.paid=o.revenue;o.payStatus='Paid'}
    if(o.pay==='COD'&&o.payStatus==='Paid')o.paid=o.revenue;
  }else if(channel==='Dealer'){
    o.delivery={courier:'Daewoo cargo',cn:`DW${ri(100000,999999)}`,cost:r100(lines.reduce((s,l)=>s+l.qty,0)*260)};
    o.status=age>3?'Delivered':'In transit';o.pay='Dealer credit (30 days)';
    if(age>40){o.paid=o.revenue;o.payStatus='Paid'}else if(age>20){o.paid=R()<.6?o.revenue:Math.round(o.revenue*.5/1000)*1000;o.payStatus=o.paid>=o.revenue?'Paid':'Partial'}else{o.paid=R()<.25?Math.round(o.revenue*.4/1000)*1000:0;o.payStatus=o.paid?'Partial':'Unpaid'}
  }else{
    o.delivery=null;o.status='Completed';o.pay=pick(['Cash','Cash','Card','Bank transfer','JazzCash']);o.paid=o.revenue;o.payStatus='Paid';
  }
  orders.push(o);return o;
}
function lineFor(s,qty,date,ref){const t=take(s.sku,qty,date,ref,'sale');if(!t)return null;return{sku:s.sku,cat:s.cat,desc:skuName(s)+(s.cat==='Tyres'?` ${s.name}`:''),qty,price:s.price,cost:t.cost,used:t.used}}
function genRetail(date,channel){
  const car=wpick(CARS);const c=pick(RETAIL_POOL);const ref=`SO-${seq.SO}`;const lines=[];
  const kind=wpick(channel==='Shop'?[['tyres',.62],['rims',.1],['rimstyres',.04],['oil',.24]]:[['tyres',.78],['rims',.14],['rimstyres',.04],['oil',.04]]);
  if(kind==='tyres'||kind==='rimstyres'){const q=wpick([[4,.5],[2,.4],[1,.1]]);const s=chooseFit(car,'Tyres',q,date);if(s){const l=lineFor(s,q,date,ref);if(l)lines.push(l);if(channel==='Shop'){lines.push({cat:'Services',desc:SERVICES.fit.desc,qty:q,price:SERVICES.fit.price,cost:0});if(R()<.45)lines.push({cat:'Services',desc:SERVICES.align.desc,qty:1,price:SERVICES.align.price,cost:0});if(R()<.3)lines.push({cat:'Services',desc:SERVICES.n2.desc,qty:q,price:SERVICES.n2.price,cost:0})}if(R()<.5){const v=lineFor(SKU('PRT-VALVE-4'),1,date,ref);if(v)lines.push(v)}}}
  if(kind==='rims'||kind==='rimstyres'){const s=chooseFit(car,'Rims',1,date);if(s){const l=lineFor(s,1,date,ref);if(l)lines.push(l);if(channel==='Shop')lines.push({cat:'Services',desc:SERVICES.rimfit.desc,qty:1,price:SERVICES.rimfit.price,cost:0});if(R()<.45){const k=lineFor(SKU(R()<.6?'PRT-LOCK':'PRT-NUTS-20'),1,date,ref);if(k)lines.push(k)}if(R()<.3){const h=lineFor(SKU('PRT-HUBRING'),1,date,ref);if(h)lines.push(h)}}}
  if(kind==='oil'){const s=wpick(SKUS.filter(x=>x.cat==='Oils & Parts'&&x.sku.startsWith('OIL')).map(x=>[x,x.w]));const l=lineFor(s,1,date,ref);if(l)lines.push(l);if(channel==='Shop')lines.push({cat:'Services',desc:SERVICES.oil.desc,qty:1,price:SERVICES.oil.price,cost:0});if(R()<.08){const t=lineFor(SKU('PRT-TPMS'),4,date,ref);if(t)lines.push(t)}}
  if(!lines.some(l=>l.cat!=='Services'))return null;
  const city=channel==='Shop'?'Karachi':wpick(CITIES);
  return buildOrder({date,channel,customer:c.name,phone:c.phone,city,car,lines,staff:channel==='Shop'?pick(SHOP_STAFF):'Online desk',courier:wpick(COURIERS)});
}
function genDealer(date){
  const [name,city]=pick(DEALERS);const ref=`SO-${seq.SO}`;const lines=[];
  const n=ri(2,4);const pool=SKUS.filter(s=>s.cat==='Tyres'&&s.brand!=='BFGoodrich'||s.sku==='BFG-KO3-2656517');
  const chosen=new Set();while(chosen.size<n)chosen.add(wpick(pool.map(s=>[s,s.w])));
  chosen.forEach(s=>{const q=ri(1,4)*4;const stock=stockOf(s.sku,date);const qq=Math.min(q,Math.floor(Math.max(0,stock-8)/4)*4);if(qq<4)return;const t=take(s.sku,qq,date,ref,'sale');if(!t)return;const price=Math.round(s.cost*rand(1.12,1.16)/100)*100;lines.push({sku:s.sku,cat:'Tyres',desc:`${skuName(s)} ${s.name}`,qty:qq,price,cost:t.cost,used:t.used})});
  if(!lines.length)return null;
  return buildOrder({date,channel:'Dealer',customer:name,phone:phone(),city,car:'—',lines,staff:'Sales – Faraz',dealer:true});
}
function genClaim(date){
  // warranty / courier damage claim on an earlier order, replaced from stock
  const past=orders.filter(o=>o.date<date&&daysBetween(o.date,date)<60&&o.revenue>0&&o.lines.some(l=>l.cat==='Tyres'||l.cat==='Rims'));
  if(!past.length)return;
  const o=pick(past);const l=pick(o.lines.filter(x=>x.cat==='Tyres'||x.cat==='Rims'));
  const reason=l.cat==='Rims'?(o.channel==='Online'?'Courier damage – bent rim':'Paint defect – rim replaced'):wpick([['Warranty – sidewall bulge',.45],['Warranty – tread separation',.15],['Wrong size dispatched',.2],['Courier damage – cut sidewall',.2]]);
  const t=take(l.sku,1,date,o.id,'claim',reason);
  if(t)claims.push({id:nid('CL'),date,order:o.id,sku:l.sku,cat:l.cat,qty:1,cost:t.cost,reason,customer:o.customer,supplierCredit:reason.startsWith('Warranty')&&R()<.5?Math.round(t.cost*.5):0});
}
const claims=[];

/* ================= timeline ================= */
/* ================= review data: a small, hand-written set (Oct–Nov 2026) ================= */
// Stock received from vendors. Each receipt posts one bill to the vendor's ledger.
function receive({id,vendor,date,label,items,paid}){
  const v=VEN(vendor);
  const sh={id,vendor,supplier:v.name,origin:v.city,type:'Local',arrived:date,label,lines:[],costs:{}};
  let total=0;
  items.forEach(([sku,qty,unit,dot])=>{const s=SKU(sku);total+=qty*unit;const lot={id:`${id}/${sku}`,ship:id,sku,qty,used:0,unit,base:unit,date,dot:s.cat==='Tyres'?dot:null};lots.push(lot);sh.lines.push(lot.id)});
  sh.costs={'Supplier invoice':total};sh.total=total;ships.push(sh);
  const bill={id:`${id}·Supplier invoice`,ship:id,vendor,date,comp:'Supplier invoice',amount:total,paid:0,supplier:v.name};payments.push(bill);
  if(paid)recordVendorPayment(vendor,Math.round(total*paid),date,'Bank transfer','',bill.id);
}
// Orders: items are [sku, qty, price?]; services are [key, qty]
function order({date,channel,customer,phone,city,car,items,services=[],status,pay,payStatus,courier,staff}){
  const ref=`SO-${seq.SO}`;
  const lines=items.map(([sku,qty,price])=>{const s=SKU(sku);const t=take(sku,qty,date,ref,'sale');return{sku,cat:s.cat,desc:skuName(s)+(s.cat==='Tyres'?` ${s.name}`:''),qty,price:price??s.price,cost:t.cost,used:t.used}});
  services.forEach(([k,q])=>lines.push({cat:'Services',desc:SERVICES[k].desc,qty:q,price:SERVICES[k].price,cost:0}));
  const o=buildOrder({date,channel,customer,phone,city,car,lines,staff:staff||(channel==='Shop'?'Asif':channel==='Online'?'Online desk':'Sales – Faraz'),courier:courier||'TCS',dealer:channel==='Dealer',fixedStatus:status});
  if(status)o.status=status;if(pay)o.pay=pay;
  o.payStatus=payStatus;o.paid=payStatus==='Paid'?o.revenue:payStatus==='Partial'?Math.round(o.revenue*.5/1000)*1000:0;
  return o;
}
(function seed(){
  // stock in
  receive({id:'PUR-2610-01',vendor:'V-01',date:'2026-10-03',label:'Linglong tyres',paid:.6,items:[
    ['LL-GM-1956515',40,11500,'3126'],['LL-GM-1856515',30,10800,'3226'],['LL-CM-1458013',40,6900,'2224'],['LL-CM-1656514',24,8600,'3026'],['LL-CW-2656517',12,29000,'2926']]});
  receive({id:'PUR-2610-02',vendor:'V-02',date:'2026-10-05',label:'Alloy rims',paid:1,items:[['RIM-15-4100',4,58000],['RIM-16-5114',3,72000]]});
  receive({id:'PUR-2610-03',vendor:'V-03',date:'2026-10-06',label:'Engine oil & valves',paid:1,items:[['OIL-SH-HX8-4',20,8400],['PRT-VALVE-4',40,350]]});
  receive({id:'PUR-2611-01',vendor:'V-01',date:'2026-11-10',label:'Linglong restock',paid:0,items:[['LL-GM-1956515',24,11600,'4126']]});
  receive({id:'PUR-2611-02',vendor:'V-03',date:'2026-11-12',label:'Engine oil restock',paid:0,items:[['OIL-SH-HX8-4',12,8450]]});
  // 10 orders
  order({date:'2026-10-08',channel:'Shop',customer:'Ahmed Raza',phone:'0321-4456712',city:'Karachi',car:'Toyota Corolla GLi',items:[['LL-GM-1956515',4],['PRT-VALVE-4',1]],services:[['fit',4],['align',1]],pay:'Cash',payStatus:'Paid'});
  order({date:'2026-10-14',channel:'Online',customer:'Sana Iqbal',phone:'0333-7781204',city:'Lahore',car:'Honda City',items:[['LL-GM-1856515',4]],status:'Delivered',pay:'COD',payStatus:'Paid',courier:'Leopards'});
  order({date:'2026-10-19',channel:'Shop',customer:'Bilal Ansari',phone:'0300-2219845',city:'Karachi',car:'Toyota Fortuner',items:[['LL-CW-2656517',4]],services:[['fit',4],['n2',4]],pay:'Card',payStatus:'Paid',staff:'Rehan'});
  order({date:'2026-10-24',channel:'Dealer',customer:'Al-Madina Tyres',phone:'0423-7351180',city:'Lahore',car:'—',items:[['LL-CM-1458013',16,7900],['LL-CM-1656514',8,9800]],status:'Delivered',pay:'Dealer credit (30 days)',payStatus:'Paid'});
  order({date:'2026-10-30',channel:'Online',customer:'Usman Malik',phone:'0345-5120987',city:'Islamabad',car:'Honda Civic Reborn',items:[['RIM-16-5114',1]],status:'Delivered',pay:'Bank transfer',payStatus:'Paid',courier:'TCS'});
  order({date:'2026-11-04',channel:'Shop',customer:'Hira Siddiqui',phone:'0312-8840331',city:'Karachi',car:'Suzuki Cultus',items:[['LL-CM-1656514',4],['PRT-VALVE-4',1]],services:[['fit',4]],pay:'Cash',payStatus:'Paid',staff:'Kashif'});
  order({date:'2026-11-11',channel:'Shop',customer:'Faraz Memon',phone:'0301-2675590',city:'Karachi',car:'Suzuki Alto',items:[['OIL-SH-HX8-4',1]],services:[['oil',1]],pay:'Cash',payStatus:'Paid'});
  order({date:'2026-11-17',channel:'Dealer',customer:'Shah Tyre House',phone:'0613-4502217',city:'Multan',car:'—',items:[['LL-GM-1956515',12,13100],['LL-GM-1856515',8,12300]],status:'Delivered',pay:'Dealer credit (30 days)',payStatus:'Unpaid'});
  order({date:'2026-11-23',channel:'Online',customer:'Zain Abbasi',phone:'0322-9034418',city:'Faisalabad',car:'Toyota Yaris',items:[['RIM-15-4100',1],['LL-GM-1856515',4]],status:'Delivered',pay:'COD',payStatus:'With courier',courier:'M&P'});
  order({date:'2026-11-27',channel:'Online',customer:'Ayesha Khan',phone:'0336-4417762',city:'Rawalpindi',car:'Toyota Corolla GLi',items:[['LL-GM-1956515',2]],status:'In transit',pay:'COD',payStatus:'Not collected',courier:'TCS'});
  // one warranty claim, replaced from stock
  {const t=take('LL-CW-2656517',1,'2026-11-08','SO-10003','claim','Warranty – sidewall bulge');claims.push({id:nid('CL'),date:'2026-11-08',order:'SO-10003',sku:'LL-CW-2656517',cat:'Tyres',qty:1,cost:t.cost,reason:'Warranty – sidewall bulge',customer:'Bilal Ansari',supplierCredit:Math.round(t.cost*.5)})}
  // running costs
  [['2026-10-01','Rent','Shop rent – Oct',30000,'Bank transfer'],['2026-10-06','Utilities','Electricity (K-Electric) – Sep',8000,'Bank transfer'],
   ['2026-11-01','Rent','Shop rent – Nov',30000,'Bank transfer'],['2026-11-15','Marketing','Instagram ads',12000,'Card']]
   .forEach(([date,cat,desc,amount,method])=>expenses.push({id:nid('EX'),date,cat,desc,amount,method}));
})();

/* ================= saved data (kept in this browser) ================= */
const cpay=[]; // money received from customers (+) and refunds (−)
// the sample orders that are already paid get a matching payment record
orders.forEach(o=>{if(o.paid>0){const lag=o.channel==='Dealer'?20:o.pay==='COD'?7:0;const d=addDays(o.date,lag);
  cpay.push({id:`RC-${String(cpay.length+1).padStart(4,'0')}`,date:d>TODAY?TODAY:d,order:o.id,customer:o.customer,amount:o.paid,method:o.pay==='COD'?`COD via ${o.delivery?o.delivery.courier:'courier'}`:o.pay.startsWith('Dealer')?'Bank transfer':o.pay,note:''})}});
const STORE_KEY='tyreman-data-v1';
const DATA={savedAt:null,err:false};
function snapshot(){return{v:1,savedAt:new Date().toISOString(),seq:{...seq},vpSeq,ships,lots,moves,orders,expenses,payments,vpay,claims,cpay,vendors:VENDORS}}
const SAMPLE=JSON.stringify(snapshot());
function applySnapshot(d){
  const put=(a,b)=>a.splice(0,a.length,...(b||[]));
  put(ships,d.ships);put(lots,d.lots);put(moves,d.moves);put(orders,d.orders);put(expenses,d.expenses);put(payments,d.payments);
  put(vpay,d.vpay);put(claims,d.claims);put(cpay,d.cpay);put(VENDORS,d.vendors);
  seq={...seq,...d.seq};vpSeq=d.vpSeq||1;DATA.savedAt=d.savedAt?new Date(d.savedAt):null;
}
function saveData(){try{localStorage.setItem(STORE_KEY,JSON.stringify(snapshot()));DATA.savedAt=new Date();DATA.err=false}catch(_){DATA.err=true}}
function loadData(){try{const d=JSON.parse(localStorage.getItem(STORE_KEY)||'null');if(d&&d.v===1&&Array.isArray(d.orders)){applySnapshot(d);return true}}catch(_){}return false}
loadData();
const nextRc=()=>`RC-${String(cpay.reduce((m,c)=>Math.max(m,+String(c.id).slice(3)||0),0)+1).padStart(4,'0')}`;



/* ================= state ================= */
const S={view:'dashboard',period:'all',from:START,to:TODAY,cat:'All',ship:null,invTab:'Tyres',invQ:'',invBrand:'All',ordQ:'',ordCh:'All',ordPay:'All',delQ:'',delSt:'All',delCo:'All',ledQ:'',ledType:'All',custTab:'All',custQ:'',venQ:'',venType:'All',limit:40};
const PERIODS=(()=>{const m1=TODAY.slice(0,8)+'01',pmEnd=addDays(m1,-1),pm1=pmEnd.slice(0,8)+'01';
  return{mtd:['This month',m1,TODAY],last:['Last month',pm1,pmEnd],d30:['Last 30 days',addDays(TODAY,-29),TODAY],all:['All dates',START,TODAY],custom:['Custom dates',null,null]}})();
const inR=d=>d>=S.from&&d<=S.to;
const periodName=()=>S.period==='custom'?`${fds(S.from)} – ${fds(S.to)}`:PERIODS[S.period][0];
const VIEWS=[
 ['dashboard','Dashboard','Home','<path d="M3 3h6v8H3zM11 3h6v5h-6zM11 10h6v7h-6zM3 13h6v4H3z"/>'],
 ['inventory','Inventory','Stock','<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3"/><path d="M10 3v4M10 13v4M3 10h4M13 10h4"/>'],
 ['orders','Orders & Sales','Orders','<path d="M4 3h12v14H4zM7 7h6M7 10h6M7 13h4"/>'],
 ['deliveries','Deliveries & COD','Delivery','<path d="M1 5h11v8H1zM12 8h4l3 3v2h-7"/><circle cx="5" cy="15" r="1.6"/><circle cx="15" cy="15" r="1.6"/>'],
 ['customers','Customers & Dealers','Customers','<circle cx="10" cy="7" r="3.2"/><path d="M3.5 17c1-3.3 3.6-5 6.5-5s5.5 1.7 6.5 5"/>'],
 ['vendors','Vendors','Vendors','<path d="M3 17V8l7-4 7 4v9M7 17v-5h6v5"/>'],
 ['ledger','Transactions','Ledger','<path d="M3 5h14M3 10h14M3 15h14"/><path d="M6 3v14"/>'],
 ['financials','Financials','Finance','<path d="M3 17V9M8 17V5M13 17v-6M17 17V3"/>'],
];
const svg=ic=>`<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${ic}</svg>`;
const BOTTOM=['dashboard','inventory','orders','financials'];
function renderNav(){
  $('#nav').innerHTML=VIEWS.map(([k,l,,ic])=>`<a href="#${k}" class="${S.view===k?'on':''}" ${S.view===k?'aria-current="page"':''}>${svg(ic)}${l}</a>`).join('');
  $('#bnav').innerHTML=BOTTOM.map(k=>{const v=VIEWS.find(x=>x[0]===k);return `<a href="#${k}" class="${S.view===k?'on':''}">${svg(v[3])}${v[2]}</a>`}).join('')+`<button id="bMoreNav" class="${BOTTOM.includes(S.view)?'':'on'}">${svg('<circle cx="4" cy="10" r="1.4"/><circle cx="10" cy="10" r="1.4"/><circle cx="16" cy="10" r="1.4"/>')}More</button>`;
  $('#sheetIn').innerHTML='<div class="grab"></div>'+VIEWS.map(([k,l,,ic])=>`<a href="#${k}" class="${S.view===k?'on':''}">${svg(ic)}${l}</a>`).join('')+`<button class="row" id="bData2">${svg('<ellipse cx="10" cy="5" rx="6" ry="2.5"/><path d="M4 5v10c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V5M4 10c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5"/>')}Data &amp; backup</button><button class="row" id="bSignOut2">${svg('<path d="M8 4H4v12h4M13 6l4 4-4 4M17 10H8"/>')}Sign out</button>`;
  $('#bMoreNav').onclick=()=>$('#sheet').classList.add('open');
  $('#bSignOut2').onclick=signOut;$('#bData2').onclick=()=>{$('#sheet').classList.remove('open');modalData()};
}
function renderFilters(){
  const showCat=['dashboard','orders','financials','ledger'].includes(S.view);
  const showPeriod=!['inventory','shipments','parties'].includes(S.view);
  let h='';
  if(showPeriod){
    h+=`<select id="fPeriod" aria-label="Period">${Object.entries(PERIODS).map(([k,v])=>`<option value="${k}" ${S.period===k?'selected':''}>${v[0]}</option>`).join('')}</select>`;
    if(S.period==='custom')h+=`<input type="date" id="fFrom" aria-label="From date" value="${S.from}" min="2026-07-01" max="${TODAY}"><input type="date" id="fTo" aria-label="To date" value="${S.to}" min="2026-07-01" max="${TODAY}">`;
  }
  if(showCat)h+=`<div class="seg" role="group" aria-label="Category">${['All',...CATS].map(c=>`<button data-cat="${c}" class="${S.cat===c?'on':''}" aria-pressed="${S.cat===c}">${c}</button>`).join('')}</div>`;
  $('#filters').innerHTML=h;$('#filters').style.display=h?'':'none';
  const fp=$('#fPeriod');if(fp)fp.onchange=e=>{S.period=e.target.value;if(S.period!=='custom'){S.from=PERIODS[S.period][1];S.to=PERIODS[S.period][2]}render()};
  if($('#fFrom')){$('#fFrom').onchange=e=>{S.from=e.target.value||START;render()};$('#fTo').onchange=e=>{S.to=e.target.value||TODAY;render()}}
  $$('[data-cat]').forEach(b=>b.onclick=()=>{S.cat=b.dataset.cat;render()});
}

/* ================= computations ================= */
function claimCost(c){return c.cost-c.supplierCredit}
function fin(from=S.from,to=S.to){
  const D={};CATS.forEach(k=>D[k]={rev:0,cogs:0,deliv:0,claims:0});
  let nOrders=0,deliv=0;
  orders.forEach(o=>{if(o.date<from||o.date>to)return;if(o.revenue>0)nOrders++;
    Object.entries(o.byCat).forEach(([k,v])=>D[k].rev+=v);Object.entries(o.cogsCat).forEach(([k,v])=>D[k].cogs+=v);
    if(o.delivery&&o.delivery.courier!=='—'){deliv+=o.delivery.cost;const tot=o.returned?o.returned.revenue:o.revenue;const bc=o.returned?{}:o.byCat;
      if(o.returned){o.lines.forEach(l=>{D[l.cat].deliv+=o.delivery.cost*(l.qty*l.price)/tot})}else Object.entries(bc).forEach(([k,v])=>D[k].deliv+=o.delivery.cost*v/(tot||1))}});
  claims.forEach(c=>{if(c.date>=from&&c.date<=to)D[c.cat].claims+=claimCost(c)});
  const opex=expenses.filter(e=>e.date>=from&&e.date<=to).reduce((s,e)=>s+e.amount,0);
  const T={rev:0,cogs:0,deliv:0,claims:0};CATS.forEach(k=>{for(const f in T)T[f]+=D[k][f]});
  CATS.forEach(k=>{const x=D[k];x.gp=x.rev-x.cogs;x.opex=T.rev?opex*x.rev/T.rev:0;x.net=x.gp-x.deliv-x.claims-x.opex});
  T.gp=T.rev-T.cogs;T.opex=opex;T.net=T.gp-T.deliv-T.claims-opex;T.n=nOrders;
  return{D,T};
}
const selCat=(D,T)=>S.cat==='All'?T:D[S.cat];
function monthsIn(from,to){const out=[];let [y,m]=from.split('-').map(Number);const [ty,tm]=to.split('-').map(Number);while(y<ty||(y===ty&&m<=tm)){out.push(`${y}-${String(m).padStart(2,'0')}`);m++;if(m>12){m=1;y++}}return out}
const monthRange=k=>{const[y,m]=k.split('-').map(Number);const last=new Date(Date.UTC(y,m,0)).getUTCDate();let a=`${k}-01`,b=`${k}-${String(last).padStart(2,'0')}`;if(a<S.from)a=S.from;if(b>S.to)b=S.to;return[a,b]};
const mLabel=k=>{const[y,m]=k.split('-');let l=MONTHS[+m-1];const[a,b]=monthRange(k);const last=new Date(Date.UTC(+y,+m,0)).getUTCDate();if(+a.slice(8)!==1||+b.slice(8)!==last)l+=` ${+a.slice(8)}–${+b.slice(8)}`;return l};
function skuStock(s){const L=lots.filter(l=>l.sku===s.sku&&l.date<=TODAY&&lotLeft(l)>0);const qty=L.reduce((a,l)=>a+lotLeft(l),0);const val=L.reduce((a,l)=>a+lotLeft(l)*l.unit,0);const dots=L.filter(l=>l.dot).map(l=>l.dot);const oldest=dots.sort((a,b)=>dotDate(a)<dotDate(b)?-1:1)[0];return{qty,val,avg:qty?val/qty:s.cost,oldest,lots:L}}
function invValue(){const by={};['Tyres','Rims','Oils & Parts'].forEach(k=>by[k]=0);SKUS.forEach(s=>by[s.cat]+=skuStock(s).val);return by}
const orderCats=o=>[...new Set(o.lines.map(l=>l.cat))];
function ledger(){
  const L=[];
  orders.forEach(o=>{if(o.revenue>0)L.push({date:o.date,ref:o.id,type:'Sale',cats:orderCats(o),party:o.customer,desc:`${o.channel}: ${o.lines.filter(l=>l.cat!=='Services').map(l=>(l.qty>1?l.qty+'× ':'')+l.desc).join(', ')}`,in:o.revenue,out:0,status:o.payStatus});
    if(o.delivery&&o.delivery.cost)L.push({date:o.date,ref:o.id,type:'Delivery',cats:orderCats(o),party:o.delivery.courier,desc:`${o.returned?'Courier both ways (returned)':'Courier charges'} to ${o.city}`,in:0,out:o.delivery.cost,status:'Paid'})});
  payments.filter(p=>p.date<=TODAY).forEach(p=>{const sh=ships.find(s=>s.id===p.ship);L.push({date:p.date,ref:p.ship,type:'Purchase',cats:[...new Set(sh.lines.map(id=>SKU(lots.find(l=>l.id===id).sku).cat))],party:p.supplier,desc:`${p.comp} – ${sh.label}`,in:0,out:p.amount,status:p.paid>=p.amount-1?'Paid':p.paid>0?'Partial':'Unpaid'})});
  expenses.forEach(e=>L.push({date:e.date,ref:e.id,type:'Expense',cats:[],party:e.cat,desc:e.desc,in:0,out:e.amount,status:'Paid'}));
  cpay.forEach(p=>{const o=orders.find(x=>x.id===p.order);L.push({date:p.date,ref:p.order,type:p.amount<0?'Refund':'Payment',cats:o?orderCats(o):[],party:p.customer,desc:`${p.amount<0?'Refund':'Payment received'} · ${p.method}${p.note?' · '+p.note:''}`,in:p.amount>0?p.amount:0,out:p.amount<0?-p.amount:0,status:p.amount<0?'Refunded':'Received'})});
  claims.forEach(c=>L.push({date:c.date,ref:c.id,type:'Claim',cats:[c.cat],party:c.customer,desc:`${c.qty}× ${skuName(SKU(c.sku))} – ${c.reason}${c.supplierCredit?` (supplier credit ${rs(c.supplierCredit)})`:''}`,in:0,out:claimCost(c),status:'Written off'}));
  return L.sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(a.ref<b.ref?1:-1));
}

/* ================= render helpers ================= */
const catTag=c=>CATC[c]?`<span class="divtag"><i class="dot" style="background:${CATC[c]}"></i>${c}</span>`:`<span class="muted">${c}</span>`;
const payPill=p=>({Paid:`<span class="pill good">${ICON.ok}Paid</span>`,Partial:`<span class="pill warn">${ICON.clock}Partial</span>`,Unpaid:`<span class="pill crit">${ICON.x}Unpaid</span>`,'With courier':`<span class="pill warn">${ICON.truck}With courier</span>`,'Not collected':`<span class="pill neutral">${ICON.clock}Not collected</span>`,Returned:`<span class="pill crit">${ICON.x}Returned</span>`,'Written off':'<span class="pill neutral">Written off</span>',Voided:`<span class="pill crit">${ICON.x}Voided</span>`,Refunded:'<span class="pill neutral">Refunded</span>',Received:`<span class="pill good">${ICON.ok}Received</span>`})[p]||`<span class="pill neutral">${p}</span>`;
const statusPill=s=>({Delivered:`<span class="pill good">${ICON.ok}Delivered</span>`,'In transit':`<span class="pill info">${ICON.truck}In transit</span>`,Packed:`<span class="pill neutral">${ICON.clock}Packed</span>`,Returned:`<span class="pill crit">${ICON.x}Returned</span>`,Completed:'<span class="pill neutral">Completed</span>',Voided:`<span class="pill crit">${ICON.x}Voided</span>`})[s]||s;
const stockPill=(q,s)=>q===0?`<span class="pill crit">${ICON.x}Out of stock</span>`:q<s.reorder?`<span class="pill warn">${ICON.warn}Reorder</span>`:`<span class="pill good">${ICON.ok}OK</span>`;
const agePill=dot=>{if(!dot)return '–';const m=dotAgeM(dot);return m>24?`<span class="pill crit">${dot} · ${Math.floor(m/12)}y+</span>`:m>12?`<span class="pill warn">${dot} · ${Math.round(m)}m</span>`:`<span class="pill good">${dot} · ${Math.max(1,Math.round(m))}m</span>`};
const kpi=(l,v,m,cls='')=>`<div class="card kpi ${cls}"><span class="lbl">${l}</span><span class="val">${v}</span><span class="meta">${m}</span></div>`;
const cardH=(title,sub='',right='')=>`<div class="card-h"><h2>${title}</h2>${sub?`<span class="sub">${sub}</span>`:''}${right?`<div class="r">${right}</div>`:''}</div>`;
const td=(l,v,cls='')=>`<td data-l="${esc(l)}" class="${cls}">${v}</td>`;
function niceTicks(max){if(max<=0)return[0];const raw=max/4;const mag=10**Math.floor(Math.log10(raw));const step=[1,2,2.5,5,10].map(x=>x*mag).find(x=>x>=raw);const t=[];for(let v=0;v<=max+step*.001;v+=step)t.push(v);if(t[t.length-1]<max)t.push(t[t.length-1]+step);return t}
function roundTop(x,y,w,h,r){r=Math.min(r,h,w/2);return `M${x},${y+h}V${y+r}Q${x},${y} ${x+r},${y}H${x+w-r}Q${x+w},${y} ${x+w},${y+r}V${y+h}Z`}
const axisLbl=t=>t===0?'0':rsK(t).replace('Rs ','');
const CW=()=>innerWidth<640?380:720;
function stackedBars(cats,series){
  const W=CW(),h=W<500?260:300,P={l:46,r:6,t:24,b:30},iw=W-P.l-P.r,ih=h-P.t-P.b;
  const totals=cats.map((_,i)=>series.reduce((s,x)=>s+x.vals[i],0));
  const ticks=niceTicks(Math.max(...totals,1)),max=ticks[ticks.length-1];
  const gap=iw/cats.length,bw=Math.min(60,gap*.55);
  let g='';
  ticks.forEach(t=>{const y=P.t+ih-ih*t/max;g+=`<line class="gl" x1="${P.l}" x2="${W-P.r}" y1="${y}" y2="${y}"/><text x="${P.l-8}" y="${y+4}" text-anchor="end">${axisLbl(t)}</text>`});
  cats.forEach((c,i)=>{const x=P.l+gap*i+(gap-bw)/2;let y=P.t+ih;const vis=series.filter(s=>s.vals[i]>0);
    vis.forEach((s,k)=>{const hh=ih*s.vals[i]/max;y-=hh;const tip=`${c}\n${s.name}: ${rs(s.vals[i])}\nTotal: ${rs(totals[i])}`;
      g+=k===vis.length-1?`<path d="${roundTop(x,y,bw,hh,4)}" fill="${s.color}" stroke="var(--surface)" stroke-width="2" data-tip="${esc(tip)}"/>`:`<rect x="${x}" y="${y}" width="${bw}" height="${hh}" fill="${s.color}" stroke="var(--surface)" stroke-width="2" data-tip="${esc(tip)}"/>`});
    g+=`<text x="${x+bw/2}" y="${h-8}" text-anchor="middle">${esc(c)}</text>`;
    if(totals[i]>0)g+=`<text x="${x+bw/2}" y="${P.t+ih-ih*totals[i]/max-8}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${axisLbl(totals[i])}</text>`});
  g+=`<line class="ax" x1="${P.l}" x2="${W-P.r}" y1="${P.t+ih}" y2="${P.t+ih}"/>`;
  return `<div class="chart"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="Sales by month">${g}</svg></div>`;
}
function signedBars(cats,vals){
  const W=CW(),h=W<500?240:290,P={l:46,r:6,t:24,b:30},iw=W-P.l-P.r,ih=h-P.t-P.b;
  const mx=Math.max(...vals,0),mn=Math.min(...vals,0);
  const nt=niceTicks(Math.max(mx-mn,1)),step=nt[1]||1;
  const top=Math.ceil(mx/step)*step||step,bot=Math.ceil(-mn/step)*step,span=top+bot;
  const ticks=[];for(let v=-bot;v<=top+1e-6;v+=step)ticks.push(v);
  const y0=P.t+ih*top/span,gap=iw/cats.length,bw=Math.min(60,gap*.55);
  let g='';
  ticks.forEach(t=>{const y=y0-ih*t/span;g+=`<line class="gl" x1="${P.l}" x2="${W-P.r}" y1="${y}" y2="${y}"/><text x="${P.l-8}" y="${y+4}" text-anchor="end">${axisLbl(t)}</text>`});
  cats.forEach((c,i)=>{const v=vals[i],x=P.l+gap*i+(gap-bw)/2,hh=ih*Math.abs(v)/span;
    g+=v>=0?`<path d="${roundTop(x,y0-hh,bw,hh,4)}" fill="var(--accent-mark)" data-tip="${esc(c+'\nNet profit: '+rs(v))}"/>`:`<path d="M${x},${y0}H${x+bw}V${y0+hh-4}Q${x+bw},${y0+hh} ${x+bw-4},${y0+hh}H${x+4}Q${x},${y0+hh} ${x},${y0+hh-4}Z" fill="var(--crit)" data-tip="${esc(c+'\nNet loss: '+rs(v))}"/>`;
    g+=`<text x="${x+bw/2}" y="${v>=0?y0-hh-8:y0+hh+17}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${axisLbl(v)}</text><text x="${x+bw/2}" y="${h-8}" text-anchor="middle">${esc(c)}</text>`});
  g+=`<line class="ax" x1="${P.l}" x2="${W-P.r}" y1="${y0}" y2="${y0}"/>`;
  return `<div class="chart"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="Net profit by month">${g}</svg></div>`;
}
function hbars(rows,fmt=rs){
  if(!rows.length)return '<div class="empty">Nothing recorded in this period.</div>';
  const max=Math.max(...rows.map(r=>r.v),1);
  return `<div class="bars">${rows.map(r=>`<div class="bar-row" data-tip="${esc(r.tip||r.l+': '+fmt(r.v))}"><span class="lab" title="${esc(r.l)}">${esc(r.l)}</span><div class="bar-track"><div class="bar-fill ${r.cls||''}" style="width:${Math.max(1,r.v/max*100)}%;${r.cls?'':'background:'+(r.c||'var(--accent-mark)')}"></div></div><span class="v">${fmt(r.v)}${r.s?`<small>${r.s}</small>`:''}</span></div>`).join('')}</div>`;
}
const unitsFmt=v=>nf.format(v)+' pcs';
const ordersIn=()=>orders.filter(o=>inR(o.date)&&(S.cat==='All'||orderCats(o).includes(S.cat)));

/* ================= views ================= */
function vDashboard(){
  const {D,T}=fin();const X=selCat(D,T);
  const PV=fin(...prevRange(S.from,S.to)),PX=selCat(PV.D,PV.T);
  const O=ordersIn().filter(o=>o.revenue>0);
  const todayO=orders.filter(o=>o.date===TODAY&&o.revenue>0),tColl=cpay.filter(p=>p.date===TODAY).reduce((s,p)=>s+p.amount,0);
  const toSend=orders.filter(o=>o.delivery&&o.status==='Packed').length;
  const toCollect=orders.filter(o=>!o.voided&&o.status!=='Returned'&&!(o.pay==='COD'&&o.status!=='Delivered')).reduce((s,o)=>s+dueOf(o),0);
  const tyresSold=O.reduce((s,o)=>s+o.lines.filter(l=>l.cat==='Tyres').reduce((a,l)=>a+l.qty,0),0);
  const codCourier=orders.filter(o=>o.payStatus==='With courier').reduce((s,o)=>s+o.revenue,0);
  const months=monthsIn(S.from,S.to);
  const shown=S.cat==='All'?CATS:[S.cat];
  const series=shown.map(c=>({name:c,color:CATC[c],vals:months.map(k=>{const[a,b]=monthRange(k);return orders.filter(o=>o.date>=a&&o.date<=b).reduce((s,o)=>s+(o.byCat[c]||0),0)})}));
  const ch={};CHANNELS.forEach(c=>ch[c]={n:0,rev:0,gp:0});O.forEach(o=>{const x=ch[o.channel];x.n++;x.rev+=o.revenue;x.gp+=o.revenue-o.cogs});
  const chT=Object.values(ch).reduce((s,x)=>s+x.rev,0);
  const sizes={};O.forEach(o=>o.lines.filter(l=>l.cat==='Tyres').forEach(l=>{const s=SKU(l.sku).size;sizes[s]=(sizes[s]||0)+l.qty}));
  const topSizes=Object.entries(sizes).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k,v])=>({l:k,v,s:''}));
  const carsM={};O.filter(o=>o.car!=='—').forEach(o=>{carsM[o.car]=carsM[o.car]||{n:0,r:0};carsM[o.car].n++;carsM[o.car].r+=o.revenue});
  const topCars=Object.entries(carsM).sort((a,b)=>b[1].n-a[1].n).slice(0,7);
  const low=SKUS.map(s=>({s,q:stockOf(s.sku)})).filter(x=>x.q<x.s.reorder).sort((a,b)=>a.q/a.s.reorder-b.q/b.s.reorder).slice(0,6);
  const ageB=[['Under 6 months',0,6],['6–12 months',6,12],['1–2 years',12,24],['Over 2 years',24,999]].map(([l,a,b])=>{let q=0,v=0;lots.filter(x=>x.dot&&x.date<=TODAY&&lotLeft(x)>0).forEach(x=>{const m=dotAgeM(x.dot);if(m>=a&&m<b){q+=lotLeft(x);v+=lotLeft(x)*x.unit}});return{l,v:q,s:rsK(v),c:b>24?'var(--crit)':b>12?'var(--warn)':'var(--accent-mark)'}});
  return `
  <div class="card quick">
    <form id="qf" class="quick-search" role="search" onsubmit="return false"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="M13.5 13.5L18 18" stroke-linecap="round"/></svg><input type="search" id="qs" placeholder="Find a tyre or rim: size, brand or car (e.g. 195/65 or Corolla)" aria-label="Find stock"></form>
    <div class="quick-btns"><button class="btn pri" id="bSale">+ New sale</button><button class="btn" id="bAddStock">+ Add inventory</button><button class="btn" id="bExp">+ Expense</button></div>
  </div>
  <div class="card today" aria-label="Today">
    <div class="today-h"><b>Today</b><span>${fd(TODAY)}</span></div>
    <a class="t-stat" href="#orders" data-today="sales"><span>Sales</span><b>${rs(todayO.reduce((s,o)=>s+o.revenue,0))}</b><small>${todayO.length} order${todayO.length===1?'':'s'}</small></a>
    <a class="t-stat" href="#ledger" data-today="money"><span>Money collected</span><b>${rs(tColl)}</b><small>cash, bank and COD</small></a>
    <a class="t-stat" href="#deliveries" data-today="send"><span>Orders to send</span><b class="${toSend?'warn-t':''}">${toSend}</b><small>packed, not dispatched</small></a>
    <a class="t-stat" href="#customers" data-today="owed"><span>To collect</span><b>${rs(toCollect)}</b><small>customers, dealers and couriers</small></a>
  </div>
  ${accountsCards()}
  <div class="grid g-4">
    ${kpi('Sales',rs(X.rev),delta(X.rev,PX.rev)||`${T.n} orders · ${periodName()}`,'hl')}
    ${kpi('Net profit',`<span class="${X.net<0?'neg':''}">${rs(X.net)}</span>`,delta(X.net,PX.net)||`${pf(pct(X.net,X.rev))} of sales, after all costs`)}
    ${kpi('Tyres sold',nf.format(tyresSold),`${nf.format(Math.round(tyresSold/Math.max(1,daysBetween(S.from,S.to)+1)))} a day on average`)}
    ${kpi('COD with couriers',rs(codCourier),'delivered, not yet paid to you','alert')}
  </div>
  <div class="grid g-2">
    <div class="card">${cardH('Sales by month','',`<div class="legend">${shown.map(c=>`<span><i class="sw" style="background:${CATC[c]}"></i>${c}</span>`).join('')}</div>`)}${stackedBars(months.map(mLabel),series)}</div>
    <div class="card">${cardH('Sales by channel')}
      <div class="tbl-wrap"><table class="rt"><thead><tr><th>Channel</th><th class="n">Sales</th><th class="n">Share</th><th class="n">Margin</th></tr></thead><tbody>
      ${CHANNELS.map(c=>`<tr>${td('Channel',`<b>${c}</b><span class="sub-line">${ch[c].n} orders</span>`,'t')}${td('Sales',rsK(ch[c].rev),'n')}${td('Share',pf(pct(ch[c].rev,chT)),'n')}${td('Margin',pf(pct(ch[c].gp,ch[c].rev)),'n')}</tr>`).join('')}
      </tbody></table></div>
      <p class="note">Shop is walk-in sales at DHA. Online is Instagram and WhatsApp orders delivered nationwide. Dealer is wholesale to other tyre shops.</p></div>
  </div>
  <div class="grid g-2e">
    <div class="card">${cardH('Best-selling tyre sizes',periodName(),'<a class="btn sm" href="#inventory">Open stock</a>')}${hbars(topSizes,unitsFmt)}</div>
    <div class="card">${cardH('Top cars served',periodName())}
      <div class="tbl-wrap"><table class="rt"><thead><tr><th>Car</th><th class="n">Orders</th><th class="n">Sales</th></tr></thead><tbody>
      ${topCars.map(([k,v])=>`<tr>${td('Car',esc(k),'t')}${td('Orders',v.n,'n')}${td('Sales',rs(v.r),'n')}</tr>`).join('')}
      </tbody></table></div></div>
  </div>
  <div class="grid g-2e">
    <div class="card">${cardH('Low stock',`${SKUS.filter(s=>stockOf(s.sku)<s.reorder).length} items to reorder`)}
      <div class="tbl-wrap"><table class="rt"><thead><tr><th>Item</th><th class="n">In stock</th><th class="n">Reorder at</th><th></th></tr></thead><tbody>
      ${low.map(({s,q})=>`<tr class="click" tabindex="0" data-sku="${s.sku}">${td('Item',`${esc(skuName(s))}<span class="sub-line">${s.cat}${s.cat==='Tyres'?' · '+esc(s.name):''}</span>`,'t')}${td('In stock',`<b class="${q<s.reorder/2?'neg':''}">${q}</b>`,'n')}${td('Reorder at',s.reorder,'n')}${td('',`<button class="btn sm" data-reorder="${s.sku}">Reorder</button>`,'n act-cell')}</tr>`).join('')||emptyRow(4,'Nothing below its reorder level.')}
      </tbody></table></div></div>
    <div class="card">${cardH('Tyre stock by age','by DOT date code')}${hbars(ageB,unitsFmt)}
      <p class="note">Tyres over 2 years old are hard to sell at full price. Push them through dealers or offers first.</p></div>
  </div>`;
}

function shipStats(sh){
  const ids=new Set(sh.lines);let units=0,sold=0,claimed=0,left=0,soldRev=0,soldCost=0;
  sh.lines.forEach(id=>{const l=lots.find(x=>x.id===id);units+=l.qty;left+=lotLeft(l)});
  moves.filter(m=>m.ship===sh.id).forEach(m=>{if(m.kind==='sale'||m.kind==='return')sold+=m.qty;else claimed+=m.qty});
  return{units,sold,claimed,left};
}
function vShipments(){
  const arrived=ships.filter(s=>s.arrived<=TODAY),transit=ships.filter(s=>s.arrived>TODAY);
  const order={Import:0,Local:1,Opening:2};
  const list=[...transit,...arrived.sort((a,b)=>a.arrived<b.arrived?1:-1)];
  if(!S.ship||!ships.find(s=>s.id===S.ship))S.ship='CNT-2610-BFG';
  const sh=ships.find(s=>s.id===S.ship),st=shipStats(sh),inT=sh.arrived>TODAY;
  // per-line detail
  const L=sh.lines.map(id=>{const l=lots.find(x=>x.id===id);const s=SKU(l.sku);const mv=moves.filter(m=>m.lot===id);
    const sold=mv.filter(m=>m.kind==='sale'||m.kind==='return').reduce((a,m)=>a+m.qty,0);const claimed=mv.filter(m=>m.kind==='claim'||m.kind==='damage').reduce((a,m)=>a+m.qty,0);
    // revenue from this lot: price share of order lines
    let rev=0;orders.forEach(o=>{if(!o.revenue)return;o.lines.forEach(ln=>{if(ln.used)ln.used.forEach(u=>{if(u.lot===id)rev+=u.qty*ln.price})})});
    return{l,s,sold,claimed,left:lotLeft(l),rev,cost:sold*l.unit,claimCost:claimed*l.unit}});
  const revT=L.reduce((a,x)=>a+x.rev,0),costT=L.reduce((a,x)=>a+x.cost,0),claimT=L.reduce((a,x)=>a+x.claimCost,0);
  // where units went
  const byCh={},byCity={};
  orders.forEach(o=>{if(!o.revenue)return;let q=0;o.lines.forEach(ln=>{if(ln.used)ln.used.forEach(u=>{if(u.ship===sh.id)q+=u.qty})});if(q){byCh[o.channel]=(byCh[o.channel]||0)+q;byCity[o.city]=(byCity[o.city]||0)+q}});
  const comps=Object.entries(sh.costs);const compC=['var(--s1)','var(--s2)','var(--crit)','var(--s3)','var(--s4)'];
  const paid=payments.filter(p=>p.ship===sh.id).reduce((a,p)=>a+p.paid,0);
  return `
  <div class="grid g-4">
    ${kpi('Containers this period',ships.filter(s=>s.type==='Import'&&s.arrived<=TODAY).length,`${transit.length} on the water`)}
    ${kpi('Stock bought',rs(arrived.filter(s=>s.type!=='Opening').reduce((a,s)=>a+s.total,0)),'landed cost, Aug–Nov')}
    ${kpi('Duties & taxes paid',rs(payments.filter(p=>p.comp==='Customs duties & taxes'&&p.date<=TODAY).reduce((a,p)=>a+p.amount,0)),'customs on imports')}
    ${kpi('Damaged on arrival',rs(claims.filter(c=>c.reason.startsWith('Arrived')).reduce((a,c)=>a+claimCost(c),0)),'after supplier credit','alert')}
  </div>
  <div class="card">${cardH('Shipments','Click one to see its landed cost and where every unit went','<button class="btn pri" id="bAddStock">+ Add inventory</button>')}
    <div class="ships">${list.map(x=>{const t=shipStats(x),soldP=t.units?(t.sold/t.units*100):0;const it=x.arrived>TODAY;return `<button class="ship ${x.id===S.ship?'on':''}" data-ship="${x.id}" aria-pressed="${x.id===S.ship}">
      <div class="t"><b>${x.id}</b>${it?`<span class="pill info">${ICON.truck}Arrives ${fds(x.arrived)}</span>`:t.left===0?'<span class="pill neutral">Sold out</span>':`<span class="pill good">${Math.round(soldP)}% sold</span>`}</div>
      <div class="f">${esc(x.label)}</div>
      <div class="meter"><i style="width:${soldP}%;background:var(--accent-mark)"></i><i class="hatch" style="width:${t.units?t.claimed/t.units*100:0}%"></i></div>
      <div class="s"><span>${nf.format(t.units)} units · ${it?'on the water':fds(x.arrived)}</span><b>${rsK(x.total)}</b></div></button>`}).join('')}</div>
  </div>
  <div class="card">${cardH(sh.id,`${sh.vendor?`<a href="#vendors" data-vendor="${sh.vendor}" style="color:var(--accent-text);font-weight:600">${esc(sh.supplier)}</a>`:esc(sh.supplier)} · ${esc(sh.origin)} · ${inT?'arrives':'received'} ${fd(sh.arrived)}`)}
    <div class="stats">
      <div class="stat"><div class="l">Landed cost</div><div class="v">${rs(sh.total)}</div></div>
      <div class="stat"><div class="l">Units</div><div class="v">${nf.format(st.units)}</div></div>
      <div class="stat"><div class="l">Sold</div><div class="v">${nf.format(st.sold)} · ${pf(pct(st.sold,st.units))}</div></div>
      <div class="stat"><div class="l">Damaged / claims</div><div class="v ${st.claimed?'neg':''}">${st.claimed} · ${rsK(claimT)}</div></div>
    </div>
    <div class="section-label">Where the money went</div>
    <div class="cost-strip">${comps.map(([k,v],i)=>`<i style="width:${v/sh.total*100}%;background:${compC[i]}" data-tip="${esc(k)}: ${rs(v)} (${pf(pct(v,sh.total))})"></i>`).join('')}</div>
    <div class="legend" style="margin-bottom:18px">${comps.map(([k,v],i)=>`<span><i class="sw" style="background:${compC[i]}"></i>${esc(k)} ${rsK(v)}</span>`).join('')}</div>
    ${sh.type!=='Opening'?`<div class="summary"><span>Paid so far <b>${rs(paid)}</b></span><span>Still to pay <b class="${sh.total-paid>1?'neg':''}">${rs(Math.max(0,sh.total-paid))}</b></span>${!inT?`<span>Sold for <b>${rs(revT)}</b></span><span>Profit on units sold <b>${rs(revT-costT)}</b></span>`:''}</div>`:''}
    <div class="tbl-wrap"><table class="rt"><thead><tr><th>Item</th><th class="n">Units</th><th class="n">Landed / unit</th><th class="n">Sold</th><th class="n">Damaged</th><th class="n">Left</th><th class="n">Profit so far</th></tr></thead><tbody>
    ${L.map(x=>`<tr class="click" tabindex="0" data-sku="${x.s.sku}">${td('Item',`${esc(skuName(x.s))}<span class="sub-line">${esc(x.s.cat==='Tyres'?x.s.name+(x.l.dot?' · DOT '+x.l.dot:''):x.s.cat)}</span>`,'t')}${td('Units',x.l.qty,'n')}${td('Landed / unit',rs(x.l.unit),'n')}${td('Sold',x.sold,'n')}${td('Damaged',x.claimed||'–','n '+(x.claimed?'neg':''))}${td('Left',`<b>${x.left}</b>`,'n')}${td('Profit so far',rs(x.rev-x.cost-x.claimCost),'n '+(x.rev-x.cost-x.claimCost<0?'neg':''))}</tr>`).join('')}
    </tbody><tfoot><tr>${td('','Total','t')}${td('Units',nf.format(st.units),'n')}${td('','','n hide-m')}${td('Sold',nf.format(st.sold),'n')}${td('Damaged',st.claimed,'n')}${td('Left',nf.format(st.left),'n')}${td('Profit so far',rs(revT-costT-claimT),'n')}</tr></tfoot></table></div>
  </div>
  ${!inT&&st.sold?`<div class="grid g-2e">
    <div class="card">${cardH('Units sold by channel')}${hbars(Object.entries(byCh).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({l:k,v})),unitsFmt)}</div>
    <div class="card">${cardH('Units sold by city')}${hbars(Object.entries(byCity).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k,v])=>({l:k,v})),unitsFmt)}</div>
  </div>`:''}`;
}

function vInventory(){
  const inv=invValue();
  const q=S.invQ.toLowerCase().replace(/\s+/g,'');
  const tabs=[['Tyres','Tyres'],['Rims','Rims'],['Oils & Parts','Oils & parts']];
  const brands=[...new Set(SKUS.filter(s=>s.cat===S.invTab).map(s=>s.brand))];
  const list=SKUS.filter(s=>s.cat===S.invTab&&(S.invBrand==='All'||s.brand===S.invBrand)&&(!q||[s.brand,s.name,s.size,s.sku,...s.fits].join(' ').toLowerCase().replace(/\s+/g,'').includes(q))).map(s=>({s,...skuStock(s)}));
  const old=lots.filter(l=>l.dot&&l.date<=TODAY&&lotLeft(l)>0&&dotAgeM(l.dot)>24).reduce((a,l)=>a+lotLeft(l),0);
  const tyre=S.invTab==='Tyres',rim=S.invTab==='Rims';
  const body=`<table class="rt"><thead><tr><th>${tyre?'Tyre':rim?'Rim (set of 4)':'Item'}</th><th>${tyre?'Size':rim?'Size · PCD · offset':'Pack'}</th>${tyre||rim?'<th>Fits</th>':''}<th class="n">In stock</th>${tyre?'<th>Oldest DOT</th>':''}<th class="n">Landed cost</th><th class="n">Price</th><th class="n">Stock value</th><th>Status</th></tr></thead><tbody>
    ${list.map(x=>`<tr class="click" tabindex="0" data-sku="${x.s.sku}">${td('Item',`${esc(x.s.brand)} ${esc(x.s.name)}${tyre?`<span class="sub-line">${esc(x.s.spec)}</span>`:''}`,'t')}${td(tyre?'Size':rim?'Size':'Pack',esc(x.s.size))}${tyre||rim?td('Fits',x.s.fits.slice(0,3).map(f=>`<span class="tag">${esc(f.replace(/^(Toyota|Honda|Suzuki|Daihatsu|Kia|Hyundai|Haval|Changan|Mercedes-Benz|BMW) /,''))}</span>`).join('')+(x.s.fits.length>3?`<span class="tag">+${x.s.fits.length-3}</span>`:'')):''}${td('In stock',`<b>${x.qty}</b>`,'n')}${tyre?td('Oldest DOT',agePill(x.oldest)):''}${td('Landed cost',rs(x.avg),'n')}${td('Price',rs(x.s.price),'n')}${td('Stock value',rs(x.val),'n')}${td('Status',x.qty<x.s.reorder?`${stockPill(x.qty,x.s)} <button class="btn sm" data-reorder="${x.s.sku}">Reorder</button>`:stockPill(x.qty,x.s))}</tr>`).join('')||emptyRow(9,'No items match. Try a size like 265/65 or a car like Fortuner.','<button class="btn sm" data-clear="inventory">Clear search</button>')}
    </tbody><tfoot><tr>${td('','Total','t')}${td('','','hide-m')}${tyre||rim?td('','','hide-m'):''}${td('In stock',nf.format(list.reduce((a,x)=>a+x.qty,0)),'n')}${tyre?td('','','hide-m'):''}${td('','','hide-m')}${td('','','hide-m')}${td('Stock value',rs(list.reduce((a,x)=>a+x.val,0)),'n')}${td('','','hide-m')}</tr></tfoot></table>`;
  return `<div class="grid g-4">
    ${kpi('Total stock value',rs(Object.values(inv).reduce((a,b)=>a+b,0)),'at landed cost','hl')}
    ${kpi('Tyres',nf.format(SKUS.filter(s=>s.cat==='Tyres').reduce((a,s)=>a+stockOf(s.sku),0))+' pcs',rs(inv.Tyres))}
    ${kpi('Rims',nf.format(SKUS.filter(s=>s.cat==='Rims').reduce((a,s)=>a+stockOf(s.sku),0))+' sets',rs(inv.Rims))}
    ${kpi('Tyres over 2 years old',nf.format(old)+' pcs','by DOT code, sell these first',old?'alert':'')}
  </div>
  <div class="card"><div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" aria-selected="${S.invTab===k}" class="${S.invTab===k?'on':''}" data-inv="${k}">${l}</button>`).join('')}</div>
    <div class="toolbar"><input type="search" id="iq" placeholder="${tyre?'Search size, brand or car (e.g. 265/65 or Fortuner)':rim?'Search size, PCD or car':'Search item or brand'}" value="${esc(S.invQ)}" aria-label="Search stock">
      <select id="ib" aria-label="Brand"><option value="All">All brands</option>${brands.map(b=>`<option ${S.invBrand===b?'selected':''}>${b}</option>`).join('')}</select>
      <div class="r"><button class="btn" id="bDlInv">Download Excel</button><button class="btn pri" id="bAddStock">+ Add inventory</button></div></div>
    <div class="tbl-wrap">${body}</div></div>`;
}

function filteredOrders(){
  const q=S.ordQ.toLowerCase();
  return ordersIn().filter(o=>(S.ordCh==='All'||o.channel===S.ordCh)&&(S.ordPay==='All'||o.payStatus===S.ordPay)&&(!q||[o.id,o.customer,o.car,o.city,o.phone,...o.lines.map(l=>l.desc)].join(' ').toLowerCase().includes(q))).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(a.id<b.id?1:-1));
}
function vOrders(){
  const O=filteredOrders();
  const tot=O.reduce((s,o)=>s+o.revenue,0),paid=O.reduce((s,o)=>s+Math.min(o.paid,o.revenue),0),gp=O.reduce((s,o)=>s+o.revenue-o.cogs,0);
  return `<div class="card">
  <div class="toolbar"><input type="search" id="oq" placeholder="Search customer, car, city or tyre size" value="${esc(S.ordQ)}" aria-label="Search orders">
    <select id="oc" aria-label="Channel"><option value="All">All channels</option>${CHANNELS.map(c=>`<option ${S.ordCh===c?'selected':''}>${c}</option>`).join('')}</select>
    <select id="op" aria-label="Payment"><option value="All">All payments</option>${['Paid','Partial','Unpaid','With courier','Not collected','Returned','Voided'].map(c=>`<option ${S.ordPay===c?'selected':''}>${c}</option>`).join('')}</select>
    <div class="r"><button class="btn" id="bDlOrd">Download Excel</button><button class="btn" id="bManual">+ Manual invoice</button><button class="btn pri" id="bSale">+ New sale</button></div></div>
  <div class="summary"><span>Orders <b>${O.length}</b></span><span>Billed <b>${rs(tot)}</b></span><span>Received <b>${rs(paid)}</b></span><span>Still owed <b class="${tot-paid>0?'neg':''}">${rs(tot-paid)}</b></span><span>Gross profit <b>${rs(gp)}</b></span></div>
  <div class="tbl-wrap"><table class="rt"><thead><tr><th>Customer</th><th>City</th><th>Car</th><th>Items</th><th class="n">Amount</th><th>Payment</th></tr></thead><tbody>
  ${O.slice(0,S.limit).map(o=>`<tr class="click" tabindex="0" data-order="${o.id}">${td('Order',`${esc(o.customer)}<span class="sub-line">${o.channel} · ${fds(o.date)}</span>`,'t')}${td('City',esc(o.city))}${td('Car',esc(o.car))}${td('Items',`<div class="clip">${esc(o.lines.filter(l=>l.cat!=='Services').map(l=>(l.qty>1?l.qty+'× ':'')+l.desc).join(', '))}</div>`)}${td('Amount',o.voided?`<s class="muted">${rs(o.voided.revenue)}</s>`:`<b>${rs(o.revenue||o.returned?.revenue||0)}</b>`,'n')}${td('Payment',payPill(o.payStatus)+(o.voided?'':` <button class="btn sm" data-inv="${o.id}">Invoice</button>`))}</tr>`).join('')||emptyRow(7,'No orders match these filters.','<button class="btn sm" data-clear="orders">Clear filters</button><button class="btn sm pri" data-newsale>+ New sale</button>')}
  </tbody></table></div>${O.length>S.limit?`<div class="more"><button class="btn" id="bMore">Show more (${O.length-S.limit} left)</button></div>`:''}</div>`;
}

function vDeliveries(){
  const base=orders.filter(o=>inR(o.date)&&o.delivery);
  const q=S.delQ.toLowerCase();
  const D=base.filter(o=>(S.delSt==='All'||o.status===S.delSt)&&(S.delCo==='All'||o.delivery.courier===S.delCo)&&(!q||[o.id,o.customer,o.city,o.delivery.cn,o.phone].join(' ').toLowerCase().includes(q))).sort((a,b)=>a.date<b.date?1:-1);
  const online=base.filter(o=>o.channel==='Online');
  const delivered=online.filter(o=>o.status==='Delivered').length,returned=online.filter(o=>o.status==='Returned').length;
  const withC=orders.filter(o=>o.payStatus==='With courier'),notC=orders.filter(o=>o.payStatus==='Not collected');
  const cost=base.reduce((s,o)=>s+o.delivery.cost,0);
  const byCo={};withC.forEach(o=>{byCo[o.delivery.courier]=(byCo[o.delivery.courier]||0)+o.revenue});
  const couriers=[...new Set(orders.filter(o=>o.delivery).map(o=>o.delivery.courier))];
  return `<div class="grid g-4">
    ${kpi('Online orders',online.length,`${pf(pct(delivered,online.length))} delivered`,'hl')}
    ${kpi('Returned',returned,`${pf(pct(returned,online.length))} of online orders`,returned?'alert':'')}
    ${kpi('COD with couriers',rs(withC.reduce((s,o)=>s+o.revenue,0)),`${withC.length} order${withC.length===1?'':'s'} delivered, payment pending`)}
    ${kpi('Delivery costs',rs(cost),`${pf(pct(cost,base.reduce((s,o)=>s+o.revenue,0)))} of delivered sales`)}
  </div>
  <div class="grid">
    <div class="card"><div class="toolbar"><input type="search" id="dq" placeholder="Search tracking no., city or customer" value="${esc(S.delQ)}" aria-label="Search deliveries">
      <select id="ds" aria-label="Status"><option value="All">All statuses</option>${['Packed','In transit','Delivered','Returned'].map(s=>`<option ${S.delSt===s?'selected':''}>${s}</option>`).join('')}</select>
      <select id="dc" aria-label="Courier"><option value="All">All couriers</option>${couriers.map(c=>`<option ${S.delCo===c?'selected':''}>${c}</option>`).join('')}</select></div>
      <div class="tbl-wrap"><table class="rt"><thead><tr><th>Customer</th><th>City</th><th>Courier</th><th>Status</th><th class="n">COD</th><th>Payment</th></tr></thead><tbody>
      ${D.slice(0,S.limit).map(o=>`<tr class="click" tabindex="0" data-order="${o.id}">${td('Order',`${esc(o.customer)}<span class="sub-line">${fds(o.date)}</span>`,'t')}${td('City',esc(o.city))}${td('Courier',`${esc(o.delivery.courier)}`)}${td('Status',statusPill(o.status))}${td('COD',o.pay==='COD'?rs(o.returned?o.returned.revenue:o.revenue):'<span class="muted">Prepaid</span>','n')}${td('Payment',payPill(o.payStatus))}</tr>`).join('')||emptyRow(7,'No deliveries match.','<button class="btn sm" data-clear="deliveries">Clear filters</button>')}
      </tbody></table></div>${D.length>S.limit?`<div class="more"><button class="btn" id="bMore">Show more (${D.length-S.limit} left)</button></div>`:''}</div>
    <div class="card">${cardH('COD each courier owes you','as of today')}
      <div class="list">${Object.entries(byCo).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="list-row"><span><b>${esc(k)}</b><span class="sub-line">${(n=>`${n} delivered order${n===1?'':'s'}`)(withC.filter(o=>o.delivery.courier===k).length)}</span></span><span class="row-r"><b>${rs(v)}</b><button class="btn sm pri" data-codco="${esc(k)}">Mark received</button></span></div>`).join('')||'<div class="empty">No COD waiting with couriers.</div>'}</div>
      <div class="list" style="margin-top:14px">
        <div class="list-row"><span>Still on the road (COD)<span class="sub-line">${notC.length} order${notC.length===1?'':'s'} not delivered yet</span></span><b>${rs(notC.reduce((s,o)=>s+o.revenue,0))}</b></div>
      </div>
      <p class="note">When a courier sends you money, press <b>Mark received</b> and untick any order not in that payment. To update a single parcel, open it from the list.</p></div>
  </div>`;
}

function filteredLedger(){
  const q=S.ledQ.toLowerCase();
  return ledger().filter(l=>inR(l.date)&&(S.cat==='All'||l.cats.includes(S.cat))&&(S.ledType==='All'||l.type===S.ledType)&&(!q||[l.ref,l.party,l.desc,l.type].join(' ').toLowerCase().includes(q)));
}
function vLedger(){
  const L=filteredLedger();
  const sSales=L.filter(l=>l.type==='Sale').reduce((s,l)=>s+l.in,0),sRecv=L.filter(l=>l.type==='Payment').reduce((s,l)=>s+l.in,0),sOut=L.filter(l=>!['Claim','Sale','Payment'].includes(l.type)).reduce((s,l)=>s+l.out,0),sC=L.filter(l=>l.type==='Claim').reduce((s,l)=>s+l.out,0);
  const tp={Sale:'good',Payment:'good',Refund:'crit',Purchase:'info',Expense:'neutral',Delivery:'neutral',Claim:'crit'};
  return `<div class="card">
  <div class="toolbar"><input type="search" id="lq" placeholder="Search name, reference or detail" value="${esc(S.ledQ)}" aria-label="Search transactions">
    <select id="lt" aria-label="Type"><option value="All">All types</option>${['Sale','Payment','Refund','Purchase','Delivery','Expense','Claim'].map(x=>`<option ${S.ledType===x?'selected':''}>${x}</option>`).join('')}</select>
    <div class="r"><button class="btn" id="bCsv">Download Excel</button><button class="btn pri" id="bExp">+ Expense</button></div></div>
  <div class="summary"><span>Entries <b>${L.length}</b></span><span>Sales billed <b>${rs(sSales)}</b></span><span>Payments received <b>${rs(sRecv)}</b></span><span>Money out <b>${rs(sOut)}</b></span><span>Losses written off <b class="neg">${rs(sC)}</b></span></div>
  <div class="tbl-wrap"><table class="rt"><thead><tr><th>Name</th><th>Type</th><th>Details</th><th class="n">Money in</th><th class="n">Money out</th><th>Status</th></tr></thead><tbody>
  ${L.slice(0,S.limit).map(l=>`<tr ${['Sale','Payment','Refund'].includes(l.type)?`class="click" tabindex="0" data-order="${l.ref}"`:l.type==='Expense'?`class="click" tabindex="0" data-exp="${l.ref}"`:''}>${td('Entry',`${esc(l.party)}<span class="sub-line">${fds(l.date)}</span>`,'t')}${td('Type',`<span class="pill ${tp[l.type]}">${l.type}</span>`)}${td('Details',`<div class="clip" title="${esc(l.desc)}">${esc(l.desc)}</div>`)}${td('Money in',l.in?rs(l.in):'','n')}${td('Money out',l.out?rs(l.out):'','n '+(l.type==='Claim'?'neg':''))}${td('Status',payPill(l.status))}</tr>`).join('')||emptyRow(7,'No transactions match.','<button class="btn sm" data-clear="ledger">Clear filters</button>')}
  </tbody></table></div>${L.length>S.limit?`<div class="more"><button class="btn" id="bMore">Show more (${L.length-S.limit} left)</button></div>`:''}</div>`;
}

function vFinancials(){
  const {D,T}=fin();const PT=fin(...prevRange(S.from,S.to)).T;
  const months=monthsIn(S.from,S.to);
  const mrows=months.map(k=>{const[a,b]=monthRange(k);return{k,label:mLabel(k),...fin(a,b).T}});
  const cols=S.cat==='All'?CATS:[S.cat],tot=S.cat==='All';
  const cell=(l,v)=>td(l,rs(v),'n '+(v<0?'neg':''));
  const row=(cls,label,f,tf)=>`<tr class="${cls}">${td('',label,'t')}${cols.map(c=>f(D[c],c)).join('')}${tot?tf(T):''}</tr>`;
  const O=orders.filter(o=>inR(o.date));const ch={};CHANNELS.forEach(c=>ch[c]={rev:0,cogs:0,deliv:0});O.forEach(o=>{const x=ch[o.channel];x.rev+=o.revenue;x.cogs+=o.cogs;if(o.delivery)x.deliv+=o.delivery.cost});
  const dealerOwe=orders.filter(o=>o.dealer&&o.revenue>o.paid).reduce((s,o)=>s+o.revenue-o.paid,0);
  const cod=orders.filter(o=>o.payStatus==='With courier').reduce((s,o)=>s+o.revenue,0);
  const supp=VENDORS.reduce((s,v)=>s+Math.max(0,venBal(v.id)),0);
  return `
  <div class="grid g-4">
    ${kpi('Sales',rs(T.rev),delta(T.rev,PT.rev)||`${T.n} orders`,'hl')}
    ${kpi('Gross profit',rs(T.gp),delta(T.gp,PT.gp)||`${pf(pct(T.gp,T.rev))} margin on landed cost`)}
    ${kpi('Delivery & claims',rs(T.deliv+T.claims),`${pf(pct(T.deliv+T.claims,T.rev))} of sales`,'alert')}
    ${kpi('Net profit',`<span class="${T.net<0?'neg':''}">${rs(T.net)}</span>`,delta(T.net,PT.net)||`${pf(pct(T.net,T.rev))} of sales`)}
  </div>
  <div class="card">${cardH('Profit and loss',`${fd(S.from)} – ${fd(S.to)}`,'<button class="btn sm" id="bDlPL">Download Excel</button><button class="btn sm" id="bPrint">Print</button>')}
  <div class="tbl-wrap"><table class="pl rt"><thead><tr><th></th>${cols.map(c=>`<th class="n">${catTag(c)}</th>`).join('')}${tot?'<th class="n">Total</th>':''}</tr></thead><tbody>
    ${row('h','Sales',(x,c)=>cell(c,x.rev),x=>cell('Total',x.rev))}
    ${row('i','Cost of goods (landed)',(x,c)=>cell(c,-x.cogs),x=>cell('Total',-x.cogs))}
    ${row('h','Gross profit',(x,c)=>cell(c,x.gp),x=>cell('Total',x.gp))}
    ${row('i','Delivery & courier',(x,c)=>cell(c,-x.deliv),x=>cell('Total',-x.deliv))}
    ${row('i','Claims, damage & stock losses',(x,c)=>cell(c,-x.claims),x=>cell('Total',-x.claims))}
    ${row('i','Running costs (rent, bills, ads)',(x,c)=>cell(c,-x.opex),x=>cell('Total',-x.opex))}
    ${row('tot','Net profit',(x,c)=>cell(c,x.net),x=>cell('Total',x.net))}
    ${row('i','Net margin',(x,c)=>td(c,pf(pct(x.net,x.rev)),'n'),x=>td('Total',pf(pct(x.net,x.rev)),'n'))}
  </tbody></table></div>
  <p class="note">Cost of goods uses the real landed cost of each unit sold (vendor price plus any freight, duties and clearing), oldest stock sold first. Running costs are shared by sales.</p></div>
  <div class="grid g-2">
    <div class="card">${cardH('Net profit by month')}${signedBars(mrows.map(m=>m.label),mrows.map(m=>m.net))}</div>
    <div class="card">${cardH('Money owed','as of today')}
      <div class="list">
        <div class="list-row"><span>Couriers owe you (COD)<span class="sub-line">delivered, not paid in yet</span></span><b style="font-size:18px">${rs(cod)}</b></div>
        <div class="list-row"><span>Dealers owe you<span class="sub-line">30-day credit accounts</span></span><b style="font-size:18px">${rs(dealerOwe)}</b></div>
        <div class="list-row"><span>You owe suppliers<span class="sub-line">unpaid vendor bills</span></span><b style="font-size:18px" class="neg">${rs(supp)}</b></div>
      </div></div>
  </div>
  <div class="grid">
    <div class="card">${cardH('By sales channel')}
      <div class="tbl-wrap"><table class="rt"><thead><tr><th>Channel</th><th class="n">Sales</th><th class="n">Gross profit</th><th class="n">Delivery</th><th class="n">After delivery</th></tr></thead><tbody>
      ${CHANNELS.map(c=>{const x=ch[c];return `<tr>${td('',`<b>${c}</b>`,'t')}${td('Sales',rs(x.rev),'n')}${td('Gross profit',rs(x.rev-x.cogs),'n')}${td('Delivery',rs(-x.deliv),'n '+(x.deliv?'neg':''))}${td('After delivery',`<b>${rs(x.rev-x.cogs-x.deliv)}</b>`,'n')}</tr>`}).join('')}
      </tbody></table></div></div>
    <div class="card">${cardH('Month by month')}
      <div class="tbl-wrap"><table class="rt"><thead><tr><th>Month</th><th class="n">Sales</th><th class="n">Gross profit</th><th class="n">Costs</th><th class="n">Net profit</th></tr></thead><tbody>
      ${mrows.map(m=>`<tr>${td('',`${m.label} ${m.k.slice(0,4)}`,'t')}${cell('Sales',m.rev)}${cell('Gross profit',m.gp)}${cell('Delivery, claims & running costs',-(m.deliv+m.claims+m.opex))}${cell('Net profit',m.net)}</tr>`).join('')}
      </tbody><tfoot><tr>${td('','Total','t')}${cell('Sales',T.rev)}${cell('Gross profit',T.gp)}${cell('Costs',-(T.deliv+T.claims+T.opex))}${cell('Net profit',T.net)}</tr></tfoot></table></div></div>
  </div>`;
}

function vCustomers(){
  const m={};
  orders.filter(o=>inR(o.date)&&o.customer!=='Walk-in customer').forEach(o=>{const c=m[o.customer]=m[o.customer]||{name:o.customer,phone:o.phone,city:o.city,dealer:o.dealer,cars:new Set(),n:0,spend:0,due:0,last:''};if(o.car!=='—')c.cars.add(o.car);c.n++;c.spend+=o.revenue;c.due+=(o.pay==='COD'&&o.status!=='Delivered')?0:dueOf(o);if(o.date>c.last){c.last=o.date;if(hasPhone(o.phone))c.phone=o.phone}});
  const q=S.custQ.toLowerCase();
  const C=Object.values(m).filter(c=>(S.custTab==='All'||(S.custTab==='Dealers')===c.dealer)&&(!q||[c.name,c.phone,c.city,...c.cars].join(' ').toLowerCase().includes(q))).sort((a,b)=>b.spend-a.spend);
  return `<div class="card">
  <div class="tabs" role="tablist">${['All','Retail','Dealers'].map(k=>`<button role="tab" class="${S.custTab===k?'on':''}" aria-selected="${S.custTab===k}" data-ctab="${k}">${k==='All'?'All customers':k}</button>`).join('')}</div>
  <div class="toolbar"><input type="search" id="cq" placeholder="Search name, phone, city or car" value="${esc(S.custQ)}" aria-label="Search customers"></div>
  <div class="summary"><span>Customers <b>${C.length}</b></span><span>Returning <b>${C.filter(c=>c.n>1).length}</b></span><span>Total spend <b>${rs(C.reduce((s,c)=>s+c.spend,0))}</b></span><span>Owed to you <b class="neg">${rs(C.reduce((s,c)=>s+c.due,0))}</b></span></div>
  <div class="tbl-wrap"><table class="rt"><thead><tr><th>Customer</th><th>City</th><th>Car</th><th class="n">Orders</th><th class="n">Total spend</th><th class="n">Owes</th><th>Last order</th></tr></thead><tbody>
  ${C.slice(0,S.limit).map(c=>{const cars=[...c.cars];return `<tr class="click" tabindex="0" data-cust="${esc(c.name)}">${td('',`<b>${esc(c.name)}</b>${c.dealer?' <span class="pill info">Dealer</span>':''}<span class="sub-line">${c.phone}</span>`,'t')}${td('City',esc(c.city))}${td('Car',cars.length?esc(cars[0])+(cars.length>1?` +${cars.length-1}`:''):'–')}${td('Orders',c.n,'n')}${td('Total spend',rs(c.spend),'n')}${td('Owes',c.due>0?rs(c.due):'–','n '+(c.due>0?'neg':''))}${td('Last order',fd(c.last))}</tr>`}).join('')||emptyRow(7,'No customers match.','<button class="btn sm" data-clear="customers">Clear search</button>')}
  </tbody></table></div>${C.length>S.limit?`<div class="more"><button class="btn" id="bMore">Show more (${C.length-S.limit} left)</button></div>`:''}</div>`;
}

/* ================= drawers ================= */
function closeDrawer(){const was=$('#drawer').classList.contains('open');$('#drawer').classList.remove('open');if(was&&lastFocus&&document.contains(lastFocus))try{lastFocus.focus()}catch(_){}}

/* ================= modals ================= */
let modalFocus=null;
function openModal(html,onMount){if(!$('#ov').classList.contains('open'))modalFocus=document.activeElement;$('#modal').innerHTML=html;$('#ov').classList.add('open');$('#modal').scrollTop=0;onMount&&onMount();if(!$('#modal').contains(document.activeElement)){const f=$('#modal').querySelector('input:not([disabled]),select,button');f&&f.focus()}}
function closeModal(){const was=$('#ov').classList.contains('open');$('#ov').classList.remove('open');applyBrand();if(was&&modalFocus&&document.contains(modalFocus))try{modalFocus.focus({preventScroll:true})}catch(_){}}
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',2800)}
/* ================= searchable dropdown =================
   options: [{value,label,sub,group,keys,disabled}]. Type to filter; arrow keys, Enter and Escape work. */
function combo(host,{options,value='',placeholder='Type to search…',label='',onChange,emptyText='No matches. Try a size, brand or car.'}){
  host.classList.add('combo');
  const id='cb'+Math.random().toString(36).slice(2,8);
  host.innerHTML=`<input class="combo-in" role="combobox" aria-expanded="false" aria-controls="${id}" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="${esc(placeholder)}" ${label?`aria-label="${esc(label)}"`:''}><span class="combo-caret" aria-hidden="true"><svg viewBox="0 0 12 12" width="12" height="12"><path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span><ul class="combo-list" id="${id}" role="listbox" hidden></ul>`;
  const inp=host.querySelector('input'),list=host.querySelector('ul');
  let opts=options,cur=value,active=-1,shown=[];
  const labelOf=v=>(opts.find(o=>o.value===v)||{}).label||'';
  const norm=t=>String(t??'').toLowerCase().replace(/[\s\/\-.,]+/g,'');
  inp.value=labelOf(cur);
  const draw=q=>{const n=norm(q);shown=opts.filter(o=>!n||norm([o.label,o.sub,o.group,o.keys].join(' ')).includes(n));
    let g=null,h='';
    shown.forEach((o,i)=>{if(o.group&&o.group!==g){g=o.group;h+=`<li class="combo-grp" role="presentation">${esc(g)}</li>`}
      h+=`<li role="option" id="${id}-${i}" data-i="${i}" class="combo-opt${o.disabled?' dis':''}${o.value===cur?' sel':''}" aria-selected="${o.value===cur}"${o.disabled?' aria-disabled="true"':''}><span>${esc(o.label)}</span>${o.sub?`<small>${esc(o.sub)}</small>`:''}</li>`});
    list.innerHTML=h||`<li class="combo-empty">${esc(emptyText)}</li>`;active=-1;inp.removeAttribute('aria-activedescendant')};
  const open=()=>{draw('');list.hidden=false;inp.setAttribute('aria-expanded','true');const s=list.querySelector('.sel');if(s)s.scrollIntoView({block:'nearest'})};
  const close=()=>{list.hidden=true;inp.setAttribute('aria-expanded','false');inp.value=labelOf(cur)};
  const choose=i=>{const o=shown[i];if(!o||o.disabled)return;cur=o.value;inp.value=o.label;close();onChange&&onChange(cur)};
  const setActive=i=>{const els=[...list.querySelectorAll('.combo-opt')];if(!els.length)return;active=(i+els.length)%els.length;els.forEach((e,k)=>e.classList.toggle('act',k===active));inp.setAttribute('aria-activedescendant',els[active].id);els[active].scrollIntoView({block:'nearest'})};
  inp.onfocus=()=>{inp.select();open()};
  inp.onclick=()=>{if(list.hidden)open()};
  inp.oninput=e=>{e.stopPropagation();draw(inp.value);list.hidden=false;inp.setAttribute('aria-expanded','true');if(shown.some(o=>!o.disabled))setActive(0)};
  inp.onkeydown=e=>{
    if(e.key==='ArrowDown'){e.preventDefault();if(list.hidden)open();setActive(active+1)}
    else if(e.key==='ArrowUp'){e.preventDefault();setActive(active-1)}
    else if(e.key==='Enter'){e.preventDefault();if(!list.hidden&&active>=0)choose(+list.querySelectorAll('.combo-opt')[active].dataset.i)}
    else if(e.key==='Escape'){if(!list.hidden){e.preventDefault();e.stopPropagation();close()}}
    else if(e.key==='Tab')close()};
  inp.onblur=()=>setTimeout(()=>{if(!host.contains(document.activeElement))close()},150);
  list.onmousedown=e=>e.preventDefault();
  list.onclick=e=>{const li=e.target.closest('.combo-opt');if(li)choose(+li.dataset.i)};
  return{get value(){return cur},set value(v){cur=v;inp.value=labelOf(v)},setOptions(o){opts=o;if(!opts.some(x=>x.value===cur))cur='';inp.value=labelOf(cur)},input:inp};
}
const carOptions=(anyLabel)=>[{value:'',label:anyLabel},...CARS.map(([c])=>({value:c,label:c,keys:c.split(' ').slice(1).join(' ')}))];
const skuLabel=s=>s.cat==='Tyres'?`${s.brand} ${s.size} ${s.name}`:`${s.brand} ${s.name}`;

/* ================= vendors: ledger, screens, add inventory ================= */
const venBills=id=>payments.filter(p=>p.vendor===id&&p.date<=TODAY);
const venPays=id=>vpay.filter(p=>p.vendor===id&&p.date<=TODAY);
let venBal=id=>venBills(id).reduce((s,p)=>s+p.amount,0)-venPays(id).reduce((s,p)=>s+p.amount,0);
function venItems(id){
  const m={};
  ships.filter(sh=>sh.vendor===id).forEach(sh=>sh.lines.forEach(lid=>{const l=lots.find(x=>x.id===lid);if(l.date>TODAY)return;const x=m[l.sku]=m[l.sku]||{sku:l.sku,units:0,last:'',base:0};x.units+=l.qty;if(l.date>=x.last){x.last=l.date;x.base=l.base??l.unit}}));
  return Object.values(m).sort((a,b)=>b.units-a.units);
}
function recordVendorPayment(vid,amount,date,method,note,billId){
  vpay.push({id:`VP-${String(vpSeq++).padStart(4,'0')}`,vendor:vid,date,amount,method,note});
  let left=amount;
  const first=billId&&payments.find(p=>p.id===billId);if(first){const t=Math.min(left,first.amount-first.paid);first.paid+=t;left-=t}
  payments.filter(p=>p.vendor===vid&&p.amount-p.paid>0.5).sort((a,b)=>a.date<b.date?-1:1).forEach(p=>{if(left<=0)return;const t=Math.min(left,p.amount-p.paid);p.paid+=t;left-=t});
}
function vVendors(){
  const q=S.venQ.toLowerCase();
  const shown=VENDORS.filter(v=>!COST_TYPES.includes(v.type)||payments.some(p=>p.vendor===v.id));
  const rows=shown.map(v=>{const bills=venBills(v.id),pays=venPays(v.id);
    return{v,bought:bills.filter(p=>inR(p.date)).reduce((s,p)=>s+p.amount,0),paid:pays.filter(p=>inR(p.date)).reduce((s,p)=>s+p.amount,0),bal:venBal(v.id),last:bills.map(p=>p.date).sort().pop()||'',items:venItems(v.id)}})
    .filter(r=>(S.venType==='All'||(S.venType==='Goods'?!COST_TYPES.includes(r.v.type):COST_TYPES.includes(r.v.type)))&&(!q||[r.v.name,r.v.type,r.v.city,r.v.contact,r.v.phone,...r.items.map(i=>skuName(SKU(i.sku)))].join(' ').toLowerCase().includes(q)))
    .sort((a,b)=>b.bal-a.bal||b.bought-a.bought);
  const all=VENDORS.map(v=>venBal(v.id));
  return `<div class="grid g-4">
    ${kpi('Vendors',shown.length,`${shown.filter(v=>!COST_TYPES.includes(v.type)).length} stock suppliers`,'hl')}
    ${kpi('Bought',rs(payments.filter(p=>p.date<=TODAY&&inR(p.date)).reduce((s,p)=>s+p.amount,0)),periodName())}
    ${kpi('Paid to vendors',rs(vpay.filter(p=>p.date<=TODAY&&inR(p.date)).reduce((s,p)=>s+p.amount,0)),periodName())}
    ${kpi('You owe vendors',rs(all.reduce((s,b)=>s+Math.max(0,b),0)),`${all.filter(b=>b>1).length} vendors with a balance`,'alert')}
  </div>
  <div class="card">
    <div class="toolbar"><input type="search" id="vq" placeholder="Search vendor, city or item they supply" value="${esc(S.venQ)}" aria-label="Search vendors">
      <select id="vt" aria-label="Vendor type"><option value="All" ${S.venType==='All'?'selected':''}>All vendors</option><option value="Goods" ${S.venType==='Goods'?'selected':''}>Stock suppliers</option><option value="Costs" ${S.venType==='Costs'?'selected':''}>Freight, customs &amp; clearing</option></select>
      <div class="r"><button class="btn" id="bAddVendor">+ Add vendor</button><button class="btn pri" id="bAddStock">+ Add inventory</button></div></div>
    <div class="tbl-wrap"><table class="rt"><thead><tr><th>Vendor</th><th>Supplies</th><th class="n">Bought</th><th class="n">Paid</th><th class="n">Balance owed</th><th>Last bill</th></tr></thead><tbody>
    ${rows.map(r=>`<tr class="click" tabindex="0" data-vendor="${r.v.id}">${td('',`<b>${esc(r.v.name)}</b><span class="sub-line">${esc(r.v.type)} · ${esc(r.v.city)}</span>`,'t')}${td('Supplies',r.items.length?r.items.slice(0,3).map(i=>`<span class="tag">${esc(SKU(i.sku).cat==='Tyres'?SKU(i.sku).brand+' '+SKU(i.sku).size:SKU(i.sku).name)}</span>`).join('')+(r.items.length>3?`<span class="tag">+${r.items.length-3}</span>`:''):`<span class="muted">${COST_TYPES.includes(r.v.type)?'Import costs':'–'}</span>`)}${td('Bought',rs(r.bought),'n')}${td('Paid',rs(r.paid),'n')}${td('Balance owed',r.bal>1?`<b class="neg">${rs(r.bal)}</b>`:'<span class="pill good">Settled</span>','n')}${td('Last bill',r.last?fd(r.last):'–')}</tr>`).join('')||'<tr><td colspan="6" class="empty">No vendors match.</td></tr>'}
    </tbody></table></div>
    <p class="note">Bought and Paid follow the period at the top. Balance owed is everything unpaid up to today.</p></div>`;
}
function openVendor(id){
  const v=VEN(id);if(!v)return;
  const bills=venBills(id).map(p=>({date:p.date,ref:p.ship,desc:`${p.comp} – ${ships.find(x=>x.id===p.ship)?.label||''}`,dr:p.amount,cr:0,k:0}));
  const pays=venPays(id).map(p=>({date:p.date,ref:p.id,desc:`Payment (${p.method})${p.note?' – '+p.note:''}`,dr:0,cr:p.amount,k:1}));
  const E=[...bills,...pays].sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.k-b.k);
  let bal=0;E.forEach(e=>{bal+=e.dr-e.cr;e.bal=bal});
  const items=venItems(id);
  $('#drawer').innerHTML=`<div style="display:flex;align-items:center;gap:10px"><h3 style="font-size:20px">${esc(v.name)}</h3><button class="btn sm" style="margin-left:auto" id="dClose">Close</button></div>
  <dl class="kv"><dt>Type</dt><dd>${esc(v.type)}</dd><dt>City</dt><dd>${esc(v.city)}</dd><dt>Contact</dt><dd>${esc(v.contact)} <span class="muted">${esc(v.phone)}</span></dd><dt>Payment terms</dt><dd>${esc(v.terms||'–')}</dd></dl>
  <div class="stats"><div class="stat"><div class="l">Total billed</div><div class="v">${rsK(bills.reduce((s,e)=>s+e.dr,0))}</div></div><div class="stat"><div class="l">Total paid</div><div class="v">${rsK(pays.reduce((s,e)=>s+e.cr,0))}</div></div><div class="stat" style="grid-column:span 2"><div class="l">Balance you owe</div><div class="v ${bal>1?'neg':''}">${rs(Math.max(0,bal))}</div></div></div>
  <div class="m-foot" style="justify-content:flex-start"><button class="btn pri" id="vPay" ${bal>1?'':'disabled style="opacity:.5"'}>Record payment</button>${COST_TYPES.includes(v.type)?'':'<button class="btn" id="vStock">+ Add inventory from this vendor</button>'}<button class="btn" id="vEdit">Edit details</button></div>
  ${items.length?`<h4>Items they supply</h4><table class="rt"><thead><tr><th>Item</th><th class="n">Units bought</th><th class="n">Last price / unit</th><th>Last bought</th></tr></thead><tbody>${items.map(i=>`<tr class="click" tabindex="0" data-sku="${i.sku}">${td('',esc(skuName(SKU(i.sku))),'t')}${td('Units bought',nf.format(i.units),'n')}${td('Last price / unit',rs(i.base),'n')}${td('Last bought',fds(i.last))}</tr>`).join('')}</tbody></table>`:''}
  <h4>Vendor ledger</h4><button class="btn sm" data-ledger="v|${id}">Open accounts ledger</button>
  <table class="rt"><thead><tr><th>Details</th><th class="n">Bill</th><th class="n">Paid</th><th class="n">Balance</th></tr></thead><tbody>
  ${[...E].reverse().map(e=>`<tr>${td('',`${esc(e.desc)}<span class="sub-line">${fd(e.date)}</span>`,'t')}${td('Bill',e.dr?rs(e.dr):'','n')}${td('Paid',e.cr?rs(e.cr):'','n')}${td('Balance',rs(e.bal),'n '+(e.bal>1?'neg':''))}</tr>`).join('')||'<tr><td colspan="5" class="empty">No bills or payments yet.</td></tr>'}
  </tbody></table>`;
  $('#drawer').classList.add('open');$('#dClose').onclick=closeDrawer;$('#dClose').focus();
  $('#vPay').onclick=()=>{if(bal>1)modalPayVendor(id)};
  $('#vEdit').onclick=()=>modalVendor(id);
  const vs=$('#vStock');if(vs)vs.onclick=()=>{closeDrawer();modalAddStock({vendor:id})};
}
function modalVendor(editId,after){
  const v=editId?VEN(editId):{name:'',type:'Local supplier – parts',city:'Karachi',contact:'',phone:'',terms:''};
  openModal(`<h3>${editId?'Edit vendor':'Add vendor'}</h3><form class="form" id="f" onsubmit="return false">
   <label class="full">Vendor name<input id="v_name" value="${esc(v.name)}" maxlength="60" placeholder="e.g. Karachi Tyre Importers"></label>
   <label>Type<select id="v_type">${VENDOR_TYPES.map(t=>`<option ${v.type===t?'selected':''}>${t}</option>`).join('')}</select></label>
   <label>City / country<input id="v_city" value="${esc(v.city)}"></label>
   <label>Contact person<input id="v_contact" value="${esc(v.contact)}"></label>
   <label>Phone<input id="v_phone" value="${esc(v.phone)}" inputmode="tel"></label>
   <label class="full">Payment terms<input id="v_terms" value="${esc(v.terms)}" placeholder="e.g. 30 days credit"></label></form>
   <div class="err" id="v_err" role="alert"></div>
   <div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">${editId?'Save changes':'Add vendor'}</button></div>`,()=>{
    $('#v_name').focus();
    $('#mCancel').onclick=()=>{closeModal();if(after)after(null)};
    $('#mSave').onclick=()=>{const name=$('#v_name').value.trim();if(!name){$('#v_err').textContent='Enter the vendor name.';return}
      if(!editId&&VENDORS.some(x=>x.name.toLowerCase()===name.toLowerCase())){$('#v_err').textContent='A vendor with this name already exists.';return}
      const data={name,type:$('#v_type').value,city:$('#v_city').value.trim(),contact:$('#v_contact').value.trim(),phone:$('#v_phone').value.trim(),terms:$('#v_terms').value.trim()};
      let id=editId;
      if(editId){Object.assign(VEN(editId),data);ships.filter(x=>x.vendor===editId).forEach(x=>x.supplier=name);payments.filter(p=>p.vendor===editId).forEach(p=>p.supplier=name)}
      else{id=`V-${String(Math.max(...VENDORS.map(x=>+x.id.slice(2)))+1).padStart(2,'0')}`;VENDORS.push({id,...data})}
      closeModal();toast(editId?'Vendor updated.':`${name} added.`);
      if(after)after(id);else{render();if(editId)openVendor(editId)}};
  });
}
function modalPayVendor(id){
  const v=VEN(id),bal=venBal(id);
  openModal(`<h3>Pay ${esc(v.name)}</h3><div class="note" style="margin:0">You owe ${rs(bal)}. The payment is set against the oldest unpaid bills first.</div>
  <form class="form" id="f" onsubmit="return false">
   <label>Amount (Rs)<input id="p_amt" type="number" min="1" step="1" value="${Math.round(bal)}"></label>
   <label>Date<input id="p_date" type="date" value="${TODAY}" max="${TODAY}"></label>
   <label>Method<select id="p_meth">${['Bank transfer','Cash','Cheque','LC / TT','PSID (bank)'].map(x=>`<option>${x}</option>`).join('')}</select></label>
   <label>Reference / note<input id="p_note" placeholder="e.g. cheque no. or TT ref"></label></form>
   <div class="err" id="p_err" role="alert"></div>
   <div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">Save payment</button></div>`,()=>{
    $('#mCancel').onclick=closeModal;
    $('#mSave').onclick=()=>{const a=+$('#p_amt').value||0;if(a<=0){$('#p_err').textContent='Enter an amount above 0.';return}if(a>bal+1){$('#p_err').textContent=`That is more than you owe (${rs(bal)}).`;return}
      recordVendorPayment(id,a,$('#p_date').value||TODAY,$('#p_meth').value,$('#p_note').value.trim());closeModal();toast(`${rs(a)} paid to ${v.name.replace(/\.$/,'')}.`);render();openVendor(id)};
  });
}
/* Add inventory: one bill per vendor. Goods cost goes to the supplier's ledger; freight, duties and clearing go to those vendors' ledgers. */
let stockDraft=null;
function modalAddStock(opts={}){
  const goodsV=()=>VENDORS.filter(v=>!COST_TYPES.includes(v.type));
  const D=stockDraft&&!opts.vendor&&!opts.lines?stockDraft:{vendor:opts.vendor||'',car:'',imported:null,invoice:'',date:TODAY,lines:opts.lines||[{sku:'',qty:'',unit:'',dot:''}],freight:0,duties:0,clearing:0,transport:0,pay:'credit',paidAmt:0,method:'Bank transfer',costsPaid:true};
  stockDraft=D;
  const isImport=()=>D.imported??(D.vendor?!/Karachi|Lahore|Pakistan/i.test(VEN(D.vendor).city):false);
  const vItems=()=>D.vendor?venItems(D.vendor):[];
  const lastBase=sku=>{const it=vItems().find(i=>i.sku===sku);return it?Math.round(it.base):null};
  const goods=()=>D.lines.reduce((s,l)=>s+(+l.qty||0)*(+l.unit||0),0);
  const extras=()=>isImport()?(+D.freight||0)+(+D.duties||0)+(+D.clearing||0)+(+D.transport||0):(+D.transport||0);
  const itemOpts=()=>{const vi=vItems();const fit=x=>!D.car||!x.fits.length||x.fits.includes(D.car);
    const o=x=>({value:x.sku,label:skuLabel(x),keys:x.fits.join(' ')+' '+x.sku});
    return [...vi.map(i=>SKU(i.sku)).filter(x=>x&&fit(x)).map(x=>({...o(x),group:'Bought from this vendor before',sub:`Last price ${rs(vi.find(i=>i.sku===x.sku).base)} · ${stockOf(x.sku)} in stock`})),
      ...['Tyres','Rims','Oils & Parts'].flatMap(c=>SKUS.filter(x=>x.cat===c&&fit(x)&&!vi.some(i=>i.sku===x.sku)).map(x=>({...o(x),group:c,sub:`${stockOf(x.sku)} in stock`})))]};
  const summary=()=>{const g=goods(),e=extras(),t=g+e;const v=D.vendor?VEN(D.vendor).name:'the vendor';
    const paidNow=D.pay==='full'?g:D.pay==='part'?Math.min(+D.paidAmt||0,g):0;
    $('#a_calc').innerHTML=`<span>Goods (to ${esc(v)}) <b>${rs(g)}</b></span>${e?`<span>${isImport()?'Freight, duties & clearing':'Transport'} <b>${rs(e)}</b></span>`:''}<span>Total landed <b>${rs(t)}</b></span><span>Added to ${esc(v)} ledger <b class="${g-paidNow>0?'neg':''}">${rs(g-paidNow)} owed</b></span>`;
    D.lines.forEach((l,i)=>{const c=$('#a_lc'+i);if(c){const u=(+l.unit||0)*(g?(1+e/g):1);c.textContent=l.sku&&+l.qty?`Landed ${rs(u)} / unit${SKU(l.sku)?` · sells ${rs(SKU(l.sku).price)} (${pf(pct(SKU(l.sku).price-u,SKU(l.sku).price))} margin)`:''}`:''}})};
  const draw=()=>{
    const imp=isImport();
    $('#modal').innerHTML=`<h3>Add inventory</h3><div class="note" style="margin:0">Pick the vendor, then the items you received. The goods cost goes straight to that vendor's ledger.</div>
    <form class="form" id="f" onsubmit="return false">
      <div class="fld full"><span class="fld-l">Vendor</span><span style="display:flex;gap:8px"><div id="a_ven" style="flex:1;min-width:0"></div><button type="button" class="btn" id="a_newv">+ New</button></span>
        ${D.vendor?`<span class="hint">${esc(VEN(D.vendor).type)} · terms: ${esc(VEN(D.vendor).terms||'–')} · you owe them ${rs(Math.max(0,venBal(D.vendor)))}</span>`:''}</div>
      <label>Vendor invoice no.<input id="a_inv" value="${esc(D.invoice)}" placeholder="e.g. INV-4471"></label>
      <label>Date received<input id="a_date" type="date" value="${D.date}" max="${TODAY}"></label>
      <div class="fld full"><span class="fld-l">Show items for car <span class="muted" style="font-weight:400">(optional)</span></span><div id="a_car"></div></div>
      <div class="full"><div style="font-size:13.5px;font-weight:600;color:var(--ink-2);margin-bottom:8px">Items received</div>
        ${D.lines.map((l,i)=>`<div style="border:1px solid var(--line);border-radius:10px;padding:12px;margin-bottom:10px;display:grid;grid-template-columns:1fr 1fr ${SKU(l.sku)?.cat==='Tyres'?'100px':''} auto;gap:10px;align-items:end" class="a-line">
          <div class="fld" style="min-width:0"><span class="fld-l">Item</span><div data-combo-li="${i}"></div></div>
          <label>Qty<input type="number" min="1" step="1" data-li="${i}" data-f="qty" value="${l.qty}" inputmode="numeric"></label>
          <label>Unit price<input type="number" min="0" step="1" data-li="${i}" data-f="unit" value="${l.unit}" inputmode="decimal"></label>
          ${SKU(l.sku)?.cat==='Tyres'?`<label>DOT<input maxlength="4" data-li="${i}" data-f="dot" value="${esc(l.dot)}" placeholder="4426" inputmode="numeric"></label>`:''}
          <button type="button" class="btn sm" data-rm="${i}" aria-label="Remove item" ${D.lines.length<2?'disabled style="opacity:.4"':''}>Remove</button>
          <span class="muted" id="a_lc${i}" style="grid-column:1/-1;font-size:13px"></span></div>`).join('')}
        <button type="button" class="btn sm" id="a_add">+ Add another item</button></div>
      <label class="full" style="flex-direction:row;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="a_imp" ${imp?'checked':''} style="width:auto;height:auto"> Imported (add freight, customs and clearing to the landed cost)</label>
      ${imp?`<label>Freight &amp; insurance<span class="muted" style="font-weight:400">→ ${VEN('V-07').name}</span><input type="number" min="0" id="a_fr" value="${D.freight||''}" placeholder="0"></label>
      <label>Customs duties &amp; taxes<span class="muted" style="font-weight:400">→ ${VEN('V-08').name}</span><input type="number" min="0" id="a_du" value="${D.duties||''}" placeholder="0"></label>
      <label>Clearing agent<span class="muted" style="font-weight:400">→ ${VEN('V-09').name}</span><input type="number" min="0" id="a_cl" value="${D.clearing||''}" placeholder="0"></label>`:''}
      <label>Transport to warehouse<span class="muted" style="font-weight:400">→ ${VEN('V-10').name}</span><input type="number" min="0" id="a_tr" value="${D.transport||''}" placeholder="0"></label>
      <label>Paid to vendor now?<select id="a_pay"><option value="credit" ${D.pay==='credit'?'selected':''}>Not yet, on credit</option><option value="part" ${D.pay==='part'?'selected':''}>Part paid</option><option value="full" ${D.pay==='full'?'selected':''}>Paid in full</option></select></label>
      ${D.pay==='part'?`<label>Amount paid (Rs)<input type="number" min="0" id="a_paid" value="${D.paidAmt||''}"></label>`:''}
      ${D.pay!=='credit'?`<label>Payment method<select id="a_meth">${['Bank transfer','Cash','Cheque','LC / TT'].map(x=>`<option ${D.method===x?'selected':''}>${x}</option>`).join('')}</select></label>`:''}
      ${extras()?`<label class="full" style="flex-direction:row;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="a_cp" ${D.costsPaid?'checked':''} style="width:auto;height:auto"> Freight, customs, clearing and transport are already paid</label>`:''}
      <div class="calc" id="a_calc"></div>
    </form><div class="err" id="a_err" role="alert"></div>
    <div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">Add to stock</button></div>`;
    combo($('#a_ven'),{options:goodsV().map(v=>({value:v.id,label:v.name,sub:`${v.city} · ${v.type}`,keys:venItems(v.id).map(i=>skuLabel(SKU(i.sku))).join(' ')})),value:D.vendor,placeholder:'Search vendor…',label:'Vendor',
      onChange:v=>{D.vendor=v;D.imported=null;D.lines.forEach(l=>{if(l.sku&&!l.unit){const b=lastBase(l.sku);if(b)l.unit=b}});draw()}});
    combo($('#a_car'),{options:carOptions('All cars'),value:D.car,placeholder:'All cars',label:'Show items for car',onChange:v=>{D.car=v;draw()}});
    $$('#modal [data-combo-li]').forEach(h=>{const i=+h.dataset.comboLi;
      combo(h,{options:itemOpts(),value:D.lines[i].sku,placeholder:'Search size, brand or car…',label:'Item',
        onChange:v=>{const s=SKU(v);const b=lastBase(v);D.lines[i].sku=v;D.lines[i].unit=b??(s?Math.round(isImport()?s.cost/1.535:s.cost/1.015):'');if(!D.lines[i].qty)D.lines[i].qty=s?.cat==='Rims'?4:s?.cat==='Tyres'?100:20;draw()}})});
    $('#a_newv').onclick=()=>modalVendor(null,id=>{$('#ov').classList.add('open');if(id){D.vendor=id;D.imported=null}openModal('',()=>draw())});
    $('#a_inv').oninput=e=>D.invoice=e.target.value;$('#a_date').onchange=e=>D.date=e.target.value||TODAY;
    $$('#modal [data-li]').forEach(el=>{const i=+el.dataset.li,f=el.dataset.f;
      el.oninput=el.onchange=e=>{D.lines[i][f]=e.target.value;summary()}});
    $$('#modal [data-rm]').forEach(b=>b.onclick=()=>{if(D.lines.length>1){D.lines.splice(+b.dataset.rm,1);draw()}});
    $('#a_add').onclick=()=>{D.lines.push({sku:'',qty:'',unit:'',dot:''});draw()};
    $('#a_imp').onchange=e=>{D.imported=e.target.checked;draw()};
    [['a_fr','freight'],['a_du','duties'],['a_cl','clearing'],['a_tr','transport'],['a_paid','paidAmt']].forEach(([id,k])=>{const el=document.getElementById(id);if(el)el.oninput=e=>{const had=!!extras();D[k]=e.target.value;if(!!extras()!==had&&k!=='paidAmt')draw();else summary()}});
    $('#a_pay').onchange=e=>{D.pay=e.target.value;draw()};
    const m=$('#a_meth');if(m)m.onchange=e=>D.method=e.target.value;
    const cp=$('#a_cp');if(cp)cp.onchange=e=>D.costsPaid=e.target.checked;
    $('#mCancel').onclick=()=>{stockDraft=null;closeModal()};
    $('#mSave').onclick=save;
    summary();
  };
  const save=()=>{
    const err=t=>$('#a_err').textContent=t;
    if(!D.vendor)return err('Choose the vendor you got this stock from.');
    const L=D.lines.filter(l=>l.sku||l.qty||l.unit);
    if(!L.length)return err('Add at least one item.');
    for(const l of L){if(!l.sku)return err('Choose an item for every line.');if(!(+l.qty>=1))return err(`Enter a quantity for ${skuName(SKU(l.sku))}.`);if(!(+l.unit>0))return err(`Enter the price per unit for ${skuName(SKU(l.sku))}.`);if(l.dot&&!/^\d{4}$/.test(l.dot))return err('DOT must be 4 digits, week then year, e.g. 4426.')}
    const imp=isImport(),v=VEN(D.vendor),g=L.reduce((s,l)=>s+(+l.qty)*(+l.unit),0),e=extras(),f=g?1+e/g:1,date=D.date||TODAY;
    const ym=date.slice(2,4)+date.slice(5,7);const n=ships.filter(x=>x.id.startsWith((imp?'CNT-':'LOC-')+ym)).length+1;
    const id=`${imp?'CNT':'LOC'}-${ym}-${String(n).padStart(2,'0')}`;
    const goodsKey=imp?'Supplier invoice (FOB)':'Supplier invoice';
    const costs={[goodsKey]:g};if(imp){if(+D.freight)costs['Sea freight & insurance']=+D.freight;if(+D.duties)costs['Customs duties & taxes']=+D.duties;if(+D.clearing)costs['Port & clearing agent']=+D.clearing}if(+D.transport)costs['Transport to warehouse']=+D.transport;
    const sh={id,vendor:D.vendor,supplier:v.name,origin:v.city,type:imp?'Import':'Local',arrived:date,label:`${L.length===1?`${L[0].qty}× ${skuName(SKU(L[0].sku))}`:`${L.length} items, ${L.reduce((s,l)=>s+(+l.qty),0)} units`}${D.invoice?` · inv ${D.invoice}`:''}`,lines:[],costs,total:g+e};
    L.forEach((l,i)=>{const s=SKU(l.sku);const lot={id:`${id}/${l.sku}${L.filter(x=>x.sku===l.sku).length>1?'#'+i:''}`,ship:id,sku:l.sku,qty:Math.floor(+l.qty),used:0,unit:(+l.unit)*f,base:+l.unit,date,dot:s.cat==='Tyres'?(l.dot||dotFor(date,1)):null};lots.push(lot);sh.lines.push(lot.id)});
    ships.push(sh);
    Object.entries(costs).forEach(([k,amt])=>{const vid=COMP_VENDOR[k]||D.vendor;const paid=vid===D.vendor?(D.pay==='full'?amt:D.pay==='part'?Math.min(+D.paidAmt||0,amt):0):(D.costsPaid?amt:0);
      payments.push({id:`${id}·${k}`,ship:id,vendor:vid,date,comp:k+(D.invoice&&vid===D.vendor?` (inv ${D.invoice})`:''),amount:amt,paid:0,supplier:VEN(vid).name});
      if(paid>0)recordVendorPayment(vid,paid,date,vid===D.vendor?D.method:'Bank transfer','',`${id}·${k}`)});
    stockDraft=null;closeModal();S.ship=id;
    toast(`Stock added. ${rs(g)} posted to the ledger of ${v.name.replace(/\.$/,'')}${D.pay==='full'?' and marked paid':''}.`);
    render();
  };
  $('#ov').classList.add('open');draw();
}


/* ================= brand & theme ================= */
const BRAND_DEFAULT={name:'Tyre Man',sub:'Online Enterprises',color:'#f5c400',logo:TM_LOGO,rail:'dark',mode:'light'};
const BRAND={...BRAND_DEFAULT};
const HOST_THEME=document.documentElement.getAttribute('data-theme');
const hex2rgb=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const rgb2hex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const lum=h=>{const c=hex2rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const mixHex=(a,b,t)=>{const x=hex2rgb(a),y=hex2rgb(b);return rgb2hex(x.map((v,i)=>v+(y[i]-v)*t))};
function toward(c,bg,target,dir){let x=c,i=0;while(contrast(x,bg)<target&&i++<30)x=mixHex(x,dir,.1);return x}
function applyBrand(){
  const root=document.documentElement,c=BRAND.color;
  root.style.setProperty('--b-fill',c);root.style.setProperty('--b-ink',contrast(c,'#ffffff')>=contrast(c,'#111317')?'#ffffff':'#111317');
  root.style.setProperty('--b-mark-l',toward(c,'#ffffff',3,'#000000'));root.style.setProperty('--b-text-l',toward(c,'#ffffff',4.5,'#000000'));
  root.style.setProperty('--b-mark-d',toward(c,'#17191e',3,'#ffffff'));root.style.setProperty('--b-text-d',toward(c,'#17191e',4.5,'#ffffff'));
  if(BRAND.mode==='auto'){HOST_THEME?root.setAttribute('data-theme',HOST_THEME):root.removeAttribute('data-theme')}else root.setAttribute('data-theme',BRAND.mode);
  $('#app').dataset.rail=BRAND.rail;
  const words=(BRAND.name||'?').trim().split(/\s+/);
  $$('.bname').forEach(e=>e.textContent=BRAND.name||'Your business');$$('.bsub').forEach(e=>e.textContent=BRAND.sub||'');
  $$('.bmark').forEach(e=>e.innerHTML=BRAND.logo?`<img src="${BRAND.logo}" alt="${esc(BRAND.name)} logo">`:esc((words[0][0]+(words[1]?words[1][0]:'')).toUpperCase()));
  document.title=`${BRAND.name||'Tyre Man'} ERP`;
  const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content=BRAND.rail==='white'?'#ffffff':BRAND.rail==='brand'?c:'#0d0d0d';
}
/* ================= order maths: discounts, returns, voids, payments ================= */
const dueOf=o=>Math.max(0,Math.round(o.revenue-o.paid));
const liveQty=l=>l.qty-(l.ret||0);
function recomputeOrder(o){
  o.byCat={};o.cogsCat={};o.cogs=0;
  if(o.voided||o.status==='Returned'){o.revenue=0;return}
  const gross=o.lines.reduce((s,l)=>s+liveQty(l)*l.price,0);
  const disc=Math.min(o.discount||0,gross),f=gross?(gross-disc)/gross:0;
  o.revenue=Math.round(gross-disc);
  o.lines.forEach(l=>{const q=liveQty(l);if(q<=0)return;o.byCat[l.cat]=(o.byCat[l.cat]||0)+q*l.price*f;const c=(l.cost||0)*q/l.qty;o.cogs+=c;o.cogsCat[l.cat]=(o.cogsCat[l.cat]||0)+c});
}
function setPayStatus(o){
  if(o.voided){o.payStatus='Voided';return}
  if(o.status==='Returned'){o.payStatus='Returned';return}
  if(dueOf(o)<=0){o.payStatus='Paid';return}
  if(o.pay==='COD'&&o.paid<=0){o.payStatus=o.status==='Delivered'?'With courier':'Not collected';return}
  o.payStatus=o.paid>0?'Partial':'Unpaid';
}
function addPayment(o,amount,method,date=TODAY,note=''){
  cpay.push({id:nextRc(),date,order:o.id,customer:o.customer,amount:Math.round(amount),method,note});
  o.paid=Math.round(o.paid+amount);setPayStatus(o);
}
function refundIfOverpaid(o,method,note){const over=Math.round(o.paid-o.revenue);if(over>0){cpay.push({id:nextRc(),date:TODAY,order:o.id,customer:o.customer,amount:-over,method,note});o.paid-=over}return Math.max(0,over)}
// put stock back from an order line, newest batch first
function returnStock(o,l,qty,reason){
  let left=qty;
  for(let i=(l.used||[]).length-1;i>=0&&left>0;i--){const u=l.used[i];const q=Math.min(u.qty-(u.ret||0),left);if(q<=0)continue;
    const lot=lots.find(x=>x.id===u.lot);if(lot)lot.used-=q;u.ret=(u.ret||0)+q;left-=q;
    moves.push({lot:u.lot,ship:u.ship,sku:l.sku,ref:o.id,date:TODAY,qty:-q,cost:-q*u.unit,kind:'return',reason})}
}
function voidOrder(o,reason,refundMethod){
  o.lines.forEach(l=>{const q=liveQty(l);if(q>0&&l.used)returnStock(o,l,q,'Order voided');l.ret=l.qty});
  if(o.delivery&&o.status==='Packed')o.delivery.cost=0;
  o.voided={date:TODAY,reason,revenue:o.revenue};o.status='Voided';recomputeOrder(o);
  const refund=refundIfOverpaid(o,refundMethod,'Refund – order voided');setPayStatus(o);return refund;
}
function courierReturn(o){
  o.lines.forEach(l=>{const q=liveQty(l);if(q>0&&l.used)returnStock(o,l,q,'Returned by courier (refused)')});
  o.returned={revenue:o.revenue,cogs:o.cogs};if(o.delivery)o.delivery.cost*=2;o.status='Returned';recomputeOrder(o);
  refundIfOverpaid(o,'Bank transfer','Refund – parcel returned');setPayStatus(o);
}
function returnItems(o,qtys,reason,toStock,refundMethod){
  const items=[];
  o.lines.forEach((l,i)=>{const q=qtys[i]||0;if(q<=0)return;
    if(toStock&&l.used)returnStock(o,l,q,`Customer return – ${reason}`);
    else if(l.used){const cost=(l.cost||0)*q/l.qty;claims.push({id:nid('CL'),date:TODAY,order:o.id,sku:l.sku,cat:l.cat,qty:q,cost,reason:`Returned faulty – ${reason}`,customer:o.customer,supplierCredit:0})}
    l.ret=(l.ret||0)+q;items.push(`${q}× ${l.desc}`)});
  recomputeOrder(o);const refund=refundIfOverpaid(o,refundMethod,`Refund – ${reason}`);setPayStatus(o);
  o.returns=(o.returns||[]).concat({date:TODAY,reason,items,refund,toStock});return refund;
}

/* ================= small UI helpers ================= */
let lastFocus=null;
function showDrawer(html){if(!$('#drawer').classList.contains('open'))lastFocus=document.activeElement;$('#drawer').innerHTML=html;$('#drawer').classList.add('open');const c=$('#dClose');if(c){c.onclick=closeDrawer;c.focus()}}
function confirmBox({title,text,ok='Confirm',danger=false,input=null,select=null}){
  return new Promise(res=>{
    openModal(`<h3>${esc(title)}</h3><p class="note" style="margin:6px 0 0;font-size:15px;color:var(--ink-2)">${text}</p>
      ${input?`<form class="form" style="grid-template-columns:1fr" onsubmit="return false"><label>${esc(input.label)}<input id="cb_in" placeholder="${esc(input.placeholder||'')}" value="${esc(input.value||'')}"></label></form>`:''}
      ${select?`<form class="form" style="grid-template-columns:1fr" onsubmit="return false"><label>${esc(select.label)}<select id="cb_sel">${select.options.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label></form>`:''}
      <div class="err" id="cb_err" role="alert"></div>
      <div class="m-foot"><button class="btn" id="cb_no">Cancel</button><button class="btn ${danger?'danger':'pri'}" id="cb_ok">${esc(ok)}</button></div>`,()=>{
      $('#cb_no').onclick=()=>{closeModal();res(null)};
      $('#cb_ok').onclick=()=>{const v=input?$('#cb_in').value.trim():true;if(input&&input.required&&!v){$('#cb_err').textContent=input.required;return}closeModal();res({value:v,select:select?$('#cb_sel').value:null})};
      (input?$('#cb_in'):$('#cb_ok')).focus()});
  });
}
const waNumber=p=>{let d=String(p||'').replace(/\D/g,'');if(!d)return '';if(d.startsWith('0'))d='92'+d.slice(1);else if(d.length===10&&d.startsWith('3'))d='92'+d;return d};
const waLink=(phone,text)=>`https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;
const telLink=p=>`tel:${String(p||'').replace(/[^\d+]/g,'')}`;
const hasPhone=p=>p&&p!=='—'&&waNumber(p).length>=10;
function downloadCSV(name,rows){
  const csv='﻿'+rows.map(r=>r.map(c=>`"${String(c??'').replace(/"/g,'""')}"`).join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast(`${rows.length-1} rows downloaded. Open the file in Excel.`);
}
function printNow(mode){document.body.classList.add(mode);const done=()=>{document.body.classList.remove(mode);removeEventListener('afterprint',done)};addEventListener('afterprint',done);setTimeout(()=>{window.print();setTimeout(done,1500)},50)}
const emptyRow=(cols,msg,actions='')=>`<tr><td colspan="${cols}" class="empty"><div>${msg}</div>${actions?`<div class="empty-actions">${actions}</div>`:''}</td></tr>`;
const prevRange=(from,to)=>{const n=daysBetween(from,to)+1;return[addDays(from,-n),addDays(from,-1)]};
function delta(cur,prev,{inverse=false}={}){
  if(!prev)return '';const d=(cur-prev)/Math.abs(prev)*100;if(!isFinite(d))return '';
  const up=d>=0,good=inverse?!up:up;return `<span class="delta ${good?'up':'down'}">${up?'▲':'▼'} ${Math.abs(d).toFixed(0)}%</span> vs previous period`;
}

/* ================= customers ================= */
function custList(dealer){
  const m=new Map();
  if(dealer)DEALERS.forEach(([name,city])=>m.set(name.toLowerCase(),{name,phone:'',city,dealer:true,car:'',last:''}));
  orders.forEach(o=>{if(o.customer==='Walk-in customer'||!!o.dealer!==!!dealer)return;const k=o.customer.toLowerCase();const c=m.get(k);
    if(!c||o.date>=c.last)m.set(k,{name:o.customer,phone:o.phone&&o.phone!=='—'?o.phone:(c?c.phone:''),city:o.city,dealer:!!o.dealer,car:o.car!=='—'?o.car:(c?c.car:''),last:o.date})});
  return[...m.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
function customerStats(name){
  const O=orders.filter(o=>o.customer===name).sort((a,b)=>a.date<b.date?1:-1);
  const P=cpay.filter(p=>p.customer===name).sort((a,b)=>a.date<b.date?1:-1);
  return{O,P,spend:O.reduce((s,o)=>s+o.revenue,0),due:O.reduce((s,o)=>s+(o.pay==='COD'&&o.status!=='Delivered'?0:dueOf(o)),0),first:O[O.length-1]};
}
function openCustomer(name){
  const {O,P,spend,due,first}=customerStats(name);if(!first)return;const last=O[0];
  const phone=O.find(o=>hasPhone(o.phone))?.phone||'';
  showDrawer(`<div class="d-head"><h3>${esc(name)}</h3>${first.dealer?'<span class="pill info">Dealer</span>':''}<button class="btn sm" style="margin-left:auto" id="dClose">Close</button></div>
  <dl class="kv"><dt>Phone</dt><dd>${phone?esc(phone):'<span class="muted">Not recorded</span>'}</dd><dt>City</dt><dd>${esc(last.city)}</dd>${[...new Set(O.map(o=>o.car).filter(c=>c!=='—'))].length?`<dt>Cars</dt><dd>${[...new Set(O.map(o=>o.car).filter(c=>c!=='—'))].map(c=>`<span class="tag">${esc(c)}</span>`).join('')}</dd>`:''}<dt>Customer since</dt><dd>${fd(first.date)}</dd></dl>
  <div class="stats"><div class="stat"><div class="l">Orders</div><div class="v">${O.length}</div></div><div class="stat"><div class="l">Total spend</div><div class="v">${rsK(spend)}</div></div><div class="stat" style="grid-column:span 2"><div class="l">Owes you</div><div class="v ${due>0?'neg':''}">${rs(due)}</div></div></div>
  <div class="d-actions">${due>0?'<button class="btn pri" id="cPay">Record payment</button>':''}<button class="btn" id="cSale">+ New sale</button>${phone?`<a class="btn" href="${waLink(phone,`Hi ${name}, this is Tyre Man.${due>0?` Your balance is ${rs(due)}.`:''}`)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="${telLink(phone)}">Call</a>`:''}</div>
  <h4>Orders</h4><table class="rt"><thead><tr><th>Order</th><th class="n">Amount</th><th>Payment</th></tr></thead><tbody>${O.map(o=>`<tr class="click" tabindex="0" data-order="${o.id}">${td('',`${fd(o.date)}<span class="sub-line">${o.channel} · ${esc(o.lines.filter(l=>l.cat!=='Services').map(l=>`${l.qty}× ${l.desc}`).join(', '))}</span>`,'t')}${td('Amount',rs(o.revenue),'n')}${td('Payment',payPill(o.payStatus))}</tr>`).join('')}</tbody></table>
  ${P.length?`<h4>Payments</h4><table class="rt"><tbody>${P.map(p=>`<tr>${td('',`${fd(p.date)}<span class="sub-line">${esc(p.method)}${p.note?' · '+esc(p.note):''}</span>`,'t')}${td('Amount',`<b class="${p.amount<0?'neg':''}">${p.amount<0?'Refund ':''}${rs(Math.abs(p.amount))}</b>`,'n')}</tr>`).join('')}</tbody></table>`:''}`);
  const cp=$('#cPay');if(cp)cp.onclick=()=>modalCustomerPayment(name);
  $('#cSale').onclick=()=>{closeDrawer();modalSale({customer:{name,phone,city:last.city,dealer:!!first.dealer,car:O.find(o=>o.car!=='—')?.car||''}})};
}
function modalCustomerPayment(name){
  const {O,due}=customerStats(name);
  const open=O.filter(o=>dueOf(o)>0&&!(o.pay==='COD'&&o.status!=='Delivered')).sort((a,b)=>a.date<b.date?-1:1);
  openModal(`<h3>Payment from ${esc(name)}</h3><div class="note" style="margin:0">They owe ${rs(due)} on ${open.length} order${open.length===1?'':'s'}. The payment clears the oldest orders first.</div>
  <form class="form" onsubmit="return false">
    <label>Amount (Rs)<input id="cp_amt" type="number" min="1" value="${due}" inputmode="decimal"></label>
    <label>Date<input id="cp_date" type="date" value="${TODAY}" max="${TODAY}"></label>
    <label>Method<select id="cp_meth">${['Cash','Bank transfer','Cheque','JazzCash','EasyPaisa'].map(x=>`<option>${x}</option>`).join('')}</select></label>
    <label>Reference / note<input id="cp_note" placeholder="e.g. cheque no."></label></form>
  <div class="err" id="cp_err" role="alert"></div>
  <div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">Save payment</button></div>`,()=>{
    $('#cp_amt').focus();$('#mCancel').onclick=closeModal;
    $('#mSave').onclick=()=>{let a=+$('#cp_amt').value||0;if(a<=0)return $('#cp_err').textContent='Enter an amount above 0.';if(a>due+1)return $('#cp_err').textContent=`That's more than they owe (${rs(due)}).`;
      const date=$('#cp_date').value||TODAY,m=$('#cp_meth').value,n=$('#cp_note').value.trim();
      for(const o of open){if(a<=0)break;const t=Math.min(a,dueOf(o));addPayment(o,t,m,date,n);a-=t}
      closeModal();toast('Payment recorded.');render();openCustomer(name)};
  });
}

/* ================= new sale: several items, discount, customer, payment ================= */
const PAY_BY_CHANNEL={Shop:['Cash','Card','Bank transfer','JazzCash','EasyPaisa'],Online:['COD','Bank transfer','JazzCash','EasyPaisa'],Dealer:['Dealer credit (30 days)','Bank transfer','Cash','Cheque']};
function defaultLabour(s,q){if(!s||!q)return 0;return s.cat==='Tyres'?SERVICES.fit.price*q:s.cat==='Rims'?SERVICES.rimfit.price*q:s.sku.startsWith('OIL')?SERVICES.oil.price:0}
function fifoCost(sku,q){const L=lots.filter(l=>l.sku===sku&&l.date<=TODAY&&lotLeft(l)>0).sort((a,b)=>a.date<b.date?-1:1);let left=q,c=0;for(const l of L){const t=Math.min(left,lotLeft(l));c+=t*l.unit;left-=t;if(!left)break}return c}
function modalSale(pre={}){
  const st={ch:pre.customer?.dealer?'Dealer':(pre.channel||'Shop'),car:pre.customer?.car||'',cust:'',newName:'',lines:[{sku:'',qty:'',price:''}],labDirty:false,recvDirty:false};
  openModal(`<h3>New sale</h3>
  <form class="form" id="f" onsubmit="return false">
   <label>Sale type<select id="s_ch">${CHANNELS.map(c=>`<option ${c===st.ch?'selected':''}>${c}</option>`).join('')}</select></label>
   <div class="fld"><span class="fld-l">Customer</span><div id="s_cust"></div></div>
   <label id="w_name" hidden>Customer name<input id="s_name" autocomplete="off"></label>
   <label id="w_phone">Phone<input id="s_phone" inputmode="tel" placeholder="03xx-xxxxxxx" autocomplete="off"></label>
   <label>City<select id="s_city"></select></label>
   <div class="fld"><span class="fld-l">Car</span><div id="s_car"></div></div>
   <div class="full"><div class="fld-l" style="margin-bottom:8px">Items</div><div id="s_lines"></div><button type="button" class="btn sm" id="s_add">+ Add another item</button></div>
   <div class="full" id="s_labwrap">
     <label class="check"><input type="checkbox" id="s_lab"> Add fitting / labour charges</label>
     <div class="sub-fields" id="s_labf" hidden>
       <label>Fitting &amp; labour charges (Rs)<input id="s_labamt" type="number" min="0" step="100" inputmode="decimal"></label>
       <label>Labour name<input id="s_labname" list="staffList" placeholder="Who did the fitting?" autocomplete="off"><datalist id="staffList">${SHOP_STAFF.map(n=>`<option value="${n}">`).join('')}</datalist></label>
     </div>
   </div>
   <label>Discount (Rs)<input id="s_disc" type="number" min="0" step="100" value="0" inputmode="decimal"></label>
   <label>Courier<select id="s_cour">${COURIERS.map(([c])=>`<option>${c}</option>`).join('')}</select><span class="hint" id="h_cour"></span></label>
   <label>Payment method<select id="s_pay"></select></label>
   <label>Amount received now (Rs)<input id="s_recv" type="number" min="0" step="100" inputmode="decimal"><span class="hint" id="h_recv"></span></label>
   <div class="calc" id="s_calc"></div></form><div class="err" id="s_err" role="alert"></div>
   <div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">Save sale</button></div>`,()=>{
    const itemOpts=()=>['Tyres','Rims','Oils & Parts'].flatMap(c=>SKUS.filter(s=>s.cat===c&&(!st.car||!s.fits.length||s.fits.includes(st.car))).map(s=>{const q=stockOf(s.sku);return{value:s.sku,label:skuLabel(s),sub:q?`${q} in stock · ${rs(s.price)}`:'Out of stock',group:c,keys:s.fits.join(' ')+' '+s.sku,disabled:!q}}));
    const priceFor=s=>st.ch==='Dealer'?Math.round(s.cost*1.14/100)*100:s.price;
    const custOpts=()=>st.ch==='Dealer'?[{value:'__new',label:'+ New dealer'},...custList(true).map(c=>({value:'c:'+c.name,label:c.name,sub:[c.city,c.phone].filter(Boolean).join(' · '),keys:c.phone}))]
      :[...(st.ch==='Shop'?[{value:'__walkin',label:'Walk-in customer',sub:'No name needed'}]:[]),{value:'__new',label:'+ New customer'},...custList(false).map(c=>({value:'c:'+c.name,label:c.name,sub:[c.city,c.phone,c.car].filter(Boolean).join(' · '),keys:c.phone}))];
    const custC=combo($('#s_cust'),{options:custOpts(),placeholder:'Search name or phone…',label:'Customer',onChange:v=>setCust(v)});
    const setCust=v=>{st.cust=v;const isNew=v==='__new';$('#w_name').hidden=!isNew;
      if(v.startsWith('c:')){const c=custList(st.ch==='Dealer').find(x=>x.name===v.slice(2));if(c){$('#s_phone').value=c.phone||'';if(st.ch!=='Shop'&&c.city&&[...$('#s_city').options].some(o=>o.value===c.city))$('#s_city').value=c.city;if(c.car&&!st.car){st.car=c.car;carC.value=c.car;refreshItems()}}}
      else if(v==='__walkin')$('#s_phone').value='';
      if(isNew){$('#s_phone').value='';setTimeout(()=>$('#s_name').focus(),0)}};
    const carC=combo($('#s_car'),{options:carOptions('Any car'),value:st.car,placeholder:'Any car',label:'Car',onChange:v=>{st.car=v;refreshItems()}});
    const refreshItems=()=>renderLines();
    const renderLines=()=>{
      $('#s_lines').innerHTML=st.lines.map((l,i)=>`<div class="cart-line">
        <div class="fld cl-item"><span class="fld-l">Item ${st.lines.length>1?i+1:''}</span><div data-sl="${i}"></div></div>
        <label>Qty<input type="number" min="1" step="1" data-q="${i}" value="${l.qty}" inputmode="numeric"></label>
        <label>Price each (Rs)<input type="number" min="0" step="100" data-p="${i}" value="${l.price}" inputmode="decimal"></label>
        <div class="cl-tot"><span class="fld-l">Line total</span><b id="lt${i}">${rs((+l.qty||0)*(+l.price||0))}</b></div>
        <button type="button" class="btn sm" data-rm="${i}" aria-label="Remove item ${i+1}" ${st.lines.length<2?'disabled':''}>Remove</button></div>`).join('');
      $$('#s_lines [data-sl]').forEach(h=>{const i=+h.dataset.sl;combo(h,{options:itemOpts(),value:st.lines[i].sku,placeholder:'Search size, brand or car…',label:`Item ${i+1}`,
        onChange:v=>{const s=SKU(v);st.lines[i].sku=v;st.lines[i].price=priceFor(s);const already=st.lines.filter((x,k)=>k!==i&&x.sku===v).reduce((a,x)=>a+(+x.qty||0),0);st.lines[i].qty=Math.max(1,Math.min(stockOf(v)-already,s.cat==='Tyres'?4:1));renderLines();calc()}})});
      $$('#s_lines [data-q]').forEach(el=>el.oninput=()=>{st.lines[+el.dataset.q].qty=el.value;lineTot(+el.dataset.q);calc()});
      $$('#s_lines [data-p]').forEach(el=>el.oninput=()=>{st.lines[+el.dataset.p].price=el.value;lineTot(+el.dataset.p);calc()});
      $$('#s_lines [data-rm]').forEach(b=>b.onclick=()=>{if(st.lines.length>1){st.lines.splice(+b.dataset.rm,1);renderLines();calc()}});
    };
    const lineTot=i=>{const l=st.lines[i];$('#lt'+i).textContent=rs((+l.qty||0)*(+l.price||0))};
    const totals=()=>{const sub=st.lines.reduce((s,l)=>s+(l.sku?(+l.qty||0)*(+l.price||0):0),0);const lab=st.ch==='Shop'&&$('#s_lab').checked?(+$('#s_labamt').value||0):0;const disc=+$('#s_disc').value||0;
      const cost=Object.entries(st.lines.reduce((m,l)=>{if(l.sku)m[l.sku]=(m[l.sku]||0)+(+l.qty||0);return m},{})).reduce((s,[k,q])=>s+fifoCost(k,q),0);return{sub,lab,disc,total:Math.max(0,sub+lab-disc),cost}};
    const recvDefault=()=>{const m=$('#s_pay').value,t=totals().total;if(st.ch==='Online'&&m==='COD')return 0;if(st.ch==='Dealer'&&m.startsWith('Dealer'))return 0;return t};
    const calc=()=>{
      if(!st.labDirty)$('#s_labamt').value=st.lines.reduce((s,l)=>s+defaultLabour(SKU(l.sku),+l.qty||0),0);
      const t=totals();if(!st.recvDirty)$('#s_recv').value=recvDefault();
      const cod=st.ch==='Online'&&$('#s_pay').value==='COD';$('#s_recv').disabled=cod;$('#h_recv').textContent=cod?'The courier collects this on delivery':'';
      if(!st.lines.some(l=>l.sku)){$('#s_calc').innerHTML='<span>Choose an item to see the totals</span>';return}
      $('#s_calc').innerHTML=`<span>Items <b>${rs(t.sub)}</b></span>${t.lab?`<span>Fitting &amp; labour <b>${rs(t.lab)}</b></span>`:''}${t.disc?`<span>Discount <b class="neg">−${rs(t.disc)}</b></span>`:''}<span>Total <b>${rs(t.total)}</b></span><span>Cost of items <b>${rs(t.cost)}</b></span><span>Gross profit <b class="${t.total-t.cost<0?'neg':''}">${rs(t.total-t.cost)}</b></span>`};
    const setChannel=()=>{st.ch=$('#s_ch').value;const shop=st.ch==='Shop',online=st.ch==='Online';
      $('#s_city').innerHTML=shop?'<option>Karachi</option>':CITIES.map(([c])=>`<option>${c}</option>`).join('');$('#s_city').disabled=shop;
      $('#s_cour').disabled=!online;$('#h_cour').textContent=online?'':shop?'Not needed for shop sales':'Dealers are sent by cargo';
      $('#s_pay').innerHTML=PAY_BY_CHANNEL[st.ch].map(p=>`<option>${p}</option>`).join('');
      $('#s_labwrap').hidden=!shop;if(!shop){$('#s_lab').checked=false;$('#s_labf').hidden=true}
      custC.setOptions(custOpts());
      if(pre.customer&&!st._pre){st._pre=true;custC.value='c:'+pre.customer.name;setCust('c:'+pre.customer.name);if(pre.customer.phone)$('#s_phone').value=pre.customer.phone}
      else if(!custC.value){const d=shop?'__walkin':'__new';custC.value=d;setCust(d)}
      st.lines.forEach(l=>{const s=SKU(l.sku);if(s)l.price=priceFor(s)});st.recvDirty=false;renderLines();calc()};
    $('#s_ch').onchange=setChannel;
    $('#s_add').onclick=()=>{st.lines.push({sku:'',qty:'',price:''});renderLines();const h=$$('#s_lines [data-sl]');h[h.length-1].querySelector('input').focus()};
    $('#s_lab').onchange=e=>{$('#s_labf').hidden=!e.target.checked;if(e.target.checked)$('#s_labname').focus();calc()};
    $('#s_labamt').oninput=()=>{st.labDirty=true;calc()};
    $('#s_disc').oninput=calc;$('#s_pay').onchange=()=>{st.recvDirty=false;calc()};$('#s_recv').oninput=()=>{st.recvDirty=true};
    setChannel();
    $('#mCancel').onclick=closeModal;
    $('#mSave').onclick=()=>{
      const err=t=>{$('#s_err').textContent=t;$('#s_err').scrollIntoView({block:'nearest'})};
      const ch=st.ch,L=st.lines.filter(l=>l.sku);
      if(!L.length)return err('Add at least one item.');
      for(const l of L){if(!(+l.qty>=1))return err(`Enter a quantity for ${skuLabel(SKU(l.sku))}.`);if(!(+l.price>=0)||l.price==='')return err(`Enter a price for ${skuLabel(SKU(l.sku))}.`)}
      const need={};L.forEach(l=>need[l.sku]=(need[l.sku]||0)+Math.floor(+l.qty));for(const [k,q] of Object.entries(need))if(q>stockOf(k))return err(`Only ${stockOf(k)} of ${skuLabel(SKU(k))} in stock.`);
      let name=st.cust==='__walkin'?'Walk-in customer':st.cust==='__new'?$('#s_name').value.trim():st.cust.slice(2);
      if(!name)return err(st.cust==='__new'?'Enter the customer name.':'Choose a customer.');
      const phone=$('#s_phone').value.trim();
      if(ch==='Online'&&!phone)return err('Enter a phone number; the courier needs it.');
      const t=totals(),withLab=ch==='Shop'&&$('#s_lab').checked,labName=$('#s_labname').value.trim();
      if(withLab&&t.lab<=0)return err('Enter the fitting / labour charges, or untick the box.');
      if(withLab&&!labName)return err('Enter the labour name.');
      if(t.disc<0||t.disc>t.sub+t.lab)return err('The discount is more than the sale.');
      const pay=$('#s_pay').value,recv=$('#s_recv').disabled?0:(+$('#s_recv').value||0);
      if(recv>t.total+1)return err(`Amount received is more than the total (${rs(t.total)}).`);
      const ref=`SO-${seq.SO}`;
      const lines=L.map(l=>{const s=SKU(l.sku),q=Math.floor(+l.qty);const tk=take(s.sku,q,TODAY,ref,'sale');return{sku:s.sku,cat:s.cat,desc:skuName(s)+(s.cat==='Tyres'?' '+s.name:''),qty:q,price:+l.price,cost:tk.cost,used:tk.used}});
      if(withLab)lines.push({cat:'Services',desc:`Fitting & labour – ${labName}`,qty:1,price:t.lab,cost:0});
      const o=buildOrder({date:TODAY,channel:ch,customer:name,phone:phone||'—',city:ch==='Shop'?'Karachi':$('#s_city').value,car:st.car||'—',lines,staff:withLab?labName:(ch==='Online'?'Online desk':'Counter'),courier:$('#s_cour').value,dealer:ch==='Dealer',fixedStatus:ch==='Online'?'Packed':undefined});
      o.pay=pay;o.status=ch==='Shop'?'Completed':'Packed';o.discount=t.disc;o.paid=0;recomputeOrder(o);
      if(recv>0)addPayment(o,recv,pay.startsWith('Dealer')?'Bank transfer':pay);setPayStatus(o);
      closeModal();render();openOrder(o.id);toast(`Sale saved: ${rs(o.revenue)}${dueOf(o)>0?`, ${rs(dueOf(o))} still to collect`:''}.`)};
  });
}

/* ================= invoice ================= */
const SHOP={name:'Tyre Man',sub:'Online Enterprises',address:'24th Commercial Street, DHA Phase II Ext, Karachi',phone:'0344-4466444',instagram:'@tyremanonline'};
function invoiceHTML(o){
  const items=o.lines.map(l=>({d:l.desc,c:l.cat,q:liveQty(l),p:l.price})).filter(x=>x.q>0);const sub=items.reduce((s,x)=>s+x.q*x.p,0),due=dueOf(o);
  return `<div class="inv">
    <div class="inv-band"><img src="assets/tyreman-logo.png" alt="" width="84" height="84"><div class="inv-brand"><b>TYRE <em>MAN</em></b><span>${SHOP.sub}</span></div><div class="inv-title"><b>INVOICE</b><span>${o.id}</span><span>${fd(o.date)}</span></div></div>
    <div class="inv-body">
      <div class="inv-meta"><div><small>Bill to</small><b>${esc(o.customer)}</b>${hasPhone(o.phone)?`<span>${esc(o.phone)}</span>`:''}<span>${esc(o.city)}</span></div>
        <div><small>Details</small><span>Payment: ${esc(o.pay)}</span>${o.car!=='—'?`<span>Vehicle: ${esc(o.car)}</span>`:''}${o.delivery&&o.delivery.courier!=='—'?`<span>Delivery: ${esc(o.delivery.courier)}${o.delivery.cn!=='—'?' '+o.delivery.cn:''}</span>`:''}</div>
        <div class="inv-stamp ${o.voided?'due':due>0?'due':'paid'}">${o.voided?'VOID':due>0?'BALANCE DUE':'PAID'}</div></div>
      <table class="inv-items"><thead><tr><th>#</th><th>Description</th><th class="n">Qty</th><th class="n">Rate</th><th class="n">Amount</th></tr></thead><tbody>
        ${items.map((x,k)=>`<tr><td>${k+1}</td><td>${esc(x.d)}<small>${esc(x.c)}</small></td><td class="n">${x.q}</td><td class="n">${nf.format(x.p)}</td><td class="n">${nf.format(x.q*x.p)}</td></tr>`).join('')}</tbody></table>
      <div class="inv-totals"><span>Subtotal</span><b>${rs(sub)}</b>${o.discount?`<span>Discount</span><b>−${rs(Math.min(o.discount,sub))}</b>`:''}<span class="grand">Total</span><b class="grand">${rs(o.revenue)}</b><span>Paid</span><b>${rs(o.paid)}</b><span>Balance</span><b>${rs(due)}</b></div>
      <div class="inv-sign"><span>Customer signature</span><span>For ${SHOP.name}</span></div>
    </div>
    <div class="inv-strip"><b>Thank you for your business</b><span>${SHOP.address}</span><span>${SHOP.phone} · Instagram ${SHOP.instagram}</span></div></div>`;
}
const invoiceText=o=>[`${SHOP.name} – Invoice ${o.id}`,fd(o.date),'',...o.lines.filter(l=>liveQty(l)>0).map(l=>`${liveQty(l)} × ${l.desc} = ${rs(liveQty(l)*l.price)}`),...(o.discount?[`Discount: −${rs(o.discount)}`]:[]),`Total: ${rs(o.revenue)}`,`Paid: ${rs(o.paid)}`,...(dueOf(o)>0?[`Balance: ${rs(dueOf(o))}`]:[]),'',`Thank you, ${SHOP.name} ${SHOP.phone}`].join('\n');
function modalInvoice(id){
  const o=orders.find(x=>x.id===id);
  openModal(`${invoiceHTML(o)}<div class="m-foot"><button class="btn" id="mCancel">Close</button>${hasPhone(o.phone)?`<a class="btn" href="${waLink(o.phone,invoiceText(o))}" target="_blank" rel="noopener">Send on WhatsApp</a>`:`<a class="btn" href="${waLink('',invoiceText(o))}" target="_blank" rel="noopener">Share on WhatsApp</a>`}<button class="btn pri" id="iPrint">Print</button></div>`,()=>{
    $('#mCancel').onclick=closeModal;$('#iPrint').onclick=()=>{$('#printArea').innerHTML=sheet(invoiceHTML(o));printNow('print-invoice')};$('#iPrint').focus()});
}

/* ================= order detail with actions ================= */
function openOrder(id){
  const o=orders.find(x=>x.id===id);if(!o)return;
  const cl=claims.filter(c=>c.order===o.id),P=cpay.filter(p=>p.order===o.id),due=dueOf(o);
  const codPending=o.pay==='COD'&&o.status!=='Delivered'&&!o.voided&&o.status!=='Returned';
  const closed=o.voided||o.status==='Returned';
  const canRet=!closed&&o.lines.some(l=>l.used&&liveQty(l)>0)&&(o.channel==='Shop'||o.status==='Delivered');
  const delivMsg=o.delivery&&o.delivery.cn!=='—'?` Tracking: ${o.delivery.courier} ${o.delivery.cn}.`:'';
  const gross=o.lines.reduce((s,l)=>s+liveQty(l)*l.price,0);
  showDrawer(`<div class="d-head"><h3>${o.id}</h3><span class="pill neutral">${o.channel}</span>${o.voided?'<span class="pill crit">Voided</span>':''}<button class="btn sm" style="margin-left:auto" id="dClose">Close</button></div>
  ${o.voided?`<div class="banner crit">Voided on ${fd(o.voided.date)}: ${esc(o.voided.reason)}</div>`:''}
  <div class="d-actions">${!o.voided?'<button class="btn pri" data-act="inv">Invoice</button>':''}${hasPhone(o.phone)?`<a class="btn" href="${waLink(o.phone,`Hi ${o.customer}, this is Tyre Man about order ${o.id}. Total ${rs(o.revenue)}${due>0?`, balance ${rs(due)}`:''}.${delivMsg}`)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="${telLink(o.phone)}">Call</a>`:''}</div>
  <dl class="kv"><dt>Date</dt><dd>${fd(o.date)}</dd><dt>Customer</dt><dd><a href="#customers" data-cust="${esc(o.customer)}" class="link">${esc(o.customer)}</a> ${hasPhone(o.phone)?`<span class="muted">${esc(o.phone)}</span>`:''}</dd><dt>City</dt><dd>${esc(o.city)}</dd>${o.car!=='—'?`<dt>Car</dt><dd>${esc(o.car)}</dd>`:''}<dt>Handled by</dt><dd>${esc(o.staff)}</dd>
  ${o.delivery?`<dt>Delivery</dt><dd>${esc(o.delivery.courier)} ${o.delivery.cn!=='—'?`· ${o.delivery.cn}`:''}<br>${statusPill(o.status)}</dd>`:''}<dt>Payment</dt><dd>${esc(o.pay)}<br>${payPill(o.payStatus)} ${o.paid?rs(o.paid)+' received':''}${due>0&&!closed?` · <b class="neg">${rs(due)} due</b>`:''}</dd></dl>
  ${!closed&&(o.delivery||due>0)?`<div class="d-actions">
    ${o.delivery&&o.status==='Packed'?'<button class="btn" data-act="transit">Mark dispatched</button>':''}
    ${o.delivery&&(o.status==='Packed'||o.status==='In transit')?'<button class="btn" data-act="delivered">Mark delivered</button>':''}
    ${o.channel==='Online'&&(o.status==='Packed'||o.status==='In transit')?'<button class="btn" data-act="creturn">Returned by courier</button>':''}
    ${o.pay==='COD'&&o.status==='Delivered'&&due>0?'<button class="btn pri" data-act="cod">COD received</button>':''}
    ${due>0&&!codPending&&!(o.pay==='COD'&&o.status==='Delivered')?'<button class="btn pri" data-act="pay">Record payment</button>':''}</div>`:''}
  <table class="rt"><thead><tr><th>Item</th><th class="n">Qty</th><th class="n">Price</th><th class="n">Total</th></tr></thead><tbody>${o.lines.map(l=>`<tr>${td('',esc(l.desc)+(l.sku?`<span class="sub-line">SKU ${l.sku}${l.ret?` · ${l.ret} returned`:''}</span>`:''),'t')}${td('Qty',liveQty(l)+(l.ret?` <span class="muted">(of ${l.qty})</span>`:''),'n')}${td('Price',rs(l.price),'n')}${td('Total',rs(liveQty(l)*l.price),'n')}</tr>`).join('')}</tbody>
  <tfoot>${o.discount?`<tr>${td('','Discount','t')}${td('','','hide-m')}${td('','','hide-m')}${td('Discount','−'+rs(Math.min(o.discount,gross)),'n')}</tr>`:''}<tr>${td('','Order total','t')}${td('','','hide-m')}${td('','','hide-m')}${td('Order total',rs(o.revenue),'n')}</tr></tfoot></table>
  ${P.length?`<h4>Payments</h4><table class="rt"><tbody>${P.map(p=>`<tr>${td('',`${fd(p.date)}<span class="sub-line">${esc(p.method)}${p.note?' · '+esc(p.note):''}</span>`,'t')}${td('Amount',`<b class="${p.amount<0?'neg':''}">${p.amount<0?'Refund ':''}${rs(Math.abs(p.amount))}</b>`,'n')}</tr>`).join('')}</tbody></table>`:''}
  ${(o.returns||[]).length?`<h4>Returns</h4><table class="rt"><tbody>${o.returns.map(r=>`<tr>${td('',`${fd(r.date)} · ${esc(r.reason)}<span class="sub-line">${esc(r.items.join(', '))}${r.toStock?' · back in stock':' · written off'}</span>`,'t')}${td('Refund',r.refund?rs(r.refund):'–','n')}</tr>`).join('')}</tbody></table>`:''}
  ${!o.voided?`<h4>Order profit</h4>
  <table><tbody><tr><td>Sales</td><td class="n">${rs(o.revenue)}</td></tr><tr><td>Cost of items</td><td class="n">−${rs(o.cogs)}</td></tr><tr><td><b>Gross profit</b></td><td class="n"><b>${rs(o.revenue-o.cogs)}</b> <span class="muted">${pf(pct(o.revenue-o.cogs,o.revenue))}</span></td></tr>
  ${o.delivery&&o.delivery.cost?`<tr><td>Delivery cost</td><td class="n neg">−${rs(o.delivery.cost)}</td></tr>`:''}${cl.map(c=>`<tr><td class="neg">${esc(c.reason)}</td><td class="n neg">−${rs(claimCost(c))}</td></tr>`).join('')}
  <tr><td><b>Profit on this order</b></td><td class="n"><b>${rs(o.revenue-o.cogs-(o.delivery?o.delivery.cost:0)-cl.reduce((s,c)=>s+claimCost(c),0))}</b></td></tr></tbody></table>`:''}
  ${o.lines.some(l=>l.used)?`<h4>Where each item came from</h4><table class="rt"><thead><tr><th>Item</th><th>Vendor</th><th>DOT</th><th class="n">Qty</th><th class="n">Cost / unit</th></tr></thead><tbody>${o.lines.filter(l=>l.used).flatMap(l=>l.used.map(u=>`<tr>${td('',esc(l.desc),'t')}${td('Vendor',esc((ships.find(x=>x.id===u.ship)||{}).supplier||'–'))}${td('DOT',u.dot||'–')}${td('Qty',u.qty,'n')}${td('Cost / unit',rs(u.unit),'n')}</tr>`)).join('')}</tbody></table>`:''}
  ${!o.voided?`<h4>Corrections</h4><div class="d-actions"><button class="btn" data-act="edit">Edit details</button>${canRet?'<button class="btn" data-act="ret">Return items</button>':''}<button class="btn danger-o" data-act="void">Void order</button></div>`:''}`);
  $$('#drawer [data-act]').forEach(b=>b.onclick=()=>orderAction(o,b.dataset.act));
}
async function orderAction(o,act){
  const done=msg=>{render();openOrder(o.id);if(msg)toast(msg)};
  if(act==='inv')return modalInvoice(o.id);
  if(act==='transit'){o.status='In transit';setPayStatus(o);return done('Marked as dispatched.')}
  if(act==='delivered'){o.status='Delivered';setPayStatus(o);return done('Marked as delivered.')}
  if(act==='creturn'){const r=await confirmBox({title:'Parcel returned by courier?',text:`The items go back into stock and the sale of ${rs(o.revenue)} is cancelled. Courier charges are counted both ways.`,ok:'Mark returned',danger:true});if(r){courierReturn(o);done('Parcel marked as returned. Stock is back.')}return}
  if(act==='cod'){const r=await confirmBox({title:'COD received?',text:`Record ${rs(dueOf(o))} received from ${esc(o.delivery.courier)} for this order.`,ok:'Mark received'});if(r){addPayment(o,dueOf(o),`COD via ${o.delivery.courier}`);done('COD marked as received.')}return}
  if(act==='pay')return modalOrderPayment(o);
  if(act==='edit')return modalEditOrder(o);
  if(act==='ret')return modalReturn(o);
  if(act==='void'){
    const r=await confirmBox({title:`Void ${o.id}?`,text:`Use this for a sale entered by mistake. Items go back into stock${o.paid>0?` and ${rs(o.paid)} is recorded as refunded`:''}. The order stays in the records, marked voided.`,ok:'Void order',danger:true,input:{label:'Reason',placeholder:'e.g. entered twice',required:'Enter a reason for voiding.'},select:o.paid>0?{label:'Refund method',options:['Cash','Bank transfer','JazzCash','EasyPaisa']}:null});
    if(r){voidOrder(o,r.value,r.select||'Cash');done('Order voided. Stock is back.')}
  }
}
function modalOrderPayment(o){
  const due=dueOf(o);
  openModal(`<h3>Record payment for ${o.id}</h3><div class="note" style="margin:0">${esc(o.customer)} owes ${rs(due)} on this order.</div>
  <form class="form" onsubmit="return false"><label>Amount (Rs)<input id="op_amt" type="number" min="1" value="${due}" inputmode="decimal"></label>
  <label>Method<select id="op_meth">${['Cash','Bank transfer','Card','JazzCash','EasyPaisa','Cheque'].map(x=>`<option>${x}</option>`).join('')}</select></label>
  <label>Date<input id="op_date" type="date" value="${TODAY}" max="${TODAY}"></label><label>Note<input id="op_note" placeholder="optional"></label></form>
  <div class="err" id="op_err" role="alert"></div><div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">Save payment</button></div>`,()=>{
    $('#op_amt').focus();$('#mCancel').onclick=closeModal;
    $('#mSave').onclick=()=>{const a=+$('#op_amt').value||0;if(a<=0)return $('#op_err').textContent='Enter an amount above 0.';if(a>due+1)return $('#op_err').textContent=`That's more than the ${rs(due)} due.`;
      addPayment(o,a,$('#op_meth').value,$('#op_date').value||TODAY,$('#op_note').value.trim());closeModal();render();openOrder(o.id);toast('Payment recorded.')};
  });
}
function modalEditOrder(o){
  openModal(`<h3>Edit ${o.id}</h3><div class="note" style="margin:0">To change items or prices, void the order and enter it again, or use Return items.</div>
  <form class="form" onsubmit="return false"><label>Customer name<input id="eo_name" value="${esc(o.customer)}"></label><label>Phone<input id="eo_phone" value="${esc(o.phone==='—'?'':o.phone)}" inputmode="tel"></label>
  <label>City<input id="eo_city" value="${esc(o.city)}"></label><div class="fld"><span class="fld-l">Car</span><div id="eo_car"></div></div>
  ${o.delivery&&o.delivery.cn!=='—'?`<label class="full">Tracking number<input id="eo_cn" value="${esc(o.delivery.cn)}"></label>`:''}</form>
  <div class="err" id="eo_err" role="alert"></div><div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">Save changes</button></div>`,()=>{
    const carC=combo($('#eo_car'),{options:carOptions('No car'),value:o.car==='—'?'':o.car,placeholder:'No car',label:'Car'});
    $('#mCancel').onclick=closeModal;
    $('#mSave').onclick=()=>{const n=$('#eo_name').value.trim();if(!n)return $('#eo_err').textContent='Enter the customer name.';
      const old=o.customer;o.customer=n;o.phone=$('#eo_phone').value.trim()||'—';o.city=$('#eo_city').value.trim()||o.city;o.car=carC.value||'—';const cn=$('#eo_cn');if(cn)o.delivery.cn=cn.value.trim()||o.delivery.cn;
      if(old!==n)cpay.forEach(p=>{if(p.order===o.id)p.customer=n});closeModal();render();openOrder(o.id);toast('Order updated.')};
  });
}
function modalReturn(o){
  const L=o.lines.map((l,i)=>({l,i,max:l.used?liveQty(l):0})).filter(x=>x.max>0);
  openModal(`<h3>Return items – ${o.id}</h3><div class="note" style="margin:0">Choose how many of each item came back.</div>
  <form class="form" onsubmit="return false" style="grid-template-columns:1fr">${L.map(x=>`<label>${esc(x.l.desc)} <span class="muted" style="font-weight:400">(sold ${x.max} at ${rs(x.l.price)})</span><input type="number" min="0" max="${x.max}" value="0" data-rq="${x.i}" inputmode="numeric"></label>`).join('')}
  <label>Reason<select id="rt_reason">${['Wrong size','Customer changed mind','Faulty / warranty','Fitment problem','Other'].map(x=>`<option>${x}</option>`).join('')}</select></label>
  <label class="check"><input type="checkbox" id="rt_stock" checked> Put the returned items back in stock (untick for faulty items)</label>
  <label>Refund method<select id="rt_meth">${['Cash','Bank transfer','JazzCash','EasyPaisa','Store credit'].map(x=>`<option>${x}</option>`).join('')}</select></label>
  <div class="calc" id="rt_calc"></div></form><div class="err" id="rt_err" role="alert"></div>
  <div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">Save return</button></div>`,()=>{
    const qtys=()=>{const q={};$$('#modal [data-rq]').forEach(el=>q[+el.dataset.rq]=Math.floor(+el.value||0));return q};
    const calc=()=>{const q=qtys();const g2=o.lines.reduce((s,l,i)=>s+(liveQty(l)-(q[i]||0))*l.price,0);const newRev=Math.max(0,g2-Math.min(o.discount||0,g2));const val=o.revenue-newRev;const refund=Math.max(0,o.paid-newRev);
      $('#rt_calc').innerHTML=`<span>Value returned <b>${rs(val)}</b></span><span>New order total <b>${rs(newRev)}</b></span><span>Refund to customer <b>${rs(refund)}</b></span>`};
    $$('#modal [data-rq]').forEach(el=>el.oninput=calc);$('#rt_reason').onchange=()=>{$('#rt_stock').checked=$('#rt_reason').value!=='Faulty / warranty'};calc();
    $('#mCancel').onclick=closeModal;
    $('#mSave').onclick=()=>{const q=qtys();if(!Object.values(q).some(n=>n>0))return $('#rt_err').textContent='Enter how many came back.';
      for(const x of L)if((q[x.i]||0)>x.max||(q[x.i]||0)<0)return $('#rt_err').textContent=`You can return at most ${x.max} of ${x.l.desc}.`;
      const refund=returnItems(o,q,$('#rt_reason').value,$('#rt_stock').checked,$('#rt_meth').value);closeModal();render();openOrder(o.id);toast(`Return saved${refund?`, refund ${rs(refund)}`:''}.`)};
  });
}

/* ================= deliveries: courier pays COD ================= */
function modalCourierPaid(courier){
  const O=orders.filter(o=>o.payStatus==='With courier'&&o.delivery&&o.delivery.courier===courier);const tot=O.reduce((s,o)=>s+dueOf(o),0);
  openModal(`<h3>${esc(courier)} paid COD</h3><div class="note" style="margin:0">${O.length} delivered order${O.length===1?'':'s'} waiting for payment, ${rs(tot)} in total. Untick any order not in this payment.</div>
  <form class="form" onsubmit="return false" style="grid-template-columns:1fr">${O.map(o=>`<label class="check"><input type="checkbox" data-co="${o.id}" checked> ${esc(o.customer)} · ${fds(o.date)} · <b>${rs(dueOf(o))}</b></label>`).join('')}
  <label>Date received<input id="co_date" type="date" value="${TODAY}" max="${TODAY}"></label><div class="calc" id="co_calc"></div></form>
  <div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">Mark received</button></div>`,()=>{
    const sel=()=>$$('#modal [data-co]').length?[...$$('#modal [data-co]')].filter(x=>x.checked).map(x=>orders.find(o=>o.id===x.dataset.co)):[];
    const calc=()=>{$('#co_calc').innerHTML=`<span>Orders <b>${sel().length}</b></span><span>Amount <b>${rs(sel().reduce((s,o)=>s+dueOf(o),0))}</b></span>`};
    $$('#modal [data-co]').forEach(x=>x.onchange=calc);calc();$('#mCancel').onclick=closeModal;
    $('#mSave').onclick=()=>{const S2=sel();if(!S2.length)return closeModal();const d=$('#co_date').value||TODAY;S2.forEach(o=>addPayment(o,dueOf(o),`COD via ${courier}`,d));closeModal();toast(`${S2.length} COD payment${S2.length===1?'':'s'} recorded.`);render()};
  });
}

/* ================= stock: adjust count, damage, reorder ================= */
function openReorder(sku){
  const s=SKU(sku),q=stockOf(sku);
  const lot=[...lots].filter(l=>l.sku===sku&&ships.find(x=>x.id===l.ship)?.vendor).sort((a,b)=>a.date<b.date?1:-1)[0];
  const vendor=lot?ships.find(x=>x.id===lot.ship).vendor:'';
  closeDrawer();
  modalAddStock({vendor,lines:[{sku,qty:Math.max(s.reorder*2-q,s.reorder),unit:lot?Math.round(lot.base??lot.unit):'',dot:''}]});
}
function modalAdjust(sku){
  const s=SKU(sku),q=stockOf(sku),avg=skuStock(s).avg;
  openModal(`<h3>Adjust stock count</h3><div class="note" style="margin:0">${esc(skuLabel(s))}: the system shows <b>${q}</b> in stock. Enter what you counted.</div>
  <form class="form" onsubmit="return false"><label>Counted quantity<input id="ad_q" type="number" min="0" value="${q}" inputmode="numeric"></label>
  <label>Reason<select id="ad_r">${['Stock count','Lost / missing','Found extra','Entry mistake'].map(x=>`<option>${x}</option>`).join('')}</select></label><div class="calc" id="ad_calc"></div></form>
  <div class="err" id="ad_err" role="alert"></div><div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">Save count</button></div>`,()=>{
    const calc=()=>{const d=(Math.floor(+$('#ad_q').value||0))-q;$('#ad_calc').innerHTML=`<span>Difference <b class="${d<0?'neg':''}">${d>0?'+':''}${d}</b></span><span>Value <b class="${d<0?'neg':''}">${rs(d*avg)}</b></span>`};
    $('#ad_q').oninput=calc;calc();$('#ad_q').select();$('#mCancel').onclick=closeModal;
    $('#mSave').onclick=()=>{const n=Math.floor(+$('#ad_q').value);if(!(n>=0))return $('#ad_err').textContent='Enter the counted quantity.';const d=n-q,r=$('#ad_r').value;if(!d)return closeModal();
      if(d<0){const t=take(sku,-d,TODAY,'ADJ','adjust',r);claims.push({id:nid('CL'),date:TODAY,order:null,sku,cat:s.cat,qty:-d,cost:t.cost,reason:`Stock count – ${r}`,customer:'—',supplierCredit:0})}
      else{const id=`ADJ-${TODAY.replace(/-/g,'')}-${ships.filter(x=>x.type==='Adjustment').length+1}`;const lot={id:`${id}/${sku}`,ship:id,sku,qty:d,used:0,unit:avg,base:avg,date:TODAY,dot:null};lots.push(lot);ships.push({id,supplier:'Stock count adjustment',origin:'—',type:'Adjustment',arrived:TODAY,label:`Count +${d} ${skuLabel(s)}`,lines:[lot.id],costs:{},total:0})}
      closeModal();render();openSku(sku);toast(`Stock updated to ${n}.`)};
  });
}
function modalDamage(sku){
  const s=SKU(sku),q=stockOf(sku);
  openModal(`<h3>Record damage or claim</h3><div class="note" style="margin:0">${esc(skuLabel(s))}: ${q} in stock. Damaged items leave stock and their cost is written off.</div>
  <form class="form" onsubmit="return false"><label>Quantity<input id="dm_q" type="number" min="1" max="${q}" value="1" inputmode="numeric"></label>
  <label>Reason<select id="dm_r">${['Damaged in store','Warranty – sidewall bulge','Manufacturing defect','Courier damage','Expired / too old','Other'].map(x=>`<option>${x}</option>`).join('')}</select></label>
  <label>Supplier credit (Rs)<input id="dm_c" type="number" min="0" value="0" inputmode="decimal"><span class="hint">If the vendor gives money back</span></label><label>Note<input id="dm_n" placeholder="optional"></label><div class="calc" id="dm_calc"></div></form>
  <div class="err" id="dm_err" role="alert"></div><div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">Write off</button></div>`,()=>{
    const calc=()=>{const n=Math.floor(+$('#dm_q').value||0);const c=fifoCost(sku,Math.min(n,q));$('#dm_calc').innerHTML=`<span>Cost of items <b>${rs(c)}</b></span><span>Loss after credit <b class="neg">${rs(Math.max(0,c-(+$('#dm_c').value||0)))}</b></span>`};
    $('#dm_q').oninput=calc;$('#dm_c').oninput=calc;calc();$('#mCancel').onclick=closeModal;
    $('#mSave').onclick=()=>{const n=Math.floor(+$('#dm_q').value||0);if(n<1||n>q)return $('#dm_err').textContent=`Enter a quantity from 1 to ${q}.`;
      const t=take(sku,n,TODAY,'DMG','damage',$('#dm_r').value);claims.push({id:nid('CL'),date:TODAY,order:null,sku,cat:s.cat,qty:n,cost:t.cost,reason:$('#dm_r').value+($('#dm_n').value.trim()?` – ${$('#dm_n').value.trim()}`:''),customer:'—',supplierCredit:Math.min(t.cost,+$('#dm_c').value||0)});
      closeModal();render();openSku(sku);toast(`${n} written off.`)};
  });
}
function openSku(id){
  const s=SKU(id),st=skuStock(s);
  const L=lots.filter(l=>l.sku===id&&lotLeft(l)>0).sort((a,b)=>a.date<b.date?-1:1);
  const mv=moves.filter(m=>m.sku===id&&inR(m.date));const sold=mv.filter(m=>m.kind==='sale'||m.kind==='return').reduce((a,m)=>a+m.qty,0);
  let rev=0;orders.forEach(o=>{if(!o.revenue||!inR(o.date))return;o.lines.forEach(l=>{if(l.sku===id)rev+=liveQty(l)*l.price})});const cost=mv.filter(m=>m.kind==='sale'||m.kind==='return').reduce((a,m)=>a+m.cost,0);
  const cl=claims.filter(c=>c.sku===id&&inR(c.date));
  showDrawer(`<div class="d-head"><h3>${esc(skuLabel(s))}</h3><button class="btn sm" style="margin-left:auto" id="dClose">Close</button></div>
  <div class="d-actions"><button class="btn pri" id="kReorder">Reorder</button><button class="btn" id="kAdjust">Adjust count</button><button class="btn" id="kDamage" ${st.qty?'':'disabled'}>Record damage</button></div>
  <dl class="kv"><dt>Product</dt><dd>${esc(s.brand)} ${esc(s.name)}</dd><dt>Size</dt><dd>${esc(s.size)} ${s.spec?`<span class="muted">· ${esc(s.spec)}</span>`:''}</dd><dt>SKU</dt><dd>${s.sku}</dd>${s.fits.length?`<dt>Fits</dt><dd>${s.fits.map(f=>`<span class="tag">${esc(f)}</span>`).join('')}</dd>`:''}<dt>Price</dt><dd>${rs(s.price)}${s.cat==='Rims'?' per set':''}</dd><dt>Reorder at</dt><dd>${s.reorder}</dd></dl>
  <div class="stats"><div class="stat"><div class="l">In stock</div><div class="v ${st.qty<s.reorder?'neg':''}">${st.qty}</div></div><div class="stat"><div class="l">Stock value</div><div class="v">${rsK(st.val)}</div></div><div class="stat"><div class="l">Sold (${periodName()})</div><div class="v">${sold}</div></div><div class="stat"><div class="l">Profit on those</div><div class="v">${rsK(rev-cost)}</div></div></div>
  <h4>Stock batches <span class="muted" style="font-weight:400">(oldest is sold first)</span></h4>
  <table class="rt"><thead><tr><th>Vendor</th><th>Received</th>${s.cat==='Tyres'?'<th>DOT</th>':''}<th class="n">Left</th><th class="n">Cost / unit</th></tr></thead><tbody>${L.map(l=>`<tr>${td('',esc((ships.find(x=>x.id===l.ship)||{}).supplier||'–'),'t')}${td('Received',l.date>TODAY?'Arriving '+fds(l.date):fds(l.date))}${s.cat==='Tyres'?td('DOT',agePill(l.dot)):''}${td('Left',`<b>${lotLeft(l)}</b>`,'n')}${td('Cost / unit',rs(l.unit),'n')}</tr>`).join('')||emptyRow(5,'Out of stock.','<button class="btn sm pri" data-reorder="'+id+'">Reorder</button>')}</tbody></table>
  ${cl.length?`<h4>Damage, claims &amp; count losses</h4><table class="rt"><tbody>${cl.map(c=>`<tr>${td('',`${fds(c.date)} · ${esc(c.reason)}`,'t')}${td('Qty',c.qty,'n')}${td('Cost',rs(claimCost(c)),'n neg')}</tr>`).join('')}</tbody></table>`:''}`);
  $('#kReorder').onclick=()=>openReorder(id);$('#kAdjust').onclick=()=>modalAdjust(id);const kd=$('#kDamage');if(kd&&st.qty)kd.onclick=()=>modalDamage(id);
}

/* ================= expenses: add, edit, delete ================= */
const EXP_CATS=['Rent','Salaries','Utilities','Fuel & generator','Marketing','Packaging','Repairs','Misc'];
function modalExpense(editId){
  const e=editId?expenses.find(x=>x.id===editId):null;
  openModal(`<h3>${e?'Edit expense':'Record expense'}</h3><form class="form" onsubmit="return false">
  <label>Category<select id="e_cat">${EXP_CATS.map(x=>`<option ${e&&e.cat===x?'selected':''}>${x}</option>`).join('')}</select></label>
  <label>Amount (Rs)<input id="e_amt" type="number" min="1" step="100" value="${e?e.amount:''}" inputmode="decimal" placeholder="e.g. 25000"></label>
  <label>Date<input id="e_date" type="date" value="${e?e.date:TODAY}" max="${TODAY}"></label>
  <label>Method<select id="e_meth">${['Cash','Bank transfer','Card','JazzCash'].map(x=>`<option ${e&&e.method===x?'selected':''}>${x}</option>`).join('')}</select></label>
  <label class="full">Description<input id="e_desc" value="${esc(e?e.desc:'')}" placeholder="e.g. Tyre changer machine repair"></label></form><div class="err" id="e_err" role="alert"></div>
  <div class="m-foot">${e?'<button class="btn danger-o" id="eDel" style="margin-right:auto">Delete</button>':''}<button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">${e?'Save changes':'Save expense'}</button></div>`,()=>{
    $('#e_amt').focus();$('#mCancel').onclick=closeModal;
    $('#mSave').onclick=()=>{const a=+$('#e_amt').value||0;if(a<=0)return $('#e_err').textContent='Enter an amount above 0.';if(!$('#e_desc').value.trim())return $('#e_err').textContent='Add a short description.';
      const data={date:$('#e_date').value||TODAY,cat:$('#e_cat').value,desc:$('#e_desc').value.trim(),amount:a,method:$('#e_meth').value};
      if(e)Object.assign(e,data);else expenses.push({id:nid('EX'),...data});closeModal();toast(e?'Expense updated.':'Expense recorded.');render()};
    const d=$('#eDel');if(d)d.onclick=async()=>{const r=await confirmBox({title:'Delete this expense?',text:`${esc(e.desc)} · ${rs(e.amount)} on ${fd(e.date)}. This removes it from the profit and loss.`,ok:'Delete',danger:true});if(r){expenses.splice(expenses.indexOf(e),1);toast('Expense deleted.');render()}};
  });
}

/* ================= backup & data ================= */
function modalData(){
  const last=DATA.savedAt?`${fd(new Date(DATA.savedAt.getTime()-DATA.savedAt.getTimezoneOffset()*6e4).toISOString().slice(0,10))}, ${DATA.savedAt.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}`:'not yet';
  openModal(`<h3>Data &amp; backup</h3><div class="note" style="margin:0">Everything you enter is saved on <b>this device's browser</b>. Download a backup regularly, and restore it on another device to continue there.</div>
  <div class="list" style="margin-top:14px"><div class="list-row"><span>Last saved<span class="sub-line">${DATA.err?'<b class="neg">Saving failed: the browser storage is full or blocked.</b>':'automatically after every change'}</span></span><b>${last}</b></div>
  <div class="list-row"><span>Records<span class="sub-line">orders, stock batches, vendor bills, payments, expenses</span></span><b>${orders.length} · ${lots.length} · ${payments.length} · ${cpay.length} · ${expenses.length}</b></div></div>
  <div class="d-actions" style="margin-top:16px"><button class="btn pri" id="dBackup">Download backup</button><label class="btn" for="dFile" style="cursor:pointer">Restore from backup</label><input type="file" id="dFile" accept="application/json,.json" hidden></div>
  <div class="err" id="d_err" role="alert"></div>
  <h4 style="margin-top:22px">Start again</h4><p class="note" style="margin:0 0 10px">Removes everything entered on this device and brings back the sample data.</p><button class="btn danger-o" id="dReset">Reset to sample data</button>
  <div class="m-foot"><button class="btn" id="mCancel">Close</button></div>`,()=>{
    $('#mCancel').onclick=closeModal;
    $('#dBackup').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));a.download=`tyreman-backup-${TODAY}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast('Backup downloaded.')};
    $('#dFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=async()=>{let d;try{d=JSON.parse(r.result)}catch(_){return $('#d_err').textContent='That file is not a Tyre Man backup.'}
      if(!d||d.v!==1||!Array.isArray(d.orders))return $('#d_err').textContent='That file is not a Tyre Man backup.';
      const ok=await confirmBox({title:'Restore this backup?',text:`Backup from ${d.savedAt?fd(d.savedAt.slice(0,10)):'unknown date'} with ${d.orders.length} orders. It replaces everything currently on this device.`,ok:'Restore',danger:true});
      if(ok){applySnapshot(d);saveData();render();toast('Backup restored.')}};r.readAsText(f)};
    $('#dReset').onclick=async()=>{const ok=await confirmBox({title:'Reset to sample data?',text:'Everything entered on this device is removed. Download a backup first if you may need it.',ok:'Reset',danger:true});if(ok){applySnapshot(JSON.parse(SAMPLE));saveData();render();toast('Sample data restored.')}};
  });
}

/* ================= global search ================= */
function searchAll(q){
  const n=q.toLowerCase().replace(/[\s\/\-.]+/g,'');if(n.length<2)return[];
  const has=t=>String(t||'').toLowerCase().replace(/[\s\/\-.]+/g,'').includes(n);
  const R2=[];
  const custs=new Map();orders.forEach(o=>{if(o.customer!=='Walk-in customer'&&(has(o.customer)||has(o.phone)))custs.set(o.customer,o)});
  [...custs.values()].slice(0,5).forEach(o=>R2.push({g:'Customers',label:o.customer,sub:[o.phone!=='—'?o.phone:'',o.city].filter(Boolean).join(' · '),go:()=>openCustomer(o.customer)}));
  orders.filter(o=>has(o.id)||has(o.customer)||has(o.phone)||has(o.car)||has(o.delivery?.cn)||o.lines.some(l=>has(l.desc))).sort((a,b)=>a.date<b.date?1:-1).slice(0,5)
    .forEach(o=>R2.push({g:'Orders',label:`${o.customer} · ${rs(o.revenue)}`,sub:`${o.id} · ${fd(o.date)} · ${o.payStatus}`,go:()=>openOrder(o.id)}));
  SKUS.filter(s=>has(skuLabel(s))||has(s.size)||has(s.sku)||s.fits.some(has)).slice(0,5).forEach(s=>R2.push({g:'Stock',label:skuLabel(s),sub:`${stockOf(s.sku)} in stock · ${rs(s.price)}`,go:()=>openSku(s.sku)}));
  VENDORS.filter(v=>has(v.name)||has(v.phone)).slice(0,3).forEach(v=>R2.push({g:'Vendors',label:v.name,sub:v.city,go:()=>openVendor(v.id)}));
  return R2;
}
function initSearch(){
  const box=$('#gsearch'),inp=$('#gq'),list=$('#gres');let res=[],act=-1;
  const draw=()=>{res=searchAll(inp.value);act=res.length?0:-1;let g='';
    list.innerHTML=res.length?res.map((r,i)=>`${r.g!==g?`<li class="combo-grp" role="presentation">${(g=r.g)}</li>`:''}<li role="option" id="gr${i}" data-i="${i}" class="combo-opt${i===act?' act':''}"><span>${esc(r.label)}</span><small>${esc(r.sub)}</small></li>`).join(''):`<li class="combo-empty">${inp.value.trim().length<2?'Type at least 2 letters':'Nothing found. Try a name, phone, order no. or tyre size.'}</li>`;
    list.hidden=!inp.value.trim();inp.setAttribute('aria-expanded',String(!list.hidden))};
  const go=i=>{const r=res[i];if(!r)return;inp.value='';list.hidden=true;inp.blur();box.classList.remove('open');r.go()};
  inp.oninput=draw;
  inp.onkeydown=e=>{const els=[...list.querySelectorAll('.combo-opt')];
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!els.length)return;act=(act+(e.key==='ArrowDown'?1:-1)+els.length)%els.length;els.forEach((x,k)=>x.classList.toggle('act',k===act));els[act].scrollIntoView({block:'nearest'})}
    else if(e.key==='Enter'){e.preventDefault();go(act)}else if(e.key==='Escape'){e.stopPropagation();inp.value='';list.hidden=true;inp.blur();box.classList.remove('open')}};
  inp.onblur=()=>setTimeout(()=>{list.hidden=true;box.classList.remove('open')},150);
  list.onmousedown=e=>e.preventDefault();list.onclick=e=>{const li=e.target.closest('[data-i]');if(li)go(+li.dataset.i)};
  $('#bSearchM').onclick=()=>{box.classList.add('open');inp.focus()};
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.target.closest('input,textarea,select')&&!$('#ov').classList.contains('open')&&!document.body.classList.contains('locked')){e.preventDefault();inp.focus()}});
}

/* ================= render & events ================= */
function render(){
  saveData();
  const v=VIEWS.find(x=>x[0]===S.view);$('#title').textContent=v[1];
  const fab=$('#fab');const fabMode=S.view==='inventory'||S.view==='vendors'?'stock':['dashboard','orders','customers','deliveries'].includes(S.view)?'sale':'';
  fab.hidden=!fabMode;fab.textContent=fabMode==='stock'?'+ Add inventory':'+ New sale';fab.onclick=()=>fabMode==='stock'?modalAddStock():modalSale();
  renderNav();renderFilters();
  $('#view').innerHTML=({dashboard:vDashboard,shipments:vShipments,inventory:vInventory,orders:vOrders,deliveries:vDeliveries,ledger:vLedger,financials:vFinancials,customers:vCustomers,vendors:vVendors,parties:vParties})[S.view]();
  bind();
}
function bind(){
  const on=(id,ev,fn)=>{const e=document.getElementById(id);if(e)e[ev]=fn};
  $$('[data-ship]').forEach(b=>b.onclick=()=>{S.ship=b.dataset.ship;render()});
  $$('[data-inv]').forEach(b=>b.onclick=()=>{S.invTab=b.dataset.inv;S.invBrand='All';S.invQ='';render()});
  $$('[data-ctab]').forEach(b=>b.onclick=()=>{S.custTab=b.dataset.ctab;render()});
  on('bSale','onclick',modalSale);on('bExp','onclick',modalExpense);on('bAddStock','onclick',()=>modalAddStock());on('bAddVendor','onclick',()=>modalVendor());
  on('bMore','onclick',()=>{S.limit+=40;render()});
  const deb=(id,key)=>on(id,'oninput',e=>{S[key]=e.target.value;clearTimeout(window._d);window._d=setTimeout(()=>{const pos=e.target.selectionStart;render();const n=document.getElementById(id);n.focus();try{n.setSelectionRange(pos,pos)}catch(_){}},220)});
  deb('iq','invQ');deb('oq','ordQ');deb('dq','delQ');deb('lq','ledQ');deb('cq','custQ');
  const qf=document.getElementById('qf');if(qf)qf.onsubmit=e=>{e.preventDefault();const v=$('#qs').value.trim();S.invQ=v;S.invBrand='All';const hit=SKUS.find(x=>[x.brand,x.name,x.size,...x.fits].join(' ').toLowerCase().replace(/\s+/g,'').includes(v.toLowerCase().replace(/\s+/g,'')));S.invTab=hit?hit.cat:'Tyres';location.hash='inventory';return false};deb('vq','venQ');
  on('vt','onchange',e=>{S.venType=e.target.value;render()});
  on('ib','onchange',e=>{S.invBrand=e.target.value;render()});
  on('oc','onchange',e=>{S.ordCh=e.target.value;render()});on('op','onchange',e=>{S.ordPay=e.target.value;render()});
  on('ds','onchange',e=>{S.delSt=e.target.value;render()});on('dc','onchange',e=>{S.delCo=e.target.value;render()});
  on('lt','onchange',e=>{S.ledType=e.target.value;render()});
  on('bCsv','onclick',()=>{const L=filteredLedger();downloadCSV(`tyreman-transactions-${TODAY}.csv`,[['Date','Ref','Type','Name','Details','In','Out','Status'],...L.map(l=>[l.date,l.ref,l.type,l.party,l.desc,Math.round(l.in),Math.round(l.out),l.status])])});
  on('bDlOrd','onclick',()=>downloadCSV(`tyreman-orders-${TODAY}.csv`,[['Date','Order','Channel','Customer','Phone','City','Car','Items','Discount','Total','Paid','Due','Payment','Status'],...filteredOrders().map(o=>[o.date,o.id,o.channel,o.customer,o.phone,o.city,o.car,o.lines.map(l=>`${liveQty(l)}x ${l.desc}`).join('; '),o.discount||0,Math.round(o.revenue),Math.round(o.paid),dueOf(o),o.payStatus,o.status])]));
  on('bDlInv','onclick',()=>downloadCSV(`tyreman-stock-${TODAY}.csv`,[['Category','SKU','Brand','Item','Size','In stock','Reorder at','Avg cost','Price','Stock value'],...SKUS.map(s=>{const k=skuStock(s);return[s.cat,s.sku,s.brand,s.name,s.size,k.qty,s.reorder,Math.round(k.avg),s.price,Math.round(k.val)]})]));
  on('bDlPL','onclick',()=>{const {D,T}=fin();const rowsPL=[['Line',...CATS,'Total'],...[['Sales','rev'],['Cost of goods','cogs'],['Gross profit','gp'],['Delivery & courier','deliv'],['Claims, damage & stock losses','claims'],['Running costs','opex'],['Net profit','net']].map(([l,k])=>[l,...CATS.map(c=>Math.round(D[c][k])),Math.round(T[k])])];downloadCSV(`tyreman-profit-loss-${S.from}-to-${S.to}.csv`,rowsPL)});
  on('bPrint','onclick',()=>printNow('print-page'));
}
document.addEventListener('click',e=>{
  const rb=e.target.closest('[data-reorder]');if(rb){e.stopPropagation();openReorder(rb.dataset.reorder);return}
  const cc=e.target.closest('[data-codco]');if(cc){modalCourierPaid(cc.dataset.codco);return}
  const ns=e.target.closest('[data-newsale]');if(ns){modalSale();return}
  const cl=e.target.closest('[data-clear]');if(cl){const v=cl.dataset.clear;if(v==='orders'){S.ordQ='';S.ordCh='All';S.ordPay='All';S.cat='All'}if(v==='deliveries'){S.delQ='';S.delSt='All';S.delCo='All'}if(v==='ledger'){S.ledQ='';S.ledType='All';S.cat='All'}if(v==='customers')S.custQ='';if(v==='inventory'){S.invQ='';S.invBrand='All'}S.period='all';S.from=START;S.to=TODAY;render();return}
  const tdy=e.target.closest('[data-today]');if(tdy){const k=tdy.dataset.today;if(k==='sales'||k==='money'){S.period='custom';S.from=TODAY;S.to=TODAY;S.ledType=k==='money'?'Payment':'All'}if(k==='send'){S.delSt='Packed'}}
  const ex=e.target.closest('[data-exp]');if(ex){modalExpense(ex.dataset.exp);return}
  const o=e.target.closest('[data-order]');if(o){openOrder(o.dataset.order);return}
  const vn=e.target.closest('[data-vendor]');if(vn){e.preventDefault();openVendor(vn.dataset.vendor);return}
  const s=e.target.closest('[data-sku]');if(s){openSku(s.dataset.sku);return}
  const g=e.target.closest('[data-goship]');if(g){S.ship=g.dataset.goship;closeDrawer();if(S.view==='shipments')render();else location.hash='shipments';return}
  const c=e.target.closest('[data-cust]');if(c){e.preventDefault();openCustomer(c.dataset.cust);return}
  if(e.target.id==='ov')closeModal();
  if(e.target.id==='sheet')$('#sheet').classList.remove('open');
  if(e.target.closest('#sheet a'))$('#sheet').classList.remove('open');
});
document.addEventListener('keydown',e=>{
  if(e.key==='Tab'){const box=$('#ov').classList.contains('open')?$('#modal'):$('#drawer').classList.contains('open')?$('#drawer'):$('#sheet').classList.contains('open')?$('#sheetIn'):null;
    if(box){const f=[...box.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea,[tabindex="0"]')].filter(x=>x.offsetParent!==null);
      if(f.length){const first=f[0],last=f[f.length-1];if(!box.contains(document.activeElement)){e.preventDefault();first.focus()}else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}}}
  if(e.key==='Escape'){if($('#ov').classList.contains('open'))closeModal();else if($('#drawer').classList.contains('open'))closeDrawer();$('#sheet').classList.remove('open')}
  if(e.key==='Enter'&&e.target.matches('tr[tabindex]'))e.target.click();
});
const tip=$('#tip');
document.addEventListener('mousemove',e=>{const t=e.target.closest('[data-tip]');if(!t){tip.style.opacity=0;return}tip.textContent=t.dataset.tip;tip.style.opacity=1;const w=tip.offsetWidth,h=tip.offsetHeight;let x=e.clientX+14,y=e.clientY+14;if(x+w>innerWidth-8)x=e.clientX-w-14;if(y+h>innerHeight-8)y=e.clientY-h-14;tip.style.left=x+'px';tip.style.top=y+'px'});
let lastW=CW();addEventListener('resize',()=>{if(CW()!==lastW){lastW=CW();render()}});
function route(){const h=location.hash.slice(1);S.view=VIEWS.some(v=>v[0]===h)?h:'dashboard';S.limit=40;closeDrawer();render();window.scrollTo(0,0)}
addEventListener('hashchange',route);
/* ================= sign-in =================
   Front-end only: this stops casual access, not a determined person, because the code runs in the browser.
   Passwords are stored as SHA-256 hashes, never as plain text. Real accounts and hashing move to the server in the live build. */
// Accounts come from js/config.js, which scripts/build-config.mjs writes from environment variables at deploy time.
// If there is no config file (local preview), a demo account is used: admin / tyreman2026.
const DEMO_USERS=[{username:'admin',name:'Owner (demo)',hash:'3bb5d4657dd3481e2cad3100c43e040300c30f30a4e8fa5bc72f4c66285bf5b9'}];
const USERS=(window.ERP_CONFIG&&Array.isArray(window.ERP_CONFIG.users)&&window.ERP_CONFIG.users.length)?window.ERP_CONFIG.users:DEMO_USERS;
function sha256hex(str){
  if(window.crypto&&crypto.subtle&&window.isSecureContext)return crypto.subtle.digest('SHA-256',new TextEncoder().encode(str)).then(b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''));
  // fallback for browsers without Web Crypto (e.g. some file:// cases)
  const K=[],H=[];let n=2;const isP=x=>{for(let f=2;f*f<=x;f++)if(x%f===0)return false;return true};const frac=x=>((x-Math.floor(x))*4294967296)|0;
  for(let i=0;i<64;n++)if(isP(n)){if(i<8)H[i]=frac(Math.pow(n,1/2));K[i++]=frac(Math.pow(n,1/3))}
  const bytes=[...new TextEncoder().encode(str)],l=bytes.length*8;bytes.push(128);while(bytes.length%64!==56)bytes.push(0);for(let i=7;i>=0;i--)bytes.push(i>3?0:(l>>>(i*8))&255);
  const r=(x,y)=>(x>>>y)|(x<<(32-y));
  for(let o=0;o<bytes.length;o+=64){const w=[];for(let i=0;i<16;i++)w[i]=(bytes[o+i*4]<<24)|(bytes[o+i*4+1]<<16)|(bytes[o+i*4+2]<<8)|bytes[o+i*4+3];
    for(let i=16;i<64;i++){const s0=r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3),s1=r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
    let[a,b,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){const t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,t2=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
    [a,b,c,d,e,f,g,h].forEach((v,i)=>H[i]=(H[i]+v)|0)}
  return Promise.resolve(H.map(v=>(v>>>0).toString(16).padStart(8,'0')).join(''));
}
const SESSION_KEY='tyreman-session';
function getSession(){for(const st of[sessionStorage,localStorage]){try{const v=JSON.parse(st.getItem(SESSION_KEY)||'null');if(v&&v.username&&USERS.some(u=>u.username===v.username))return v}catch(_){}}return null}
function startApp(sess){
  document.body.classList.remove('locked');
  $('#whoami').textContent=`Signed in as ${sess.name}`;
  if(!window._started){window._started=true;route()}
}
function signOut(){
  try{sessionStorage.removeItem(SESSION_KEY);localStorage.removeItem(SESSION_KEY)}catch(_){}
  closeModal();closeDrawer();$('#sheet').classList.remove('open');
  document.body.classList.add('locked');$('#lgPass').value='';$('#lgErr').textContent='';$('#lgUser').focus();
}
let failed=0,lockUntil=0;
$('#lgShow').onclick=()=>{const i=$('#lgPass'),show=i.type==='password';i.type=show?'text':'password';$('#lgShow').textContent=show?'Hide':'Show';$('#lgShow').setAttribute('aria-pressed',show);$('#lgShow').setAttribute('aria-label',show?'Hide password':'Show password')};
$('#loginForm').onsubmit=async e=>{
  e.preventDefault();const err=$('#lgErr');
  if(Date.now()<lockUntil){err.textContent=`Too many attempts. Try again in ${Math.ceil((lockUntil-Date.now())/1000)} seconds.`;return}
  const u=$('#lgUser').value.trim().toLowerCase(),p=$('#lgPass').value;
  if(!u||!p){err.textContent='Enter your username and password.';return}
  $('#lgBtn').disabled=true;
  const h=await sha256hex(p);const user=USERS.find(x=>x.username===u&&x.hash===h);
  $('#lgBtn').disabled=false;
  if(!user){failed++;if(failed>=5){lockUntil=Date.now()+30000;failed=0;err.textContent='Too many attempts. Wait 30 seconds and try again.'}else err.textContent='Username or password is wrong. Check and try again.';$('#lgPass').select();return}
  failed=0;err.textContent='';
  const sess={username:user.username,name:user.name,at:Date.now()};
  try{($('#lgKeep').checked?localStorage:sessionStorage).setItem(SESSION_KEY,JSON.stringify(sess))}catch(_){}
  startApp(sess);
};
$('#bSignOut').onclick=signOut;$('#bData').onclick=modalData;initSearch();
applyBrand();
{const sess=getSession();if(sess)addEventListener('DOMContentLoaded',()=>startApp(sess));else $('#lgUser').focus()}
