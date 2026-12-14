/* Montagem de treinos: séries, repetições, carga, cadência (descida/subida), descanso, observações, imagem e reordenação */
(function(){
const st=document.createElement('style');
st.textContent=`.tx{border:1px solid var(--bd);border-radius:16px;margin:8px 0;background:var(--in);overflow:hidden}.tx.drg{opacity:.45}.tx.ovr{outline:2px dashed var(--ac)}
.th{display:flex;align-items:center;gap:8px;padding:8px 10px;flex-wrap:wrap}.th .hd{cursor:grab;font-size:20px;color:var(--mu);padding:0 4px;touch-action:none;user-select:none}
.th .n{min-width:24px;height:24px;border-radius:50%;background:var(--ac);color:#000;display:flex;align-items:center;justify-content:center;font-size:13px}
.th .nm{flex:1;min-width:140px}.th .nm small{display:block;color:var(--mu);margin-top:2px}.th img.xt{width:44px;height:44px;object-fit:cover;border-radius:10px}
.th .ab{display:flex;gap:6px;flex-wrap:wrap}.th .ab button{padding:8px 10px;min-width:40px}
.ep{padding:4px 12px 14px;border-top:1px solid var(--bd)}.ep .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
.ep .im{display:flex;align-items:center;gap:10px;margin:8px 0;flex-wrap:wrap}.ep .im img{width:96px;height:96px;object-fit:cover;border-radius:12px;border:1px solid var(--bd)}`;
document.head.appendChild(st);
const tl=document.getElementById('tl');if(!tl)return;
const OPEN=new Set();let DRAG=null;
const num=v=>{const x=parseFloat(String(v).replace(',','.'));return isNaN(x)?null:x};
const PRE=[30,45,60,90,120,180];
const sr=x=>{const m=String(x.s||'').match(/(\d+)\s*[x×X]\s*(\d+)/);return{se:x.se!=null&&x.se!==''?x.se:(m?m[1]:''),re:x.re!=null&&x.re!==''?x.re:(m?m[2]:'')}};
const seg=n=>n+(n==1?' segundo':' segundos');
window.cadText=x=>{const a=[];if(x.ex!=null&&x.ex!=='')a.push('Descida: '+seg(x.ex));if(x.co!=null&&x.co!=='')a.push('Subida: '+seg(x.co));return a.join(' | ')};
function sum(x){const r=sr(x),a=[];if(r.se||r.re)a.push((r.se||'?')+' × '+(r.re||'?'));else if(x.s)a.push(x.s);
 if(x.ca)a.push(x.ca+' kg');const c=window.cadText(x);if(c)a.push(c);if(x.de)a.push('descanso '+x.de+' s');return a.join(' · ')||'sem detalhes ainda'}
const mv=(a,i,j)=>{if(j<0||j>=a.length||i==j)return;const[x]=a.splice(i,1);a.splice(j,0,x)};
function row(x,i){const e=S.lib.find(y=>y.id==x.id),r=sr(x),open=OPEN.has(x),pre=PRE.includes(+x.de),cust=x.de&&!pre;
 return`<div class="tx" draggable="false" data-i="${i}"><div class="th"><span class="hd" title="Arraste para mudar a ordem">☰</span><b class="n">${i+1}</b>${e&&e.im?`<img class="xt" src="${esc(e.im)}" alt="">`:''}
 <div class="nm"><b>${esc(e?e.n:'(exercício excluído)')}</b><small>${esc(sum(x))}</small></div>
 <div class="ab"><button data-up="${i}" title="Mover para cima" ${i==0?'disabled':''}>↑</button><button data-dn="${i}" title="Mover para baixo" ${i==S.tr[L].e.length-1?'disabled':''}>↓</button><button data-ed="${i}">${open?'Fechar':'Editar'}</button><button data-rm="${i}">Remover</button></div></div>
 ${open?`<div class="ep"><div class="g">
  <label>Séries<input data-f="se" data-i="${i}" inputmode="numeric" value="${esc(r.se)}"></label><label>Repetições<input data-f="re" data-i="${i}" placeholder="12 ou 8-12" value="${esc(r.re)}"></label>
  <label>Carga (kg)<input data-f="ca" data-i="${i}" inputmode="decimal" value="${esc(x.ca||'')}"></label>
  <label>Fase excêntrica — descida (segundos)<input data-f="ex" data-i="${i}" inputmode="decimal" value="${esc(x.ex==null?'':x.ex)}"></label>
  <label>Fase concêntrica — subida (segundos)<input data-f="co" data-i="${i}" inputmode="decimal" value="${esc(x.co==null?'':x.co)}"></label>
  <label>Intervalo de descanso<select data-f="dsel" data-i="${i}"><option value="">Não definido</option>${PRE.map(p=>`<option value="${p}" ${+x.de==p?'selected':''}>${p} segundos</option>`).join('')}<option value="p" ${cust?'selected':''}>Personalizado</option></select></label>
  <label ${cust?'':'hidden'} data-cw="${i}">Descanso personalizado (segundos)<input data-f="dcu" data-i="${i}" inputmode="numeric" value="${cust?esc(x.de):''}"></label></div>
  <label>Observações técnicas<textarea data-f="ob" data-i="${i}" rows="2">${esc(x.ob||'')}</textarea></label>
  <div class="im">${e&&e.im?`<img src="${esc(e.im)}" alt="">`:'<small class="m">Sem imagem ilustrativa.</small>'}<div><label style="margin:0">Imagem ilustrativa<input type="file" accept="image/*" data-img="${i}"></label>${e&&e.im?`<button data-imgx="${i}">Remover imagem</button>`:''}<p class="m" data-imm="${i}">A imagem fica no exercício e aparece em todos os treinos que o usam.</p></div></div></div>`:''}</div>`}
function paint(){const a=S.tr[L].e;
 tl.innerHTML=a.length?'<p class="m">Arraste pelo ☰ ou use ↑ ↓ para mudar a ordem. A numeração e o treino do aluno se atualizam sozinhos.</p>'+a.map(row).join(''):'<p class="m">Treino '+L+' vazio. Adicione exercícios abaixo.</p>'}
const tr1=tr;tr=function(){tr1();paint()};
window.treinoMove=(i,j)=>{const a=S.tr[L].e;mv(a,i,j);sv();paint()};

tl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,a=S.tr[L].e;
 if(d.up!=null){mv(a,+d.up,+d.up-1);sv();paint()}
 else if(d.dn!=null){mv(a,+d.dn,+d.dn+1);sv();paint()}
 else if(d.ed!=null){const x=a[+d.ed];OPEN.has(x)?OPEN.delete(x):OPEN.add(x);paint()}
 else if(d.imgx!=null){const x=a[+d.imgx],ex=S.lib.find(y=>y.id==x.id);if(ex){delete ex.im;sv();paint()}}});
