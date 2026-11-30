const GAS='https://script.google.com/macros/s/AKfycbyJcDTRpzpKZDEOcIye9PqfcxXj9i88WTxZDKSxxKEGG11CAuDmrBUVFen6lIK-TApR/exec';
const $=id=>document.getElementById(id),n=v=>Number(v)||0;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let R=[],CUR=null,REP=null,URL0='';
const TXT=['institucion','eleccion','fecha','horaInicio','horaFin'];
const NUM=['nListas','mPadron','hPadron','mVotaron','hVotaron','mCandidatas','hCandidatos','mElegidas','hElegidos','blancos','nulos'];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const d10=d=>String(d||'').slice(0,10),ft=t=>t?String(t).slice(0,5):'';
const fd=d=>{const p=d10(d).split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:''};
const L=x=>n(x).toLocaleString('es-PE'),pc=(a,b)=>b>0?(a/b*100).toFixed(1)+'%':'—';
const T=r=>({pad:n(r.mPadron)+n(r.hPadron),vot:n(r.mVotaron)+n(r.hVotaron),can:n(r.mCandidatas)+n(r.hCandidatos),ele:n(r.mElegidas)+n(r.hElegidos)});
const sumV=r=>{let s=n(r.blancos)+n(r.nulos);for(let i=1;i<=Math.min(8,n(r.nListas)||8);i++)s+=n(r['l'+i]);return s};
const bad=r=>{const v=T(r).vot,s=sumV(r);return v!==s&&(v>0||s>0)};
const badge=s=>`<span class="bd s-${esc(String(s).replace(' ','-'))}">${esc(s)}</span>`;
const toast=(m,t='')=>{const e=document.createElement('div');e.className='t '+t;e.textContent=m;$('toast').append(e);setTimeout(()=>e.remove(),4000)};

let TK=localStorage.getItem('sgt')||'',ROL=localStorage.getItem('sgr')||'',USR=localStorage.getItem('sgu')||'';
async function api(method,p0,re){const p={...p0,token:TK};
  const r=method==='GET'?await fetch(GAS+'?'+new URLSearchParams(p)):await fetch(GAS,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(p)});
  const j=await r.json();
  if(j.code==='AUTH'&&!re){await loginDlg();return api(method,p0,1)}
  if(!j.success)throw new Error(j.message||'Error del servidor');return j}
function loginDlg(){return new Promise(res=>{const d=$('dlg');
  d.innerHTML=`<form id="lf"><h3>Iniciar sesión</h3><p id="le"></p><div class="f"><label for="lu">Usuario</label><input id="lu" autocomplete="username" required></div><div class="f" style="margin-top:8px"><label for="lp">Clave</label><input id="lp" type="password" autocomplete="current-password" required></div><div class="ra"><button class="b p">Ingresar</button></div></form>`;
  d.onclose=null;d.oncancel=e=>e.preventDefault();
  $('lf').onsubmit=async e=>{e.preventDefault();try{const j=await api('POST',{action:'login',usuario:$('lu').value,clave:$('lp').value},1);
    TK=j.data.token;ROL=j.data.rol;USR=j.data.usuario;localStorage.setItem('sgt',TK);localStorage.setItem('sgr',ROL);localStorage.setItem('sgu',USR);d.oncancel=null;d.close();res()}catch(x){$('le').textContent=x.message}};
  d.showModal()})}
const get=p=>api('GET',p).then(j=>j.data),post=p=>api('POST',p);
async function run(f){$('ld').hidden=false;
  try{return await f()}catch(e){toast(e instanceof TypeError?'Sin conexión con el servidor. No se guardó nada.':e.message,'er')}
  finally{$('ld').hidden=true}}

/* ---------- Navegación ---------- */
function go(v){document.querySelectorAll('.v').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));
  document.querySelectorAll('#nav button').forEach(b=>b.toggleAttribute('aria-current',b.dataset.v===v));scrollTo(0,0)}

