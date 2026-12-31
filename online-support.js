const v111Schema={sales:true,products:true,wholesale:true},v111PageSize=500;
function v111MissingColumn(e,name){return ['42703','PGRST204'].includes(String(e?.code||''))&&String(e?.message||'').includes(name);}
const V108_FIELDS=['deletedCustomerIds','products','sales','customers','expenses','movements','notifications','stockRequests','stores','branches','users','monthlyGoals','goalTarget','activeBranch','storeName','fontSize','imageVersions','smsAutomation','deletedSaleIds','deletedExpenseIds','deletedProductIds','deletedUserIds'];
let v108Queue=[],v108Cursors={},v108StateAt='',v108LastRefresh=0,v108RefreshPromise=null,v110Legacy=null;
const v108Copy=x=>JSON.parse(JSON.stringify(x));
function v108MergeRows(remote,local){const m=new Map(remote.map(x=>[String(x.supabaseId||x.id),x]));for(const x of local)m.set(String(x.supabaseId||x.id),x);return [...m.values()];}
function v108ConnectionFailure(e){return ['MPA_TIMEOUT','MPA_OFFLINE'].includes(e?.code)||[402,429,502,503,504].includes(Number(e?.status))||/fetch|network|failed to fetch|restricted|egress|quota|timeout|temporarily unavailable/i.test(String(e?.message||e||''));}
function v108State(){const s={};for(const k of V108_FIELDS)s[k]=eval(k);s.users=(s.users||[]).map(({password,...u})=>u);return s;}
function v109BusinessInstant(day){return new Date(day+'T12:00:00+03:00').toISOString();}
function v109ValidBusinessDay(day){if(!/^\d{4}-\d{2}-\d{2}$/.test(day||''))return false;const d=new Date(day+'T12:00:00+03:00');return Number.isFinite(d.getTime())&&dateKey(d)===day&&day<=dateKey(now());}
function v109ProblemText(e){const code=String(e?.code||''),raw=String(e?.message||'').replace(/[<>]/g,'').slice(0,260);let text;
 if(['PGRST202','42883','42P01','42703','PGRST204','PGRST205'].includes(code))text='Huduma imekataa kusoma au kuhifadhi taarifa; kagua kosa lililoonyeshwa.';
 else if(code==='42501')text='Ruhusa ya kuhifadhi imekataliwa; Admin akague ruhusa za akaunti.';
 else if(v108ConnectionFailure(e))text='Huduma haipatikani kwa sasa; kagua mtandao au huduma ya akaunti.';
 else text='Rekodi haijakubaliwa; kagua kosa kabla ya kujaribu tena.';
 return translateText(text)+(code?' ('+code+')':'')+(raw?' '+raw:'');}
// V129: keep the service rejection visible in the form, not only the shortened toast.
function v129SaleProblem(error,targetId,title="Mauzo hayajathibitishwa."){
 const detail=v109ProblemText(error||{message:"Huduma haikurudisha sababu ya kosa."});
 const warning=translateText("Usirudie mauzo haya kabla ya kuhakiki mauzo na stock; baadhi ya hatua huenda zimehifadhiwa.");
 let out=document.getElementById(targetId);
 if(targetId==="v127List"&&out){let box=document.getElementById("v127SaleProblem");if(!box){box=document.createElement("div");box.id="v127SaleProblem";box.setAttribute("role","alert");out.before(box);}out=box;}
 if(out&&out.tagName!=="DIV"){
  let box=document.getElementById(targetId+"Problem");
  if(!box){box=document.createElement("div");box.id=targetId+"Problem";box.setAttribute("role","alert");out.parentElement.insertBefore(box,out);}
  out=box;
 }
 if(out){out.hidden=false;out.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;margin:12px 0;padding:14px;border-radius:12px;border:1px solid #e5b6b6;background:#fff1f1;color:#842222";out.textContent=translateText(title)+"\n"+detail+"\n"+warning;out.scrollIntoView({block:"nearest"});}
 showNoticeBanner(translateText(title),detail,null,10000);
 const notice=document.getElementById("notice");if(notice){const d=notice.querySelector(".notice-detail");if(d){d.style.whiteSpace="normal";d.style.overflowWrap="anywhere";}}
 return detail;
}
function v109RefreshDetail(results){const e=Object.values(results).find(r=>r?.error)?.error;return e?v109ProblemText(e):translateText('Kagua mtandao au ingia tena.');}

// V110: separate successful online read cache; never overwrite the legacy outbox.
async function v110Read(key){try{const db=await mpaIdb();try{return await new Promise((resolve,reject)=>{const r=db.transaction(MPA_OFFLINE_STORE).objectStore(MPA_OFFLINE_STORE).get(key);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);});}finally{db.close();}}catch(e){return null;}}
async function readOfflineSnapshot(){return authProfile?await v110Read('online:'+authProfile.id):null;}
async function saveOfflineSnapshot(){if(!authProfile)return;const snap={userId:String(authProfile.id),state:v108State(),cursors:{...v108Cursors},stateAt:v108StateAt};try{const db=await mpaIdb();try{await new Promise((resolve,reject)=>{const tx=db.transaction(MPA_OFFLINE_STORE,'readwrite');tx.objectStore(MPA_OFFLINE_STORE).put(v108Copy(snap),'online:'+snap.userId);tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error);});}finally{db.close();}}catch(e){console.warn('Online read cache unavailable',e);}}
async function seedFromDeviceCache(){if(!authProfile)return;const uid=String(authProfile.id);if(window.v110LoadedUser===uid)return;window.v110LoadedUser=uid;v108Cursors={};v108StateAt='';v110Legacy=await v110Read('user:'+uid);window.v114LegacyKey='user:'+uid;if(!v110Legacy){const last=await v110Read('last');if(String(last?.userId)===uid){v110Legacy=last;window.v114LegacyKey='last';}}const snap=await readOfflineSnapshot();if(snap?.state&&String(snap.userId)===uid){sales=snap.state.sales||[];products=v104q(snap.state.products||[]);v108Cursors=snap.cursors||{};v108StateAt='';}for(const p of products)if(p.imageLoaded)mpaImageCache.set(String(p.supabaseId||p.id),{image:p.image||'',imageCheckedAt:Number(p.imageCheckedAt||1)});v110Status();}
function v114PendingLegacy(){return (v110Legacy?.queue||[]).filter(o=>!(v110Legacy?.ack||[]).includes(o.id));}
function v110Status(){const box=document.getElementById('v108SyncStatus');if(box)box.hidden=true;}
// V114: on the seller's explicit tap, a stuck old sale becomes a real sale on its own business date.
// The original queue entry is kept; only its id is added to the acknowledged list.
function v114LegacyProduct(item,opItem){const keys=[item?.productId,opItem?.product_id].filter(x=>x!=null&&x!=='').map(String);return products.find(p=>keys.includes(String(p.id))||keys.includes(String(p.supabaseId)));}
function v114BuildLegacyOrder(op,findProduct,nowIso){const s=op.sale||{};const day=s.businessDate||(s.date?dateKey(s.date):'');if(!v109ValidBusinessDay(day))return {error:'Tarehe ya rekodi hii haieleweki.'};const lines=[];for(const [i,item] of (s.items||[]).entries()){const p=findProduct(item,(op.items||[])[i]);const qty=Number(item.qty||0);if(!p)return {error:'Bidhaa "'+(item.product||'')+'" haipo tena kwenye mfumo.'};if(!(qty>0))return {error:'Idadi ya bidhaa si sahihi.'};if(Number(p.qty||0)<qty)return {error:'Stock ya "'+p.name+'" haitoshi (ipo '+Number(p.qty||0)+', inahitajika '+qty+').'};lines.push({p,qty,item});}if(!lines.length)return {error:'Rekodi hii haina bidhaa.'};const items=lines.map(({p,qty,item})=>{const price=Number(item.price??p.price??0);return {productId:p.id,product:item.product||p.name,qty,price,buy:Number(item.buy??p.buy??0),lineTotal:Number(item.lineTotal??price*qty)};});const subtotal=items.reduce((a,x)=>a+x.lineTotal,0),discount=Number(s.discount||0),total=Number(s.total??subtotal-discount);const debt=Math.max(0,Number(s.debt||0));const paid=debt<=0;const order={id:String(op.id),supabaseId:String(op.id),items,productId:items[0].productId,product:items[0].product,qty:items[0].qty,price:items[0].price,discount,subtotal,total,profit:Number(s.profit??items.reduce((a,x)=>a+(x.price-x.buy)*x.qty,0)-discount),customer:s.customer||'Mteja',customerPhone:s.customerPhone||'',recordedAt:s.recordedAt||op.queuedAt||nowIso,businessDate:day,date:v109BusinessInstant(day),user:s.user||'',paid,note:s.note||'',amountPaid:Math.max(0,total-debt),initialAmountPaid:Number(s.initialAmountPaid??Math.max(0,total-debt)),creditSale:s.creditSale===true||!paid,debt,payments:Array.isArray(s.payments)?s.payments:[],paymentMethod:s.paymentMethod||(paid?'cash':''),pendingSync:false};return {order,lines};}
async function v114AckLegacy(id){v110Legacy.ack=[...new Set([...(v110Legacy.ack||[]),String(id)])];const db=await mpaIdb();try{await new Promise((res,rej)=>{const tx=db.transaction(MPA_OFFLINE_STORE,'readwrite');tx.objectStore(MPA_OFFLINE_STORE).put(v108Copy(v110Legacy),window.v114LegacyKey||('user:'+authProfile.id));tx.oncomplete=res;tx.onerror=tx.onabort=()=>rej(tx.error);});}finally{db.close();}}
async function v114RecordLegacySales(){if(window.v114LegacyBusy||!authProfile||navigator.onLine===false||!products.length||!v114PendingLegacy().some(o=>o.kind==='sale'))return;window.v114LegacyBusy=true;let added=0,skipped=0;const problems=[];try{
 for(const op of v114PendingLegacy().filter(o=>o.kind==='sale')){
  const ex=await sbClient.from('sales').select('id').eq('id',String(op.id)).maybeSingle();if(ex.error){problems.push(v109ProblemText(ex.error));break;}
  if(ex.data){await v114AckLegacy(op.id);skipped++;continue;}
  const built=v114BuildLegacyOrder(op,v114LegacyProduct,now().toISOString());if(built.error){problems.push(translateText(built.error));continue;}
  const {order,lines}=built;if(!order.user)order.user=currentUser();const before=new Map(lines.map(({p})=>[p,p.qty]));for(const {p,qty} of lines)p.qty=Math.max(0,Number(p.qty||0)-qty);
  const r=await syncSaleToSupabase(order);if(!r.ok){for(const [p,q] of before)p.qty=q;problems.push(v109ProblemText(r.error));break;}
  for(const {p,qty} of lines)movements.unshift({id:crypto.randomUUID(),productId:p.id,type:'sale',qty,user:order.user,note:'Mauzo',date:order.date});
  sales=newestSales([order,...sales.filter(x=>String(x.supabaseId||x.id)!==String(order.id))]);await v114AckLegacy(op.id);added++;
 }
 if(added)void saveAll({renderNow:false});
 if(added||problems.length)toast(translateText('Mauzo yaliyorekodiwa:')+' '+added+(skipped?'. '+translateText('Yaliyokwishaingia (hayakurudiwa):')+' '+skipped:'')+(problems.length?'. '+problems[0]:''));
}catch(e){toast(v109ProblemText(e));}finally{window.v114LegacyBusy=false;v110Status();scheduleRender();}}
async function v114DownloadLegacy(){const text=JSON.stringify(v110Legacy,null,2),name='MPA-rekodi-za-zamani-'+dateKey(now())+'.txt';try{const file=new File([text],name,{type:'text/plain'});if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:name});return;}}catch(e){if(e?.name==='AbortError')return;}const u=URL.createObjectURL(new Blob([text],{type:'text/plain'})),a=document.createElement('a');a.href=u;a.download=name;a.style.display='none';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);toast(translateText('Nakala imepakuliwa.'));}
async function openOfflineFromSnapshot(){return false;}
const v110Load=loadCloudState;
loadCloudState=async function(opts={}){if(!authProfile)return {ok:false};const h=await sbClient.from('mpa_app_state').select('updated_at').eq('scope',cloudStateScope).maybeSingle();if(h.error)return {ok:false,error:h.error};if(h.data?.updated_at===v108StateAt&&cloudStateLoaded)return {ok:true,cached:true};const r=await v110Load({...opts,preserveSales:true});if(r.ok)v108StateAt=h.data?.updated_at||'';return r;};
const v110Save=saveCloudState;
saveCloudState=async function(options={}){const r=await v110Save(options);if(r.ok){v108StateAt='';await saveOfflineSnapshot();}return r;};
const v110Refresh=refreshBusinessData;
refreshBusinessData=async function(){if(v108RefreshPromise)return v108RefreshPromise;v108RefreshPromise=(async()=>{await seedFromDeviceCache();mpaOfflineMode=false;const r=await v110Refresh();if(r.stateResult?.ok&&r.productResult?.ok&&r.salesResult?.ok)await saveOfflineSnapshot();v110Status();return r;})().finally(()=>{v108RefreshPromise=null;});return v108RefreshPromise;};
window.addEventListener('online',()=>{mpaOfflineMode=false;void forceRefreshApp();});

