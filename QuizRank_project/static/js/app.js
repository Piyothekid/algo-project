const COLORS=['#3478ee','#28a45d','#f28a25','#8751df','#80bd2e','#e11d74','#0ea5e9','#eab308','#14b8a6','#ef4444'];
const PRESETS={
  standar:{n:['Kuis Informatika','Kuis Matematika','Kuis Pengetahuan Umum','Kuis Bahasa Indonesia','Kuis IPA'],l:[[1,2],[2],[0,3],[0],[]]},
  dangling:{n:['Kuis A','Kuis B','Kuis C','Kuis D'],l:[[1,2],[2],[3],[]]},
  trap:{n:['Kuis A','Kuis B','Kuis C','Kuis D'],l:[[1],[0,2],[3],[2]]},
  kosong:{n:['Halaman 1','Halaman 2'],l:[[1],[]]}
};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const ID=i=>String.fromCharCode(65+i), f6=x=>x.toFixed(6), f4=x=>x.toFixed(4);
let pages=[], res=null, stepState=null, prevOrder=null;
const T={beranda:'Beranda',kumpulan:'Kumpulan Halaman',detail:'Detail Halaman',graf:'Visualisasi Graf',ranking:'Hasil Ranking',analisis:'Analisis Lanjutan'};

function loadPreset(k){const p=PRESETS[k];pages=p.n.map((n,i)=>({name:n,links:[...p.l[i]]}));invalidate();renderAll()}
function invalidate(){res=null;stepState=null}
const params=()=>({d:+$('#damping').value,max:+$('#iterasi').value,eps:+$('#epsilon').value});

// ---- PageRank ----
function iterate(g,r,d){
  const n=g.length,nr=Array(n).fill((1-d)/n);let dang=0;
  g.forEach((p,i)=>{if(!p.links.length)dang+=r[i];else p.links.forEach(j=>nr[j]+=d*r[i]/p.links.length)});
  return nr.map(x=>x+d*dang/n);
}
function pagerank(g,d,max,eps){
  const n=g.length;let r=Array(n).fill(1/n),hist=[r],conv=false;
  for(let k=0;k<max;k++){const nr=iterate(g,r,d),diff=nr.reduce((s,x,i)=>s+Math.abs(x-r[i]),0);r=nr;hist.push(r);if(eps&&diff<eps){conv=true;break}}
  return{rank:r,hist,iters:hist.length-1,conv};
}
const order=r=>r.map((v,i)=>i).sort((a,b)=>r[b]-r[a]);

// ---- navigasi ----
function setPage(p){
  $$('.page-section').forEach(s=>s.classList.toggle('active',s.id==='page-'+p));
  $$('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.page===(p==='detail'?'kumpulan':p)));
  $('#page-title').textContent=T[p];$('#sidebar').classList.remove('open');window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
  const n=e.target.closest('[data-page]'),g=e.target.closest('[data-goto]');
  if(n)setPage(n.dataset.page);if(g)setPage(g.dataset.goto);
});

// ---- editor ----
function renderEditor(){
  const h='<thead><tr><th>ID</th><th>Halaman kuis</th>'+pages.map((_,i)=>`<th title="Link ke ${ID(i)}">→${ID(i)}</th>`).join('')+'<th></th></tr></thead>';
  const b=pages.map((p,i)=>`<tr><td><span class="badge" style="background:${COLORS[i%10]}">${ID(i)}</span></td>
   <td><input type="text" value="${p.name.replace(/"/g,'&quot;')}" data-name="${i}"></td>
   ${pages.map((_,j)=>`<td>${i===j?'–':`<input type="checkbox" data-i="${i}" data-j="${j}" ${p.links.includes(j)?'checked':''}>`}</td>`).join('')}
   <td><button class="del" data-del="${i}" title="Hapus">✕</button></td></tr>`).join('');
  $('#editor').innerHTML=h+'<tbody>'+b+'</tbody>';
}
$('#editor').addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.name!==undefined){pages[t.dataset.name].name=t.value||'Tanpa nama';invalidate();renderAll(true);return}
  if(t.dataset.i!==undefined){const p=pages[t.dataset.i],j=+t.dataset.j;p.links=t.checked?[...p.links,j]:p.links.filter(x=>x!==j);invalidate();renderAll(true)}
});
$('#editor').addEventListener('click',e=>{
  const d=e.target.dataset.del;if(d===undefined)return;
  if(pages.length<=2)return alert('Minimal 2 halaman.');
  const k=+d;pages.splice(k,1);pages.forEach(p=>p.links=p.links.filter(x=>x!==k).map(x=>x>k?x-1:x));invalidate();renderAll();
});
$('#add-page').onclick=()=>{if(pages.length>=10)return alert('Maksimal 10 halaman.');pages.push({name:'Halaman '+(pages.length+1),links:[]});invalidate();renderAll()};

