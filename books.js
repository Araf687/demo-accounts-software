// Sample books for the demo: masters, six months of vouchers, and the sums every screen reads.
const RATE=122.3;
const MN=['Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'];
const MO=MN.map((n,i)=>({k:i<6?`2026-${String(7+i).padStart(2,'0')}`:`2027-0${i-5}`,s:n,n:n+(i<6?' 2026':' 2027')}));
const mi=k=>MO.findIndex(x=>x.k===k),r2=n=>Math.round((n+Number.EPSILON)*100)/100;
const pad=n=>String(n).padStart(2,'0');
const now=()=>{const d=new Date();return{d:`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,t:`${pad(d.getHours())}:${pad(d.getMinutes())}`}};
const nice=d=>`${+d.slice(8)} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+d.slice(5,7)-1]} ${d.slice(0,4)}`;
const days=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
const CC=['Factory','Sales','Head office'],BR=['Head office, Dhaka','Factory, Sonargaon'];
const TY={A:'Asset',L:'Liability',E:'Equity',I:'Income',X:'Expense'};
const PRE={Payment:'PV',Receipt:'RV',Journal:'JV',Contra:'CV','Sales invoice':'SI','Purchase bill':'PB'};
const BANKS=[1020,1030],STOCK={RM:1300,PM:1310,FG:1320};
// Materials used for one finished piece
const BOM={ds140:{sorb:.07,sili:.03,fluo:.002,mint:.002,tube:1,cart:1},ds90:{sorb:.045,sili:.019,fluo:.0013,mint:.0013,tube:1,cart:1},mp140:{sorb:.075,sili:.026,fluo:.0018,mint:.0016,tube:1,cart:1},gel100:{sorb:.06,sili:.012,fluo:.0015,mint:.0017,tube:1,cart:1}};
function masters(){
  const it=[['sorb','Sorbitol','RM','kg',95,0,9000],['sili','Hydrated silica','RM','kg',140,0,3500],['fluo','Fluoride compound','RM','kg',620,0,240],['mint','Mint flavour','RM','kg',1850,0,230],['tube','Laminated tube','PM','pc',6.5,0,120000],['cart','Printed carton','PM','pc',2.2,0,120000],
  ['ds140','Mediplus DS 140 g','FG','pc',0,108,30000],['ds90','Mediplus DS 90 g','FG','pc',0,72,22000],['mp140','Mediplus 140 g','FG','pc',0,88,18000],['gel100','Mediplus Fluoride Gel 100 g','FG','pc',0,80,14000],['brush','Mediplus Toothbrush','FG','pc',32,70,6000],['lice','English Anti Lice Shampoo','FG','pc',34,88,7000]]
  .map(([id,n,k,u,cost,price,min])=>({id,n,k,u,cost,price,min,open:0}));
  const I=Object.fromEntries(it.map(x=>[x.id,x]));
  for(const f in BOM)I[f].cost=Object.entries(BOM[f]).reduce((s,[r,q])=>s+q*I[r].cost,0);
  return it;
}
const DIST=[['Dhaka distributor',.34],['Chattogram distributor',.22],['Rajshahi distributor',.14],['Khulna distributor',.13],['Barishal distributor',.1],['Sylhet distributor',.07]];
const EXP='Export customer (USD)';
const SUP={chem:'Chemical raw material supplier',sil:'Overseas silica supplier (USD)',tube:'Laminated tube supplier',cart:'Carton printer',brush:'Toothbrush supplier',lice:'Shampoo contract manufacturer',ad:'Media agency',rent:'Office landlord'};
const VOL={ds140:60000,ds90:45000,mp140:38000,gel100:16000,brush:12000,lice:14000},GR=[.9,.94,.97,1.02,1.08,1.12];
const DEPT=[{d:'Production',n:78,g:1950000,t:0,cc:'Factory',ot:286000},{d:'Warehouse',n:14,g:336000,t:0,cc:'Factory',ot:31000},{d:'Sales and distribution',n:36,g:1152000,t:24000,cc:'Sales',ot:0},{d:'Marketing',n:4,g:220000,t:11000,cc:'Sales',ot:0},{d:'Accounts',n:5,g:240000,t:9000,cc:'Head office',ot:0},{d:'Admin and HR',n:7,g:315000,t:18000,cc:'Head office',ot:0}];
const nextId=(list,type,date)=>{const p=`${PRE[type]}-${date.slice(2,4)}${date.slice(5,7)}-`;return p+String(list.filter(v=>v.id.startsWith(p)).length+1).padStart(3,'0')};

// Turns one cash form into voucher parts. k: add, exp, move or settle. src holds the holder and purpose lists.
function cashEntry(k,f,src){
  const n=x=>+String(x??'').replace(/,/g,'')||0,H=a=>src.holders.find(h=>h.a===+a),P=p=>src.purposes.find(q=>q.n===p),h=H(f.w),x=r2(n(f.x)),note=(f.n||'').trim(),o={date:f.date,party:'',br:h.br};
  if(k==='add'){const c={bank:1020,cust:1100,other:+f.o}[f.src];return{...o,type:f.src==='bank'?'Contra':'Receipt',party:f.src==='cust'?f.party:'',narr:note||`Cash ${f.src==='bank'?'drawn from bank':f.src==='cust'?'collected from customer':'received'}, taken by ${h.n}`,lines:[[h.a,x,0],[c,0,x]]}}
  if(k==='exp')return{...o,type:'Payment',narr:`${f.p}: ${note||'cash expense'}`,lines:[[P(f.p).a,x,0,f.cc],[h.a,0,x]],ce:[{w:h.a,p:f.p,x,n:note}]};
  if(k==='move'){const t=H(f.to);return{...o,type:'Contra',narr:`Cash ${t.t==='Staff'?'advance':'transfer'} from ${h.n} to ${t.n}${note?`: ${note}`:''}`,lines:[[t.a,x,0],[h.a,0,x]]}}
  const L=f.rows.filter(r=>n(r.x)>0),s=r2(L.reduce((t,r)=>t+n(r.x),0)),b=f.to?r2(n(f.back)):0;
  return{...o,type:'Payment',narr:`Advance settled by ${h.n}`,lines:[...L.map(r=>[P(r.p).a,n(r.x),0,h.cc]),[f.to?+f.to:0,b,0],[h.a,0,r2(s+b)]],ce:L.map(r=>({w:h.a,p:r.p,x:r2(n(r.x)),n:(r.n||'').trim()}))};
}

function seed(){
  const items=masters(),I=Object.fromEntries(items.map(x=>[x.id,x])),V=[];
  const add=(type,date,narr,party,lines,o={})=>{const v={id:nextId(V,type,date),type,date,narr,party,br:o.br||0,fx:o.fx||null,items:o.items||null,files:o.files||[],status:o.status||'Posted',...(o.x||{}),lines:lines.filter(l=>l[1]||l[2]).map(([a,d,c,cc])=>({a,d:r2(d),c:r2(c),cc:cc||''})),log:[[nice(date),'Accounts officer','Created']]};if(v.status==='Posted')v.log.push([nice(date),'Finance manager','Approved and posted']);V.push(v);return v};
  // sales plan by month, then openings that cover it
  const sold=GR.map(g=>DIST.map(([,s])=>Object.fromEntries(Object.entries(VOL).map(([k,q])=>[k,Math.round(q*g*s/12)*12]))));
  const exQ=[11000,11500,12000,12500,13000,13500];
  const need=(i,k)=>sold[i].reduce((s,x)=>s+x[k],0)+(k==='ds140'?exQ[i]:0);
  const made=GR.map((_,i)=>Object.fromEntries(Object.keys(VOL).map(k=>[k,k==='gel100'&&i===5?9000:Math.round(need(i,k)/500)*500])));
  const use=made.map(p=>{const u={};for(const f in BOM)for(const r in BOM[f])u[r]=(u[r]||0)+p[f]*BOM[f][r];return Object.fromEntries(Object.entries(u).map(([k,q])=>[k,r2(q)]))});
  for(const k in VOL)I[k].open=Math.round(need(0,k)*.75/500)*500;
  for(const k in use[0])I[k].open=Math.round(use[0][k]*1.15/100)*100;
  I.sili.open+=3200;I.fluo.open=420;I.mint.open=400;
  const val=(k)=>r2(items.filter(x=>x.k===k).reduce((s,x)=>s+x.open*x.cost,0));
  const oAR=Object.fromEntries(DIST.map(([n,s])=>[n,Math.round(15200000*s*1.15/1000)*1000])),oAP={[SUP.chem]:1900000,[SUP.sil]:850000,[SUP.tube]:1080000,[SUP.cart]:365000,[SUP.brush]:430000,[SUP.lice]:530000,[SUP.ad]:2760000};
  oAR[EXP]=1160000;const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
  const acc=[[1010,'Petty cash, head office','A',180000],[1015,'Petty cash, factory','A',120000],[1040,'Cash with Kamal Hossain','A',15000],[1041,'Cash with Nasrin Akter','A',0],[1042,'Cash with Rafiq Islam','A',0],[1020,'Bank, current account','A',14200000],[1030,'Bank, USD export account','A',3100000],[1100,'Trade receivables','A',sum(oAR)],[1200,'Advances and deposits','A',1800000],[1220,'VAT input credit','A',0],[1300,'Raw materials','A',val('RM')],[1310,'Packaging materials','A',val('PM')],[1320,'Finished goods','A',val('FG')],[1500,'Plant and machinery','A',24000000],[1505,'Delivery vehicles','A',5400000],[1508,'Lab and office equipment','A',2160000],[1510,'Accumulated depreciation','A',-14040000],
  [2010,'Trade payables','L',-sum(oAP)],[2100,'VAT payable','L',-1650000],[2110,'TDS payable','L',-84500],[2200,'Due to group company','L',-3500000],[2300,'Term loan','L',-6000000],[3010,'Share capital','E',-25000000],[3020,'Retained earnings','E',0],
  [4010,'Local sales','I',0],[4020,'Export sales','I',0],[4900,'Exchange gain','I',0],
  [5005,'Cost of goods sold','X',0],[5010,'Salaries and wages','X',0],[5020,'Office rent','X',0],[5030,'Factory utilities','X',0],[5040,'Freight and distribution','X',0],[5050,'Advertising and promotion','X',0],[5060,'Field travel','X',0],[5070,'Office expenses','X',0],[5075,'Repairs and maintenance','X',0],[5080,'Depreciation','X',0],[5090,'Bank charges','X',0],[5095,'Loan interest','X',0]].map(([c,n,t,o])=>({c,n,t,o})).sort((a,b)=>a.c-b.c);
  acc.find(a=>a.c===3020).o=-r2(acc.reduce((s,a)=>s+a.o,0));
  const R=[121.8,121.9,122,122.1,122.2,122.3];
  let pv=1650000,pt=84500,bills=oAP,ar={...oAR},exL=null;
  for(let i=0;i<6;i++){
    const D=d=>`${MO[i].k}-${pad(d)}`,mn=MN[i],pm=i?MN[i-1]:'Jun',nb={};let vo=0,vi=0;const inv={};
    add('Contra',D(2),'Petty cash for office and factory','',[[1010,90000,0],[1015,140000,0],[1020,0,230000]]);
    // purchases
    const bill=(p,day,ls,note,fx)=>{const vat=fx?0:r2(ls.reduce((s,[k,q])=>s+q*I[k].cost,0)*.15),by={};for(const[k,q]of ls){const a=STOCK[I[k].k];by[a]=(by[a]||0)+q*I[k].cost}const t=r2(Object.values(by).reduce((a,b)=>a+r2(b),0));vi+=vat;nb[p]=r2((nb[p]||0)+t+vat);add('Purchase bill',D(day),note,p,[...Object.entries(by).map(([a,x])=>[+a,x,0]),[1220,vat,0],[2010,0,t+vat]],{br:1,items:ls.map(([i,q])=>({i,q})),fx:fx?{rate:R[i],amt:r2(t/R[i])}:null})};
    const q=k=>Math.round(use[i][k]/50)*50||50;
    bill(SUP.chem,4,[['sorb',q('sorb')],['fluo',i===5?150:Math.round(use[i].fluo/10)*10],['mint',Math.round(use[i].mint/10)*10]],`Sorbitol, fluoride and flavour, ${mn}`);
    if(i<5)bill(SUP.sil,5,[['sili',q('sili')]],`Hydrated silica import, ${mn}`,1);
    bill(SUP.tube,5,[['tube',Math.round(use[i].tube/1000)*1000]],`Laminated tubes, ${mn}`);
    bill(SUP.cart,6,[['cart',Math.round(use[i].cart/1000)*1000]],`Printed cartons, ${mn}`);
    bill(SUP.brush,6,[['brush',made[i].brush]],`Toothbrush lot, ${mn}`);bill(SUP.lice,7,[['lice',made[i].lice]],`Shampoo lot, ${mn}`);
    // production
    const pi=[...Object.keys(BOM).map(k=>({i:k,q:made[i][k]})),...Object.entries(use[i]).map(([k,x])=>({i:k,q:-x}))];
    const rm=r2(pi.filter(x=>I[x.i].k==='RM').reduce((s,x)=>s-x.q*I[x.i].cost,0)),pk=r2(pi.filter(x=>I[x.i].k==='PM').reduce((s,x)=>s-x.q*I[x.i].cost,0));
    add('Journal',D(8),`Toothpaste production, ${mn}`,'',[[1320,rm+pk,0],[1300,0,rm],[1310,0,pk]],{br:1,items:pi});
    // sales
    DIST.forEach(([n],k)=>{const s=sold[i][k],ls=Object.entries(s).filter(x=>x[1]),net=r2(ls.reduce((t,[x,q])=>t+q*I[x].price,0)),cg=r2(ls.reduce((t,[x,q])=>t+q*I[x].cost,0)),vat=r2(net*.15);vo+=vat;inv[n]=r2(net+vat);add('Sales invoice',D(9+k),`Goods supplied, ${mn}`,n,[[1100,net+vat,0],[4010,0,net,'Sales'],[2100,0,vat],[5005,cg,0,'Sales'],[1320,0,cg]],{items:ls.map(([x,q])=>({i:x,q:-q,p:I[x].price}))})});
    const ex=r2(exQ[i]*.85*R[i]);add('Sales invoice',D(15),`Export shipment, ${mn}`,EXP,[[1100,ex,0],[4020,0,ex,'Sales'],[5005,exQ[i]*I.ds140.cost,0,'Sales'],[1320,0,exQ[i]*I.ds140.cost]],{items:[{i:'ds140',q:-exQ[i],p:r2(.85*R[i])}],fx:{rate:R[i],amt:exQ[i]*.85}});
    // tax, collections, payments
    add('Payment',D(13),`VAT and TDS deposit for ${pm}`,'',[[2100,pv.o??pv,0],[2110,pt,0],[1220,0,pv.i||0],[1020,0,(pv.o??pv)-(pv.i||0)+pt]]);
    DIST.forEach(([n],k)=>{let x=ar[n]||0;if(k===4&&i)x=r2(x*.6);if(k===5&&i%2)x=0;if(x)add('Receipt',D([17,18,19,20,21,24][k]),`Collection for ${pm}`,n,[[1020,x,0],[1100,0,x]])});
    if(i){const bk=exL.b,g=exL.u*R[i];add('Receipt',D(19),'Export proceeds received',EXP,[[1030,g,0],[1100,0,bk],[4900,0,r2(g)-bk,'Head office']],{fx:{rate:R[i],amt:exL.u}})}else add('Receipt',D(19),'Export proceeds received',EXP,[[1030,oAR[EXP],0],[1100,0,oAR[EXP]]]);
    exL={u:exQ[i]*.85,b:ex};ar=inv;
    Object.entries(bills).forEach(([p,x],k)=>{if(!(i===5&&p===SUP.ad))add('Payment',D(p===SUP.cart?24:18+k%4),`Bill paid for ${pm}`,p,[[2010,x,0],[p===SUP.sil?1030:1020,0,x]])});
    const ad=[2300000,2400000,2350000,2600000,2700000,2950000][i];vi+=ad*.15;nb[SUP.ad]=r2(ad*1.15);
    add('Purchase bill',D(16),`TV, digital and shop display, ${mn}`,SUP.ad,[[5050,ad,0,'Sales'],[1220,ad*.15,0],[2010,0,ad*1.15]]);
    add('Payment',D(6),`Office rent for ${mn}, TDS deducted`,SUP.rent,[[5020,450000,0,'Head office'],[2110,0,22500],[1020,0,427500]]);
    add('Payment',D(20),'Gas, electricity and water','',[[5030,705000+i*14000,0,'Factory'],[1020,0,705000+i*14000]],{br:1});
    add('Payment',D(22),'Truck and van freight','',[[5040,820000+i*32000,0,'Sales'],[1020,0,820000+i*32000]]);
    add('Payment',D(22),'Field team travel','',[[5060,560000+i*9000,0,'Sales'],[1020,0,560000+i*9000]]);
    add('Payment',D(23),'Stationery, internet and tea','',[[5070,86000+i*1500,0,'Head office'],[1010,0,86000+i*1500]],{x:{ce:[{w:1010,p:'Office supplies',x:86000+i*1500}]}});
    add('Payment',D(23),'Factory small purchases','',[[5070,132000+i*1200,0,'Factory'],[1015,0,132000+i*1200]],{br:1,x:{ce:[{w:1015,p:'Factory small purchases',x:132000+i*1200}]}});
    const pay=f=>DEPT.filter(f),fg=pay(d=>d.cc==='Factory').reduce((s,d)=>s+d.g,0),of=pay(d=>d.cc!=='Factory'),tds=of.reduce((s,d)=>s+d.t,0),sg=of.filter(d=>d.cc==='Sales').reduce((s,d)=>s+d.g,0),hg=of.filter(d=>d.cc!=='Sales').reduce((s,d)=>s+d.g,0);
    add('Payment',D(24),`Factory salaries, ${mn}`,'',[[5010,fg,0,'Factory'],[1020,0,fg]],{br:1});
    add('Payment',D(24),`Office and sales salaries, ${mn}`,'',[[5010,sg,0,'Sales'],[5010,hg,0,'Head office'],[2110,0,tds],[1020,0,sg+hg-tds]]);
    add('Payment',D(25),'Term loan instalment','',[[2300,200000,0],[5095,54000-i*1800,0,'Head office'],[1020,0,254000-i*1800]]);
    add('Journal',D(26),'Monthly depreciation','',[[5080,220000,0,'Factory'],[5080,90000,0,'Sales'],[5080,20000,0,'Head office'],[1510,0,330000]],{br:1});
    pv={o:r2(vo),i:r2(vi)};pt=22500+tds;bills=nb;
  }
  const adB=r2(2700000*1.15);
  add('Payment','2026-12-27','Bill paid for Nov',SUP.ad,[[2010,adB,0],[1020,0,adB]],{status:'Pending',files:['media-agency-bill-nov.pdf']});
  add('Payment','2026-12-27','Filling line spare parts','',[[5070,68500,0,'Factory'],[1015,0,68500]],{status:'Pending',br:1,files:['spare-parts-memo.jpg']});
  add('Purchase bill','2026-12-27','Hydrated silica import, December',SUP.sil,[[1300,5000*140,0],[2010,0,700000]],{status:'Pending',br:1,items:[{i:'sili',q:5000}],fx:{rate:RATE,amt:r2(700000/RATE)}});
  // cash management: holders, purposes and a few weeks of entries
  const holders=[[1010,'Head office','Office',0,'Head office',1],[1015,'Factory','Office',1,'Factory',1],[1040,'Kamal Hossain','Staff',0,'Sales',1],[1041,'Nasrin Akter','Staff',0,'Head office',1],[1042,'Rafiq Islam','Staff',1,'Factory',0]].map(([a,n,t,br,cc,set])=>({a,n,t,br,cc,set:!!set}));
  const purposes=[['Travel',5060],['Repairs',5075],['Office supplies',5070],['Factory small purchases',5070],['Food and entertainment',5070],['Local freight',5040]].map(([n,a])=>({n,a}));
  const cash=(k,date,f,status)=>{const c=cashEntry(k,{date,files:[],...f},{holders,purposes});add(c.type,date,c.narr,c.party,c.lines,{br:c.br,files:f.files,status,x:{cash:{k,f:{date,files:[],...f}},...(c.ce?{ce:c.ce}:{})}})};
  cash('move','2026-11-10',{w:1010,to:1040,x:30000,n:'Rajshahi and Khulna market visit'});
  cash('settle','2026-11-19',{w:1040,to:1010,back:10000,rows:[{p:'Travel',x:21500,n:'Bus, hotel and local transport'},{p:'Food and entertainment',x:3500,n:'Distributor lunch'}]});
  cash('move','2026-12-03',{w:1010,to:1040,x:40000,n:'Sylhet and Chattogram market visit'});
  cash('move','2026-12-07',{w:1010,to:1041,x:15000,n:'Office purchases'});
  cash('exp','2026-12-10',{w:1040,p:'Travel',x:12500,n:'Train and hotel, Sylhet',cc:'Sales',files:['hotel-bill-sylhet.jpg']});
  cash('exp','2026-12-14',{w:1040,p:'Food and entertainment',x:4200,n:'Lunch with distributor team',cc:'Sales'});
  cash('add','2026-12-15',{w:1010,src:'cust',party:'Barishal distributor',x:25000,n:''});
  cash('exp','2026-12-16',{w:1041,p:'Office supplies',x:6800,n:'Printer toner and paper',cc:'Head office',files:['toner-memo.pdf']});
  cash('exp','2026-12-18',{w:1015,p:'Repairs',x:18500,n:'Generator service',cc:'Factory',files:['generator-service.jpg']});
  cash('exp','2026-12-28',{w:1040,p:'Travel',x:9500,n:'Bus and local transport, Chattogram',cc:'Sales',files:['travel-tickets.jpg']},'Pending');
  cash('add','2026-12-28',{w:1010,src:'bank',x:100000,n:''},'Pending');
  const inHand=(c,d)=>V.reduce((s,v)=>s+(v.status==='Posted'&&v.date<=d?v.lines.reduce((t,l)=>t+(l.a===c?l.d-l.c:0),0):0),acc.find(a=>a.c===c).o);
  const counts=[[1015,-500],[1010,0]].map(([h,e])=>{const b=r2(inHand(h,'2026-12-24'));return{d:'2026-12-24',h,b,p:0,x:b+e,by:'Accounts officer'}});
  // bank statement for December: everything up to 22 Dec has cleared, plus two lines the books do not have
  const stmt=V.filter(v=>v.status==='Posted'&&v.date>='2026-12-01'&&v.date<='2026-12-22'&&v.lines.some(l=>l.a===1020)).sort((a,b)=>a.date<b.date?-1:1).map((v,i)=>({id:'b'+i,d:v.date,t:(v.party||v.narr).toUpperCase().slice(0,34),x:r2(v.lines.filter(l=>l.a===1020).reduce((s,l)=>s+l.d-l.c,0)),m:''}));
  stmt.push({id:'bx1',d:'2026-12-20',t:'SERVICE CHARGE AND VAT',x:-3450,m:'',fix:[5090,'','Bank service charge']},{id:'bx2',d:'2026-12-21',t:'CASH DEPOSIT, REF MISSING',x:45000,m:'',fix:[1100,'Khulna distributor','Deposit found on bank statement']});
  const chq=[['In','Dhaka distributor','2026-12-28',2850000,'0481207'],['In','Rajshahi distributor','2026-12-30',1240000,'7719034'],['In','Sylhet distributor','2027-01-03',650000,'2203518'],['In','Khulna distributor','2027-01-10',980000,'6650921'],['Out',SUP.tube,'2026-12-31',620000,'1100451'],['Out',SUP.chem,'2027-01-05',1100000,'1100452']].map((c,i)=>({id:'c'+i,w:c[0],p:c[1],d:c[2],x:c[3],n:c[4],s:'Open',b:''}));
  const parties=[...DIST.map(([n],i)=>({n,t:'Customer',lim:[9000000,6000000,4000000,3500000,2200000,1500000][i],dd:30})),{n:EXP,t:'Customer',lim:3000000,dd:45},...Object.values(SUP).map(n=>({n,t:'Supplier',lim:0,dd:30}))];
  const assets=[['Tube filling and sealing line',1500,12000000,'2022-07-01',10],['Paste mixing vessel',1500,6000000,'2021-07-01',10],['Carton packing machine',1500,3600000,'2023-07-01',10],['Factory generator',1500,2400000,'2022-07-01',10],['Delivery vans, three',1505,5400000,'2023-07-01',5],['Quality lab equipment',1508,1200000,'2023-07-01',5],['Office computers',1508,960000,'2025-07-01',4]].map(([n,a,x,d,y])=>({n,a,x,d,y}));
  return{items,acc,holders,purposes,counts,yc:'',yl:[],v:V,stmt,chq,parties,assets,oAR,oAP,bud:{4010:16500000,4020:1300000,5005:5450000,5010:4250000,5020:450000,5030:800000,5040:950000,5050:2400000,5060:600000,5070:240000,5075:25000,5080:330000,5090:5000,5095:52000},locked:MO.slice(0,5).map(x=>x.k)};
}

// ---- sums ----
let S,ix;
const reindex=()=>{ix={};for(const v of S.v)if(v.status==='Posted'){const k=v.date.slice(0,7);for(const l of v.lines){const a=ix[l.a]??={},m=a[k]??=[];m.push([l.d-l.c,l.cc,v.br,v.yc])}}};
const AC=c=>S.acc.find(a=>a.c===+c),IT=i=>S.items.find(x=>x.id===i);
const posted=()=>S.v.filter(v=>v.status==='Posted');
// Year-end closing entries count in balances, but not in income and expense for a period
const mov=(c,from,to,f)=>{let s=0;const a=ix[c];for(const k in a)if(k>=from&&k<=to)for(const x of a[k])if((!x[3]||f?.all)&&(!f||((!f.cc||x[1]===f.cc)&&(f.br===''||f.br==null||x[2]===+f.br))))s+=x[0];return s};
const bal=(c,to='9999-12')=>AC(c).o+mov(c,'',to,{all:1});
const cls=(t,from,to,f)=>S.acc.filter(a=>a.t===t).reduce((s,a)=>s+mov(a.c,from,to,f),0);
const clsBal=(t,to)=>S.acc.filter(a=>a.t===t).reduce((s,a)=>s+bal(a.c,to),0);
const HO=a=>S.holders.find(h=>h.a===+a),cashAcc=()=>[...S.holders.map(h=>h.a),...BANKS];
const cashAt=to=>cashAcc().reduce((s,c)=>s+bal(c,to),0);
const profit=(from,to,f)=>-cls('I',from,to,f)-cls('X',from,to,f);
const net=(v,c)=>r2(v.lines.reduce((s,l)=>s+(l.a===c?l.d-l.c:0),0));
const stockQ=i=>r2(posted().reduce((s,v)=>s+(v.items||[]).reduce((t,x)=>t+(x.i===i?x.q:0),0),IT(i).open));
const BK=['0 to 30 days','31 to 60','61 to 90','Over 90'];
function ageing(c){
  const sg=c===1100?1:-1,P={},t=now().d;
  for(const[p,x]of Object.entries(c===1100?S.oAR:S.oAP))P[p]={up:[['2026-06-15',x]],dn:0};
  for(const v of posted().sort((a,b)=>a.date<b.date?-1:1))for(const l of v.lines)if(l.a===c){const q=P[v.party||'Unassigned']??={up:[],dn:0},x=(l.d-l.c)*sg;x>0?q.up.push([v.date,x]):q.dn-=x}
  return Object.entries(P).map(([p,q])=>{const b=[0,0,0,0];let dn=q.dn;for(const[d,x]of q.up){const u=Math.min(dn,x);dn-=u;const n=days(d,t);b[n<=30?0:n<=60?1:n<=90?2:3]+=x-u}b[0]-=dn;return{p,b,t:b.reduce((a,x)=>a+x,0)}}).filter(x=>Math.abs(x.t)>.5).sort((a,b)=>b.t-a.t);
}
const CF=[['Collected from customers',a=>a===1100],['Paid to suppliers',a=>a===2010||(a>=1300&&a<1400)],['Salaries and wages',a=>a===5010],['VAT and TDS deposits',a=>[2100,2110,1220].includes(a)],['Other running costs',a=>(a>=4000&&a<6000)||a===1200],['Machinery and equipment',a=>a>=1500&&a<1600],['Loans, group and capital',a=>a>=2200&&a<4000],['Other',()=>true]];
function cashflow(from,to){
  const o=CF.map(([n])=>({n,x:0})),CASH=cashAcc();
  for(const v of posted()){const k=v.date.slice(0,7);if(k<from||k>to||!v.lines.some(l=>CASH.includes(l.a)))continue;for(const l of v.lines)if(!CASH.includes(l.a))o[CF.findIndex(c=>c[1](l.a))].x-=l.d-l.c}
  return o;
}
// Cash a holder can still pay out on a date: never more than any later day can bear, less payments awaiting approval
function room(c,d,pend=true){
  let b=AC(c).o,out=0;const D={};
  for(const v of S.v){const x=net(v,c);if(!x)continue;if(v.status==='Posted'){if(v.date<=d)b+=x;else D[v.date]=(D[v.date]||0)+x}else if(pend&&v.status==='Pending'&&x<0)out-=x}
  let lo=b;for(const k of Object.keys(D).sort()){b+=D[k];lo=Math.min(lo,b)}
  return r2(lo-out);
}
const waiting=c=>r2(S.v.reduce((s,v)=>s+(v.status==='Pending'?net(v,c):0),0));
function cashBook(c,k){
  let b=AC(c).o;const D={};
  for(const v of posted())for(const l of v.lines)if(l.a===c){const m=v.date.slice(0,7);if(m<k)b+=l.d-l.c;else if(m===k){const q=D[v.date]??={i:0,o:0,v:new Set()};q.i+=l.d;q.o+=l.c;q.v.add(v.id)}}
  return Object.keys(D).sort().map(d=>{const q=D[d],op=b;b+=q.i-q.o;return{d,h:c,op,i:q.i,o:q.o,cl:b,v:[...q.v]}});
}
// Every expense paid from a holder's cash. Entries made outside the cash screens are listed under their account name.
function cashSpent(){
  const R=[];
  for(const v of posted()){
    if(v.ce){for(const e of v.ce)R.push({d:v.date,id:v.id,w:e.w,p:e.p,x:e.x,n:e.n||v.narr});continue}
    const X=v.lines.filter(l=>AC(l.a).t==='X'),t=X.reduce((s,l)=>s+l.d-l.c,0);if(!t)continue;
    for(const h of S.holders){const y=net(v,h.a);if(y*t<0)for(const l of X)R.push({d:v.date,id:v.id,w:h.a,p:AC(l.a).n,x:r2((l.d-l.c)*Math.min(1,Math.abs(y/t))),n:v.narr})}
  }
  return R.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);
}
function advance(c){ // what a staff member received, spent and handed back
  let got=AC(c).o,back=0;
  for(const v of posted()){const x=net(v,c);if(x>0)got+=x;else if(x<0)back+=Math.min(-x,v.lines.reduce((s,l)=>s+(l.a!==c&&cashAcc().includes(l.a)?l.d:0),0))}
  const left=bal(c);return{got,back,left,spent:got-back-left};
}
const depTo=(a,to)=>{const m=(+to.slice(0,4)-+a.d.slice(0,4))*12+(+to.slice(5,7)-+a.d.slice(5,7))+1;return Math.min(a.x,Math.max(0,a.d.slice(8)==='01'?m:m-1)*a.x/a.y/12)};
function words(n){
  const a=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],b=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  const t=n=>n<20?a[n]:b[n/10|0]+(n%10?' '+a[n%10]:''),f=n=>{let o=[];if(n>=1e7){o.push(f(n/1e7|0),'crore');n%=1e7}if(n>=1e5){o.push(t(n/1e5|0),'lakh');n%=1e5}if(n>=1000){o.push(t(n/1000|0),'thousand');n%=1000}if(n>=100){o.push(a[n/100|0],'hundred');n%=100}if(n)o.push(t(n));return o.join(' ')};
  const w=f(Math.floor(n)),p=Math.round((n%1)*100);return(w?w[0].toUpperCase()+w.slice(1):'Zero')+' taka'+(p?` and ${t(p)} paisa`:'')+' only';
}
