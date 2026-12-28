/* Accounts: receivable/payable, party ledgers (debit/credit), manual invoice. Loaded after app.js. */
const amt=v=>v?nf.format(Math.round(v)):'';
const drcr=v=>Math.abs(v)<1?'0':`${nf.format(Math.round(Math.abs(v)))} ${v>0?'Dr':'Cr'}`;

/* supplier credit from claims reduces what we owe that vendor */
const claimVendor=c=>{const sh=ships.filter(s=>s.vendor&&s.lines.some(id=>(lots.find(l=>l.id===id)||{}).sku===c.sku)).sort((a,b)=>a.arrived<b.arrived?1:-1)[0];return c.vendor||(sh&&sh.vendor)};
const venCredits=id=>claims.filter(c=>c.supplierCredit>0&&c.date<=TODAY&&claimVendor(c)===id);
venBal=id=>venBills(id).reduce((s,p)=>s+p.amount,0)-venPays(id).reduce((s,p)=>s+p.amount,0)-venCredits(id).reduce((s,c)=>s+c.supplierCredit,0);

const custDue=()=>{const m={};orders.forEach(o=>{if(o.voided||o.status==='Returned'||(o.pay==='COD'&&o.status!=='Delivered'))return;const d=dueOf(o);if(d>0)m[o.customer]=(m[o.customer]||0)+d});return Object.entries(m).map(([name,v])=>({name,v})).sort((a,b)=>b.v-a.v)};
const venSide=sign=>VENDORS.map(v=>({id:v.id,name:v.name,v:venBal(v.id)*sign})).filter(x=>x.v>=1).sort((a,b)=>b.v-a.v);
const total=L=>L.reduce((s,x)=>s+x.v,0);
function accountsCards(){
  const c=custDue(),vr=venSide(-1),vp=venSide(1);
  const rows=(L,kind)=>L.map(x=>`<div class="list-row"><button class="linkbtn" data-ledger="${kind}|${esc(kind==='v'?x.id:x.name)}">${esc(x.name)}</button><b>${rs(x.v)}</b></div>`).join('')||'<div class="list-row"><span class="muted">Nothing outstanding</span></div>';
  return `<div class="grid g-2e">
    <div class="card">${cardH('Accounts receivable','to collect',`<b class="acc-total">${rs(total(c)+total(vr))}</b>`)}
      <h4 class="acc-h"><span>1. Customers and dealers</span><span>${rs(total(c))}</span></h4><div class="list">${rows(c,'c')}</div>
      <h4 class="acc-h"><span>2. Vendors (advances and credits)</span><span>${rs(total(vr))}</span></h4><div class="list">${rows(vr,'v')}</div></div>
    <div class="card">${cardH('Accounts payable','to pay',`<b class="acc-total neg">${rs(total(vp))}</b>`)}
      <h4 class="acc-h"><span>Vendors</span><span>${rs(total(vp))}</span></h4><div class="list">${rows(vp,'v')}</div></div></div>`;
}