// Date actions load authoritative history even when the local cursor/cache is incomplete.
const v111HistoryRequests=new Map();
async function v111ChooseSalesDay(){salesDayUserSelected=true;renderSalesHistory();const day=document.getElementById('salesDay')?.value;if(!day||!authProfile)return {ok:false};const key=String(authProfile.id)+':'+day;let job=v111HistoryRequests.get(key);if(!job){job=syncSalesFromSupabase({silent:true,businessDay:day}).finally(()=>v111HistoryRequests.delete(key));v111HistoryRequests.set(key,job);}const r=await job;if(r.ok){await saveOfflineSnapshot();render();}else{const list=document.getElementById('salesList');if(list){const err=document.createElement('div');err.className='empty';err.textContent=translateText('Historia haijapakiwa. Jaribu tena.')+' '+String(r.error?.code||'');list.prepend(err);}toast('Historia haijapakiwa. '+v109ProblemText(r.error));}return r;}
async function v111ChooseAnalysisDay(){renderSalesDay();const day=document.getElementById('salesAnalysisDay')?.value;if(!day||!authProfile)return;const r=await syncSalesFromSupabase({silent:true,businessDay:day});if(r.ok){await saveOfflineSnapshot();renderSalesDay();}else toast('Historia haijapakiwa. '+v109ProblemText(r.error));}
// Legacy settled sales are read-only history, not offline replay and never written back.
let v111LegacyStamp=null,v111LegacyRows=[];
async function v111LoadLegacyHistory(){if(!authProfile)return;const h=await sbClient.from('mpa_app_state').select('updated_at').eq('scope',cloudStateScope).maybeSingle();if(h.error)return;if(v111LegacyStamp!==h.data?.updated_at){const r=await sbClient.from('mpa_app_state').select('legacySales:payload->sales').eq('scope',cloudStateScope).maybeSingle();if(r.error)return;v111LegacyStamp=h.data?.updated_at||'';v111LegacyRows=r.data?.legacySales||[];}const queued=new Set((v110Legacy?.queue||[]).flatMap(o=>[String(o.saleId||''),String(o.sale?.id||''),String(o.id||'')]));const old=[...v111LegacyRows,...(v110Legacy?.state?.sales||v110Legacy?.sales||[])].filter(x=>x&&!x.pendingSync&&!x.pendingPayment&&!queued.has(String(x.supabaseId||x.id))&&!deletedSaleIds.includes(String(x.supabaseId||x.id))&&!deletedSaleIds.includes(String(x.id)));const map=new Map(sales.map(x=>[String(x.supabaseId||x.id),x]));for(const x of old)if(!map.has(String(x.supabaseId||x.id)))map.set(String(x.supabaseId||x.id),v108Copy(x));sales=newestSales([...map.values()]);}
const v111Refresh=refreshBusinessData;
let v114LegacyEmpty=false;
refreshBusinessData=async function(){const r=await v111Refresh();if(r.salesResult?.ok&&r.productResult?.ok)void v114RecordLegacySales();if(r.salesResult?.ok&&!v114LegacyEmpty){void v111LoadLegacyHistory().then(()=>{if(!v111LegacyRows.length&&!(v110Legacy?.state?.sales||v110Legacy?.sales||[]).length)v114LegacyEmpty=true;return saveOfflineSnapshot();}).then(()=>scheduleRender(),()=>{});}return r;};
// V114: deletion check over all IDs runs after the screen is updated, at most every 10 minutes.
let v114ReconcileAt=0,v114ReconcileJob=null;
function v114BackgroundReconcile(){if(v114ReconcileJob||Date.now()-v114ReconcileAt<600000)return;v114ReconcileAt=Date.now();v114ReconcileJob=v111ReconcileIds().then(()=>{scheduleRender();return saveOfflineSnapshot();}).catch(()=>{}).finally(()=>{v114ReconcileJob=null;});}

function v111ExpenseValid(amount,day){return Number.isFinite(amount)&&amount>0&&v109ValidBusinessDay(day);}
function v111ResetSessionCache(){v111StateBase={};window.v110LoadedUser='';v108Cursors={};v108StateAt='';cloudStateLoaded=false;v110Legacy=null;v111LegacyStamp=null;v111LegacyRows=[];v114LegacyEmpty=false;v114ReconcileAt=0;mpaLiveLastAt='';v111HistoryRequests.clear();mpaImageCache.clear();}
async function v111UpdateProductMetadata(p,before){if(!authProfile)return {ok:false};const row={name:p.name,category:p.category,buy_price:Number(p.buy),sell_price:Number(p.price),image_url:p.image||''};if(Object.hasOwn(p,'wholesalePrice')&&(v111Schema.wholesale!==false||p.wholesalePrice!=null))row.wholesale_price=v116WholesaleValue(p.wholesalePrice);if(v111Schema.products)row.updated_at=now().toISOString();let q=sbClient.from('products').update(row).eq('id',p.supabaseId||p.id).eq('active',true);if(v111Schema.products&&before.updatedAt)q=q.eq('updated_at',before.updatedAt);const r=await q.select('id,stock_qty').maybeSingle();if(r.error)return {ok:false,error:r.error};if(!r.data)return {ok:false,error:{code:'MPA_CONFLICT',message:'Bidhaa imebadilishwa au imefutwa; sawazisha kabla ya kuhariri.'}};p.qty=Math.max(0,Number(r.data.stock_qty));if(row.updated_at)p.updatedAt=row.updated_at;if(String(p.image||'')!==String(before.image||''))imageVersions[p.supabaseId||p.id]=Date.now();return {ok:true};}
async function v111ReconcileIds(){if(!authProfile)return;const uid=String(authProfile.id);const startSales=new Set(sales.map(x=>String(x.supabaseId||x.id))),startProducts=new Set(products.map(x=>String(x.supabaseId||x.id)));for(const table of ['sales','products']){const ids=new Set();let ok=true;for(let from=0;from<100000;from+=v111PageSize){const r=await sbClient.from(table).select('id').order('id',{ascending:true}).range(from,from+v111PageSize-1);if(r.error){ok=false;break;}for(const x of r.data||[])ids.add(String(x.id));if(!r.data||r.data.length<v111PageSize)break;if(from+v111PageSize>=100000)ok=false;}if(!ok||String(authProfile?.id)!==uid)continue;if(table==='sales')sales=sales.filter(s=>!s.supabaseSynced||!startSales.has(String(s.supabaseId||s.id))||ids.has(String(s.supabaseId||s.id)));else products=products.filter(p=>p.pendingSync||!startProducts.has(String(p.supabaseId||p.id))||ids.has(String(p.supabaseId||p.id)));}}

let v111StateBase={};
const v111SharedFields=['customers','branches','stores','activeBranch','storeName','fontSize'];
function v111CaptureStateBase(state){for(const k of v111SharedFields)v111StateBase[k]=JSON.stringify(state?state[k]:eval(k));}
function v111ProtectUnchangedState(payload,remote){for(const k of v111SharedFields){if(!Object.hasOwn(remote,k)||remote[k]===null)continue;const local=JSON.stringify(payload[k]),base=v111StateBase[k],cloud=JSON.stringify(remote[k]);if(base!==undefined&&local===base){payload[k]=v108Copy(remote[k]);eval(k+' = v108Copy(remote[k])');}else if(base!==undefined&&cloud!==base&&cloud!==local){const e=new Error('Taarifa za '+k+' zimebadilishwa kwenye kifaa kingine; sawazisha kabla ya kuhifadhi.');e.code='MPA_STATE_CONFLICT';throw e;}}}

async function v111RefreshDebts(){const r=await syncSalesFromSupabase({silent:true,fullHistory:true});if(r.ok){await v111LoadLegacyHistory();await saveOfflineSnapshot();renderSalesHistory();}else{const box=document.getElementById('salesList');if(box){const e=document.createElement('div');e.className='empty';e.textContent=translateText('Madeni hayajapakiwa. Jaribu tena.')+' '+String(r.error?.code||'');box.prepend(e);}toast('Madeni hayajapakiwa. '+v109ProblemText(r.error));}return r;}

// V127: products that exist online but never reached this device (cursor skew between phones) are fetched by one full read.
let v127ProductCheckDone=false;
function v127MissingProductIds(remoteRows,localProducts){const have=new Set(localProducts.map(p=>String(p.supabaseId||p.id)));return remoteRows.filter(r=>r&&r.active!==false&&!have.has(String(r.id))).map(r=>String(r.id));}
async function v127FillMissingProducts(){if(!authProfile||!sbClient||navigator.onLine===false)return {ok:false};const uid=String(authProfile.id),rows=[];for(let from=0;from<100000;from+=v111PageSize){const r=await sbClient.from('products').select('id,active').order('id',{ascending:true}).range(from,from+v111PageSize-1);if(r.error)return {ok:false,error:r.error};rows.push(...(r.data||[]));if(!r.data||r.data.length<v111PageSize)break;}if(String(authProfile?.id)!==uid)return {ok:false};const missing=v127MissingProductIds(rows,products);if(!missing.length)return {ok:true,missing:0};delete v108Cursors.products;const full=await syncProductsFromSupabase({silent:true});if(full?.ok){await saveOfflineSnapshot();scheduleRender();}return {ok:!!full?.ok,missing:missing.length};}
{const base=refreshBusinessData;refreshBusinessData=async function(){const r=await base();if(r?.productResult?.ok&&!v127ProductCheckDone){v127ProductCheckDone=true;void v127FillMissingProducts().then(x=>{if(!x?.ok)v127ProductCheckDone=false;},()=>{v127ProductCheckDone=false;});}return r;};}
{const base=v114BackgroundReconcile;v114BackgroundReconcile=function(){const due=!v114ReconcileJob&&Date.now()-v114ReconcileAt>=600000;base();if(due)void v127FillMissingProducts().catch(()=>{});};}
{const base=v111ResetSessionCache;v111ResetSessionCache=function(){base();v127ProductCheckDone=false;v127Plans=[];v127Loaded=false;v127LoadedAt=0;v127Signature='';};}

// V127: an Admin decision leaves the list at once; the confirmed online write follows in order and a refusal brings the request back.
let v127DecideQueue=Promise.resolve();
function v127Decide(id,approve){const key=String(id);if(v127Deciding.has(key))return;if(!isRealAdmin()){toast("Admin pekee.");return;}const r=stockRequests.find(x=>String(x.id)===key);if(!r||r.status!=="pending")return;if(!approve&&(r.productApplied||["applying","applied"].includes(r.v131?.stage))&&!confirm(translateText("Kufunga ombi hili hakutarudisha idadi ya bidhaa. Kagua idadi kwa sababu hatua ya awali inaweza kuwa iliingia. Unataka kukataa na kufunga ombi?")))return;v127Deciding.add(key);v131Problems.delete(key);closeModal("requestReviewModal");renderStockRequests();updateNotifDot();v127DecideQueue=v127DecideQueue.then(()=>decideStockRequest(id,approve)).catch(e=>({ok:false,error:e})).then(res=>{if(!res?.ok)v131Problems.set(key,v132ProblemText(res?.error||{message:"Uamuzi haujahifadhiwa; jaribu tena."}));v127Deciding.delete(key);renderStockRequests();updateNotifDot();return res;});}


// V127: fingerprint/face can be switched on and off per account on this device.
function v127BiometricLabel(){const el=document.getElementById("v127BioLabel");if(!el||!authProfile)return;const src=v122BiometricEnrollment(authProfile.id)?"Alama za vidole au sura: Imewashwa (gusa kuzima)":"Alama za vidole au sura: Imezimwa (gusa kuwasha)";el.dataset.runtimeSource=src;el.textContent=translateText(src);}
async function v127ToggleBiometric(){if(!authProfile){toast("Ingia kwa akaunti yako kwanza.");return {ok:false};}if(v122BiometricEnrollment(authProfile.id)){if(!confirm(translateText("Zima alama za vidole au sura kwa akaunti hii kwenye kifaa hiki?")))return {ok:false,cancelled:true};localStorage.removeItem(v122BiometricStorageKey(authProfile.id));toast("Alama za vidole au sura imezimwa ✓");v127BiometricLabel();return {ok:true,enabled:false};}const r=await enableBiometric();v127BiometricLabel();return r;}