// ---- hitung ----
function setStatus(m,ok){$('#status').textContent=m;['#result-status','#ranking-status'].forEach(s=>{$(s).textContent=ok?'✓ Perhitungan berhasil':'Belum dihitung';$(s).classList.toggle('ok',!!ok)})}
function finish(r,msg){
  const old=res?order(res.rank).map(i=>pages[i].name):prevOrder;
  res=r;stepState=null;
  setStatus(msg,true);renderResults(old);renderGraphs();renderAnalysis();
  prevOrder=order(r.rank).map(i=>pages[i].name);
}
$('#hitung-btn').onclick=()=>{const{d,max,eps}=params();const r=pagerank(pages,d,max,eps);
  finish(r,`Selesai: ${r.iters} iterasi${r.conv?' (konvergen, ε terpenuhi)':''}.`)};
$('#mulai-btn').onclick=()=>{setPage('beranda');$('#pengaturan').scrollIntoView({behavior:'smooth'})};
$('#step-btn').onclick=()=>{
  const{d}=params();
  if(!stepState)stepState={r:Array(pages.length).fill(1/pages.length),hist:[Array(pages.length).fill(1/pages.length)]};
  const nr=iterate(pages,stepState.r,d),diff=nr.reduce((s,x,i)=>s+Math.abs(x-stepState.r[i]),0);
  stepState.r=nr;stepState.hist.push(nr);
  const old=prevOrder;res={rank:nr,hist:stepState.hist,iters:stepState.hist.length-1};
  setStatus(`Iterasi ke-${res.iters}: perubahan total = ${diff.toExponential(2)}`,true);
  renderResults(old);renderGraphs();renderAnalysis();
};
$('#reset-btn').onclick=()=>{invalidate();prevOrder=null;setStatus('Hasil direset.',false);renderAll()};
['#damping','#iterasi','#epsilon'].forEach(s=>$(s).onchange=()=>{invalidate();renderAll(true)});
$('#preset').onchange=e=>e.target.value==='server'?loadServer():loadPreset(e.target.value);

// ---- hasil ----
function renderResults(old){
  if(!res){
    $('#ranking-table').innerHTML='<tr><td colspan="3" class="empty">Tekan “Hitung PageRank” untuk melihat hasil.</td></tr>';
    $('#full-ranking-table').innerHTML='<tr><td colspan="6" class="empty">Belum ada hasil perhitungan.</td></tr>';
    setStatusPills(false);return;
  }
  const o=order(res.rank),mx=Math.max(...res.rank);
  $('#ranking-table').innerHTML=o.map((i,k)=>`<tr><td>${k+1}</td><td><span class="badge" style="background:${COLORS[i%10]}">${ID(i)}</span> ${pages[i].name}</td><td><b>${f6(res.rank[i])}</b></td></tr>`).join('');
  $('#full-ranking-table').innerHTML=o.map((i,k)=>{
    let dl='–';if(old){const was=old.indexOf(pages[i].name);if(was>=0&&was!==k)dl=was>k?`<span class="up">▲ ${was-k}</span>`:`<span class="down">▼ ${k-was}</span>`}
    return `<tr><td>${k+1}</td><td><span class="badge" style="background:${COLORS[i%10]}">${ID(i)}</span></td><td>${pages[i].name}</td><td><b>${f6(res.rank[i])}</b></td><td>${dl}</td><td><div class="bar"><i style="width:${res.rank[i]/mx*100}%"></i></div></td></tr>`}).join('');
}
function setStatusPills(ok){['#result-status','#ranking-status'].forEach(s=>{$(s).textContent=ok?'✓ Perhitungan berhasil':'Belum dihitung';$(s).classList.toggle('ok',ok)})}
$('#export-btn').onclick=()=>{
  if(!res)return alert('Hitung PageRank dulu.');
  const rows=['Peringkat,ID,Halaman,PageRank',...order(res.rank).map((i,k)=>`${k+1},${ID(i)},"${pages[i].name}",${f6(res.rank[i])}`)];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download='pagerank.csv';a.click();
};