// campos de edição (um por vez, sem recriar a tela enquanto digita)
tl.addEventListener('input',e=>{const t=e.target,f=t.dataset.f;if(!f)return;const x=S.tr[L].e[+t.dataset.i];if(!x)return;
 if(f=='se'||f=='re'||f=='ca'||f=='ob')x[f]=t.value;
 else if(f=='ex'||f=='co'){const v=num(t.value);if(v==null)delete x[f];else x[f]=v}
 else if(f=='dcu'){const v=num(t.value);if(v==null)delete x.de;else x.de=Math.round(v)}
 else return;
 const sm=t.closest('.tx').querySelector('.nm small');if(sm)sm.textContent=sum(x);sv()});
tl.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.f=='dsel'){const x=S.tr[L].e[+t.dataset.i],w=tl.querySelector('[data-cw="'+t.dataset.i+'"]');
  if(t.value==''){delete x.de;w.hidden=true}else if(t.value=='p'){w.hidden=false;const c=num(w.querySelector('input').value);if(c==null)delete x.de;else x.de=Math.round(c)}else{x.de=+t.value;w.hidden=true;w.querySelector('input').value=''}
  t.closest('.tx').querySelector('.nm small').textContent=sum(x);sv()}
 else if(t.dataset.img!=null&&t.files&&t.files[0]){const x=S.tr[L].e[+t.dataset.img],ex=S.lib.find(y=>y.id==x.id),m=tl.querySelector('[data-imm="'+t.dataset.img+'"]');
  if(!ex||!window.cloudUpload){m.textContent='Envio de imagem indisponível agora.';return}
  m.textContent='Enviando…';window.treinoImg(t.files[0]).then(blob=>window.cloudUpload(blob)).then(url=>{ex.im=url;sv();paint()}).catch(()=>{m.textContent='Não foi possível enviar a imagem. Verifique a conexão.'})}});
// reduz a foto antes de enviar (máx. 800 px, JPEG)
window.treinoImg=f=>new Promise((ok,er)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
 c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):er(new Error('img')),'image/jpeg',.82)};im.onerror=()=>er(new Error('img'));im.src=u});
// arrastar e soltar (só pela alça ☰, para não atrapalhar a digitação)
tl.addEventListener('mousedown',e=>{const r=e.target.closest('.tx');tl.querySelectorAll('.tx').forEach(x=>x.draggable=false);if(r&&e.target.closest('.hd'))r.draggable=true});
tl.addEventListener('dragstart',e=>{const r=e.target.closest&&e.target.closest('.tx');if(!r)return;DRAG=+r.dataset.i;r.classList.add('drg');try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(DRAG))}catch(_){}});
tl.addEventListener('dragover',e=>{if(DRAG==null)return;e.preventDefault();tl.querySelectorAll('.ovr').forEach(x=>x.classList.remove('ovr'));const r=e.target.closest('.tx');if(r)r.classList.add('ovr')});
tl.addEventListener('drop',e=>{if(DRAG==null)return;e.preventDefault();const r=e.target.closest('.tx'),a=S.tr[L].e;if(r){const j=+r.dataset.i;mv(a,DRAG,j);sv()}DRAG=null;paint()});
tl.addEventListener('dragend',()=>{DRAG=null;paint()});
// ao adicionar um exercício, abre a edição dele
document.getElementById('t5').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.id=='addE'){const a=S.tr[L].e;if(a.length){OPEN.add(a[a.length-1]);paint()}}});
tr();
})();
