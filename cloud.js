/* Thaynara Santana Personal Trainer — ligação com o Supabase (login, alunos e sincronização) */
(function(){
const URL='https://hakjrgmdwsoscbeztzzs.supabase.co';
const KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhha2pyZ21kd3Nvc2NiZXp0enpzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxMTg0NjcsImV4cCI6MjExMjY5NDQ2N30.0IcWM9OFIcDvHJCvpo2IxdSQz_4LwLCvwn-07dAOrUc'; // chave pública (anon): segura no navegador, o acesso é protegido pelas regras do banco
const PERFIL=['nome','nasc','nasc_d','sexo','tel','end','urn','urp','urt','tsg'];
const ANAM=['ob','med','cro','les','ale','cir','q0','q1','q2','q3','q4','q5','lgpd','ver','ass'];
const pick=(o,ks)=>{const r={};ks.forEach(k=>{if(o&&o[k]!==undefined)r[k]=o[k]});return r};
const snapOf=k=>k=='perfil'?pick(S.v,PERFIL):Object.assign(pick(S.v,ANAM),S.t!==undefined?{t:S.t}:{});
const TEST={nome:'🧪 Meu espaço de teste'};
const ov=document.getElementById('cl');
const css=`#cl{font-family:system-ui,sans-serif;color:#f3e9e2;overflow-y:auto;padding:20px}
#cl .bx{width:100%;max-width:360px;text-align:center;margin:auto}#cl h2{color:#cd7f5a;margin:0 0 6px;font-weight:600}#cl p{margin:6px 0;color:#c9b8ad;font-size:14px}
#cl input{width:100%;box-sizing:border-box;margin:6px 0;padding:12px;border-radius:10px;border:1px solid #5a3a2c;background:#140d0a;color:#fff;font-size:16px}
#cl button{width:100%;margin:6px 0;padding:12px;border-radius:10px;border:0;background:#cd7f5a;color:#000;font-weight:600;font-size:16px;cursor:pointer}
#cl button.s{background:transparent;color:#cd7f5a;border:1px solid #cd7f5a}#cl .er{color:#ff9d8a;min-height:20px}
#cbar{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 12px;background:#140d0a;color:#f3e9e2;font:14px system-ui,sans-serif;border-bottom:1px solid #3a2519}
#cbar select{flex:1;min-width:0;padding:8px;border-radius:8px;background:#000;color:#fff;border:1px solid #5a3a2c}#cbar button{padding:8px 12px;border-radius:8px;border:1px solid #cd7f5a;background:transparent;color:#cd7f5a;cursor:pointer}#cbar small{color:#c9b8ad}#cbar #cnm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#tb #tbs{order:-1}#cl button{display:block!important}#cbar button{display:inline-block!important}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const say=h=>{ov.style.display='flex';ov.innerHTML='<div class="bx">'+h+'</div>'};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $c=id=>document.getElementById(id);
let sb,me,role,sid,saving=Promise.resolve(),timer,cl={logs:new Set(),ck:{},ph:{}};
const ss=(k,v)=>{try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}};
const sg=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}};

function loginUI(msg){document.body.classList.remove('ro');
 say(`<img src="logo.png" alt="Thaynara Santana Personal Trainer" style="width:100%;max-width:300px;display:block;margin:0 auto 14px"><input id="le" type="email" placeholder="E-mail" autocomplete="email"><input id="lp" type="password" placeholder="Senha (mínimo 6 caracteres)" autocomplete="current-password"><input id="ln" placeholder="Seu nome (só para criar conta)" autocomplete="name"><p class="er" id="lm">${esc(msg||'')}</p><button id="lin">Entrar</button><button class="s" id="lup">Criar conta de aluno</button>`);
 const m=t=>$c('lm').textContent=t,val=()=>[$c('le').value.trim(),$c('lp').value];
 $c('lp').onkeydown=e=>{if(e.key=='Enter')$c('lin').click()};
 $c('lin').onclick=async()=>{const[e,p]=val();if(!e||!p)return m('Informe e-mail e senha.');m('Entrando…');
  const{error}=await sb.auth.signInWithPassword({email:e,password:p});if(error)return m('E-mail ou senha incorretos.');start()};
 $c('lup').onclick=async()=>{const[e,p]=val(),n=$c('ln').value.trim();if(!e||p.length<6||!n)return m('Preencha nome, e-mail e uma senha de 6+ caracteres.');m('Criando…');
  const{data,error}=await sb.auth.signUp({email:e,password:p,options:{data:{nome:n}}});if(error)return m('Não foi possível criar: '+error.message);
  if(!data.session)return m('Conta criada. Confirme o e-mail que enviamos e depois toque em Entrar.');start()}}

const norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
async function pickUI(inApp){ // lista de alunos com busca (lupa); inApp = aberta de dentro do painel
 const{data,error}=await sb.from('profiles').select('id,nome').eq('role','student').order('nome');
 if(error){say('<p class="er">Erro ao listar alunos.</p><button id="lo">Sair</button>');$c('lo').onclick=logout;return}
 const all=[{id:me.id,nome:TEST.nome}].concat(data);
 say(`<img src="logo.png" alt="" style="width:100%;max-width:190px;display:block;margin:0 auto 8px"><h2>🔍 Alunos</h2><input id="qs" type="search" placeholder="Buscar aluno pelo nome…" autocomplete="off"><div id="ql"></div><p class="m" id="qn"></p>${inApp?'<button class="s" id="qx">Voltar ao painel</button>':''}<button class="s" id="lo">Sair da conta</button>`);
 const draw=()=>{const q=norm($c('qs').value),L=all.filter(a=>norm(a.nome).includes(q));
  $c('ql').innerHTML=L.map(a=>`<button class="s" data-id="${a.id}">${inApp&&a.id==sid?'✓ ':''}${esc(a.nome||'Sem nome')}</button>`).join('');
  $c('qn').textContent=L.length?'':(q?'Nenhum aluno encontrado.':'Nenhum aluno cadastrado ainda. Peça para os alunos criarem a conta pelo link do app.');
  ov.querySelectorAll('[data-id]').forEach(b=>b.onclick=async()=>{try{await flush()}catch(e){}ss('cloud_sid',b.dataset.id);ss('cloud_loaded',null);location.reload()})};
 $c('qs').oninput=draw;draw();$c('lo').onclick=logout;
 if(inApp)$c('qx').onclick=()=>{ov.style.display='none';ov.innerHTML=''};else $c('qs').focus()}
window.cloudFind=()=>{if(role=='professional')pickUI(true)};

async function loadFull(){ // 1ª fase: baixa tudo do aluno e grava onde o app já lê (então recarrega)
 const[r,e,pf]=await Promise.all([sb.from('records').select('data').eq('student_id',sid).maybeSingle(),sb.from('entries').select('id,kind,data,created_at').eq('student_id',sid).order('created_at'),sb.from('profiles').select('nome').eq('id',sid).maybeSingle()]);
 if(r.error||e.error)throw new Error((r.error||e.error).message);
 const S0=Object.assign({},r.data&&r.data.data||{}),ck={},lg=[],ph=[],ses=[];S0.v=Object.assign({},S0.v||{});
 for(const x of e.data){if(x.kind=='checkin')ck[x.data.d]=x.data.l;else if(x.kind=='log')lg.push(Object.assign({},x.data,{_k:x.id}));else if(x.kind=='photo')ph.push(x.data);else if(x.kind=='sessao')ses.push(Object.assign({},x.data,{_k:x.id}));
  else if(x.kind=='perfil'||x.kind=='anamnese'){const{t,...kv}=x.data;Object.assign(S0.v,kv);if(t!==undefined)S0.t=t}}
 if(!S0.v.nome&&pf&&pf.data&&pf.data.nome&&!(role=='professional'&&sid==me.id))S0.v.nome=pf.data.nome;
 S0.ck=ck;S0.lg=lg;S0.ses=ses;
 localStorage.setItem('ts',JSON.stringify(S0));localStorage.setItem('ts_ph',JSON.stringify(ph))}

async function loadMaps(){ // 2ª fase: só os identificadores, para saber o que já existe na nuvem
 const{data,error}=await sb.from('entries').select('id,kind,created_at,d:data->>d,l:data->>l,pid:data->>id').eq('student_id',sid).order('created_at');
 if(error)throw new Error(error.message);cl={logs:new Set(),ses:new Set(),ck:{},ph:{},pa:{perfil:[],anamnese:[]},js:{perfil:JSON.stringify(snapOf('perfil')),anamnese:JSON.stringify(snapOf('anamnese'))}};
 for(const x of data){if(x.kind=='log')cl.logs.add(x.id);else if(x.kind=='sessao')cl.ses.add(x.id);else if(x.kind=='checkin')cl.ck[x.d]={id:x.id,l:x.l};else if(x.kind=='photo')cl.ph[x.pid]=x.id;else if(x.kind=='perfil'||x.kind=='anamnese')cl.pa[x.kind].push(x.id)}}

async function loadBdays(){ // aniversariantes: só para a profissional
 try{const{data,error}=await sb.from('entries').select('student_id,created_at,nasc:data->>nasc,nome:data->>nome').eq('kind','perfil').order('created_at');if(error)return;
  const m={};data.forEach(x=>{if(x.student_id!=me.id)m[x.student_id]=x});const h=new Date();h.setHours(0,0,0,0);const out=[];
  Object.values(m).forEach(x=>{if(!x.nasc)return;const[y,mo,d]=x.nasc.split('-').map(Number);if(!y||!mo||!d)return;let n=new Date(h.getFullYear(),mo-1,d);if(n<h)n=new Date(h.getFullYear()+1,mo-1,d);
   const dias=Math.round((n-h)/864e5);if(dias<=14)out.push({nome:x.nome||'Aluno',dia:d,mes:mo,dias,idade:n.getFullYear()-y})});
  out.sort((a,b)=>a.dias-b.dias);window.cloudBdays=out;window.dispatchEvent(new Event('bdays'))}catch(e){}}

async function sync(){
 const T=sb.from('entries');
 if(role=='professional'){const{ck,lg,ses:_s,t:_t,...rest}=S;const rv=Object.assign({},rest.v);PERFIL.concat(ANAM).forEach(k=>delete rv[k]);rest.v=rv;const{error}=await sb.from('records').upsert({student_id:sid,data:rest,updated_at:new Date().toISOString()});if(error)throw error}
 // registros de execução
 const keep=new Set(S.lg.filter(x=>x._k).map(x=>x._k)),gone=[...cl.logs].filter(i=>!keep.has(i));
 if(gone.length){const{error}=await T.delete().in('id',gone);if(error)throw error;gone.forEach(i=>cl.logs.delete(i))}
 const nw=S.lg.filter(x=>!x._k);
 if(nw.length){const{data,error}=await T.insert(nw.map(x=>({student_id:sid,kind:'log',data:x}))).select('id');if(error)throw error;data.forEach((d,i)=>{nw[i]._k=d.id;cl.logs.add(d.id)});localStorage.setItem('ts',JSON.stringify(S))}
 // aferições (sessão)
 const ks=new Set((S.ses||[]).filter(x=>x._k).map(x=>x._k)),sg2=[...cl.ses].filter(i=>!ks.has(i));
 if(sg2.length){const{error}=await T.delete().in('id',sg2);if(error)throw error;sg2.forEach(i=>cl.ses.delete(i))}
 const sn=(S.ses||[]).filter(x=>!x._k);
 if(sn.length){const{data,error}=await T.insert(sn.map(x=>({student_id:sid,kind:'sessao',data:x}))).select('id');if(error)throw error;data.forEach((d,i)=>{sn[i]._k=d.id;cl.ses.add(d.id)});localStorage.setItem('ts',JSON.stringify(S))}
 // dias de treino marcados
 const dels=Object.keys(cl.ck).filter(d=>S.ck[d]!==cl.ck[d].l);
 if(dels.length){const{error}=await T.delete().in('id',dels.map(d=>cl.ck[d].id));if(error)throw error;dels.forEach(d=>delete cl.ck[d])}
 const ad=Object.keys(S.ck).filter(d=>!cl.ck[d]);
 if(ad.length){const{data,error}=await T.insert(ad.map(d=>({student_id:sid,kind:'checkin',data:{d,l:S.ck[d]}}))).select('id');if(error)throw error;data.forEach((x,i)=>cl.ck[ad[i]]={id:x.id,l:S.ck[ad[i]]})}
 // fotos
 const pids=new Set(PH.map(p=>p.id)),pg=Object.keys(cl.ph).filter(i=>!pids.has(i));
 if(pg.length){const{error}=await T.delete().in('id',pg.map(i=>cl.ph[i]));if(error)throw error;pg.forEach(i=>delete cl.ph[i])}
 const pn=PH.filter(p=>!cl.ph[p.id]);
 for(const p of pn){const{data,error}=await T.insert({student_id:sid,kind:'photo',data:p}).select('id');if(error)throw error;cl.ph[p.id]=data[0].id}
 // dados pessoais e anamnese (um registro atual por aluno; o antigo só é apagado depois de gravar o novo)
 for(const kind of['perfil','anamnese']){const d=snapOf(kind),js=JSON.stringify(d);if(js===cl.js[kind]||js==='{}')continue;
  const{data,error}=await T.insert({student_id:sid,kind,data:d}).select('id');if(error)throw error;
  const old=cl.pa[kind]||[];if(old.length){const r2=await T.delete().in('id',old);if(r2.error)throw r2.error}
  cl.pa[kind]=[data[0].id];cl.js[kind]=js}}

const note=t=>{const n=$c('cst');if(n)n.textContent=t};
function queue(){saving=saving.then(async()=>{note('Salvando…');try{await sync();note('Salvo ✓')}catch(e){console.error(e);note('Erro ao salvar: sem conexão ou sem permissão')}})}
window.cloudSave=window.cloudPhotos=()=>{clearTimeout(timer);note('Salvando…');timer=setTimeout(queue,700)};
async function flush(){clearTimeout(timer);queue();await saving}
async function logout(){try{await flush()}catch(e){}await sb.auth.signOut();try{localStorage.removeItem('ts');localStorage.removeItem('ts_ph')}catch(e){}ss('cloud_sid',null);ss('cloud_loaded',null);location.reload()}

async function bar(){
 const b=document.createElement('div');b.id='cbar';
 if(role=='professional'){let nm=TEST.nome;if(sid!=me.id){const{data}=await sb.from('profiles').select('nome').eq('id',sid).maybeSingle();nm=(data&&data.nome)||S.v.nome||'Aluno'}
  b.innerHTML=`<button id="cfind">🔍 Alunos</button><span id="cnm">${esc(nm)}</span><small id="cst"></small><button id="cout">Sair</button>`;
  const tb=document.getElementById('tb');if(tb&&!document.getElementById('tbs'))tb.insertAdjacentHTML('afterbegin','<button id="tbs">🔍 Alunos</button>')}
 else b.innerHTML=`<span>Olá, ${esc(me.nome||'aluno')}</span><small id="cst"></small><button id="cout">Sair</button>`;
 document.body.insertBefore(b,document.body.firstChild);
 $c('cout').onclick=logout;
 if(role=='professional'){$c('cfind').onclick=()=>pickUI(true);$c('tbs').onclick=()=>pickUI(true)}}

async function start(){
 try{
  const{data:{session}}=await sb.auth.getSession();if(!session)return loginUI();
  const{data:p,error}=await sb.from('profiles').select('id,nome,role').eq('id',session.user.id).maybeSingle();
  if(error||!p)throw new Error(error?error.message:'perfil não encontrado');
  me=p;role=p.role;
  if(role=='professional'){sid=sg('cloud_sid');if(!sid)return pickUI(false)}else sid=p.id;
  if(sg('cloud_loaded')!=sid){say('<p>Carregando seus dados…</p>');await loadFull();ss('cloud_loaded',sid);location.reload();return}
  await loadMaps();window.cloudMe=me;
  if(role=='professional'){RO=false;applyMode();if(window.home)window.home()}else{RO=true;applyMode();if(window.alunoUI)window.alunoUI(me)}
  await bar();ov.style.display='none';ov.innerHTML='';if(role=='professional')loadBdays()
 }catch(e){console.error(e);say(`<p class="er">Erro ao conectar: ${esc(e.message)}</p><button id="rt">Tentar de novo</button><button class="s" id="lo2">Sair</button>`);$c('rt').onclick=()=>location.reload();$c('lo2').onclick=logout}}

try{sb=supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true}});start()}
catch(e){say('<p class="er">Sem conexão. Verifique a internet e tente de novo.</p><button onclick="location.reload()">Tentar de novo</button>')}
})();