/* ledger entries: {date, no, text, items[], dr, cr} */
function vendorEntries(id){
  const E=venBills(id).map(p=>{const sh=ships.find(s=>s.id===p.ship);
    const items=sh&&sh.vendor===id?sh.lines.map(x=>lots.find(l=>l.id===x)).filter(Boolean).map(l=>({d:skuLabel(SKU(l.sku)),cat:SKU(l.sku).cat,q:l.qty,r:l.base??l.unit})):[{d:p.comp,cat:'Import cost',q:'',r:''}];
    return{date:p.date,no:p.ship,text:'Purchase bill',items,dr:0,cr:p.amount,k:0}});
  venPays(id).forEach(p=>E.push({date:p.date,no:p.id,text:p.amount<0?`Money received from vendor (${p.method})`:`Payment (${p.method})`,items:[],dr:Math.max(0,p.amount),cr:Math.max(0,-p.amount),k:1}));
  venCredits(id).forEach(c=>E.push({date:c.date,no:c.id,text:'Supplier credit (claim)',items:[{d:skuLabel(SKU(c.sku)),cat:c.cat,q:c.qty,r:''}],dr:c.supplierCredit,cr:0,k:2}));
  return E;
}
function customerEntries(name){
  const E=[];
  orders.filter(o=>o.customer===name).forEach(o=>{
    const billed=o.voided?o.voided.revenue:o.returned?o.returned.revenue:o.revenue+(o.returns?Math.max(0,o.lines.reduce((s,l)=>s+l.qty*l.price,0)-(o.discount||0)-o.revenue):0);
    const items=o.lines.map(l=>({d:l.desc,cat:l.cat,q:l.qty,r:l.price}));
    if(o.discount)items.push({d:'Less: discount',cat:'Discount',q:'',r:-o.discount});
    E.push({date:o.date,no:o.id,text:'Sales invoice',items,dr:billed,cr:0,k:0,order:o.id});
    if(billed-o.revenue>=1)E.push({date:o.voided?.date||o.returns?.at(-1)?.date||o.date,no:o.id,text:o.voided?'Invoice voided':'Sales return',items:[],dr:0,cr:billed-o.revenue,k:1,order:o.id});
  });
  cpay.filter(p=>p.customer===name).forEach(p=>E.push({date:p.date,no:p.id,text:`${p.amount<0?'Refund':'Receipt'} (${p.method})`,items:[],dr:Math.max(0,-p.amount),cr:Math.max(0,p.amount),k:2}));
  return E;
}
const sheet=html=>`<table class="pgsheet"><thead><tr><td><div></div></td></tr></thead><tbody><tr><td>${html}</td></tr></tbody><tfoot><tr><td><div></div></td></tr></tfoot></table>`;
function ledgerRange(){
  const m=S.lgMode||'all';
  if(m==='day'){const d=S.lgDay||TODAY;return[d,d,fd(d)]}
  if(m==='month'){const k=S.lgMonth||TODAY.slice(0,7),[y,mm]=k.split('-').map(Number);return[k+'-01',`${k}-${String(new Date(Date.UTC(y,mm,0)).getUTCDate()).padStart(2,'0')}`,`${MONTHS[mm-1]} ${y}`]}
  if(m==='year'){const y=S.lgYear||TODAY.slice(0,4);return[y+'-01-01',y+'-12-31','Year '+y]}
  return['0000-01-01','9999-12-31','All dates'];
}
function ledgerData(kind,key){
  const all=(kind==='v'?vendorEntries(key):customerEntries(key)).sort((a,b)=>a.date.localeCompare(b.date)||a.k-b.k);
  const [from,to,label]=ledgerRange();
  let bal=all.filter(e=>e.date<from).reduce((s,e)=>s+e.dr-e.cr,0);const open=bal;
  const E=all.filter(e=>e.date>=from&&e.date<=to);E.forEach(e=>{bal+=e.dr-e.cr;e.bal=bal});
  return{E,open,close:bal,label,dr:E.reduce((s,e)=>s+e.dr,0),cr:E.reduce((s,e)=>s+e.cr,0),name:kind==='v'?VEN(key).name:key};
}
function itemLines(items){
  return [...new Set(items.map(i=>i.cat))].map(cat=>`<div class="lg-cat">${esc(cat)}</div>${items.filter(i=>i.cat===cat).map(i=>`<div class="lg-item">${esc(i.d)}${i.q!==''?` <span>${i.q}${i.r!==''?' × '+nf.format(i.r):''}</span>`:''}</div>`).join('')}`).join('');
}
function ledgerTable(L){
  const row=(label,dr,cr,bal)=>`<tr class="tot"><td colspan="3">${label}</td><td class="n">${dr}</td><td class="n">${cr}</td><td class="n">${bal}</td></tr>`;
  return `<table class="acct"><thead><tr><th>Date</th><th>Voucher</th><th>Particulars</th><th class="n">Debit</th><th class="n">Credit</th><th class="n">Balance</th></tr></thead><tbody>
  ${row('Opening balance','','',drcr(L.open))}
  ${L.E.map(e=>`<tr><td>${fd(e.date)}</td><td>${esc(e.no)}</td><td><b>${esc(e.text)}</b>${S.lgItems===false?'':itemLines(e.items)}</td><td class="n">${amt(e.dr)}</td><td class="n">${amt(e.cr)}</td><td class="n">${drcr(e.bal)}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">No entries for this period.</td></tr>'}
  ${row('Total',amt(L.dr)||'0',amt(L.cr)||'0','')}${row('Closing balance','','',drcr(L.close))}</tbody></table>`;
}
function vParties(){
  const vendors=VENDORS.filter(v=>vendorEntries(v.id).length);
  const custs=[...new Set(orders.map(o=>o.customer))].sort();
  if(!S.party)S.party='v|'+(vendors[0]||VENDORS[0]).id;
  const [kind,key]=S.party.split('|'),L=ledgerData(kind,key),due=kind==='v'?venBal(key):null,m=S.lgMode||'all';
  const opt=(val,label)=>`<option value="${esc(val)}" ${S.party===val?'selected':''}>${esc(label)}</option>`;
  const years=[...new Set([TODAY,...orders.map(o=>o.date),...payments.map(p=>p.date)].map(d=>d.slice(0,4)))].sort().reverse();
  const pick=m==='day'?`<input type="date" id="lgDay" value="${S.lgDay||TODAY}" aria-label="Day">`:m==='month'?`<input type="month" id="lgMonth" value="${S.lgMonth||TODAY.slice(0,7)}" aria-label="Month">`:m==='year'?`<select id="lgYear" aria-label="Year">${years.map(y=>`<option ${y===(S.lgYear||TODAY.slice(0,4))?'selected':''}>${y}</option>`).join('')}</select>`:'';
  return `<div class="card">
    <div class="toolbar"><select id="lgParty" aria-label="Account"><optgroup label="Vendors">${vendors.map(v=>opt('v|'+v.id,v.name)).join('')}</optgroup><optgroup label="Customers and dealers">${custs.map(c=>opt('c|'+c,c)).join('')}</optgroup></select>
      <select id="lgMode" aria-label="Filter by">${[['all','All dates'],['day','By day'],['month','By month'],['year','By year']].map(([k,l])=>`<option value="${k}" ${m===k?'selected':''}>${l}</option>`).join('')}</select>${pick}
      <label class="lg-check"><input type="checkbox" id="lgItems" ${S.lgItems===false?'':'checked'}> Show items</label>
      <div class="r">${kind==='v'?`<button class="btn" id="lgPay">${due<0?'Receive':'Pay'}</button>`:''}<button class="btn" id="lgCsv">Excel</button><button class="btn pri" id="lgPrint">Print</button></div></div>
    <div class="acct-head"><b>${esc(L.name)}</b><span>${kind==='v'?'Vendor':'Customer'} ledger · ${L.label} · Closing balance ${drcr(L.close)}</span></div>
    <div class="acct-wrap">${ledgerTable(L)}</div></div>`;
}
function vendorMoney(id){
  const bal=venBal(id),recv=bal<0;
  openModal(`<h3>${recv?'Receive from':'Pay'} ${esc(VEN(id).name)}</h3><div class="note">${recv?`They owe you ${rs(-bal)}.`:`You owe ${rs(bal)}. Paying more is kept as an advance.`}</div>
  <form class="form" onsubmit="return false"><label>Amount (Rs)<input id="vm_a" type="number" min="1" value="${Math.round(Math.abs(bal))||''}"></label><label>Date<input id="vm_d" type="date" value="${TODAY}" max="${TODAY}"></label><label>Method<select id="vm_m"><option>Bank transfer</option><option>Cash</option><option>Cheque</option></select></label></form>
  <div class="err" id="vm_e" role="alert"></div><div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">Save</button></div>`,()=>{
    $('#mCancel').onclick=closeModal;$('#mSave').onclick=()=>{const a=+$('#vm_a').value,d=$('#vm_d').value||TODAY,m=$('#vm_m').value;
      if(!(a>0))return $('#vm_e').textContent='Enter an amount above 0.';
      if(recv)vpay.push({id:`VR-${String(vpSeq++).padStart(4,'0')}`,vendor:id,date:d,amount:-a,method:m,note:''});else recordVendorPayment(id,a,d,m,'');
      closeModal();render();toast('Saved to the ledger.')}});
}

