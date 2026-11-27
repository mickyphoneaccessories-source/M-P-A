const V108_FIELDS=['products','sales','customers','expenses','movements','notifications','stockRequests','stores','branches','users','monthlyGoals','goalTarget','activeBranch','storeName','fontSize','imageVersions','smsAutomation','deletedSaleIds','deletedExpenseIds','deletedProductIds','deletedUserIds'];
let v108Queue=[],v108Cursors={},v108StateAt='',v108LastRefresh=0,v108RefreshPromise=null,v110Legacy=null;
const v108Copy=x=>JSON.parse(JSON.stringify(x));
function v108MergeRows(remote,local){const m=new Map(remote.map(x=>[String(x.supabaseId||x.id),x]));for(const x of local)m.set(String(x.supabaseId||x.id),x);return [...m.values()];}
function v108ConnectionFailure(e){return ['MPA_TIMEOUT','MPA_OFFLINE'].includes(e?.code)||[402,429,502,503,504].includes(Number(e?.status))||/fetch|network|failed to fetch|restricted|egress|quota|timeout|temporarily unavailable/i.test(String(e?.message||e||''));}
function v108State(){const s={};for(const k of V108_FIELDS)s[k]=eval(k);s.users=(s.users||[]).map(({password,...u})=>u);return s;}
function v109BusinessInstant(day){return new Date(day+'T12:00:00+03:00').toISOString();}
function v109ValidBusinessDay(day){if(!/^\d{4}-\d{2}-\d{2}$/.test(day||''))return false;const d=new Date(day+'T12:00:00+03:00');return Number.isFinite(d.getTime())&&dateKey(d)===day&&day<=dateKey(now());}
function v109ProblemText(e){const code=String(e?.code||''),raw=String(e?.message||'').replace(/[<>]/g,'').slice(0,260);let text;
 if(['PGRST202','42883','42P01','42703','PGRST204','PGRST205'].includes(code))text='Maandalizi ya usawazishaji hayajakamilika; Admin akague SQL ya V108.';
 else if(code==='42501')text='Ruhusa ya kuhifadhi imekataliwa; Admin akague ruhusa za akaunti.';
 else if(v108ConnectionFailure(e))text='Huduma haipatikani kwa sasa; kagua mtandao au huduma ya akaunti.';
 else text='Rekodi haijakubaliwa; kagua kosa kabla ya kujaribu tena.';
 return translateText(text)+(code?' ('+code+')':'')+(raw?' '+raw:'');}
function v109RefreshDetail(results){const e=Object.values(results).find(r=>r?.error)?.error;return e?v109ProblemText(e):translateText('Kagua mtandao au ingia tena.');}

// V110: separate successful online read cache; never overwrite the legacy outbox.
async function v110Read(key){try{const db=await mpaIdb();try{return await new Promise((resolve,reject)=>{const r=db.transaction(MPA_OFFLINE_STORE).objectStore(MPA_OFFLINE_STORE).get(key);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);});}finally{db.close();}}catch(e){return null;}}
async function readOfflineSnapshot(){return authProfile?await v110Read('online:'+authProfile.id):null;}
async function saveOfflineSnapshot(){if(!authProfile)return;const snap={userId:String(authProfile.id),state:v108State(),cursors:{...v108Cursors},stateAt:v108StateAt};try{const db=await mpaIdb();try{await new Promise((resolve,reject)=>{const tx=db.transaction(MPA_OFFLINE_STORE,'readwrite');tx.objectStore(MPA_OFFLINE_STORE).put(v108Copy(snap),'online:'+snap.userId);tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error);});}finally{db.close();}}catch(e){console.warn('Online read cache unavailable',e);}}
async function seedFromDeviceCache(){if(!authProfile)return;const uid=String(authProfile.id);if(window.v110LoadedUser===uid)return;window.v110LoadedUser=uid;v108Cursors={};v108StateAt='';v110Legacy=await v110Read('user:'+uid);if(!v110Legacy){const last=await v110Read('last');if(String(last?.userId)===uid)v110Legacy=last;}const snap=await readOfflineSnapshot();if(snap?.state&&String(snap.userId)===uid){sales=snap.state.sales||[];products=v104q(snap.state.products||[]);v108Cursors=snap.cursors||{};v108StateAt=snap.stateAt||'';}for(const p of products)if(p.imageLoaded)mpaImageCache.set(String(p.supabaseId||p.id),{image:p.image||'',imageCheckedAt:Number(p.imageCheckedAt||1)});v110Status();}
function v110Status(){let box=document.getElementById('v108SyncStatus');const pending=(v110Legacy?.queue||[]).filter(o=>!(v110Legacy?.ack||[]).includes(o.id));if(!pending.length){if(box)box.hidden=true;return;}if(!box){box=document.createElement('div');box.id='v108SyncStatus';box.className='v108-status';document.getElementById('app')?.prepend(box);}box.hidden=false;box.replaceChildren();const label=document.createElement('span');label.textContent=translateText('Rekodi za zamani hazijatumwa:')+' '+pending.length;box.append(label);const backup=document.createElement('button');backup.textContent=translateText('Pakua nakala');backup.onclick=()=>{const b=new Blob([JSON.stringify(v110Legacy,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='MPA-rekodi-za-zamani-'+dateKey(now())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};box.append(backup);}
async function openOfflineFromSnapshot(){return false;}
const v110Load=loadCloudState;
loadCloudState=async function(opts={}){if(!authProfile)return {ok:false};const h=await sbClient.from('mpa_app_state').select('updated_at').eq('scope',cloudStateScope).maybeSingle();if(h.error)return {ok:false,error:h.error};if(h.data?.updated_at===v108StateAt&&cloudStateLoaded)return {ok:true,cached:true};const r=await v110Load({...opts,preserveSales:true});if(r.ok)v108StateAt=h.data?.updated_at||'';return r;};
const v110Save=saveCloudState;
saveCloudState=async function(){const r=await v110Save();if(r.ok){v108StateAt='';await saveOfflineSnapshot();}return r;};
const v110Refresh=refreshBusinessData;
refreshBusinessData=async function(){if(v108RefreshPromise)return v108RefreshPromise;v108RefreshPromise=(async()=>{await seedFromDeviceCache();mpaOfflineMode=false;const r=await v110Refresh();if(r.stateResult?.ok&&r.productResult?.ok&&r.salesResult?.ok)await saveOfflineSnapshot();v110Status();return r;})().finally(()=>{v108RefreshPromise=null;});return v108RefreshPromise;};
window.addEventListener('online',()=>{mpaOfflineMode=false;void forceRefreshApp();});