// V127: layaway plans live in their own shared row, apart from the main shop state; no sale or stock change happens until release.
const V127_SCOPE="MICKY-MPA-LAYAWAY";
let v127Plans=[],v127Loaded=false,v127LoadedAt=0,v127LoadJob=null,v127LoadError="",v127Signature="";
function v127Paid(p){return (p?.payments||[]).reduce((a,x)=>a+Number(x.amount||0),0);}
function v127Remaining(p){return Math.max(0,Number(p?.total||0)-v127Paid(p));}
function v133Totals(plans){return plans.reduce((sum,p)=>({paid:sum.paid+v127Paid(p),remaining:sum.remaining+v127Remaining(p)}),{paid:0,remaining:0});}
function v133RenderSummary(){const box=document.getElementById("v133Summary");if(!box)return;const T=translateText;if(!v127Loaded){box.textContent=T(v127LoadError?"Mipango haijapakiwa.":"Inapakia...");return;}const totals=v133Totals(v127Plans);box.innerHTML=`<div class="muted" style="margin-bottom:8px">${T("Jumla za wateja wote")}</div><div class="summary3 v135-summary"><div class="sum"><small>${T("Jumla iliyolipwa")}</small><b data-total-paid>${money(totals.paid)}</b></div><div class="sum"><small>${T("Jumla iliyobaki")}</small><b data-total-remaining>${money(totals.remaining)}</b></div></div>${v127LoadError?`<div class="muted" style="margin-top:8px">${esc(T("Mipango haijapakiwa.")+" "+v127LoadError)}</div>`:""}`;}
function v127Percent(p){const t=Number(p?.total||0);return t>0?Math.min(100,Math.floor(v127Paid(p)/t*100)):0;}
function v127WholeAmount(v){return Number.isInteger(v)&&v>0;}
function v127ValidatePayment(plan,amount){if(!plan)return {ok:false,error:"Mpango huu haupo tena."};if(plan.status==="done")return {ok:false,error:"Mpango huu umekamilika; bidhaa imeshatolewa."};if(!v127WholeAmount(amount))return {ok:false,error:"Weka kiasi sahihi cha malipo."};const left=v127Remaining(plan);if(left<=0)return {ok:false,error:"Mteja amemaliza kulipa."};if(amount>left)return {ok:false,error:translateText("Kiasi kimezidi salio lililobaki:")+" "+money(left)};return {ok:true};}
function v127BuildPlan({customer,phone,product,qty,first,user,nowIso,day,id,saleId}){const name=String(customer||"").trim(),digits=String(phone||"").replace(/\D/g,"");if(!name)return {ok:false,error:"Weka jina la mteja."};if(digits.length<9)return {ok:false,error:"Weka namba sahihi ya simu ya mteja."};if(!product)return {ok:false,error:"Chagua bidhaa."};const unit=Number(product.price||0);if(!v127WholeAmount(qty))return {ok:false,error:"Weka idadi sahihi."};if(!(unit>0))return {ok:false,error:"Bidhaa hii haina bei ya kuuza."};const total=unit*qty;if(!v127WholeAmount(first))return {ok:false,error:"Weka kiasi alichoanzia."};if(first>total)return {ok:false,error:translateText("Kiasi alichoanzia kimezidi bei ya bidhaa:")+" "+money(total)};return {ok:true,plan:{id,saleId,customer:name,phone:digits,productId:String(product.supabaseId||product.id),product:product.name,qty,unitPrice:unit,total,payments:[{id:id+"-0",amount:first,day,at:nowIso,user}],createdAt:nowIso,user,status:"active"}};}
function v127BuildOrder(plan,p,user,nowIso,day){const qty=Number(plan.qty),total=Number(plan.total),price=total/qty,buy=Number(p.buy||0);const items=[{productId:p.id,product:p.name,qty,price,buy,lineTotal:total}];return {id:plan.saleId,supabaseId:plan.saleId,items,productId:p.id,product:p.name,qty,price,discount:0,additionalCharges:0,subtotal:total,total,profit:total-buy*qty,customer:plan.customer,customerPhone:plan.phone,priceMode:"retail",recordedAt:nowIso,businessDate:day,date:v109BusinessInstant(day),user,paid:true,note:"Malipo kidogokidogo",amountPaid:total,initialAmountPaid:total,creditSale:false,debt:0,payments:[],paymentMethod:"cash",pendingSync:false};}
function v127StartRelease(plan,user,nowMs){if(!plan)return {error:"Mpango huu haupo tena."};if(plan.status==="done")return {error:"Bidhaa ya mpango huu imeshatolewa."};if(v127Remaining(plan)>0)return {error:"Mteja bado hajamaliza kulipa."};if(plan.status==="releasing"&&plan.releasingBy!==user&&nowMs-Number(plan.releasingAt||0)<120000)return {error:"Mpango huu unakamilishwa kwenye kifaa kingine; subiri kidogo."};plan.status="releasing";plan.releasingBy=user;plan.releasingAt=nowMs;return {};}
async function v127Read(){const r=await sbClient.from("mpa_app_state").select("updated_at,payload").eq("scope",V127_SCOPE).maybeSingle();if(r.error)return {ok:false,error:r.error};const payload=r.data?.payload&&typeof r.data.payload==="object"?r.data.payload:{};const deletedIds=(Array.isArray(payload.deletedIds)?payload.deletedIds:[]).map(String);return {ok:true,exists:!!r.data,at:r.data?.updated_at||"",deletedIds,plans:(Array.isArray(payload.plans)?payload.plans:[]).filter(p=>p&&!deletedIds.includes(String(p.id)))};}
// Every change is applied to the freshest online copy and written only if nobody else wrote in between.
async function v127Mutate(change){if(!authProfile||!sbClient||navigator.onLine===false)return {ok:false,error:{code:"MPA_OFFLINE",message:"offline"}};for(let attempt=0;attempt<3;attempt++){const cur=await v127Read();if(!cur.ok)return cur;const state={plans:v108Copy(cur.plans),deletedIds:[...cur.deletedIds]};const res=change(state)||{};if(res.error)return {ok:false,rejected:true,error:{message:translateText(res.error)}};const row={scope:V127_SCOPE,payload:{plans:state.plans,deletedIds:state.deletedIds},updated_by:authProfile.id,updated_at:now().toISOString()};if(cur.exists){const w=await sbClient.from("mpa_app_state").update(row).eq("scope",V127_SCOPE).eq("updated_at",cur.at).select("updated_at").maybeSingle();if(w.error)return {ok:false,error:w.error};if(w.data){v127Plans=state.plans;v127Loaded=true;v127LoadedAt=Date.now();return {ok:true};}}else{const w=await sbClient.from("mpa_app_state").insert(row);if(!w.error){v127Plans=state.plans;v127Loaded=true;v127LoadedAt=Date.now();return {ok:true};}if(String(w.error.code)!=="23505")return {ok:false,error:w.error};}}return {ok:false,error:{code:"MPA_CONFLICT",message:"Taarifa zimebadilishwa kwenye kifaa kingine; jaribu tena."}};}
function v127Problem(r){return r?.rejected?String(r.error?.message||""):v109ProblemText(r?.error);}
function v127Load(force){if(!authProfile||!sbClient)return Promise.resolve({ok:false});if(v127LoadJob)return v127LoadJob;if(!force&&v127Loaded&&Date.now()-v127LoadedAt<20000)return Promise.resolve({ok:true});v127LoadJob=v127Read().then(r=>{v127LoadedAt=Date.now();if(r.ok){v127Plans=r.plans;v127Loaded=true;v127LoadError="";}else v127LoadError=v109ProblemText(r.error);v127Render(true);return r;},e=>{v127LoadedAt=Date.now();v127LoadError=v109ProblemText(e);v127Render(true);return {ok:false,error:e};}).finally(()=>{v127LoadJob=null;});return v127LoadJob;}
function v127Product(id){return products.find(p=>String(p.supabaseId||p.id)===String(id)||String(p.id)===String(id));}
// V128: the product is chosen from the same picture list used when recording a sale.
function v127FillProducts(){const box=document.getElementById("v128PickerList");if(!box)return;const q=(document.getElementById("v127ProductSearch")?.value||"").trim().toLowerCase();const list=products.filter(p=>!q||(String(p.name||"")+" "+String(p.category||"")).toLowerCase().includes(q)).slice(0,200);box.innerHTML=list.length?list.map(p=>`<div class="sale-picker-item"><img class="sale-picker-img" src="${esc(String(p.image||"icon.svg"))}" alt="" data-sale-image="${esc(String(p.image||"icon.svg"))}" onclick="openSaleImage(this.dataset.saleImage)"><div class="sale-picker-info"><b>${esc(p.name)}</b><div class="muted">${money(p.price)}${translateText(" • stock ")}${esc(String(p.qty))}</div></div><button type="button" class="btn blue small" aria-label="${esc(translateText("Chagua")+" "+p.name)}" data-product-id="${esc(String(p.supabaseId||p.id))}" onclick="v128Choose(this.dataset.productId)">＋</button></div>`).join(""):`<div class="empty">${translateText("Hakuna bidhaa inayopatikana.")}</div>`;v128RenderChosen();}
function v128RenderChosen(){const out=document.getElementById("v128Chosen"),btn=document.getElementById("v128PickerBtn");if(!out)return;const p=v127Product(document.getElementById("v127Product")?.value);if(document.getElementById("v127Product")&&!p)document.getElementById("v127Product").value="";out.innerHTML=p?`<div class="sale-picker-item" style="padding:6px 4px 12px"><img class="sale-picker-img" src="${esc(String(p.image||"icon.svg"))}" alt="" data-sale-image="${esc(String(p.image||"icon.svg"))}" onclick="openSaleImage(this.dataset.saleImage)"><div class="sale-picker-info"><b>${esc(p.name)}</b><div class="muted">${money(p.price)}${translateText(" • stock ")}${esc(String(p.qty))}</div></div><span></span></div>`:"";if(btn)btn.textContent=translateText(p?"Badilisha bidhaa":"Chagua bidhaa");v127Preview();}
function v128TogglePicker(){const box=document.getElementById("v128Picker");if(!box)return;box.classList.toggle("hidden");if(!box.classList.contains("hidden")){v127FillProducts();document.getElementById("v127ProductSearch")?.focus();}}
function v128Choose(id){const el=document.getElementById("v127Product");if(!el||!v127Product(id))return;el.value=String(id);document.getElementById("v128Picker")?.classList.add("hidden");v128RenderChosen();}
async function v128PickContact(){if(!(navigator.contacts&&typeof navigator.contacts.select==="function")){const k=mpaDeviceKind();toast(k==="ios"?"iPhone: Settings → Apps → Safari → Advanced → Feature Flags → washa “Contact Picker API”, kisha jaribu tena.":k==="android"?"Fungua mfumo kwa Google Chrome ili kuchagua contacts.":"Kompyuta haina contacts za simu. Andika jina na namba.");return {ok:false};}let c;try{[c]=await navigator.contacts.select(["name","tel"],{multiple:false});}catch(e){if(e?.name!=="AbortError")toast("Contacts hazikufunguka.");return {ok:false};}if(!c)return {ok:false};const name=String(c.name?.[0]||"").trim(),phone=String(c.tel?.[0]||"").replace(/[^\d+]/g,"");if(!phone){toast("Contact hii haina namba ya simu.");return {ok:false};}document.getElementById("v127Phone").value=phone;const n=document.getElementById("v127Name");if(name&&n&&!n.value.trim())n.value=name;return {ok:true};}
// V128: reminder with the whole payment trail; plain words, no emoji, sent through the same four routes as a debt reminder.
function v128ReminderText(p,shop,shopPhone){const pays=p.payments||[],paid=v127Paid(p),left=v127Remaining(p),pct=v127Percent(p),line=(x,i)=>(i+1)+". "+niceDate(x.at)+" - "+money(x.amount),shown=pays.length>10?pays.slice(-10):pays,skipped=pays.length-shown.length;const rows=shown.map((x,i)=>line(x,i+skipped));if(skipped)rows.unshift("Malipo "+skipped+" ya mwanzo - "+money(pays.slice(0,skipped).reduce((a,x)=>a+Number(x.amount||0),0)));const cheer=left>0?"Hongera kwa hatua uliyofikia. Kila kiasi unacholeta kinakusogeza karibu na bidhaa yako; endelea hivyo hivyo, na ukimaliza tutakukabidhi bidhaa yako mara moja.":"Hongera, umemaliza kulipia bidhaa yako. Karibu uichukue.";return ["Habari "+p.customer+",","",shop+" - "+shopPhone+" tunakukumbusha kuhusu bidhaa uliyoweka kwetu kwa malipo ya kidogokidogo.","","Bidhaa: "+p.product+" x "+p.qty,"Bei yote: "+money(p.total),"Ulianza kulipa: "+niceDate(pays[0]?.at||p.createdAt),"","Malipo yako:",...rows,"","Jumla uliyolipa: "+money(paid)+" (asilimia "+pct+")","Kilichobaki: "+money(left),"",cheer,"","Asante kwa kutuamini. Karibu sana."].join("\n");}
function v128Remind(id){const p=v127Plans.find(x=>String(x.id)===String(id));if(!p)return;const T=translateText;v94modal(`<div class="modalhead"><h2>${T("Mkumbushe mteja")}</h2><button class="close" onclick="v94closeModal()">×</button></div><div class="field"><label for="v94RemPhone">${T("Namba ya simu ya mteja")}</label><input id="v94RemPhone" inputmode="tel" value="${esc(p.phone)}" placeholder="07xx xxx xxx"></div><div class="field"><label for="v94RemText">${T("Ujumbe")}</label><textarea id="v94RemText" rows="12" maxlength="1600" style="font-size:13px">${esc(v128ReminderText(p,MPA_SMS_SHOP,MPA_SHOP_PHONE))}</textarea></div><div class="two"><button class="btn" style="background:#25D366;color:#fff;padding:14px" onclick="v94sendRem('wa')">WhatsApp</button><button class="btn blue" style="padding:14px" onclick="v94sendRem('sms')">SMS ${T("kawaida")}</button></div><div class="two" style="margin-top:8px"><button id="v96RemBtn" class="btn" style="background:#111;color:#f5c400;padding:14px" onclick="v96remDarsms('darsms')">DarSMS</button><button id="v104RemSwala" class="btn" style="background:#0b6b3a;color:#fff;padding:14px" onclick="v96remDarsms('swala')">SwalaSMS</button></div>`);}
function v127FormQty(){const raw=String(document.getElementById("v127Qty")?.value||"").trim();return raw===""?1:Number(raw);}
function v127Preview(){const out=document.getElementById("v127Total");if(!out)return;const p=v127Product(document.getElementById("v127Product")?.value),qty=v127FormQty();out.textContent=p&&v127WholeAmount(qty)?money(Number(p.price||0)*qty):"—";}
async function v127AddPlan(){return runOnce("v127-add",async()=>{if(!can("sell")){toast("Huna ruhusa ya kuuza.");return {ok:false};}const nowIso=now().toISOString();const built=v127BuildPlan({customer:document.getElementById("v127Name").value,phone:normalizePhone(document.getElementById("v127Phone").value),product:v127Product(document.getElementById("v127Product").value),qty:v127FormQty(),first:parseMoney(document.getElementById("v127First").value),user:currentUser(),nowIso,day:dateKey(now()),id:crypto.randomUUID(),saleId:crypto.randomUUID()});if(!built.ok){toast(built.error);return built;}toast("Inahifadhi…");const r=await v127Mutate(s=>{s.plans.unshift(built.plan);});if(!r.ok){toast(translateText("Mpango haujahifadhiwa.")+" "+v127Problem(r));return r;}for(const id of ["v127Name","v127Phone","v127ProductSearch","v127Qty","v127First"])document.getElementById(id).value="";document.getElementById("v127Product").value="";v127FillProducts();v127Render(true);toast("Mpango umehifadhiwa ✓");return {ok:true};});}
async function v127Pay(id){return runOnce("v127-pay-"+id,async()=>{if(!can("sell")){toast("Huna ruhusa ya kuuza.");return {ok:false};}const input=document.querySelector(`[data-plan-id="${CSS.escape(String(id))}"] input`),amount=parseMoney(input?.value);const local=v127ValidatePayment(v127Plans.find(p=>String(p.id)===String(id)),amount);if(!local.ok){toast(local.error);return local;}const nowIso=now().toISOString(),pay={id:crypto.randomUUID(),amount,day:dateKey(now()),at:nowIso,user:currentUser()};toast("Inahifadhi…");const r=await v127Mutate(s=>{const p=s.plans.find(x=>String(x.id)===String(id)),v=v127ValidatePayment(p,amount);if(!v.ok)return {error:v.error};p.payments.push(pay);});if(!r.ok){toast(translateText("Malipo hayajahifadhiwa.")+" "+v127Problem(r));v127Render(true);return r;}v127Render(true);toast("Malipo yamepokelewa ✓");return {ok:true};});}
async function v127Complete(id){return runOnce("v127-done-"+id,async()=>{if(!can("sell")){toast("Huna ruhusa ya kuuza.");return {ok:false};}const user=currentUser();toast("Inahifadhi…");const lock=await v127Mutate(s=>v127StartRelease(s.plans.find(x=>String(x.id)===String(id)),user,Date.now()));if(!lock.ok){toast(v127Problem(lock));v127Render(true);return lock;}const plan=v127Plans.find(x=>String(x.id)===String(id));const unlock=()=>v127Mutate(s=>{const q=s.plans.find(x=>String(x.id)===String(id));if(q&&q.status==="releasing"){q.status="active";delete q.releasingBy;delete q.releasingAt;}});
 const ex=await sbClient.from("sales").select("id").eq("id",plan.saleId).maybeSingle();if(ex.error){await unlock();toast(v109ProblemText(ex.error));v127Render(true);return {ok:false};}
 if(!ex.data){const p=v127Product(plan.productId);const stop=async msg=>{await unlock();toast(msg);v127Render(true);return {ok:false};};if(!p)return stop("Bidhaa hii haipo tena kwenye mfumo.");if(Number(p.qty||0)<Number(plan.qty))return stop(translateText("Stock haitoshi kutoa bidhaa hii. Ipo:")+" "+Number(p.qty||0));
  const order=v127BuildOrder(plan,p,user,now().toISOString(),dateKey(now())),before=p.qty;p.qty=Math.max(0,Number(p.qty||0)-Number(plan.qty));let r;try{r=await syncSaleToSupabase(order);}catch(e){r={ok:false,error:e};}
  if(!r.ok){p.qty=before;await unlock();v127Render(true);v129SaleProblem(r.error,"v127List");return {ok:false};}
  movements.unshift({id:crypto.randomUUID(),productId:p.id,type:"sale",qty:Number(plan.qty),user,note:"Mauzo • Malipo kidogokidogo",date:order.date});sales=newestSales([order,...sales.filter(x=>String(x.supabaseId||x.id)!==String(order.id))]);notify("Mauzo yamelipwa",plan.customer+" • "+money(plan.total),"sales",order.id);void saveAll({renderNow:false});}
 const done=await v127Mutate(s=>{const q=s.plans.find(x=>String(x.id)===String(id));if(q){q.status="done";q.doneAt=now().toISOString();delete q.releasingBy;delete q.releasingAt;}});
 if(!done.ok){toast("Mauzo yameingia ✓ ila mpango haujawekwa alama ya kukamilika. Gusa tena; mauzo hayatarudiwa.");v127Render(true);scheduleRender();return {ok:false,saleSaved:true};}
 v127Render(true);scheduleRender();toast("Mauzo yameingia na bidhaa imetolewa ✓");return {ok:true};});}