/* manual invoice: typed lines, does not move stock */
function manualInvoice(){
  openModal(`<h3>Manual invoice</h3><div class="note">Type any item or service. A manual invoice does not change stock.</div>
  <form class="form" onsubmit="return false"><label>Sale type<select id="mi_ch"><option>Shop</option><option>Dealer</option></select></label><label>Date<input id="mi_date" type="date" value="${TODAY}" max="${TODAY}"></label>
   <label>Customer name<input id="mi_name" list="mi_list"><datalist id="mi_list">${[...new Set(orders.map(o=>o.customer))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist></label><label>Phone<input id="mi_phone" inputmode="tel"></label>
   <div class="full" id="mi_lines"></div><button type="button" class="btn sm" id="mi_add">+ Add line</button>
   <label>Discount (Rs)<input id="mi_disc" type="number" min="0" value="0"></label><label>Received now (Rs)<input id="mi_recv" type="number" min="0" value="0"></label><label>Method<select id="mi_meth"><option>Cash</option><option>Bank transfer</option><option>Card</option><option>Cheque</option></select></label>
   <div class="calc" id="mi_calc"></div></form><div class="err" id="mi_err" role="alert"></div><div class="m-foot"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mSave">Save invoice</button></div>`,()=>{
    const read=()=>[...$$('#mi_lines .mi-line')].map(r=>({desc:r.querySelector('[data-d]').value.trim(),cat:r.querySelector('[data-c]').value,qty:+r.querySelector('[data-q]').value||0,price:+r.querySelector('[data-r]').value||0,cost:(+r.querySelector('[data-k]').value||0)*(+r.querySelector('[data-q]').value||0)}));
    const calc=()=>{const sub=read().reduce((s,l)=>s+l.qty*l.price,0);$('#mi_calc').innerHTML=`<span>Total <b>${rs(Math.max(0,sub-(+$('#mi_disc').value||0)))}</b></span>`};
    const add=()=>{const r=document.createElement('div');r.className='mi-line';r.innerHTML=`<label>Item or service<input data-d></label><label>Category<select data-c>${CATS.map(c=>`<option>${c}</option>`).join('')}</select></label><label>Qty<input data-q type="number" min="1" value="1"></label><label>Rate<input data-r type="number" min="0"></label><label>Cost each (optional)<input data-k type="number" min="0"></label><button type="button" class="btn sm">Remove</button>`;r.querySelector('button').onclick=()=>{if($$('#mi_lines .mi-line').length>1){r.remove();calc()}};$('#mi_lines').appendChild(r)};
    add();calc();$('#mi_add').onclick=add;$('#mi_lines').oninput=calc;$('#mi_disc').oninput=calc;$('#mCancel').onclick=closeModal;
    $('#mSave').onclick=()=>{const err=t=>$('#mi_err').textContent=t,name=$('#mi_name').value.trim(),L=read().filter(l=>l.desc||l.price);
      if(!name)return err('Enter the customer name.');
      if(!L.length||L.some(l=>!l.desc||!(l.qty>0)||!(l.price>0)))return err('Each line needs an item, a quantity and a rate.');
      const sub=L.reduce((s,l)=>s+l.qty*l.price,0),disc=+$('#mi_disc').value||0,recv=+$('#mi_recv').value||0,ch=$('#mi_ch').value;
      if(disc>sub)return err('The discount is more than the total.');if(recv>sub-disc)return err('Received is more than the total.');
      const o={id:nid('SO'),date:$('#mi_date').value||TODAY,channel:ch,customer:name,phone:$('#mi_phone').value.trim()||'—',city:'Karachi',car:'—',lines:L,staff:'Counter',dealer:ch==='Dealer',manual:true,delivery:null,status:'Completed',pay:$('#mi_meth').value,paid:0,discount:disc};
      recomputeOrder(o);setPayStatus(o);orders.push(o);if(recv>0)addPayment(o,recv,o.pay,o.date);
      closeModal();render();modalInvoice(o.id)};
  });
}

