/* SIGEL · Exportación a Excel con formato ejecutivo (ExcelJS, se carga solo al exportar) */
(()=>{
const K={navy:'FF002060',acc:'FF0B4F9E',lt:'FFE8F0FA',zb:'FFF5F8FC',am:'FFFFF2CC',amt:'FF7F6000',gr:'FF6B7280',bd:'FFD0D7E2',w:'FFFFFFFF',tx:'FF1F2937',win:'FFDDEBF7'};
const NF={n:'#,##0',p:'0.0%',d:'+#,##0;-#,##0;"–"',z:'+#,##0;-#,##0;"Sin diferencia"',pp:'+0.0" pp";-0.0" pp";0.0" pp"'};
const side={style:'thin',color:{argb:K.bd}},BD={top:side,bottom:side,left:side,right:side};
const fx=(formula,result)=>({formula,result});
const pf=(a,b)=>b>0?a/b:'—';
function put(ws,a,v,o={}){const c=ws.getCell(a);c.value=v;
  c.font={name:'Arial',size:o.sz||10,bold:!!o.b,italic:!!o.i,color:{argb:o.c||K.tx}};
  c.alignment={horizontal:o.h||'left',vertical:'middle',wrapText:!!o.w};
  if(o.f)c.fill={type:'pattern',pattern:'solid',fgColor:{argb:o.f}};
  if(o.bd!==0)c.border=BD;if(o.nf)c.numFmt=o.nf;return c}
const merge=(ws,a,b)=>ws.mergeCells(a+':'+b);
const hgt=(txt,w)=>Math.max(1,Math.ceil(String(txt||'').length/w))*13.5+5;
const now=()=>{const d=new Date(),p=x=>String(x).padStart(2,'0');return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes())};
const fname=s=>String(s).replace(/[^\w-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40);
async function lib(){if(window.ExcelJS)return;await new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';s.onload=ok;s.onerror=()=>ko(new Error('No se pudo cargar el exportador de Excel. Revise su conexión.'));document.head.append(s)})}
async function save(wb,name){const b=await wb.xlsx.writeBuffer(),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([b],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
const book=()=>{const wb=new ExcelJS.Workbook();wb.creator='SIGEL';wb.created=new Date();return wb};
const sheet=(wb,name,land,tab)=>wb.addWorksheet(name,{views:[{showGridLines:false}],properties:{tabColor:{argb:tab||K.navy}},
  pageSetup:{paperSize:9,orientation:land?'landscape':'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,margins:{left:.4,right:.4,top:.6,bottom:.7,header:.3,footer:.3}},
  headerFooter:{oddFooter:'&L&"Arial"&8SIGEL · Sistema de Gestión Electoral&C&"Arial"&8Página &P de &N&R&"Arial"&8Impreso &D'}});

/* ============ REPORTE INDIVIDUAL (réplica exacta de la pantalla «Reporte») ============ */
window.xlsReporte=async function(r){
  await lib();const wb=book(),ws=sheet(wb,'Reporte',false);
  ws.columns=[{width:44},{width:16},{width:16},{width:16}];
  const t=T(r),c=Math.min(8,n(r.nListas)||8),nm=String(r.nombresListas||'').split('|'),s=sumV(r),malo=bad(r);
  const v=[];for(let i=1;i<=c;i++)v.push(n(r['l'+i]));
  const srt=[...v].sort((a,b)=>b-a),mx=srt[0]||0,dif=(srt[0]||0)-(srt[1]||0);
  const H=(y,h)=>{ws.getRow(y).height=h};
  const lines=(txt,w)=>String(txt||'').split('\n').reduce((a,p)=>a+Math.max(1,Math.ceil(p.length/w)),0);
  /* escribe una fila con celdas B:C (o A:D) combinadas manteniendo bordes en todas las celdas del rango */
  const span=(y,c1,c2,val,o)=>{const cs='ABCD',i1=cs.indexOf(c1),i2=cs.indexOf(c2);
    for(let i=i1;i<=i2;i++)put(ws,cs[i]+y,i===i1?val:null,o);if(i2>i1)merge(ws,c1+y,c2+y)};
  /* Título */
  span(1,'A','D','SIGEL - Sistema de Gestión Electoral',{b:1,sz:16,c:K.w,f:K.navy,h:'center',w:1,bd:0});H(1,34);H(2,8);
  /* Datos generales */
  const hor=ft(r.horaInicio)||ft(r.horaFin)?(ft(r.horaInicio)||'—')+' a '+(ft(r.horaFin)||'—'):'—';
  [['Institución',r.institucion],['Elección',r.eleccion],['Fecha',fd(r.fecha)],['Horario',hor],['Modalidad',r.modalidad],['Tipo de institución',r.tipoInst],['Estado',r.estado]].forEach(([l,val],i)=>{
    const y=3+i,txt=String(val==null||val===''?'—':val);
    put(ws,'A'+y,l,{b:1,c:K.acc,f:K.lt,w:1});span(y,'B','D',txt,{w:1});
    H(y,Math.max(19,lines(txt,50)*13.5+6))});
  H(10,12);
  /* Cuadro 1: indicadores */
  ['INDICADOR','MUJERES','HOMBRES','TOTAL'].forEach((h,i)=>put(ws,'ABCD'[i]+11,h,{b:1,c:K.w,f:K.navy,h:i?'center':'left',w:1}));H(11,22);
  const mp=n(r.mPadron),hp=n(r.hPadron),mv=n(r.mVotaron),hv=n(r.hVotaron),mc=n(r.mCandidatas),hc=n(r.hCandidatos),me=n(r.mElegidas),he=n(r.hElegidos);
  const L1=(y,lab,B,C,D,nf)=>{const f=y%2?K.zb:K.w;put(ws,'A'+y,lab,{f,w:1});
    [B,C,D].forEach((x,i)=>put(ws,'BCD'[i]+y,x,{f,h:'center',nf,b:i===2,w:1}));H(y,20)};
  L1(12,'Electores en padrón',mp,hp,fx('SUM(B12:C12)',t.pad),NF.n);
  L1(13,'Electores que votaron',mv,hv,fx('SUM(B13:C13)',t.vot),NF.n);
  L1(14,'Candidatos',mc,hc,fx('SUM(B14:C14)',t.can),NF.n);
  L1(15,'Elegidos',me,he,fx('SUM(B15:C15)',t.ele),NF.n);
  L1(16,'Participación',...['B','C','D'].map((k,i)=>fx(`IF(${k}12>0,${k}13/${k}12,"—")`,pf([mv,hv,t.vot][i],[mp,hp,t.pad][i]))),NF.p);
  L1(17,'Elegidos / candidatos',...['B','C','D'].map((k,i)=>fx(`IF(${k}14>0,${k}15/${k}14,"—")`,pf([me,he,t.ele][i],[mc,hc,t.can][i]))),NF.p);
  H(18,12);
  /* Cuadro 2: resultados por lista (solo listas con votos, como en pantalla) */
  put(ws,'A19','LISTAS',{b:1,c:K.w,f:K.navy,w:1});span(19,'B','C','VOTOS',{b:1,c:K.w,f:K.navy,h:'center',w:1});put(ws,'D19','%',{b:1,c:K.w,f:K.navy,h:'center',w:1});H(19,22);
  const shown=v.map((x,i)=>({x,i})).filter(o=>o.x>0),a0=20,a1=a0+shown.length-1,rb=a0+shown.length,rn=rb+1,rt=rn+1;
  const row2=(y,lab,x,o={})=>{const f=o.f||((y-a0)%2?K.zb:K.w);
    put(ws,'A'+y,lab,{f,b:o.b,c:o.c,w:1});span(y,'B','C',x,{f,h:'center',nf:NF.n,b:o.b,c:o.c,w:1});
    put(ws,'D'+y,o.d===undefined?fx(`IF($B$${rt}>0,B${y}/$B$${rt},"—")`,pf(o.raw,s)):o.d,{f,h:'center',nf:NF.p,b:o.b,w:1});H(y,o.hh||20)};
  shown.forEach((o,k)=>row2(a0+k,'Lista '+(o.i+1)+(nm[o.i]?' · '+nm[o.i]:''),o.x,{b:o.x===mx,raw:o.x}));
  row2(rb,'Votos en blanco',n(r.blancos),{raw:n(r.blancos)});
  row2(rn,'Votos nulos',n(r.nulos),{raw:n(r.nulos)});
  row2(rt,'Total',fx(`SUM(B${a0}:B${rn})`,s),{f:K.lt,b:1,c:K.acc,d:null,hh:22});
  ws.getCell('D'+rt).font={name:'Arial',size:10,color:{argb:K.tx}};
  /* Diferencia 1.ª − 2.ª lista */
  let y=rt+1;
  if(c>1&&mx>0){const rg=`B${a0}:B${a1}`,two=shown.length>1,d1=two?`LARGE(${rg},1)-LARGE(${rg},2)`:`MAX(${rg})`;
    merge(ws,'A'+y,'D'+y);put(ws,'A'+y,fx(`"Diferencia entre la 1.ª y la 2.ª lista: "&FIXED(${d1},0)&" votos ("&IF(B${rt}>0,FIXED((${d1})/B${rt}*100,1),"—")&" puntos porcentuales)."`,
      `Diferencia entre la 1.ª y la 2.ª lista: ${L(dif)} votos (${s>0?(dif/s*100).toFixed(1):'—'} puntos porcentuales).`),{c:K.gr,i:1,w:1,bd:0});H(y,22);y++}
  /* Alerta y observaciones (también aparecen en pantalla) */
  if(malo){H(y,8);y++;span(y,'A','D','ALERTA: la suma de votos ('+L(s)+') no coincide con los electores que votaron ('+L(t.vot)+').',{f:K.am,c:K.amt,b:1,w:1});H(y,Math.max(22,lines('x'.repeat(110),88)*13.5+6));y++}
  if(r.observacion){H(y,8);y++;span(y,'A','D','OBSERVACIONES',{b:1,c:K.acc,f:K.lt,bd:0});H(y,20);y++;
    span(y,'A','D',String(r.observacion),{w:1,h:'left',bd:0});H(y,lines(r.observacion,88)*13.5+8);y++}
  ws.pageSetup.printArea='A1:D'+(y-1);
  ws.headerFooter.oddFooter='&L&"Arial"&8SIGEL · Registro #'+String(r.id).replace(/&/g,'&&')+'&C&"Arial"&8Página &P de &N&R&"Arial"&8Generado '+now();
  await save(wb,'SIGEL_Reporte_'+r.id+'_'+fname(r.institucion)+'.xlsx')};

/* ============ CONSOLIDADO (varios procesos) ============ */
window.xlsConsolidado=async function(rs,filtro){
  if(!rs.length)throw new Error('No hay registros para exportar con los filtros actuales.');
  await lib();rs=[...rs].sort((a,b)=>d10(a.fecha).localeCompare(d10(b.fecha))||String(a.id).localeCompare(String(b.id)));
  const wb=book(),N=rs.length,y0=5,y1=y0+N-1,yt=y1+1,S=f=>rs.reduce((a,r)=>a+f(r),0);
  /* ---- Hoja 1: Consolidado ---- */
  const ws=sheet(wb,'Consolidado',true);
  const C1=[['ID',8],['Institución',30],['Elección',36],['Fecha',11],['Estado',12],['Padrón',11],['Votaron',11],['Participación',13],['Candidatas',11],['Candidatos',11],['Elegidas',10],['Elegidos',10],['% mujeres elegidas',13],['Votos válidos',11],['En blanco',10],['Nulos',10],['Total emitidos',11],['Diferencia',11],['Observaciones',44]];
  const col=i=>String.fromCharCode(65+i);ws.columns=C1.map(c=>({width:c[1]}));
  merge(ws,'A1','S1');put(ws,'A1','CONSOLIDADO DE PROCESOS ELECTORALES',{b:1,sz:14,c:K.w,f:K.navy,h:'center',bd:0});ws.getRow(1).height=30;
  merge(ws,'A2','S2');put(ws,'A2',N+' proceso(s)   |   '+filtro+'   |   Generado el '+now(),{c:K.acc,i:1,bd:0});
  [['A','E','IDENTIFICACIÓN'],['F','H','ELECTORES'],['I','M','CANDIDATOS Y ELEGIDOS'],['N','R','VOTACIÓN Y CONTROL'],['S','S','NOTAS']].forEach(g=>{if(g[0]!==g[1])merge(ws,g[0]+3,g[1]+3);put(ws,g[0]+3,g[2],{b:1,c:K.acc,f:K.lt,h:'center'})});
  C1.forEach((c,i)=>put(ws,col(i)+4,c[0],{b:1,c:K.w,f:K.navy,h:i>2&&i<18?'center':'left',w:1}));ws.getRow(4).height=32;
  rs.forEach((r,k)=>{const y=y0+k,t=T(r),s=sumV(r),va=s-n(r.blancos)-n(r.nulos),malo=bad(r),f=k%2?K.zb:K.w,fa=malo?K.am:f,mc=n(r.mCandidatas),hc=n(r.hCandidatos),me=n(r.mElegidas),he=n(r.hElegidos);
    const nota=r.observacion?String(r.observacion):malo?'Descuadre sin justificar':(r.estado==='Finalizado'&&t.vot===0?'Sin resultados registrados':'');
    const V=[String(r.id),String(r.institucion),String(r.eleccion),fd(r.fecha),r.estado,t.pad,t.vot,fx(`IF(AND(F${y}>0,G${y}>0),G${y}/F${y},"—")`,t.vot>0?pf(t.vot,t.pad):'—'),mc,hc,me,he,fx(`IF(K${y}+L${y}>0,K${y}/(K${y}+L${y}),"—")`,pf(me,me+he)),va,n(r.blancos),n(r.nulos),fx(`N${y}+O${y}+P${y}`,s),fx(`Q${y}-G${y}`,s-t.vot),nota];
    V.forEach((x,i)=>put(ws,col(i)+y,x,{f:i>=13?fa:f,h:i<2||i===2||i===18?'left':'center',w:i===2||i===18||i===1,nf:i===7||i===12?NF.p:i===17?NF.d:i>4&&i<18?NF.n:undefined,b:malo&&i===17,c:malo&&(i===17||i===18)?K.amt:K.tx}));
    ws.getRow(y).height=Math.max(hgt(r.eleccion,40),hgt(r.institucion,31),hgt(nota,48))});
  const dn=`G${y0}:G${y1}`,pd=`F${y0}:F${y1}`,den=S(r=>T(r).vot>0?T(r).pad:0),tv=S(r=>T(r).vot),te=S(r=>n(r.mElegidas)),th=S(r=>n(r.hElegidos));
  const sum={5:S(r=>T(r).pad),6:tv,8:S(r=>n(r.mCandidatas)),9:S(r=>n(r.hCandidatos)),10:te,11:th,13:S(r=>sumV(r)-n(r.blancos)-n(r.nulos)),14:S(r=>n(r.blancos)),15:S(r=>n(r.nulos)),16:S(r=>sumV(r)),17:S(r=>sumV(r)-T(r).vot)};
  for(let i=0;i<19;i++){const a=col(i)+yt;let v='',nf;
    if(i===1)v='TOTAL GENERAL ('+N+' proceso'+(N>1?'s':'')+')';
    else if(sum[i]!==undefined){v=fx(`SUM(${col(i)}${y0}:${col(i)}${y1})`,sum[i]);nf=i===17?NF.d:NF.n}
    else if(i===7){v=fx(`IF(SUMIF(${dn},">0",${pd})>0,SUM(${dn})/SUMIF(${dn},">0",${pd}),"—")`,pf(tv,den));nf=NF.p}
    else if(i===12){v=fx(`IF(K${yt}+L${yt}>0,K${yt}/(K${yt}+L${yt}),"—")`,pf(te,te+th));nf=NF.p}
    else if(i===18)v=fx(`COUNTIF(R${y0}:R${y1},"<>0")&" proceso(s) con diferencia"`,S(r=>bad(r)?1:0)+' proceso(s) con diferencia');
    put(ws,a,v,{f:K.lt,b:1,h:i<3||i===18?'left':'center',nf})}
  ws.getRow(yt).height=22;
  [ 'Participación total y % de mujeres elegidas son ponderados (suma de numeradores ÷ suma de denominadores), no promedios simples. La participación total solo incluye procesos con votación registrada.',
    'Celdas en ámbar: la suma de votos no coincide con los electores que votaron. "Diferencia" = total emitidos − electores que votaron.'].forEach((tx,i)=>{const y=yt+2+i;merge(ws,'A'+y,'S'+y);put(ws,'A'+y,tx,{c:K.gr,i:1,sz:8,bd:0,w:1})});
  ws.views=[{state:'frozen',xSplit:3,ySplit:4,showGridLines:false}];ws.autoFilter='A4:S'+y1;ws.pageSetup.printTitlesRow='1:4';ws.pageSetup.printArea='A1:S'+(yt+3);
  /* ---- Hoja 2: Género ---- */
  const wg=sheet(wb,'Género',true,K.acc);
  const C2=[['ID',8],['Institución',30],['Padrón mujeres',12],['Padrón hombres',12],['Votaron mujeres',12],['Votaron hombres',12],['Participación mujeres',13],['Participación hombres',13],['Brecha (M − H)',12],['Candidatas',11],['Candidatos',11],['Elegidas',10],['Elegidos',10],['Tasa de elección mujeres',13],['Tasa de elección hombres',13]];
  wg.columns=C2.map(c=>({width:c[1]}));
  merge(wg,'A1','O1');put(wg,'A1','ANÁLISIS POR SEXO: PARTICIPACIÓN Y REPRESENTACIÓN',{b:1,sz:14,c:K.w,f:K.navy,h:'center',bd:0});wg.getRow(1).height=30;
  merge(wg,'A2','O2');put(wg,'A2',N+' proceso(s)   |   '+filtro+'   |   Generado el '+now(),{c:K.acc,i:1,bd:0});
  [['A','B','IDENTIFICACIÓN'],['C','D','PADRÓN'],['E','F','VOTARON'],['G','I','PARTICIPACIÓN'],['J','K','CANDIDATOS'],['L','M','ELEGIDOS'],['N','O','TASA DE ELECCIÓN']].forEach(g=>{merge(wg,g[0]+3,g[1]+3);put(wg,g[0]+3,g[2],{b:1,c:K.acc,f:K.lt,h:'center'})});
  C2.forEach((c,i)=>put(wg,col(i)+4,c[0],{b:1,c:K.w,f:K.navy,h:i>1?'center':'left',w:1}));wg.getRow(4).height=44;
  rs.forEach((r,k)=>{const y=y0+k,f=k%2?K.zb:K.w,mp=n(r.mPadron),hp=n(r.hPadron),mv=n(r.mVotaron),hv=n(r.hVotaron),mc=n(r.mCandidatas),hc=n(r.hCandidatos),me=n(r.mElegidas),he=n(r.hElegidos);
    const hr=mv+hv>0,gm=hr&&mp>0?mv/mp:null,gh=hr&&hp>0?hv/hp:null;
    const V=[String(r.id),String(r.institucion),mp,hp,mv,hv,fx(`IF(AND(C${y}>0,E${y}+F${y}>0),E${y}/C${y},"—")`,hr?pf(mv,mp):'—'),fx(`IF(AND(D${y}>0,E${y}+F${y}>0),F${y}/D${y},"—")`,hr?pf(hv,hp):'—'),fx(`IF(AND(ISNUMBER(G${y}),ISNUMBER(H${y})),(G${y}-H${y})*100,"—")`,gm!==null&&gh!==null?(gm-gh)*100:'—'),mc,hc,me,he,fx(`IF(AND(J${y}>0,E${y}+F${y}>0),L${y}/J${y},"—")`,hr?pf(me,mc):'—'),fx(`IF(AND(K${y}>0,E${y}+F${y}>0),M${y}/K${y},"—")`,hr?pf(he,hc):'—')];
    V.forEach((x,i)=>put(wg,col(i)+y,x,{f,h:i<2?'left':'center',w:i===1,nf:i===6||i===7||i>12?NF.p:i===8?NF.pp:NF.n}));wg.getRow(y).height=hgt(r.institucion,31)});
  const ok=r=>T(r).vot>0,G=(f)=>S(r=>f(r)),gs={2:G(r=>n(r.mPadron)),3:G(r=>n(r.hPadron)),4:G(r=>n(r.mVotaron)),5:G(r=>n(r.hVotaron)),9:G(r=>n(r.mCandidatas)),10:G(r=>n(r.hCandidatos)),11:G(r=>n(r.mElegidas)),12:G(r=>n(r.hElegidos))};
  const em=rs.filter(ok).reduce((a,r)=>a+n(r.mPadron),0),eh=rs.filter(ok).reduce((a,r)=>a+n(r.hPadron),0);
  const sp=(c)=>`SUMPRODUCT(--((E${y0}:E${y1}+F${y0}:F${y1})>0),${c}${y0}:${c}${y1})`;
  for(let i=0;i<15;i++){const a=col(i)+yt;let v='',nf=NF.n;
    if(i===1)v='TOTAL GENERAL ('+N+' proceso'+(N>1?'s':'')+')';
    else if(gs[i]!==undefined)v=fx(`SUM(${col(i)}${y0}:${col(i)}${y1})`,gs[i]);
    else if(i===6){v=fx(`IF(${sp('C')}>0,E${yt}/${sp('C')},"—")`,pf(gs[4],em));nf=NF.p}
    else if(i===7){v=fx(`IF(${sp('D')}>0,F${yt}/${sp('D')},"—")`,pf(gs[5],eh));nf=NF.p}
    else if(i===8){v=fx(`IF(AND(ISNUMBER(G${yt}),ISNUMBER(H${yt})),(G${yt}-H${yt})*100,"—")`,em>0&&eh>0?(gs[4]/em-gs[5]/eh)*100:'—');nf=NF.pp}
    else if(i===13){v=fx(`IF(J${yt}>0,L${yt}/J${yt},"—")`,pf(gs[11],gs[9]));nf=NF.p}
    else if(i===14){v=fx(`IF(K${yt}>0,M${yt}/K${yt},"—")`,pf(gs[12],gs[10]));nf=NF.p}
    put(wg,a,v,{f:K.lt,b:1,h:i<2?'left':'center',nf})}
  wg.getRow(yt).height=22;
  ['Participación = electores que votaron ÷ padrón, por sexo. La participación total solo incluye procesos con votación registrada. Brecha en puntos porcentuales (pp): positiva = mayor participación de mujeres.',
   'Tasa de elección = elegidos ÷ candidatos, por sexo. Con pocos procesos, interprete los porcentajes junto a los conteos.'].forEach((tx,i)=>{const y=yt+2+i;merge(wg,'A'+y,'O'+y);put(wg,'A'+y,tx,{c:K.gr,i:1,sz:8,bd:0,w:1});wg.getRow(y).height=24});
  wg.views=[{state:'frozen',xSplit:2,ySplit:4,showGridLines:false}];wg.pageSetup.printTitlesRow='1:4';wg.pageSetup.printArea='A1:O'+(yt+3);
  await save(wb,'SIGEL_Consolidado_'+new Date().toISOString().slice(0,10)+'.xlsx')};
})();