async function v127Delete(id){return runOnce("v127-del-"+id,async()=>{if(!isRealAdmin()){toast("Admin pekee.");return {ok:false};}const p=v127Plans.find(x=>String(x.id)===String(id));if(!p)return {ok:false};if(!confirm(translateText("Futa mpango wa malipo wa")+" "+p.customer+"?\n\n"+p.product+" • "+translateText("Amelipa")+" "+money(v127Paid(p))+" / "+money(p.total)+"\n"+translateText("Hautarudishwa. Mauzo na stock havibadiliki.")))return {ok:false,cancelled:true};const r=await v127Mutate(s=>{const q=s.plans.find(x=>String(x.id)===String(id));if(q&&q.status==="releasing"&&Date.now()-Number(q.releasingAt||0)<120000)return {error:"Mpango huu unakamilishwa sasa hivi; subiri kidogo."};s.plans=s.plans.filter(x=>String(x.id)!==String(id));s.deletedIds=[...new Set([...s.deletedIds,String(id)])];});if(!r.ok){toast(translateText("Mpango haujafutwa.")+" "+v127Problem(r));return r;}v127Render(true);toast("Mpango umefutwa ✓");return {ok:true};});}
function v127PlanHtml(p,admin){const T=translateText,paid=v127Paid(p),left=v127Remaining(p),pct=v127Percent(p),done=p.status==="done",id=esc(String(p.id));
 const history=(p.payments||[]).slice().reverse().map(x=>`<div class="row" style="padding:5px 0"><span>${esc(niceDate(x.at))} ${esc(timeNow(x.at))}${x.user?" • "+esc(x.user):""}</span><b>${money(x.amount)}</b></div>`).join("");
 let action;if(done)action=`<div class="muted">${T("Bidhaa imetolewa na mauzo yameingia ✓")} ${esc(niceDate(p.doneAt))}</div>`;else if(left>0)action=`<div class="two"><div class="field" style="margin:0"><input data-money="1" type="text" inputmode="numeric" aria-label="${esc(T("Kiasi cha malipo"))}" placeholder="${esc(T("Kiasi alicholeta"))}"></div><button class="btn blue" type="button" onclick="v127Pay('${id}')">${T("Pokea malipo")}</button></div>`;else action=`<button class="btn green" type="button" style="width:100%;padding:14px" onclick="v127Complete('${id}')">${T("Ingiza mauzo ya leo na toa bidhaa")}</button>`;
 return `<div class="card" data-plan-id="${id}"><div class="row"><b>${esc(p.customer)}</b><span class="muted">${esc(p.phone)}</span></div><div style="margin-top:4px">${esc(p.product)} × ${esc(String(p.qty))} • <b>${money(p.total)}</b></div><div role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" style="height:12px;background:#e8ebf0;border-radius:9px;overflow:hidden;margin:10px 0 6px"><div style="height:100%;width:${pct}%;background:${left<=0?"#17a34a":"var(--blue)"}"></div></div><div class="row"><b data-pct>${pct}% ${T("amelipa")}</b><span>${T("Bado")}: <b>${money(left)}</b></span></div><div class="muted" style="margin:4px 0 8px">${T("Amelipa")}: ${money(paid)} / ${money(p.total)}</div><details style="margin-bottom:10px"><summary>${T("Historia ya malipo")} (${(p.payments||[]).length})</summary>${history}</details>${action}<div style="display:flex;justify-content:${done?"flex-end":"space-between"};gap:8px;margin-top:10px">${done?"":`<button class="btn small" type="button" onclick="v128Remind('${id}')">${T("Mkumbushe")}</button>`}${admin?`<button class="btn small red" type="button" onclick="v127Delete('${id}')">${T("Futa")}</button>`:""}</div></div>`;}
function v127Render(force){const box=document.getElementById("v127List");if(!box||!document.getElementById("layaway")?.classList.contains("active"))return;const admin=isRealAdmin(),sig=JSON.stringify([v127Plans,admin,language,v127LoadError,v127Loaded]);if(!force&&sig===v127Signature)return;if(sig===v127Signature&&box.querySelector("input")&&[...box.querySelectorAll("input")].some(i=>i.value))return;v127Signature=sig;const T=translateText;v128RenderChosen();v133RenderSummary();
 if(!v127Loaded){box.innerHTML=`<div class="card"><div class="empty">${esc(v127LoadError?T("Mipango haijapakiwa.")+" "+v127LoadError:T("Inapakia..."))}</div></div>`;return;}
 const open=v127Plans.filter(p=>p.status!=="done"),done=v127Plans.filter(p=>p.status==="done");
 box.innerHTML=(v127LoadError?`<div class="card"><div class="empty">${esc(T("Mipango haijapakiwa.")+" "+v127LoadError)}</div></div>`:"")+`<div class="sectiontitle">${T("Wanaoendelea kulipa")} (${open.length})</div>`+(open.length?open.map(p=>v127PlanHtml(p,admin)).join(""):`<div class="card"><div class="empty">${T("Hakuna mpango wa malipo bado.")}</div></div>`)+(done.length?`<div class="sectiontitle">${T("Waliomaliza")} (${done.length})</div>`+done.map(p=>v127PlanHtml(p,admin)).join(""):"");setupMoneyInputs(box);}
{const base=showPage;showPage=function(id,btn){if(id==="layaway"&&!can("sell")){toast("Huna ruhusa ya kufungua sehemu hii. Admin anaweza kukupa ruhusa.");return;}base(id,btn);if(id==="layaway"){v127FillProducts();v127Render(true);void v127Load(true);}};}
{const base=render;render=function(){base();v127BiometricLabel();if(document.getElementById("layaway")?.classList.contains("active")){if(!v127Loaded||Date.now()-v127LoadedAt>=20000)void v127Load(false);v127Render(false);}};}
// V131: decisions use the current shared row, never a detached request object that a live refresh replaced.
const v131Problems=new Map(),v131Owned=new Map();
function v131Error(message,code='MPA_REQUEST'){return {ok:false,error:{code,message:translateText(message)}};}
async function v131RequestWrite(id,change){
 for(let attempt=0;attempt<3;attempt++){
  const read=await sbClient.from('mpa_app_state').select('payload,updated_at').eq('scope',cloudStateScope).maybeSingle();
  if(read.error)return {ok:false,error:read.error};if(!read.data)return v131Error('Ombi halipo kwenye huduma; sasisha orodha.');
  const payload=v108Copy(read.data.payload||{}),list=Array.isArray(payload.stockRequests)?payload.stockRequests:[],r=list.find(x=>String(x.id)===String(id));
  if(!r)return v131Error('Ombi halipo kwenye huduma; sasisha orodha.');
  const verdict=change(r,payload);if(verdict?.ok===false)return verdict;
  if(verdict?.already){stockRequests=list;return {ok:true,request:r,already:true};}
  const stamp=new Date(Math.max(Date.now(),(Date.parse(read.data.updated_at||'')||0)+1)).toISOString();
  let q=sbClient.from('mpa_app_state').update({payload,updated_by:authProfile.id,updated_at:stamp}).eq('scope',cloudStateScope);
  q=read.data.updated_at==null?q.is('updated_at',null):q.eq('updated_at',read.data.updated_at);
  const w=await q.select('updated_at').maybeSingle();if(w.error){
   if(v132Transport(w.error)){const check=await sbClient.from('mpa_app_state').select('payload,updated_at').eq('scope',cloudStateScope).maybeSingle();const confirmed=check.data?.payload?.stockRequests?.find(x=>String(x.id)===String(id));if(!check.error&&confirmed&&JSON.stringify(confirmed)===JSON.stringify(r)){stockRequests=check.data.payload.stockRequests;if(Array.isArray(check.data.payload.movements))movements=v108MergeRows(check.data.payload.movements,movements);return {ok:true,request:confirmed};}}
   return {ok:false,error:w.error};}if(!w.data)continue;
  stockRequests=list;if(Array.isArray(payload.movements))movements=v108MergeRows(payload.movements,movements);return {ok:true,request:r};
 }
 return v131Error('Maombi yamebadilishwa kwenye kifaa kingine; sasisha kisha jaribu tena.','MPA_CONFLICT');
}
async function v131ProductRead(r){return sbClient.from('products').select('id,name,category,buy_price,sell_price,stock_qty,min_stock,created_at,image_url,active'+(v111Schema.wholesale!==false?',wholesale_price':'')+(v111Schema.products?',updated_at':'')).eq('id',r.productId).maybeSingle();}
function v131ApplyLocalProduct(row){const p=products.find(x=>String(x.id)===String(row.id)||String(x.supabaseId)===String(row.id));const next=applyRemoteProduct(row);if(p)Object.assign(p,next);else products.unshift(next);renderProducts();}
// V132: lost write responses are checked; only an exact write stamp or a durable applied marker permits stock recovery.
function v132Transport(e){return ['MPA_TIMEOUT','MPA_OFFLINE'].includes(e?.code)||[502,503,504].includes(Number(e?.status))||/load failed|networkerror|failed to fetch|network request failed|aborted/i.test(String(e?.message||e||''));}
function v132SameStamp(a,b){if(!a||!b||!Number.isFinite(Date.parse(a))||Date.parse(a)!==Date.parse(b))return false;const fraction=x=>(String(x).match(/\.(\d+)/)?.[1]||'').padEnd(6,'0').slice(0,6);return fraction(a)===fraction(b);}
function v132WriteStamp(){return now().toISOString().replace('Z',String(parseInt(crypto.randomUUID().slice(-3),16)%1000).padStart(3,'0')+'Z');}
async function v132Recover(id){
 const read=await sbClient.from('mpa_app_state').select('payload,updated_at').eq('scope',cloudStateScope).maybeSingle();
 if(read.error)return {ok:false,error:read.error};
 const r=read.data?.payload?.stockRequests?.find(x=>String(x.id)===String(id));
 if(!r)return v131Error('Ombi halipo kwenye huduma; sasisha orodha.');
 if(r.status!=='pending'){stockRequests=read.data.payload.stockRequests;return {ok:true,already:true};}
 if(r.productApplied||r.v131?.stage==='applied')return {ok:true,applied:true};
 if(r.v131?.stage!=='applying'&&r.type!=='create')return {ok:true};
 const pr=await v131ProductRead(r);if(pr.error)return {ok:false,error:pr.error};
 const remote=pr.data;
 // A create has a fixed ID, inserted not upserted. Existing matching identity must never be inserted a second time.
 const created=r.type==='create'&&remote&&String(remote.id)===String(r.productId)&&String(remote.name)===String(r.changes?.name)&&Number(remote.buy_price)===Number(r.changes?.buy)&&Number(remote.sell_price)===Number(r.changes?.price);
 const stamped=remote&&v132SameStamp(r.v131?.stamp,remote.updated_at);
 return {ok:true,applied:!!(created||stamped)};
}
function v132ProblemText(e){if(['MPA_REQUEST','MPA_CONFLICT'].includes(e?.code))return String(e.message||'');return v132Transport(e)?translateText('Mawasiliano na huduma hayajakamilika. Uamuzi bado haujathibitishwa; jaribu tena mtandao ukiwa sawa. Mfumo hautarudia idadi ambayo haijathibitishwa.') :v109ProblemText(e);}
async function v132DecisionOnce(id,approve){return runOnce('stock-request-'+id,async()=>{
 if(!sbClient||!authProfile||!isRealAdmin())return v131Error('Admin pekee.');
 const key=String(id),token=v131Owned.get(key)||crypto.randomUUID();
 const recovery=approve?await v132Recover(id):{ok:true};if(!recovery.ok||recovery.already)return recovery;
 const claim=await v131RequestWrite(id,r=>{
  if(r.status!=='pending')return {already:true};
  if(r.v131?.stage==='applying'&&r.v131.token!==token&&Date.now()-Number(r.v131.at||0)<45000)return v131Error('Ombi hili linashughulikiwa kwenye kifaa kingine; subiri kisha sasisha.');
  if(!approve&&(r.productApplied||r.v131?.stage==='applied'||r.v131?.stage==='applying'))r.stockUnverified=true;
  if(approve&&recovery.applied){r.productApplied=true;if(r.v131)r.v131.stage='applied';}
  if(approve&&r.v131?.stage==='applying'&&!r.productApplied)return v131Error('Hatua ya bidhaa haijathibitishwa. Usirudie kuongeza idadi. Kagua bidhaa, kisha gusa Kataa kufunga ombi bila kubadilisha idadi; rekebisha idadi mwenyewe ikihitajika.');
  if(r.v131?.stage==='claimed'&&r.v131.token!==token&&Date.now()-Number(r.v131.at||0)<120000)return v131Error('Ombi hili linashughulikiwa kwenye kifaa kingine; subiri kisha sasisha.');
  r.v131={...(r.v131||{}),token,at:Date.now(),stage:approve&&(r.productApplied||r.v131?.stage==='applied')?'applied':'claimed'};r.updatedAt=now().toISOString();
 });
 if(!claim.ok||claim.already)return claim;v131Owned.set(key,token);let r=claim.request;
 const mutate=change=>v131RequestWrite(id,(x,payload)=>{if(x.status!=='pending')return {already:true};if(x.v131?.token!==token)return v131Error('Ombi limebadilishwa kwenye kifaa kingine; sasisha.');return change(x,payload);});
 const fail=async res=>{const release=await mutate(x=>{if(x.v131?.stage==='claimed')delete x.v131;x.updatedAt=now().toISOString();});return release.ok?res:release;};
 if(approve&&!r.productApplied&&r.v131.stage!=='applied'){
  const pr=await v131ProductRead(r);if(pr.error)return fail({ok:false,error:pr.error});const remote=pr.data;
  if(r.type!=='create'&&(!remote||remote.active===false))return fail(v131Error('Bidhaa haijapatikana.'));
  if(r.type==='create'&&remote)return fail(v131Error('Bidhaa yenye alama ya ombi hili tayari ipo. Kagua bidhaa kabla ya kurudia.'));
  const changes=r.changes||{};if(r.type==='create'||r.type==='edit'){
   const priceCheck=v116ValidateProductPrices({...remote,buy:remote?.buy_price,price:remote?.sell_price,wholesalePrice:remote?.wholesale_price,...changes});
   if(!priceCheck.ok)return fail(v131Error(priceCheck.error));
  }
  let row;
  if(r.type==='create')row=await supabaseProductRow({...changes,id:r.productId,supabaseId:r.productId});
  else if(r.type==='add'||r.type==='remove'){
   const qty=Number(r.qty),base=Number(remote.stock_qty||0);if(!Number.isFinite(qty)||qty<=0)return fail(v131Error('Weka idadi sahihi.'));
   if(r.type==='remove'&&qty>base)return fail(v131Error('Stock haitoshi kwa sasa.'));
   row={stock_qty:Math.max(0,base+(r.type==='add'?qty:-qty)),...(v111Schema.products?{updated_at:now().toISOString()}: {})};
  }else if(r.type==='edit'){
   row={};const fields={name:'name',category:'category',buy:'buy_price',price:'sell_price',wholesalePrice:'wholesale_price',image:'image_url'};
   for(const [k,col] of Object.entries(fields))if(Object.hasOwn(changes,k)){
    if(Object.hasOwn(r.before||{},k)&&String(remote[col]??'')!==String(r.before[k]??''))return fail(v131Error('Bidhaa imehaririwa tangu ombi litumwe; sasisha kabla ya kuthibitisha.','MPA_CONFLICT'));
    row[col]=k==='buy'||k==='price'?Number(changes[k]):k==='wholesalePrice'?v116WholesaleValue(changes[k]):changes[k];
   }
   if(v111Schema.products)row.updated_at=now().toISOString();
  }else return fail(v131Error('Aina ya ombi haijatambuliwa.'));
  if(v111Schema.products)row.updated_at=v132WriteStamp();
  const started=await mutate(x=>{x.v131.stage='applying';x.v131.stamp=row.updated_at||null;x.v131.base=remote?.stock_qty??null;x.v131.target=row.stock_qty??remote?.stock_qty??null;x.updatedAt=now().toISOString();});if(!started.ok||started.already)return started;
  let q;if(r.type==='create')q=sbClient.from('products').insert(row);else{
   q=sbClient.from('products').update(row).eq('id',remote.id).eq('active',true);
   q=remote.stock_qty==null?q.is('stock_qty',null):q.eq('stock_qty',remote.stock_qty);
   if(v111Schema.products)q=remote.updated_at==null?q.is('updated_at',null):q.eq('updated_at',remote.updated_at);
  }
  const w=await q.select('id').maybeSingle();
  if(w.error||!w.data){
   // Explicit service rejection or zero affected rows cannot have applied the product. Unknown transport results remain blocked.
   if(!w.error||(!v108ConnectionFailure(w.error)&&w.error.code))await mutate(x=>{x.v131.stage='claimed';x.updatedAt=now().toISOString();});
   return fail(w.error?{ok:false,error:w.error}:v131Error('Idadi au taarifa za bidhaa zimebadilika wakati wa kuthibitisha; sasisha kisha jaribu tena.','MPA_CONFLICT'));
  }
  const applied=await mutate(x=>{x.productApplied=true;x.v131.stage='applied';x.updatedAt=now().toISOString();});if(!applied.ok||applied.already)return applied;r=applied.request;
 }
 const done=await mutate((x,payload)=>{if(approve&&['create','add','remove'].includes(x.type)){const mid='request-'+key;payload.movements=Array.isArray(payload.movements)?payload.movements:[];if(!payload.movements.some(m=>m.id===mid))payload.movements.unshift({id:mid,productId:x.productId,type:x.type==='create'?'add':x.type,qty:x.type==='create'?Number(x.changes?.qty||0):Number(x.qty||0),user:x.user,note:x.note||'Stock imethibitishwa',date:now().toISOString()});}x.status=approve?'approved':'rejected';x.decidedBy=currentUser();x.updatedAt=now().toISOString();delete x.v131;if(x.type==='create'&&x.changes?.image)x.changes={...x.changes,image:''};});
 if(!done.ok)return done;
 if(approve){const fresh=await v131ProductRead(r);if(fresh.data)v131ApplyLocalProduct(fresh.data);}
 toast(approve?'Mabadiliko yamethibitishwa ✓':r.stockUnverified?'Ombi limefungwa. Idadi haijabadilishwa na kukataa; kagua bidhaa kwa sababu hatua ya awali inaweza kuwa iliingia.':'Ombi limekataliwa');scheduleRender();return {ok:true};
});}