/* ---------- Datos ---------- */
async function load(){$('ld').hidden=false;
  try{R=await get({action:'getAll'});localStorage.setItem('sg',JSON.stringify(R));$('off').hidden=true}
  catch(e){try{R=JSON.parse(localStorage.getItem('sg')||'[]')}catch{R=[]}$('off').hidden=false;toast('Sin conexión: datos de la última sincronización','wa')}
  finally{$('ld').hidden=true}
  list();ana();$('rs').innerHTML=R.map(r=>`<option value="${esc(r.id)}">${esc(r.id)} · ${esc(r.institucion)}</option>`).join('')}

/* ---------- Registros ---------- */
function list(){
  const q=$('q').value.trim().toLowerCase(),e=$('fe').value,a=$('fa').value,b=$('fb').value;
  const rs=R.filter(r=>(!q||(r.id+' '+r.institucion+' '+r.eleccion).toLowerCase().includes(q))&&(!e||r.estado===e)&&(!a||d10(r.fecha)>=a)&&(!b||d10(r.fecha)<=b));
  const c=s=>rs.filter(r=>r.estado===s).length,pad=rs.reduce((x,r)=>x+T(r).pad,0),vot=rs.reduce((x,r)=>x+T(r).vot,0);
  $('ks').innerHTML=[['Procesos',rs.length],['Finalizados',c('Finalizado')],['En curso',c('En curso')],['Pendientes',c('Pendiente')],['Participación',pc(vot,pad)]].map(k=>`<div class="k"><span>${k[0]}</span><b>${k[1]}</b></div>`).join('');
  $('lo').hidden=!TK;$('lo').textContent='Salir ('+USR+')';
  $('sub').textContent=rs.length===R.length?'':`Mostrando ${rs.length} de ${R.length}`;
  $('items').innerHTML=rs.length?rs.map(r=>{const t=T(r),id=esc(r.id);return `<article class="item"><div class="hd"><b>#${id}</b>${badge(r.estado)}${bad(r)?'<span class="bd dsc" title="La suma de votos no coincide con los que votaron">Descuadre</span>':''}</div>
<h3>${esc(r.institucion)}</h3><p>${esc(String(r.eleccion).slice(0,120))}</p><p>${fd(r.fecha)} · Participación ${pc(t.vot,t.pad)} (${L(t.vot)} de ${L(t.pad)})</p>
<div class="act"><button class="b s" data-a="ver" data-id="${id}">Ver</button>${r.archivoUrl?`<button class="b s" data-a="file" data-id="${id}">Archivo</button>`:''}<button class="b s" data-a="edit" data-id="${id}">Editar</button>${!TK||ROL==='admin'?`<button class="b s d" data-a="del" data-id="${id}">Eliminar</button>`:''}</div></article>`}).join(''):'<p class="mu">No hay registros con estos filtros.</p>'}

/* ---------- Diálogo ---------- */
function ask(t,m,ok,word){return new Promise(res=>{const d=$('dlg');
  d.innerHTML=`<form method="dialog"><h3>${esc(t)}</h3><p>${m}</p>${word?`<input id="dw" placeholder="Escriba ${esc(word)}" autocomplete="off" aria-label="Confirmación">`:''}<div class="ra"><button class="b" value="0">Cancelar</button><button class="b p" value="1" id="dy"${word?' disabled':''}>${esc(ok)}</button></div></form>`;
  if(word)$('dw').oninput=e=>$('dy').disabled=e.target.value.trim()!==word;
  d.returnValue='';d.onclose=()=>res(d.returnValue==='1');d.showModal()})}
const askDel=r=>ask('Eliminar registro',`<b>#${esc(r.id)} · ${esc(r.institucion)}</b><br>El registro se archiva: deja de mostrarse, pero queda en la hoja y en Auditoría. Para confirmar, escriba el ID.`,'Eliminar',r.id).then(async ok=>{
  if(ok&&await run(()=>post({action:'delete',id:r.id}).then(()=>1))){toast('Registro eliminado','ok');load()}});