// ---- graf ----
function graphSVG(w,h,uid){
  const n=pages.length,cx=w/2,cy=h/2,R=Math.min(w,h)/2-70,mx=res?Math.max(...res.rank):0;
  const pos=pages.map((_,i)=>{const a=-Math.PI/2+2*Math.PI*i/n;return[cx+R*Math.cos(a),cy+R*Math.sin(a)]});
  const rad=i=>res?20+res.rank[i]/mx*24:26;
  let s=`<svg viewBox="0 0 ${w} ${h}"><defs><marker id="ar-${uid}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto"><path d="M0 0L10 5L0 10z" fill="#6d3fd9"/></marker></defs>`;
  pages.forEach((p,i)=>p.links.forEach(j=>{
    const[x1,y1]=pos[i],[x2,y2]=pos[j],dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
    const sx=x1+ux*rad(i),sy=y1+uy*rad(i),ex=x2-ux*(rad(j)+4),ey=y2-uy*(rad(j)+4);
    const mx2=(sx+ex)/2-uy*22,my2=(sy+ey)/2+ux*22;
    s+=`<path d="M${sx} ${sy}Q${mx2} ${my2} ${ex} ${ey}" fill="none" stroke="#6d3fd9" stroke-width="2" opacity=".85" marker-end="url(#ar-${uid})"/>`}));
  pages.forEach((p,i)=>{const[x,y]=pos[i];
    s+=`<g class="node" data-node="${i}"><circle cx="${x}" cy="${y}" r="${rad(i)}" fill="${COLORS[i%10]}"/><text x="${x}" y="${y+5}" text-anchor="middle" fill="#fff" font-weight="800" font-size="15">${ID(i)}</text>${res?`<text x="${x}" y="${y+rad(i)+16}" text-anchor="middle" fill="currentColor" font-size="12">${f4(res.rank[i])}</text>`:''}</g>`});
  return s+'</svg>';
}
function renderGraphs(){
  $('#mini-graph').innerHTML=graphSVG(420,300,'mini');$('#large-graph').innerHTML=graphSVG(800,520,'large');
  $('#legend').innerHTML=pages.map((p,i)=>`<span><span class="badge" style="background:${COLORS[i%10]}">${ID(i)}</span> ${p.name}</span>`).join('');
}
document.addEventListener('click',e=>{const n=e.target.closest('[data-node]');if(n)showDetail(+n.dataset.node)});

// ---- kumpulan & detail ----
function renderList(){
  $('#daftar-halaman').innerHTML=pages.map((p,i)=>`<button class="page-card" data-open="${i}"><span class="badge" style="background:${COLORS[i%10]}">${ID(i)}</span><h4>${p.name}</h4><span class="muted">${p.links.length} tautan keluar</span></button>`).join('');
}
document.addEventListener('click',e=>{const c=e.target.closest('[data-open]');if(c)showDetail(+c.dataset.open)});
function showDetail(i){
  const p=pages[i],inb=pages.map((q,k)=>q.links.includes(i)?k:-1).filter(k=>k>=0);
  const chips=a=>a.length?a.map(k=>`<span class="chip">${ID(k)} · ${pages[k].name}</span>`).join(''):'<span class="muted">Tidak ada</span>';
  const pos=res?order(res.rank).indexOf(i)+1:null;
  $('#detail-halaman').innerHTML=`<h2><span class="badge" style="background:${COLORS[i%10]}">${ID(i)}</span> ${p.name}</h2>
   <p><b>Nilai PageRank:</b> ${res?`${f6(res.rank[i])} (peringkat ${pos})`:'belum dihitung'}</p>
   <p><b>Tautan keluar (${p.links.length}):</b><br>${chips(p.links)}</p><p><b>Tautan masuk (${inb.length}):</b><br>${chips(inb)}</p>
   ${p.links.length?'':'<div class="note-box">Halaman ini adalah <b>dangling node</b>: tidak punya tautan keluar, sehingga nilainya dibagi rata ke semua halaman.</div>'}`;
  setPage('detail');
}