// Retry the decision, never blindly repeat the product write. Clear permission/schema errors are not retried.
async function v131Decision(id,approve,options={}){
 let result;
 for(let n=0;n<3;n++){
  try{result=await v132DecisionOnce(id,approve);}catch(e){result={ok:false,error:e};}
  if(result?.ok||!v132Transport(result?.error))break;
  if(n<2)await new Promise(resolve=>setTimeout(resolve,options.wait??1000*(n+1)));
 }
 return result;
}

// V134: monthly product-line history. Search never triggers network reads.
function v134MonthBounds(month){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month||''))throw new Error('Chagua mwezi sahihi.');const [y,m]=month.split('-').map(Number),next=m===12?(y+1)+'-01':y+'-'+String(m+1).padStart(2,'0');return {start:new Date(month+'-01T00:00:00+03:00').toISOString(),end:new Date(next+'-01T00:00:00+03:00').toISOString()};}
function v134Rows(orders,catalog,month,q='',group=''){
 const query=String(q).trim().toLocaleLowerCase(),byId=new Map(catalog.map(p=>[String(p.supabaseId||p.id),p]));const out=[];
 for(const s of orders){if(s.extra||s.pendingSync||dateKey(s.date).slice(0,7)!==month)continue;
  const lines=Array.isArray(s.items)&&s.items.length?s.items:(s.product?[s]:[]);
  for(const i of lines){const p=byId.get(String(i.productId)),category=i.category||p?.category||'',name=i.product||p?.name||'Bidhaa';if(group&&category!==group)continue;if(query&&!String(name+' '+category).toLocaleLowerCase().includes(query))continue;
   out.push({sale:s,product:name,category,categoryHistorical:!!i.category,qty:Number(i.qty||0),price:Number(i.price||0),lineTotal:Number(i.lineTotal??Number(i.price||0)*Number(i.qty||0))});
  }
 }
 return out.sort((a,b)=>saleRecordedAt(b.sale)-saleRecordedAt(a.sale)||String(b.sale.id).localeCompare(String(a.sale.id)));
}
let v134State={month:'',group:'',loading:false,ready:false,error:'',job:0};
function v134Allowed(){return canOpenAnalytics('analyticsProducts');}
function v134Render(){
 const page=document.getElementById('soldProducts');if(!page?.classList.contains('active'))return;
 const list=document.getElementById('v134List'),groups=document.getElementById('v134Groups'),status=document.getElementById('v134Status');if(!v134Allowed()){list.textContent='';groups.textContent='';status.textContent='';return;}
 const t=translateText;status.textContent=v134State.loading?t('Inapakia mauzo ya mwezi…'):v134State.error?v134State.error:'';
 if(!v134State.ready||v134State.loading||v134State.error){list.textContent='';groups.textContent='';return;}
 const month=document.getElementById('v134Month').value,q=document.getElementById('v134Search').value;
 const all=v134Rows(sales,products,month),categories=[...new Set([...products.map(p=>p.category),...all.map(r=>r.category)].filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 groups.replaceChildren();for(const category of ['',...categories]){const b=document.createElement('button');b.type='button';b.className='btn'+(v134State.group===category?' blue':'');b.textContent=category||t('Makundi yote');b.setAttribute('aria-pressed',String(v134State.group===category));b.onclick=()=>{v134State.group=category;v134Render();};groups.append(b);}
 const rows=v134Rows(sales,products,month,q,v134State.group);
 list.innerHTML=rows.length?rows.map(r=>{const s=r.sale,day=new Date(s.date).toLocaleDateString(language==='en'?'en-GB':'sw-TZ',{weekday:'long',timeZone:MPA_TIMEZONE});return `<article class="v134-sale"><h3>${esc(r.product)}</h3><div class="muted">${esc(r.category||t('Kundi halijarekodiwa'))}${r.category&&!r.categoryHistorical?' • '+t('Kundi la sasa la bidhaa'):''}</div><dl><div><dt>${t('Tarehe ya mauzo')}</dt><dd>${niceDate(s.date)} • ${esc(day)}</dd></div><div><dt>${t('Ilirekodiwa')}</dt><dd>${niceDate(s.recordedAt||s.date)} • ${timeNow(s.recordedAt||s.date)}</dd></div><div><dt>${t('Idadi')}</dt><dd>${r.qty}</dd></div><div><dt>${t('Bei ya kila bidhaa')}</dt><dd>${money(r.price)} • ${t(s.priceMode==='wholesale'?'Jumla':'Rejareja')}</dd></div><div><dt>${t('Thamani ya bidhaa zilizouzwa')}</dt><dd>${money(r.lineTotal)}</dd></div><div><dt>${t('Punguzo la oda')}</dt><dd>${money(s.discount||0)}</dd></div><div><dt>${t('Thamani ya oda')}</dt><dd>${money(s.total)}</dd></div><div><dt>${t('Mteja')}</dt><dd>${esc(s.customer||'—')}${s.customerPhone?' • '+esc(s.customerPhone):''}</dd></div><div><dt>${t('Muuzaji')}</dt><dd>${esc(s.user||'—')}</dd></div><div><dt>${t('Hali ya malipo')}</dt><dd>${t(saleDebtBalance(s)>0?'Deni lililobaki':'Imelipwa')}${saleDebtBalance(s)>0?' • '+money(saleDebtBalance(s)):''}</dd></div><div><dt>${t('Order #')}</dt><dd>${esc(String(s.id))}</dd></div></dl>${s.note?'<p>'+esc(s.note)+'</p>':''}</article>`;}).join(''):`<div class="empty">${t('Hakuna bidhaa zilizouzwa zinazolingana na utafutaji huu kwa mwezi huu.')}</div>`;
}
async function v134LoadMonth(){
 if(!v134Allowed())return {ok:false};const el=document.getElementById('v134Month');if(!el.value)el.value=monthKey();const month=el.value,uid=String(authProfile.id),job=++v134State.job;v134State.month=month;v134State.loading=true;v134State.ready=false;v134State.error='';v134Render();
 try{v134MonthBounds(month);const r=await syncSalesFromSupabase({silent:true,businessMonth:month});if(String(authProfile?.id)!==uid||job!==v134State.job||!v134Allowed())return {ok:false};if(!r.ok)throw r.error||new Error('Huduma haijarudisha mauzo.');await v111LoadLegacyHistory();v134State.ready=true;return r;
 }catch(e){if(job===v134State.job)v134State.error=translateText('Mauzo ya mwezi hayajapakiwa.')+' '+v109ProblemText(e);return {ok:false,error:e};}
 finally{if(job===v134State.job){v134State.loading=false;v134Render();}}
}
if(typeof showPage==='function'){const base=showPage;showPage=function(id,btn){if(id==='soldProducts'&&!v134Allowed()){toast('Huna ruhusa ya kufungua sehemu hii. Admin anaweza kukupa ruhusa.');return;}base(id,btn);if(id==='soldProducts'){document.getElementById('navMore')?.classList.add('active');void v134LoadMonth();}};}
if(typeof render==='function'){const base=render;render=function(){base();v134Render();};}
if(typeof syncAnalyticsAccess==='function'){const base=syncAnalyticsAccess;syncAnalyticsAccess=function(){base();const allowed=v134Allowed(),b=document.getElementById('v134Open');if(b){b.hidden=!allowed;b.style.display=allowed?'':'none';}if(!allowed){for(const id of ['v134List','v134Groups','v134Status']){const el=document.getElementById(id);if(el)el.textContent='';}if(document.getElementById('soldProducts')?.classList.contains('active'))showPage('settings',null);}};}
if(typeof v111ResetSessionCache==='function'){const base=v111ResetSessionCache;v111ResetSessionCache=function(){base();v134State={month:'',group:'',loading:false,ready:false,error:'',job:v134State.job+1};};}
if(typeof document!=='undefined'&&document.head){const style=document.createElement('style');style.textContent=`.v134-filters{display:grid;grid-template-columns:1fr 2fr;gap:12px}.v134-filters input{width:100%;min-width:0}.v134-groups{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.v134-groups .btn{font-size:14px;max-width:100%;overflow-wrap:anywhere}.v134-sale{background:#fff;border:1px solid #e4e7eb;border-radius:16px;padding:18px;margin:12px 0;overflow-wrap:anywhere}.v134-sale h3{margin:0 0 8px}.v134-sale dl{margin-bottom:0}.v134-sale dl>div{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:12px;padding:8px 0;border-bottom:1px solid #eee}.v134-sale dt{color:#666}.v134-sale dd{margin:0;text-align:right}.v134-sale dl>div:last-child{border-bottom:0}#v134Status{margin:10px 0;overflow-wrap:anywhere}@media(max-width:600px){.v134-filters{grid-template-columns:1fr}.v134-sale{padding:14px;font-size:14px}}`;document.head.append(style);}

// V144: Andaa Oda. A notebook of orders kept in its own shared-state row (compare-and-swap).
// An order is only a note to share: it never touches stock, sales or debts.
const V144_SCOPE="MICKY-MPA-ORDERS",V144_MAX_ORDERS=200,V144_MAX_ITEMS=100;
let v144Orders=[],v144Loaded=false,v144LoadedAt=0,v144LoadJob=null,v144LoadError="",v144Draft=null,v144Signature="";
function v144Money(v){return "TZS "+Number(v||0).toLocaleString("en-US");}
function v144No(n){return String(Number(n)||0).padStart(3,"0");}
function v144Day(day){const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(day||""));return m?m[3]+"/"+m[2]+"/"+m[1]:String(day||"");}
function v144Whole(v){return Number.isInteger(v)&&v>0;}
function v144Item(raw,type){
 const name=String(raw?.name||"").trim().slice(0,120),note=String(raw?.note||"").trim().slice(0,160);
 const qtyText=String(raw?.qty??"").replace(/,/g,"").trim(),qty=qtyText===""?(type==="office"?NaN:1):Number(qtyText);
 if(!name)return {ok:false,error:"Andika jina la bidhaa."};
 // V147: an office line may leave the quantity empty; the owner fills it in after confirming the order.
 if(type==="office"&&qtyText==="")return {ok:true,item:{name,qty:null}};
 if(type==="office"?(!/^\d+$/.test(qtyText)||!Number.isSafeInteger(qty)||qty<0):!v144Whole(qty))return {ok:false,error:type==="office"?"Andika idadi kwa namba kamili, au iache wazi.":"Idadi iwe namba kamili kuanzia 1."};
 const item={name,qty,...(type==="customer"?{note}:{})};
 if(type==="customer"){const priceText=String(raw?.price??"").replace(/,/g,"").trim();if(priceText!==""){const price=Number(priceText);if(!Number.isInteger(price)||price<0)return {ok:false,error:"Bei iwe namba kamili."};if(price>0)item.price=price;}}
 return {ok:true,item};
}
function v147HasQty(x){return x&&x.qty!==null&&x.qty!==undefined&&String(x.qty)!=="";}
function v144Total(order){return (order?.items||[]).reduce((a,x)=>a+(Number(x.price)>0?Number(x.price)*Number(x.qty||0):0),0);}
function v144Build(draft){
 const type=draft?.type==="office"?"office":"customer",items=[];
 for(const raw of Array.isArray(draft?.items)?draft.items:[]){const r=v144Item(raw,type);if(!r.ok)return r;items.push(r.item);}
 if(!items.length)return {ok:false,error:"Ongeza angalau bidhaa moja kwenye oda."};
 if(items.length>V144_MAX_ITEMS)return {ok:false,error:"Oda moja isizidi bidhaa 100."};
 const order={type,items,notes:String(draft?.notes||"").trim().slice(0,500)};
 if(type==="customer"){
  const customer=String(draft?.customer||"").trim().slice(0,80),phone=String(draft?.phone||"").trim().replace(/[^\d+]/g,"");
  if(!customer)return {ok:false,error:"Weka jina la mteja."};
  if(phone&&phone.replace(/\D/g,"").length<9)return {ok:false,error:"Namba ya simu si sahihi."};
  order.customer=customer;order.phone=phone;
 }
 return {ok:true,order};
}
// The text that is shared. Authored Swahili, no emoji; product and customer names are copied as written.
function v144Text(o,shop,shopPhone){
 const office=o.type==="office",priced=(o.items||[]).filter(x=>Number(x.price)>0).length,total=v144Total(o);
 const lines=(o.items||[]).map((x,i)=>{
  let s=(i+1)+". "+x.name+(office?(v147HasQty(x)?" - vipande "+x.qty:""):" x "+x.qty);
  if(!office&&Number(x.price)>0)s+=" @ "+v144Money(x.price)+" = "+v144Money(Number(x.price)*Number(x.qty));
  return x.note?s+"\n   ("+x.note+")":s;});
 const out=[String(shop||"").toUpperCase(),(office?"ODA YA OFISI":"ODA YA MTEJA")+" NA. "+v144No(o.no),"Tarehe: "+v144Day(o.day),"Aliyeandaa: "+(o.by||"")];
 if(!office)out.push("Mteja: "+o.customer+(o.phone?" - "+o.phone:""));
 out.push("",office?"Bidhaa zinazohitajika:":"Bidhaa:",...lines);
 if(!office&&priced)out.push("",(priced<o.items.length?"Jumla ya zenye bei: ":"Jumla: ")+v144Money(total));
 if(o.notes)out.push("","Maelezo: "+o.notes);
 out.push("",office?"Tafadhali thibitisha upatikanaji na bei.":"Asante kwa oda yako. Karibu sana.","Simu: "+shopPhone);
 return out.join("\n");
}
function v144ShareUrl(kind,phone,text,ua){
 const ph=String(phone||"").replace(/[^\d+]/g,"");
 if(kind==="wa")return "https://wa.me/"+(ph?v94intl(ph):"")+"?text="+encodeURIComponent(text);
 return "sms:"+ph+(/iPhone|iPad|iPod|Mac/.test(String(ua||""))?"&":"?")+"body="+encodeURIComponent(text);
}
// A seller's office order goes to the shop owner; the owner then chooses where the goods are collected.
function v144SharePhone(o,admin,shopPhone){return o.type==="customer"?String(o.phone||""):admin?"":shopPhone;}
// V147: seller -> boss flow. draft/rejected (seller may edit) -> pending -> accepted (owner edits, shares) or rejected.
function v147SellerOpen(o){return !o.acceptedAt&&!["pending","accepted","done"].includes(String(o.status||"draft"));}
function v147PendingList(orders){return (orders||[]).filter(o=>o&&o.type==="office"&&o.status==="pending").map(o=>({id:o.id,no:o.no,by:o.by,n:(o.items||[]).length}));}
function v147ToBossApply(state,{id,user,nowIso}){const q=state.orders.find(x=>String(x.id)===String(id));if(!q)return {error:"Oda hii haipo tena."};if(q.by!==user)return {error:"Oda hii si yako."};if(!v147SellerOpen(q))return {error:"Oda hii imeshatumwa kwa bosi."};q.status="pending";q.toBossAt=nowIso;return {id:q.id};}
function v147DecideApply(state,{id,approve,admin,user,nowIso}){if(!admin)return {error:"Admin pekee."};const q=state.orders.find(x=>String(x.id)===String(id));if(!q)return {error:"Oda hii haipo tena."};if(q.status!=="pending")return {error:"Oda hii haisubiri uamuzi tena."};if(approve){q.status="accepted";q.acceptedAt=nowIso;q.acceptedBy=user;}else{q.status="rejected";q.rejectedAt=nowIso;}return {id:q.id,approved:!!approve};}
function v147AdminSees(o,me){return o.by===me||!!o.acceptedAt||["accepted","sent","done"].includes(String(o.status||"draft"));}
function v144Apply(state,{id,built,user,admin,nowIso,day,newId}){
 if(id){const o=state.orders.find(x=>String(x.id)===String(id));if(!o)return {error:"Oda hii haipo tena."};if(!admin&&o.by!==user)return {error:"Oda hii si yako."};if(o.status==="done")return {error:"Oda hii imekamilika; haiwezi kubadilishwa."};
  if(!admin&&!v147SellerOpen(o))return {error:"Oda hii imeshatumwa kwa bosi; haiwezi kubadilishwa."};
  Object.assign(o,{items:built.items,notes:built.notes,updatedAt:nowIso});if(!admin&&o.status==="rejected")o.status="draft";if(o.type==="customer"){o.customer=built.customer;o.phone=built.phone;}return {id:o.id};}
 if(state.orders.length>=V144_MAX_ORDERS)return {error:"Oda zimefika 200. Futa oda za zamani zilizokamilika kwanza."};
 const no=(Number(state.seq[built.type])||0)+1;state.seq[built.type]=no;
 state.orders.unshift({...built,id:newId,no,status:"draft",by:user,day,createdAt:nowIso});return {id:newId};
}
async function v144Read(){const r=await sbClient.from("mpa_app_state").select("updated_at,payload").eq("scope",V144_SCOPE).maybeSingle();if(r.error)return {ok:false,error:r.error};const p=r.data?.payload&&typeof r.data.payload==="object"?r.data.payload:{};return {ok:true,exists:!!r.data,at:r.data?.updated_at||"",orders:(Array.isArray(p.orders)?p.orders:[]).filter(o=>o&&o.id),seq:{customer:Number(p.seq?.customer)||0,office:Number(p.seq?.office)||0}};}
async function v144Mutate(change){
 if(!authProfile||!sbClient||navigator.onLine===false)return {ok:false,error:{code:"MPA_OFFLINE",message:"offline"}};
 for(let attempt=0;attempt<3;attempt++){
  const cur=await v144Read();if(!cur.ok)return cur;
  const state={orders:v108Copy(cur.orders),seq:{...cur.seq}},res=change(state)||{};
  if(res.error)return {ok:false,rejected:true,error:{message:translateText(res.error)}};
  const row={scope:V144_SCOPE,payload:{orders:state.orders,seq:state.seq,pending:v147PendingList(state.orders)},updated_by:authProfile.id,updated_at:now().toISOString()};
  const done=()=>{v144Orders=state.orders;v144Loaded=true;v144LoadedAt=Date.now();v144LoadError="";v147SetPending(v147PendingList(state.orders));return {ok:true,result:res};};
  if(cur.exists){const w=await sbClient.from("mpa_app_state").update(row).eq("scope",V144_SCOPE).eq("updated_at",cur.at).select("updated_at").maybeSingle();if(w.error)return {ok:false,error:w.error};if(w.data)return done();}
  else{const w=await sbClient.from("mpa_app_state").insert(row);if(!w.error)return done();if(String(w.error.code)!=="23505")return {ok:false,error:w.error};}
 }
 return {ok:false,error:{code:"MPA_CONFLICT",message:"Taarifa zimebadilishwa kwenye kifaa kingine; jaribu tena."}};
}
function v144Load(force){
 if(!authProfile||!sbClient)return Promise.resolve({ok:false});if(v144LoadJob)return v144LoadJob;
 if(!force&&v144Loaded&&Date.now()-v144LoadedAt<60000)return Promise.resolve({ok:true});
 v144LoadJob=v144Read().then(r=>{v144LoadedAt=Date.now();if(r.ok){v144Orders=r.orders;v144Loaded=true;v144LoadError="";v147SetPending(v147PendingList(r.orders));}else v144LoadError=v109ProblemText(r.error);v144Render(true);return r;},e=>{v144LoadedAt=Date.now();v144LoadError=v109ProblemText(e);v144Render(true);return {ok:false,error:e};}).finally(()=>{v144LoadJob=null;});
 return v144LoadJob;
}
function v144Active(){return !!document.getElementById("orders")?.classList.contains("active");}
function v144Mine(){const admin=isRealAdmin(),me=currentUser();return v144Orders.filter(o=>o.type==="office"&&(admin?v147AdminSees(o,me):o.by===me));}
function v144TypeLabel(type){return type==="office"?"Oda ya ofisi":"Oda kwa mteja";}
function v144StatusLabel(s){return s==="done"?"Imekamilika":s==="sent"?"Imetumwa":s==="pending"?"Inasubiri bosi":s==="accepted"?"Imethibitishwa":s==="rejected"?"Imekataliwa":"Rasimu";}
function v144OrderHtml(o,admin,me){
 const T=translateText,id=esc(String(o.id)),own=admin||o.by===me,open=o.status!=="done",sellerOpen=!admin&&v147SellerOpen(o);
 const items=(o.items||[]).map((x,i)=>`<div class="v144-line"><span>${i+1}. ${esc(x.name)}${x.note?` <small>(${esc(x.note)})</small>`:""}</span>${v147HasQty(x)?`<b>× ${esc(String(x.qty))}</b>`:""}</div>`).join("");
 const wa=`<button type="button" class="btn" style="background:#25D366;color:#fff;padding:14px" data-id="${id}" onclick="v144Share(this.dataset.id,'wa')">WhatsApp</button>`;
 return `<article class="card v144-order" data-order-id="${id}"><div class="row"><b>${T(v144TypeLabel(o.type))} ${T("Na.")} ${esc(v144No(o.no))}</b><span class="v144-status v144-${esc(String(o.status||"draft"))}">${T(v144StatusLabel(o.status))}</span></div>
 <div class="muted">${esc(v144Day(o.day))} • ${T("Aliyeandaa")}: ${esc(o.by||"")}</div>
 <div class="v144-paper">${items}</div>${o.notes?`<div class="muted" style="margin-top:6px;overflow-wrap:anywhere">${T("Maelezo")}: ${esc(o.notes)}</div>`:""}
 ${admin?`<div class="v145-image-status" role="status" data-image-status="${id}"></div><button type="button" class="btn" data-image-id="${id}" onclick="v145SaveImage(this.dataset.imageId)">${T("Hifadhi picha")}</button>
 <div class="two" style="margin-top:12px">${wa}<button type="button" class="btn blue" style="padding:14px" data-id="${id}" onclick="v144Share(this.dataset.id,'sms')">SMS ${T("kawaida")}</button></div>`
 :`<div class="two" style="margin-top:12px">${wa}${sellerOpen?`<button type="button" class="btn blue" style="padding:14px" data-id="${id}" onclick="v147ToBoss(this.dataset.id)">${T("Tuma kwa bosi")}</button>`:""}</div>`}
 ${admin?`<div class="v144-actions">${open?`<button type="button" class="btn small" data-id="${id}" onclick="v144Edit(this.dataset.id)">${T("Hariri")}</button><button type="button" class="btn small" data-id="${id}" onclick="v144Done(this.dataset.id)">${T("Imekamilika")}</button>`:""}<button type="button" class="btn small red" data-id="${id}" onclick="v144Delete(this.dataset.id)">${T("Futa")}</button></div>`
 :own&&(sellerOpen||o.status==="pending")?`<div class="v144-actions">${sellerOpen?`<button type="button" class="btn small" data-id="${id}" onclick="v144Edit(this.dataset.id)">${T("Hariri")}</button>`:""}<button type="button" class="btn small red" data-id="${id}" onclick="v144Delete(this.dataset.id)">${T("Futa")}</button></div>`:""}</article>`;
}
function v144Render(force){
 const box=document.getElementById("v144Body");if(!box||!v144Active()||v144Draft)return;
 const admin=isRealAdmin(),me=currentUser(),list=v144Mine(),sig=JSON.stringify([list,admin,me,language,v144Loaded,v144LoadError,v147Pending]);
 if(!force&&sig===v144Signature)return;v144Signature=sig;const T=translateText;
 const head=`<div class="v144-new"><button type="button" class="btn v144-office" onclick="v144New('office')">${T("Oda ya ofisi")}</button></div><p class="muted" style="margin:8px 2px 16px">${T(admin?"Oda uliyothibitisha inafunguka hapa: weka idadi, kisha hifadhi picha au itume.":"Andika bidhaa zinazohitajika dukani, kisha tuma kwa bosi au kwa WhatsApp.")}</p>${admin?v147RequestsHtml(true):""}`;
 let body;
 if(!v144Loaded)body=`<div class="card"><div class="empty" role="status">${esc(v144LoadError?T("Oda hazijapakiwa.")+" "+v144LoadError:T("Inapakia..."))}</div></div>`;
 else body=(v144LoadError?`<div class="card"><div class="empty" role="alert">${esc(T("Oda hazijapakiwa.")+" "+v144LoadError)}</div></div>`:"")+`<div class="sectiontitle">${T("Oda zilizoandikwa")} (${list.length})</div>`+(list.length?list.map(o=>v144OrderHtml(o,admin,me)).join(""):`<div class="card"><div class="empty">${T("Hakuna oda bado. Gusa Oda ya ofisi kuanza kuandika.")}</div></div>`);
 box.innerHTML=head+body;v145PrepareVisible();
}
function v144Product(id){return products.find(p=>String(p.supabaseId||p.id)===String(id)||String(p.id)===String(id));}
function v144FillProducts(){
 const box=document.getElementById("v144PickerList");if(!box||!v144Draft)return;const T=translateText,q=(document.getElementById("v144ProductSearch")?.value||"").trim().toLowerCase();
 let list=products.filter(p=>!q||(String(p.name||"")+" "+String(p.category||"")).toLowerCase().includes(q));
 if(v144Draft.type==="office")list=[...list].sort((a,b)=>Number(a.qty||0)-Number(b.qty||0));
 box.innerHTML=list.length?list.slice(0,200).map(p=>`<div class="sale-picker-item"><img class="sale-picker-img" src="${esc(String(p.image||"icon.svg"))}" alt=""><div class="sale-picker-info"><b>${esc(p.name)}</b><div class="muted">${T("Zilizopo")}: ${esc(String(p.qty))}</div></div><button type="button" class="btn blue small" aria-label="${esc(T("Chagua")+" "+p.name)}" data-product-id="${esc(String(p.supabaseId||p.id))}" onclick="v144Choose(this.dataset.productId)">＋</button></div>`).join(""):`<div class="empty">${T("Hakuna bidhaa inayopatikana.")}</div>`;
}
function v144TogglePicker(){const box=document.getElementById("v144Picker");if(!box)return;box.classList.toggle("hidden");if(!box.classList.contains("hidden")){v144FillProducts();document.getElementById("v144ProductSearch")?.focus();}}
function v144Choose(id){const p=v144Product(id);if(!p||!v144Draft)return;document.getElementById("v144ItemName").value=String(p.name||"");const price=document.getElementById("v144ItemPrice");if(price&&Number(p.price)>0)price.value=Number(p.price).toLocaleString("en-US");document.getElementById("v144Picker")?.classList.add("hidden");document.getElementById("v144ItemQty")?.focus();}
function v144RenderLines(){
 const box=document.getElementById("v144Lines");if(!box||!v144Draft)return;const T=translateText,items=v144Draft.items,total=v144Total(v144Draft);
 box.innerHTML=(items.length?items.map((x,i)=>`<div class="v144-line"><span>${i+1}. ${esc(x.name)}${Number(x.price)>0?` <small>@ ${esc(v144Money(x.price))}</small>`:""}${x.note?` <small>(${esc(x.note)})</small>`:""}</span><input class="v147-qty" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" maxlength="16" aria-label="${esc(T("Idadi")+" - "+x.name)}" data-i="${i}" value="${esc(v147HasQty(x)?String(x.qty):"")}" oninput="v147LineQty(this)" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}"><button type="button" class="v144-x" aria-label="${esc(T("Ondoa")+" "+x.name)}" data-i="${i}" onclick="v144RemoveItem(Number(this.dataset.i))">×</button></div>`).join(""):`<div class="v144-line muted"><span>${T("Bado hujaandika bidhaa.")}</span></div>`)+(total?`<div class="v144-line"><span><b>${T("Jumla")}</b></span><b>${esc(v144Money(total))}</b></div>`:"");
}
function v147LineQty(el){const x=v144Draft?.items?.[Number(el.dataset.i)];if(x)x.qty=el.value;}
function v144FormItem(){return {name:document.getElementById("v144ItemName")?.value,qty:document.getElementById("v144ItemQty")?.value,price:document.getElementById("v144ItemPrice")?.value,note:document.getElementById("v144ItemNote")?.value};}
function v144AddItem(){
 if(!v144Draft)return false;if(v144Draft.items.length>=V144_MAX_ITEMS){toast("Oda moja isizidi bidhaa 100.");return false;}
 const r=v144Item(v144FormItem(),v144Draft.type);if(!r.ok){toast(r.error);return false;}
 v144Draft.items.push(r.item);for(const id of ["v144ItemName","v144ItemQty","v144ItemPrice","v144ItemNote"]){const el=document.getElementById(id);if(el)el.value="";}
 v144RenderLines();document.getElementById("v144ItemName")?.focus();return true;
}
function v144RemoveItem(i){if(!v144Draft)return;v144Draft.items.splice(i,1);v144RenderLines();}
function v144RenderForm(){
 const box=document.getElementById("v144Body");if(!box||!v144Draft)return;const T=translateText,d=v144Draft,customer=d.type==="customer";
 box.innerHTML=`<div class="v144-sheet"><div class="v144-sheet-head"><b data-shop>${esc(String(storeName||MPA_SMS_SHOP).toUpperCase())}</b><span>${T(customer?"ODA YA MTEJA":"ODA YA OFISI")}${d.no?" "+T("NA.")+" "+esc(v144No(d.no)):""}</span><small>${T("Tarehe")}: ${esc(v144Day(d.day))} • ${T("Aliyeandaa")}: ${esc(d.by)}</small></div>
 ${customer?`<div class="field"><label for="v144Customer">${T("Jina la mteja")}</label><input id="v144Customer" autocomplete="off" maxlength="80" value="${esc(d.customer||"")}"></div><div class="field"><label for="v144Phone">${T("Namba ya simu")}</label><div style="display:flex;gap:8px;align-items:center"><input id="v144Phone" type="tel" inputmode="tel" autocomplete="off" placeholder="07..." value="${esc(d.phone||"")}" style="flex:1;min-width:0"><button type="button" class="btn small" aria-label="${T("Chagua kutoka contacts")}" title="${T("Chagua kutoka contacts")}" onclick="v144PickContact()" style="min-width:48px;height:48px">📇</button></div></div>`:`<p class="muted" style="margin:0 0 10px">${T("Andika bidhaa zilizoisha au zinazokaribia kuisha dukani.")}</p>`}
 <div class="sectiontitle" style="font-size:15px;margin:14px 0 4px">${T("Bidhaa za oda")}</div><div id="v144Lines" class="v144-paper"></div>
 <div class="v144-add"><div class="v145-item-row"><div class="field"><label for="v144ItemName">${T("Bidhaa")}</label><div style="display:flex;gap:8px;align-items:center"><input id="v144ItemName" autocomplete="off" maxlength="120" placeholder="${T("Andika jina la bidhaa")}" style="flex:1;min-width:0"><button type="button" class="btn small" aria-label="${T("Chagua bidhaa")}" title="${T("Chagua bidhaa")}" onclick="v144TogglePicker()" style="min-width:48px;height:48px">▾</button></div></div><div class="field"><label for="v144ItemQty">${T("Idadi")}</label><input id="v144ItemQty" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" maxlength="16" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}"></div></div>
 <div id="v144Picker" class="sale-picker hidden" style="margin:0 0 12px"><div class="sales-search mini"><span>⌕</span><input id="v144ProductSearch" autocomplete="off" oninput="v144FillProducts()" placeholder="${T("Tafuta bidhaa")}"></div><div id="v144PickerList" data-no-pull style="max-height:46vh;overflow:auto"></div></div>
 <button type="button" class="btn" style="width:100%;padding:13px" onclick="v144AddItem()">${T("Ongeza kwenye oda")}</button></div>
 <div class="field"><label for="v144Notes">${T("Maelezo ya ziada")}</label><textarea id="v144Notes" rows="3" maxlength="500">${esc(d.notes||"")}</textarea></div>
 <div id="v144FormProblem" role="alert" class="v144-problem"></div>
 <div class="two"><button type="button" class="btn" style="padding:16px" onclick="v144Close()">${T("Rudi")}</button><button type="button" class="btn blue" style="padding:16px" onclick="v144Save()">${T("Hifadhi oda")}</button></div></div>`;
 v144RenderLines();window.scrollTo(0,0);
}
function v144New(type){v144Draft={type:"office",items:[],notes:"",customer:"",phone:"",by:currentUser(),day:dateKey(now())};v144RenderForm();}
function v144Edit(id){const o=v144Orders.find(x=>String(x.id)===String(id));if(!o||o.type!=="office"||o.status==="done"||(!isRealAdmin()&&!v147SellerOpen(o)))return;v144Draft={id:o.id,no:o.no,type:o.type,items:v108Copy(o.items||[]),notes:o.notes||"",customer:o.customer||"",phone:o.phone||"",by:o.by,day:o.day};v144RenderForm();}
function v144Close(){v144Draft=null;v144Render(true);window.scrollTo(0,0);}
async function v144PickContact(){
 if(!(navigator.contacts&&typeof navigator.contacts.select==="function")){const k=mpaDeviceKind();toast(k==="ios"?"iPhone: Settings → Apps → Safari → Advanced → Feature Flags → washa “Contact Picker API”, kisha jaribu tena.":k==="android"?"Fungua mfumo kwa Google Chrome ili kuchagua contacts.":"Kompyuta haina contacts za simu. Andika jina na namba.");return {ok:false};}
 let c;try{[c]=await navigator.contacts.select(["name","tel"],{multiple:false});}catch(e){if(e?.name!=="AbortError")toast("Contacts hazikufunguka.");return {ok:false};}if(!c)return {ok:false};
 const name=String(c.name?.[0]||"").trim(),phone=String(c.tel?.[0]||"").replace(/[^\d+]/g,"");if(!phone){toast("Contact hii haina namba ya simu.");return {ok:false};}
 const p=document.getElementById("v144Phone"),n=document.getElementById("v144Customer");if(p)p.value=phone;if(name&&n&&!n.value.trim())n.value=name;return {ok:true};
}
function v144Problem(r){return r?.rejected?String(r.error?.message||""):v109ProblemText(r?.error);}
// The form closes only after the online copy confirms the order.
async function v144Save(){return runOnce("v144-save",async()=>{
 if(!v144Draft)return {ok:false};const d=v144Draft,show=msg=>{const el=document.getElementById("v144FormProblem");if(el)el.textContent=msg;toast(msg);};
 if(String(document.getElementById("v144ItemName")?.value||"").trim()&&!v144AddItem())return {ok:false};
 d.notes=document.getElementById("v144Notes")?.value||"";if(d.type==="customer"){d.customer=document.getElementById("v144Customer")?.value||"";d.phone=document.getElementById("v144Phone")?.value||"";}
 const built=v144Build(d);if(!built.ok){show(translateText(built.error));return {ok:false};}
 const nowIso=now().toISOString(),newId="oda-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8);
 toast("Inahifadhi…");const r=await v144Mutate(s=>v144Apply(s,{id:d.id,built:built.order,user:currentUser(),admin:isRealAdmin(),nowIso,day:d.day,newId}));
 if(!r.ok){show(translateText("Oda haijahifadhiwa.")+" "+v144Problem(r));return {ok:false};}
 if(v144Draft===d)v144Close();toast("Oda imehifadhiwa ✓");return {ok:true};});}
// Sharing opens WhatsApp or the phone's SMS screen inside the same tap; the person still presses send there.
function v144Share(id,kind){
 const o=v144Orders.find(x=>String(x.id)===String(id));if(!o)return;
 const url=v144ShareUrl(kind,v144SharePhone(o,isRealAdmin(),MPA_SHOP_PHONE),v144Text(o,storeName||MPA_SMS_SHOP,MPA_SHOP_PHONE),navigator.userAgent);
 if(isRealAdmin()&&["draft","accepted"].includes(o.status||"draft"))void v144Mutate(s=>{const q=s.orders.find(x=>String(x.id)===String(id));if(!q)return {error:"Oda hii haipo tena."};if(["draft","accepted"].includes(q.status||"draft")){q.status="sent";q.sentAt=now().toISOString();}}).then(()=>v144Render(true));
 v144Open(url);
}
function v144Open(url){location.href=url;}
async function v144Done(id){return runOnce("v144-done-"+id,async()=>{const admin=isRealAdmin(),me=currentUser();const r=await v144Mutate(s=>{const q=s.orders.find(x=>String(x.id)===String(id));if(!q)return {error:"Oda hii haipo tena."};if(!admin)return {error:"Admin pekee."};q.status="done";q.doneAt=now().toISOString();});v144Render(true);if(!r.ok){toast(translateText("Oda haijahifadhiwa.")+" "+v144Problem(r));return {ok:false};}toast("Oda imekamilika ✓");return {ok:true};});}
async function v144Delete(id){return runOnce("v144-del-"+id,async()=>{const admin=isRealAdmin(),me=currentUser(),o=v144Orders.find(x=>String(x.id)===String(id));if(!o)return {ok:false};if(!confirm(translateText("Futa oda hii? Haitarudi tena.")))return {ok:false};const r=await v144Mutate(s=>{const q=s.orders.find(x=>String(x.id)===String(id));if(!q)return {};if(!admin&&q.by!==me)return {error:"Oda hii si yako."};if(!admin&&!v147SellerOpen(q)&&q.status!=="pending")return {error:"Oda hii imeshathibitishwa na bosi; haiwezi kufutwa."};s.orders=s.orders.filter(x=>String(x.id)!==String(id));});v144Render(true);if(!r.ok){toast(translateText("Oda haijafutwa.")+" "+v144Problem(r));return {ok:false};}toast("Oda imefutwa ✓");return {ok:true};});}
// Render locally; the prepared file is shared inside the next tap on phones.
let v145Images=new Map(),v145Observer=null;
function v145ImageKey(o){return JSON.stringify([o,storeName,MPA_SHOP_PHONE]);}
function v145ImageStatus(id,message){const box=document.getElementById('v144Body');if(!box)return;const status=[...box.querySelectorAll('[data-image-status]')].find(el=>el.dataset.imageStatus===String(id));if(status)status.textContent=translateText(message);}
function v145ImageHtml(o){return `<div class="v145-export"><div class="v144-sheet-head"><img src="logo.png" alt="Logo" style="margin:auto"><b>${esc(storeName||MPA_SMS_SHOP)}</b><span>ODA YA OFISI NA. ${esc(v144No(o.no))}</span><small>Tarehe: ${esc(v144Day(o.day))} • Aliyeandaa: ${esc(o.by||'')}</small></div><div class="v144-paper">${o.items.map((x,i)=>`<div class="v144-line"><span>${i+1}. ${esc(x.name)}</span>${v147HasQty(x)?`<b>× ${esc(String(x.qty))}</b>`:''}</div>`).join('')}</div>${o.notes?`<p style="white-space:pre-wrap;overflow-wrap:anywhere"><b>Maelezo ya ziada:</b> ${esc(o.notes)}</p>`:''}<p>Tafadhali thibitisha upatikanaji na bei.</p><b>Simu: ${esc(MPA_SHOP_PHONE)}</b></div>`;}
function v145PrepareImage(id){
 const o=v144Mine().find(x=>String(x.id)===String(id));if(!o)return Promise.resolve(null);
 const key=v145ImageKey(o),old=v145Images.get(String(id));if(old?.key===key)return old.promise;
 const entry={key,file:null,promise:null};v145Images.set(String(id),entry);v145ImageStatus(id,'Picha inaandaliwa…');
 entry.promise=(async()=>{let host;try{
  const renderer=await receiptWait(window.mpaLoadHtml2canvas(),'Picha imechelewa. Gusa Hifadhi picha kujaribu tena.');
  host=document.createElement('div');host.style.cssText='position:fixed;left:-10000px;top:0;width:600px;';host.innerHTML=v145ImageHtml(o);document.body.appendChild(host);const sheet=host.firstElementChild;
  await receiptWait(Promise.all([...sheet.querySelectorAll('img')].map(img=>img.decode())),'Logo haijapakiwa. Gusa Hifadhi picha kujaribu tena.');
  const canvas=await receiptWait(renderer(sheet,{scale:2,width:600,height:sheet.scrollHeight,backgroundColor:'#ffffff',useCORS:true,scrollX:0,scrollY:0,windowWidth:960,windowHeight:Math.max(960,sheet.scrollHeight)}),'Picha imechelewa. Gusa Hifadhi picha kujaribu tena.');
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Picha haijaandaliwa. Gusa Hifadhi picha kujaribu tena.');
  if(v145Images.get(String(id))!==entry)return null;
  entry.file=new File([blob],'MPA-oda-ofisi-'+v144No(o.no)+'.png',{type:'image/png'});v145ImageStatus(id,'Picha iko tayari. Gusa Hifadhi picha.');return entry.file;
 }catch(e){if(v145Images.get(String(id))===entry){v145Images.delete(String(id));v145ImageStatus(id,String(e.message||e));}return null;}finally{host?.remove();}})();
 return entry.promise;
}
function v145PrepareVisible(){
 v145Observer?.disconnect();const box=document.getElementById('v144Body');if(!box)return;
 v145Observer=new IntersectionObserver(entries=>{for(const x of entries)if(x.isIntersecting){v145Observer.unobserve(x.target);void v145PrepareImage(x.target.dataset.imageId);}});
 for(const el of box.querySelectorAll('[data-image-id]'))v145Observer.observe(el);
 const ids=new Set(v144Mine().map(o=>String(o.id)));for(const id of v145Images.keys())if(!ids.has(id))v145Images.delete(id);
}
async function v145SaveImage(id){
 const o=v144Mine().find(x=>String(x.id)===String(id));if(!o)return {ok:false};const entry=v145Images.get(String(id)),file=entry?.key===v145ImageKey(o)?entry.file:null;
 if(!file){void v145PrepareImage(id);v145ImageStatus(id,'Picha inaandaliwa. Ikishakuwa tayari gusa Hifadhi picha tena.');return {ok:false,preparing:true};}
 try{if(navigator.canShare?.({files:[file]})&&navigator.share){await navigator.share({files:[file],title:file.name});return {ok:true,shared:true};}
 const url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download=file.name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return {ok:true,downloaded:true};
 }catch(e){if(e.name!=='AbortError')v145ImageStatus(id,'Picha haijahifadhiwa. Gusa Hifadhi picha kujaribu tena.');return {ok:false,cancelled:e.name==='AbortError'};}
}

// V147: orders a seller sent to the owner. Only the short "pending" list is read for the alert, never the whole order book.
let v147Pending=[],v147CheckedAt=0,v147CheckJob=null,v147Timer=null;
function v147Seen(){try{return new Set(JSON.parse(localStorage.getItem("mpaV147SeenOrders")||"[]").map(String));}catch(e){return new Set();}}
function v147SetPending(list){
 v147Pending=Array.isArray(list)?list.filter(x=>x&&x.id):[];if(!authProfile||!isRealAdmin()){v147Pending=[];return;}
 const seen=v147Seen(),fresh=v147Pending.filter(x=>!seen.has(String(x.id)));
 if(fresh.length){try{localStorage.setItem("mpaV147SeenOrders",JSON.stringify(v147Pending.map(x=>String(x.id)).slice(0,200)));}catch(e){}
  const f=fresh[0],title=translateText("Oda mpya ya ofisi")+" "+translateText("Na.")+" "+v144No(f.no),detail=translateText("Aliyeandaa")+": "+String(f.by||"")+". "+translateText("Gusa kuthibitisha au kukataa");
  try{playNotificationSignal();}catch(e){}try{if(document.hidden)void showSystemNotification({id:"oda-"+f.id,title,detail});}catch(e){}toast(title+" • "+detail);}
 v147RenderRequests();try{updateNotifDot();}catch(e){}
}
function v147RequestsHtml(full){
 if(!isRealAdmin()||!v147Pending.length)return "";const T=translateText;
 return `<div class="sectiontitle">${T("Oda zinazosubiri uthibitisho")} (${v147Pending.length})</div>`+v147Pending.map(x=>{const id=esc(String(x.id)),o=full?v144Orders.find(q=>String(q.id)===String(x.id)):null;
  return `<article class="card v147-request" data-request-id="${id}"><div class="row"><b>${T("Oda ya ofisi")} ${T("Na.")} ${esc(v144No(x.no))}</b><span class="v144-status v144-pending">${T("Inasubiri bosi")}</span></div><div class="muted">${T("Aliyeandaa")}: ${esc(String(x.by||""))} • ${T("Bidhaa")}: ${esc(String(x.n||0))}</div>${o?`<div class="v144-paper">${(o.items||[]).map((it,i)=>`<div class="v144-line"><span>${i+1}. ${esc(it.name)}</span>${v147HasQty(it)?`<b>× ${esc(String(it.qty))}</b>`:""}</div>`).join("")}</div>${o.notes?`<div class="muted" style="margin-top:6px;overflow-wrap:anywhere">${T("Maelezo")}: ${esc(o.notes)}</div>`:""}`:""}
  <div class="two" style="margin-top:12px"><button type="button" class="btn red" style="padding:14px" data-id="${id}" onclick="v147Decide(this.dataset.id,false)">${T("Kataa")}</button><button type="button" class="btn blue" style="padding:14px" data-id="${id}" onclick="v147Decide(this.dataset.id,true)">${T("Thibitisha")}</button></div></article>`;}).join("");
}
function v147RenderRequests(){const box=document.getElementById("v147OrderRequests");if(box)box.innerHTML=v147RequestsHtml(false);if(v144Active()&&!v144Draft)v144Render(false);}
function v147Check(force){
 if(!authProfile||!sbClient||!isRealAdmin()||navigator.onLine===false)return Promise.resolve({ok:false});if(v147CheckJob)return v147CheckJob;
 if(!force&&Date.now()-v147CheckedAt<60000)return Promise.resolve({ok:true});v147CheckedAt=Date.now();
 v147CheckJob=Promise.resolve(sbClient.from("mpa_app_state").select("pending:payload->pending").eq("scope",V144_SCOPE).maybeSingle()).then(r=>{if(r.error)return {ok:false,error:r.error};v147SetPending(Array.isArray(r.data?.pending)?r.data.pending:[]);return {ok:true};},e=>({ok:false,error:e})).finally(()=>{v147CheckJob=null;});
 return v147CheckJob;
}
async function v147ToBoss(id){return runOnce("v147-boss-"+id,async()=>{const me=currentUser(),nowIso=now().toISOString();toast("Inatuma…");const r=await v144Mutate(s=>v147ToBossApply(s,{id,user:me,nowIso}));v144Render(true);if(!r.ok){toast(translateText("Oda haijatumwa kwa bosi.")+" "+v144Problem(r));return {ok:false};}toast("Oda imetumwa kwa bosi ✓");return {ok:true};});}
async function v147Decide(id,approve){return runOnce("v147-decide-"+id,async()=>{
 const admin=isRealAdmin(),me=currentUser(),nowIso=now().toISOString();toast(approve?"Inathibitisha…":"Inakataa…");
 const r=await v144Mutate(s=>v147DecideApply(s,{id,approve,admin,user:me,nowIso}));
 if(!r.ok){toast(translateText("Uamuzi haujahifadhiwa.")+" "+v144Problem(r));void v147Check(true);return {ok:false};}
 if(approve){showPage("orders",null);v144Edit(id);toast("Oda imethibitishwa. Weka idadi kisha hifadhi.");}else{v147RenderRequests();v144Render(true);toast("Oda imekataliwa ✓");}
 return {ok:true};});}
if(typeof refreshBusinessData==='function'){const base=refreshBusinessData;refreshBusinessData=async function(){const r=await base();void v147Check(false);return r;};}
if(typeof loadCloudState==='function'){const base=loadCloudState;loadCloudState=async function(...a){const r=await base(...a);if(authProfile&&authProfile.role!=="admin"&&v147LoginRetired(authProfile.username)){toast("Jina hili la kuingia limebadilishwa na Msimamizi. Ingia kwa jina jipya.");await lockSession();}return r;};}
if(typeof updateNotifDot==='function'){const base=updateNotifDot;updateNotifDot=function(){base();const dot=document.getElementById("notifDot");if(dot&&authProfile&&isRealAdmin()&&v147Pending.length){dot.classList.remove("hidden");dot.classList.add("count");}};}
if(typeof renderNotifications==='function'){const base=renderNotifications;renderNotifications=function(){base();const box=document.getElementById("v147OrderRequests");if(box)box.innerHTML=v147RequestsHtml(false);};}
if(typeof document!=='undefined'&&typeof setInterval==='function'&&document.addEventListener){v147Timer=setInterval(()=>{if(!document.hidden)void v147Check(false);},300000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)void v147Check(false);});}