/* ---------- Formulario ---------- */
const inp=(id,l,t='number',x='')=>`<div class="f ${x}"><label for="${id}">${l}</label><input id="${id}" ${t==='number'?'type="number" inputmode="numeric" min="0" step="1"':`type="${t}"`} ${t==='text'?'autocomplete="off"':''} ${x==='ls'?'':'required'}></div>`;
const sec=(t,chip,h)=>`<section class="card"><div class="ch"><h3>${t}</h3><span class="chip" id="${chip}"></span></div><div class="g">${h}</div></section>`;
const sel=(id,l,o)=>`<div class="f"><label for="${id}">${l}</label><select id="${id}" required><option value="">Seleccione</option>${o.map(x=>`<option>${x}</option>`).join('')}</select></div>`;
function buildForm(){
  let ls='';for(let i=1;i<=8;i++)ls+=`<div class="f ls w"><div class="g2"><div><label for="n${i}">Lista ${i}: nombre</label><input id="n${i}" maxlength="60" autocomplete="off"></div><div><label for="l${i}">Votos</label><input id="l${i}" type="number" inputmode="numeric" min="0" step="1"></div></div></div>`;
  $('fg').innerHTML=sec('Datos generales','',inp('institucion','Institución solicitante','text')+sel('tipoInst','Tipo de institución',['Colegio profesional','Universidad','Sindicato','Asociación','Comunidad','Otro'])+inp('eleccion','Nombre de la elección','text','w')+inp('fecha','Fecha','date')+sel('modalidad','Modalidad',['Presencial','Virtual','Mixta'])+inp('nListas','N.º de listas (1 a 8)')+inp('horaInicio','Hora de inicio','time')+inp('horaFin','Hora de fin','time'))
  +sec('Padrón electoral','tp',inp('mPadron','Mujeres')+inp('hPadron','Hombres'))
  +sec('Electores que votaron','tv',inp('mVotaron','Mujeres')+inp('hVotaron','Hombres'))
  +sec('Candidatos','tc',inp('mCandidatas','Mujeres candidatas')+inp('hCandidatos','Hombres candidatos'))
  +sec('Elegidos','te',inp('mElegidas','Mujeres elegidas')+inp('hElegidos','Hombres elegidos'))
  +sec('Resultados por lista','',ls+inp('blancos','Votos en blanco')+inp('nulos','Votos nulos'))
  +sec('Observaciones','',`<div class="f w"><label for="observacion">Observaciones (obligatorio si los votos no cuadran)</label><textarea id="observacion" rows="3" maxlength="1000"></textarea></div>`);
  $('fg').oninput=calc;
}
function calc(){const g=id=>n($(id).value);
  [['tp','mPadron','hPadron'],['tv','mVotaron','hVotaron'],['tc','mCandidatas','hCandidatos'],['te','mElegidas','hElegidos']].forEach(([t,a,b])=>$(t).textContent='Total '+(g(a)+g(b)));
  const c=Math.min(8,Math.max(1,g('nListas')||1));let s=g('blancos')+g('nulos');
  for(let i=1;i<=8;i++){$('l'+i).closest('.ls').hidden=i>c;if(i<=c)s+=g('l'+i)}
  const v=g('mVotaron')+g('hVotaron'),d=s-v,e=v+s===0;
  $('cu').className='cu '+(e?'':d?'er':'ok');
  $('cut').innerHTML=`Votos emitidos <b>${s}</b> · Votaron <b>${v}</b>${e?'':d?` · Diferencia <b>${d>0?'+':''}${d}</b>`:' · Cuadra'}`}
async function openForm(r){CUR=r||null;URL0=r?r.archivoUrl||'':'';$('fm').reset();
  TXT.concat(NUM).forEach(k=>$(k).value=r?(k==='fecha'?d10(r[k]):k.startsWith('hora')?ft(r[k]):r[k]??''):'');
  for(let i=1;i<=8;i++)$('l'+i).value=r?r['l'+i]??'':'';
  ['tipoInst','modalidad','observacion'].forEach(k=>$(k).value=r?r[k]??'':'');const nm=String(r&&r.nombresListas||'').split('|');for(let i=1;i<=8;i++)$('n'+i).value=nm[i-1]||'';
  if(!r){$('fecha').value=today();$('nListas').value=1}
  $('ft').textContent=r?'Editar registro #'+r.id:'Nuevo registro';
  $('fi').textContent=URL0?'Ya tiene un archivo adjunto. Elija otro solo para reemplazarlo.':'';calc();go('form')}