// ---- analisis ----
function matrices(d){
  const n=pages.length;
  const adj=pages.map(p=>Array.from({length:n},(_,j)=>p.links.includes(j)?1:0));
  const G=pages.map((p,i)=>Array.from({length:n},(_,j)=>{const P=p.links.length?(p.links.includes(j)?1/p.links.length:0):1/n;return d*P+(1-d)/n}));
  return{adj,G};
}
const mt=(m,fmt)=>'<thead><tr><th></th>'+m.map((_,j)=>`<th>${ID(j)}</th>`).join('')+'</tr></thead><tbody>'+m.map((r,i)=>`<tr><th>${ID(i)}</th>${r.map(v=>`<td>${fmt(v)}</td>`).join('')}</tr>`).join('')+'</tbody>';
function renderFormula(){
  const{d}=params(),n=pages.length,t=(1-d)/n;
  $('#formula-mini').innerHTML=`PR(p) = (1−d)/N + d · Σ PR(q)/L(q)<br>d = ${d}, N = ${n} → (1−d)/N = ${t.toFixed(4)}`;
  const dang=pages.map((p,i)=>p.links.length?-1:i).filter(i=>i>=0);
  $('#formula-full').innerHTML=`PR(p) = (1−d)/N + d · Σ<sub>q→p</sub> PR(q) / L(q)<br><br>d = ${d} · N = ${n} · (1−d)/N = ${t.toFixed(4)}<br>Nilai awal: PR = 1/N = ${(1/n).toFixed(4)} untuk semua halaman.<br>`+
   pages.map((p,i)=>{const src=pages.map((q,k)=>q.links.includes(i)?`PR(${ID(k)})/${q.links.length}`:null).filter(Boolean);
    return `<br>PR(${ID(i)}) = ${t.toFixed(4)} + ${d}·(${src.length?src.join(' + '):'0'}${dang.length?' + dangling/N':''})`}).join('')+
   (dang.length?`<br><br>Dangling node: ${dang.map(ID).join(', ')} (tanpa tautan keluar). Nilainya dibagi rata ke semua halaman.`:'');
}
function renderAnalysis(){
  renderFormula();const{d}=params(),{adj,G}=matrices(d);
  $('#adj-table').innerHTML=mt(adj,v=>v);$('#google-table').innerHTML=mt(G,f4);
  // konvergensi
  if(res){
    const H=res.hist,n=pages.length,W=800,Hh=300,m=40,mx=Math.max(...H.flat()),K=H.length-1||1;
    let s=`<svg viewBox="0 0 ${W} ${Hh}"><g stroke="currentColor" opacity=".25"><line x1="${m}" y1="${Hh-m}" x2="${W-10}" y2="${Hh-m}"/><line x1="${m}" y1="10" x2="${m}" y2="${Hh-m}"/></g>`;
    for(let i=0;i<n;i++){s+=`<polyline fill="none" stroke="${COLORS[i%10]}" stroke-width="2.5" points="${H.map((r,k)=>`${m+k/K*(W-m-10)},${Hh-m-r[i]/mx*(Hh-m-20)}`).join(' ')}"/>`}
    s+=`<text x="${m}" y="${Hh-12}" font-size="12" fill="currentColor">iterasi 0</text><text x="${W-60}" y="${Hh-12}" font-size="12" fill="currentColor">iterasi ${K}</text><text x="6" y="22" font-size="12" fill="currentColor">${mx.toFixed(3)}</text></svg>`;
    $('#chart').innerHTML=s;
    const shown=H.map((r,k)=>k).filter(k=>k<=5||k===H.length-1);
    $('#steps-table').innerHTML='<thead><tr><th>Iterasi</th>'+pages.map((_,i)=>`<th>${ID(i)}</th>`).join('')+'</tr></thead><tbody>'+shown.map(k=>`<tr><td>${k}</td>${H[k].map(v=>`<td>${f6(v)}</td>`).join('')}</tr>`).join('')+'</tbody>';
  }else{$('#chart').innerHTML='<p class="empty">Belum ada data. Hitung PageRank dulu.</p>';$('#steps-table').innerHTML=''}
  // damping
  const{max,eps}=params(),ds=[.8,.85,.9],rs=ds.map(x=>pagerank(pages,x,max,eps).rank);
  $('#damp-table').innerHTML='<thead><tr><th>Halaman</th>'+ds.map(x=>`<th>d = ${x}</th>`).join('')+'</tr></thead><tbody>'+pages.map((p,i)=>`<tr><td><span class="badge" style="background:${COLORS[i%10]}">${ID(i)}</span> ${p.name}</td>${rs.map(r=>`<td>${f6(r[i])} <span class="muted">(#${order(r).indexOf(i)+1})</span></td>`).join('')}</tr>`).join('')+'</tbody>';
  // what-if
  const opts=[];pages.forEach((p,i)=>p.links.forEach(j=>opts.push(`<option value="${i}-${j}">${ID(i)} → ${ID(j)} (${p.name} → ${pages[j].name})</option>`)));
  const cur=$('#whatif-link').value;$('#whatif-link').innerHTML=opts.join('')||'<option value="">Tidak ada tautan</option>';if(cur)$('#whatif-link').value=cur;
}
$('#whatif-btn').onclick=()=>{
  const v=$('#whatif-link').value;if(!v)return;const[i,j]=v.split('-').map(Number),{d,max,eps}=params();
  const g=pages.map((p,k)=>({name:p.name,links:k===i?p.links.filter(x=>x!==j):p.links}));
  const a=pagerank(pages,d,max,eps).rank,b=pagerank(g,d,max,eps).rank,oa=order(a),ob=order(b);
  $('#whatif-table').innerHTML=`<thead><tr><th>Halaman</th><th>Sebelum</th><th>Sesudah</th><th>Selisih</th><th>Peringkat</th></tr></thead><tbody>`+pages.map((p,k)=>{
    const df=b[k]-a[k],ra=oa.indexOf(k)+1,rb=ob.indexOf(k)+1;
    return `<tr><td>${ID(k)} · ${p.name}</td><td>${f6(a[k])}</td><td>${f6(b[k])}</td><td class="${df>0?'up':df<0?'down':''}">${df>0?'+':''}${f6(df)}</td><td>#${ra} → #${rb}</td></tr>`}).join('')+'</tbody>';
};
$('#surf-btn').onclick=()=>{
  const N=+$('#surf-n').value,{d,max,eps}=params(),n=pages.length,cnt=Array(n).fill(0);let cur=Math.floor(Math.random()*n);
  for(let k=0;k<N;k++){cnt[cur]++;const l=pages[cur].links;cur=(l.length&&Math.random()<d)?l[Math.floor(Math.random()*l.length)]:Math.floor(Math.random()*n)}
  const r=pagerank(pages,d,max,eps).rank;
  $('#surf-table').innerHTML='<thead><tr><th>Halaman</th><th>Kunjungan</th><th>Frekuensi</th><th>PageRank</th><th>Selisih</th></tr></thead><tbody>'+pages.map((p,i)=>`<tr><td>${ID(i)} · ${p.name}</td><td>${cnt[i]}</td><td>${f4(cnt[i]/N)}</td><td>${f4(r[i])}</td><td>${f4(Math.abs(cnt[i]/N-r[i]))}</td></tr>`).join('')+'</tbody>';
};

// ---- tema & bantuan ----
function applyTheme(t){document.documentElement.dataset.theme=t;$('#theme-btn').innerHTML=`<i data-lucide="${t==='dark'?'sun':'moon'}"></i>`;lucide.createIcons();try{localStorage.setItem('qr-theme',t)}catch(e){}}
$('#theme-btn').onclick=()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
$('#help-btn').onclick=()=>alert('Cara pakai:\n1. Edit halaman dan tautan di tabel Data Hubungan.\n2. Pilih parameter, lalu klik Hitung PageRank atau Iterasi berikutnya.\n3. Lihat graf, ranking, dan Analisis Lanjutan.');

function renderAll(keep){
  renderEditor();renderList();renderGraphs();renderResults(prevOrder);renderAnalysis();
  if(!res)setStatusPills(false);lucide.createIcons();
}
let saved='light';try{saved=localStorage.getItem('qr-theme')||'light'}catch(e){}
async function loadServer(){
  try{const r=await fetch('/api/data');if(!r.ok)throw 0;const d=await r.json(),ids=Object.keys(d);
    const NM={A:'Kuis Informatika',B:'Kuis Matematika',C:'Kuis Pengetahuan Umum',D:'Kuis Bahasa Indonesia',E:'Kuis IPA'};
    pages=ids.map(id=>({name:NM[id]||id,links:(d[id]||[]).map(t=>ids.indexOf(t)).filter(x=>x>=0)}));
    $('#preset').value='server';invalidate();renderAll();
  }catch(e){$('#preset').value='standar';loadPreset('standar')}
}
applyTheme(saved);loadServer();