if(typeof showPage==='function'){const base=showPage;showPage=function(id,btn){base(id,btn);if(id==="orders"){document.getElementById("navMore")?.classList.add("active");v144Draft=null;v144Render(true);void v144Load(true);}if(id==="notifications"){void v147Check(true);}};}
if(typeof render==='function'){const base=render;render=function(){base();v144Render(false);};}
if(typeof v111ResetSessionCache==='function'){const base=v111ResetSessionCache;v111ResetSessionCache=function(){base();v145Observer?.disconnect();v145Images.clear();v147Pending=[];v147CheckedAt=0;v144Orders=[];v144Loaded=false;v144LoadedAt=0;v144LoadError="";v144Draft=null;v144Signature="";const box=document.getElementById("v144Body");if(box)box.textContent="";};}
if(typeof document!=='undefined'&&document.head){const style=document.createElement('style');style.textContent=`.v144-new{display:grid;grid-template-columns:1fr!important;gap:10px}.v144-new .btn{padding:16px 8px;font-weight:700}.v144-office{background:#111!important;color:#f5c400!important}.v144-sheet{background:#fff;border:1px solid #eceef1;border-radius:18px;padding:15px;margin-bottom:12px}.v144-sheet-head{text-align:center;border-bottom:2px solid #111;padding-bottom:10px;margin-bottom:12px;display:grid;gap:3px;overflow-wrap:anywhere}.v144-sheet-head b{font-size:17px;letter-spacing:.03em}.v144-sheet-head span{font-weight:700;color:#2450ff}.v144-sheet-head small{color:#666}.v144-paper{background:#fffdf3;border:1px solid #efe6c8;border-left:4px solid #f0a8a8;border-radius:10px;padding:2px 10px;margin-top:8px}.v144-line{display:flex;align-items:center;gap:10px;min-height:38px;padding:6px 0;border-bottom:1px solid #cfe0f5}.v144-line:last-child{border-bottom:0}.v144-line span{flex:1;min-width:0;overflow-wrap:anywhere}.v144-line small{color:#666}.v144-line>b{white-space:nowrap}.v144-x{width:36px;height:36px;border-radius:50%;background:#fde8e8;color:#b00020;font-size:20px;flex:none}.v144-add{border:1px dashed #cfd5df;border-radius:14px;padding:4px 12px 12px;margin:12px 0}.v144-status{font-size:12px;font-weight:700;padding:4px 10px;border-radius:20px;background:#eef0f4;color:#444;white-space:nowrap}.v144-sent{background:#e3efff;color:#1a47c7}.v144-done{background:#e3f6e8;color:#11772d}.v144-actions{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:10px}.v144-problem{color:#b00020;margin:8px 0;overflow-wrap:anywhere}.v144-problem:empty{display:none}.v144-order{overflow-wrap:anywhere}.v147-qty{width:74px;height:40px;flex:none;text-align:center;font-size:16px;border:1px solid #cfd5df;border-radius:10px;background:#fff;padding:0 6px}.v144-pending{background:#fff3d6;color:#8a5a00}.v144-accepted{background:#e3f6e8;color:#11772d}.v144-rejected{background:#fde8e8;color:#b00020}.v147-request{border-left:4px solid #f5c400}.v145-item-row{display:grid;grid-template-columns:minmax(0,1fr) 86px;gap:10px;align-items:end}.v145-item-row .field{min-width:0}.v145-item-row #v144ItemQty{width:100%;height:48px;font-size:16px}.v145-export{background:#fff;color:#111;width:600px;padding:24px;font:16px Arial,sans-serif;box-sizing:border-box}.v145-export img{width:80px;height:80px;object-fit:contain}.v145-export .v144-line{min-height:40px}.v145-image-status{font-size:13px;margin-top:8px;color:#555}`;document.head.append(style);}