function readForm(){const d={},c=Math.min(8,n($('nListas').value));
  TXT.forEach(k=>d[k]=$(k).value.trim());NUM.forEach(k=>d[k]=n($(k).value));
  for(let i=1;i<=8;i++)d['l'+i]=i<=c&&$('l'+i).value!==''?n($('l'+i).value):'';d.archivoUrl=URL0;['tipoInst','modalidad'].forEach(k=>d[k]=$(k).value);d.observacion=$('observacion').value.trim();
  d.nombresListas=Array.from({length:c},(_,i)=>$('n'+(i+1)).value.trim().replace(/\|/g,'/')).join('|');return d}
function check(d){const e=[];
  if(n(d.mVotaron)>n(d.mPadron))e.push('Votaron más mujeres que las del padrón');
  if(n(d.hVotaron)>n(d.hPadron))e.push('Votaron más hombres que los del padrón');
  if(n(d.mElegidas)>n(d.mCandidatas))e.push('Hay más mujeres elegidas que candidatas');
  if(n(d.hElegidos)>n(d.hCandidatos))e.push('Hay más hombres elegidos que candidatos');
  if(d.horaFin<=d.horaInicio)e.push('La hora de fin debe ser posterior a la de inicio');
  if(d.nListas<1||d.nListas>8)e.push('El número de listas debe estar entre 1 y 8');return e}
const b64=b=>new Promise((s,j)=>{const f=new FileReader();f.onload=()=>s(f.result.split(',')[1]);f.onerror=j;f.readAsDataURL(b)});
async function upload(f){let blob=f,name=f.name,type=f.type;
  if(type.startsWith('image/'))try{const im=await createImageBitmap(f),k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');
    c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.8));type='image/jpeg';name=name.replace(/\.\w+$/,'')+'.jpg'}catch{}
  return (await post({action:'upload',fileName:name,mimeType:type,base64:await b64(blob)})).data.url}
async function save(ev){ev.preventDefault();const d=readForm(),er=check(d);
  if(er.length)return toast(er[0],'er');
  if(bad(d)&&!d.observacion){$('observacion').focus();return toast('Los votos no cuadran: explique el motivo en Observaciones','er')}
  $('bs').disabled=true;
  const ok=await run(async()=>{const f=$('archivo').files[0];if(f)d.archivoUrl=await upload(f);
    if(CUR){d.id=CUR.id;await post({action:'update',data:d})}else await post({action:'create',data:d});return 1});
  $('bs').disabled=false;if(ok){toast('Registro guardado','ok');await load();go('dash')}}

/* ---------- Archivos de Drive ---------- */
const driveId=u=>{const m=String(u||'').match(/\/d\/([\w-]+)|[?&]id=([\w-]+)/);return m?m[1]||m[2]:''};
const links=r=>{const i=driveId(r.archivoUrl);return i?{p:`https://drive.google.com/file/d/${i}/preview`,o:`https://drive.google.com/file/d/${i}/view`,d:`https://drive.google.com/uc?export=download&id=${i}`}:null};
const fileBlock=r=>{const l=links(r);return l?`<div class="fbk"><h3>Archivo adjunto</h3><iframe src="${l.p}" title="Archivo adjunto"></iframe><div class="act"><a class="b s" href="${l.o}" target="_blank" rel="noopener">Abrir</a><a class="b s" href="${l.d}" target="_blank" rel="noopener">Descargar</a></div></div>`:''};
function fileDlg(r){const l=links(r);if(!l)return toast('Este registro no tiene archivo','wa');
  const d=$('dlg');d.innerHTML=`<form method="dialog" style="width:min(80vw,680px)"><h3>Archivo del registro #${esc(r.id)}</h3><iframe src="${l.p}" title="Archivo"></iframe><div class="ra"><a class="b" href="${l.o}" target="_blank" rel="noopener">Abrir</a><button class="b p">Cerrar</button></div></form>`;d.onclose=null;d.showModal()}