document.addEventListener('click',e=>{
  const inv=e.target.closest('[data-inv]'),lg=e.target.closest('[data-ledger]');
  if(inv){e.stopPropagation();modalInvoice(inv.dataset.inv);return}
  if(lg){e.stopPropagation();closeDrawer();S.party=lg.dataset.ledger;if(location.hash==='#parties')render();else location.hash='parties';return}
  if(e.target.id==='bManual')manualInvoice();
},true);
document.addEventListener('change',e=>{const k={lgParty:'party',lgMode:'lgMode',lgDay:'lgDay',lgMonth:'lgMonth',lgYear:'lgYear'}[e.target.id];
  if(k){S[k]=e.target.value;render()}else if(e.target.id==='lgItems'){S.lgItems=e.target.checked;render()}});
document.addEventListener('click',e=>{
  if(!['lgPay','lgCsv','lgPrint'].includes(e.target.id))return;const [kind,key]=S.party.split('|'),L=ledgerData(kind,key);
  if(e.target.id==='lgPay')return vendorMoney(key);
  if(e.target.id==='lgPrint'){$('#printArea').innerHTML=sheet(`<div class="lg-print"><div class="lg-head"><img src="assets/tyreman-logo.png" alt="" width="60" height="60"><div><b>${SHOP.name}</b><span>${SHOP.address}</span><span>${SHOP.phone}</span></div><div class="r"><b>${esc(L.name)}</b><span>${kind==='v'?'Vendor':'Customer'} ledger</span><span>${L.label}</span></div></div>${ledgerTable(L)}</div>`);return printNow('print-invoice')}
  const rows=[['Date','Voucher no.','Particulars','Category','Qty','Rate','Debit','Credit','Balance'],['','','Opening balance','','','','','',drcr(L.open)]];
  L.E.forEach(x=>{rows.push([x.date,x.no,x.text,'','','',Math.round(x.dr)||'',Math.round(x.cr)||'',drcr(x.bal)]);x.items.forEach(i=>rows.push(['','',i.d,i.cat,i.q,i.r===''?'':Math.round(i.r),'','','']))});
  rows.push(['','','Total','','','',Math.round(L.dr),Math.round(L.cr),''],['','','Closing balance','','','','','',drcr(L.close)]);
  downloadCSV(`ledger-${L.name.replace(/\W+/g,'-')}-${TODAY}.csv`,rows);
});

S.party='';
VIEWS.push(['parties','Ledgers','Ledgers','<path d="M4 3h12v14H4zM8 3v14M11 7h3M11 10h3"/>']);