/* ---------- Reporte ---------- */
function report(r){REP=r;const t=T(r),s=sumV(r),c=Math.min(8,n(r.nListas)||8),nm=String(r.nombresListas||'').split('|');
  const v=[];for(let i=1;i<=c;i++)v.push(n(r['l'+i]));const o=[...v].sort((a,b)=>b-a),mx=o[0]||0;let rows='';
  v.forEach((x,i)=>{if(x>0)rows+=`<tr${x===mx?' style="font-weight:650"':''}><td>Lista ${i+1}${nm[i]?' · '+esc(nm[i]):''}</td><td>${L(x)}</td><td>${pc(x,s)}</td></tr>`});
  const mg=o.length>1&&o[0]>0?`<p class="mu">Diferencia entre la 1.ª y la 2.ª lista: ${L(o[0]-o[1])} votos (${((o[0]-o[1])/s*100).toFixed(1)} puntos porcentuales).</p>`:'';
  const row=(a,m,h,x)=>`<tr><td>${a}</td><td>${L(m)}</td><td>${L(h)}</td><td><b>${L(x)}</b></td></tr>`;
  $('ro').innerHTML=`<div class="rp"><h2>${esc(r.institucion)}</h2><p>${esc(r.eleccion)}</p><p class="mu">${fd(r.fecha)} · ${ft(r.horaInicio)} a ${ft(r.horaFin)}${r.modalidad?' · '+esc(r.modalidad):''}${r.tipoInst?' · '+esc(r.tipoInst):''} · ${badge(r.estado)}</p>
<h3>Indicadores electorales</h3><div class="tw"><table><thead><tr><th>Indicador</th><th>Mujeres</th><th>Hombres</th><th>Total</th></tr></thead><tbody>
${row('Electores en padrón',r.mPadron,r.hPadron,t.pad)}${row('Electores que votaron',r.mVotaron,r.hVotaron,t.vot)}${row('Candidatos',r.mCandidatas,r.hCandidatos,t.can)}${row('Elegidos',r.mElegidas,r.hElegidos,t.ele)}
<tr><td>Participación</td><td>${pc(n(r.mVotaron),n(r.mPadron))}</td><td>${pc(n(r.hVotaron),n(r.hPadron))}</td><td><b>${pc(t.vot,t.pad)}</b></td></tr>
<tr><td>Elegidos / candidatos</td><td>${pc(n(r.mElegidas),n(r.mCandidatas))}</td><td>${pc(n(r.hElegidos),n(r.hCandidatos))}</td><td><b>${pc(t.ele,t.can)}</b></td></tr></tbody></table></div>
<h3>Resultados generales</h3><div class="tw"><table><thead><tr><th>Listas</th><th>Votos</th><th>%</th></tr></thead><tbody>${rows}<tr><td>Votos en blanco</td><td>${L(r.blancos)}</td><td>${pc(n(r.blancos),s)}</td></tr><tr><td>Votos nulos</td><td>${L(r.nulos)}</td><td>${pc(n(r.nulos),s)}</td></tr><tr><td><b>Total</b></td><td><b>${L(s)}</b></td><td></td></tr></tbody></table></div>${mg}
${bad(r)?`<div class="al">La suma de votos (${L(s)}) no coincide con los electores que votaron (${L(t.vot)}).</div>`:''}${r.observacion?`<h3>Observaciones</h3><p>${esc(r.observacion)}</p>`:''}${fileBlock(r)}</div>`;
  $('bp').hidden=$('bx').hidden=false}
async function xls(){const r=REP;await run(async()=>{
  if(!window.XLSX)await new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdn.sheetjs.com/xlsx-0.20.0/package/dist/xlsx.full.min.js';s.onload=ok;s.onerror=()=>ko(new Error('No se pudo cargar el exportador. Revise su conexión.'));document.head.append(s)});
  const t=T(r),c=Math.min(8,n(r.nListas)||8),a=[['SIGEL - Sistema de Gestión Electoral'],['Institución',r.institucion],['Elección',r.eleccion],['Fecha',fd(r.fecha)],['Horario',ft(r.horaInicio)+' a '+ft(r.horaFin)],[],['INDICADOR','MUJERES','HOMBRES','TOTAL'],['Electores en padrón',n(r.mPadron),n(r.hPadron),t.pad],['Electores que votaron',n(r.mVotaron),n(r.hVotaron),t.vot],['Candidatos',n(r.mCandidatas),n(r.hCandidatos),t.can],['Elegidos',n(r.mElegidas),n(r.hElegidos),t.ele],[],['LISTAS','TOTAL']];
  for(let i=1;i<=c;i++)if(n(r['l'+i])>0)a.push(['Lista '+i+(String(r.nombresListas||'').split('|')[i-1]?' - '+String(r.nombresListas).split('|')[i-1]:''),n(r['l'+i])]);
  a.push(['Votos en blanco',n(r.blancos)],['Votos nulos',n(r.nulos)],['TOTAL',sumV(r)]);
  const ws=XLSX.utils.aoa_to_sheet(a);ws['!cols']=[{wch:32},{wch:14},{wch:14},{wch:14}];
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Reporte');
  XLSX.writeFile(wb,'SIGEL_Reporte_'+r.id+'_'+String(r.institucion).replace(/[^\w-]+/g,'_')+'.xlsx')})}

/* ---------- Análisis ---------- */
function ana(){const rs=R.filter(r=>T(r).vot>0),S=k=>rs.reduce((a,r)=>a+n(r[k]),0);
  const mp=S('mPadron'),hp=S('hPadron'),mv=S('mVotaron'),hv=S('hVotaron'),mc=S('mCandidatas'),hc=S('hCandidatos'),me=S('mElegidas'),he=S('hElegidos');
  const inv=S('blancos')+S('nulos'),em=rs.reduce((a,r)=>a+sumV(r),0),db=rs.filter(bad).length;
  const M=(l,a,b)=>`<div class="m"><div><span>${l}</span><b>${pc(a,b)}</b></div><div class="pb"><i style="width:${b>0?Math.min(100,a/b*100):0}%"></i></div><small>${L(a)} de ${L(b)}</small></div>`;
  $('as').textContent=`Base: ${rs.length} proceso(s) con votación registrada. Con pocos procesos, lea los porcentajes junto a los conteos.`;
  $('ao').innerHTML=rs.length?M('Participación global (ponderada)',mv+hv,mp+hp)+M('Participación de mujeres',mv,mp)+M('Participación de hombres',hv,hp)+M('Mujeres entre los candidatos',mc,mc+hc)+M('Mujeres entre los elegidos',me,me+he)+M('Elegidas / candidatas',me,mc)+M('Elegidos / candidatos',he,hc)+M('Votos en blanco y nulos',inv,em)+M('Registros con descuadre',db,rs.length):'<p class="mu">Aún no hay procesos con votación registrada.</p>'}

/* ---------- Inicio ---------- */
function init(){buildForm();
  document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>b.dataset.v==='form'?openForm():go(b.dataset.v));
  $('nw').onclick=()=>openForm();$('fx').onclick=()=>go('dash');$('fm').onsubmit=save;
  ['q','fe','fa','fb'].forEach(i=>$(i).addEventListener('input',list));
  $('fc').onclick=()=>{['q','fe','fa','fb'].forEach(i=>$(i).value='');list()};
  $('items').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=R.find(x=>String(x.id)===b.dataset.id);if(!r)return;
    ({edit:()=>openForm(r),del:()=>askDel(r),file:()=>fileDlg(r),ver:()=>{$('rs').value=r.id;report(r);go('rep')}})[b.dataset.a]()};
  $('bg').onclick=()=>{const r=R.find(x=>String(x.id)===$('rs').value);r?report(r):toast('Seleccione un proceso','wa')};
  $('bp').onclick=()=>print();$('bx').onclick=xls;
  $('lo').onclick=()=>{['sgt','sgr','sgu'].forEach(k=>localStorage.removeItem(k));location.reload()};
  addEventListener('online',load);
  if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
  go('dash');load()}
document.addEventListener('DOMContentLoaded',init);
