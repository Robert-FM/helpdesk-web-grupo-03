const $ = id => document.getElementById(id);
async function api(url, options={}) {
 const r=await fetch(url,options);
 if(r.status===204) return null;
 const data=await r.json();
 if(!r.ok) throw new Error(data.mensagem || `HTTP ${r.status}`);
 return data;
}
const json=(method,data)=>({method,headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
function mensagem(texto){$("mensagem").textContent=texto;}
async function criar(evento){
 evento.preventDefault();
 const dados=Object.fromEntries(new FormData(evento.target));
 try { await api("/api/chamados",json("POST",dados)); evento.target.reset(); mensagem("Chamado aberto com sucesso."); await atualizarTela(); } catch(e){mensagem(e.message);}
}
async function listar(){
 const status=$("filtro").value;
 const chamados=await api("/api/chamados"+(status?"?status="+encodeURIComponent(status):""));
 renderizar(chamados);
}
function renderizar(chamados){
 const lista=$("lista"); lista.replaceChildren();
 for(const c of chamados){
  const tr=document.createElement("tr");
  for(const valor of [c.id,c.solicitante,c.descricao,c.prioridade,c.status]){const td=document.createElement("td");td.textContent=valor;tr.append(td);}
  const td=document.createElement("td");
  const alterar=document.createElement("button"); alterar.textContent=c.status==="ABERTO"?"Resolver":"Reabrir"; alterar.onclick=()=>alterarStatus(c);
  const excluir=document.createElement("button"); excluir.textContent="Excluir"; excluir.onclick=()=>excluirChamado(c.id);
  td.append(alterar,excluir);tr.append(td);lista.append(tr);
 }
}
async function alterarStatus(c){
 // TODO 3: Leia status do body, aceite ABERTO ou RESOLVIDO, use service.atualizar; retorne 404 se nulo. No JS escolha o status oposto e envie PATCH com json.
 mensagem("Funcionalidade pendente.");
}
async function excluirChamado(id){
 if(!confirm("Excluir este chamado?")) return;
 try {await api(`/api/chamados/${id}`,{method:"DELETE"});mensagem("Chamado excluído.");await atualizarTela();}catch(e){mensagem(e.message);}
}
async function indicadores(){
 const dados=await api("/api/chamados/estatisticas");
 for(const chave of ["total","abertos","resolvidos","alta"]) $(chave).textContent=dados[chave];
}
async function atualizarTela(){
 $("lista-erro").textContent="";
 const resultados=await Promise.allSettled([listar(),indicadores()]);
 $("lista-erro").textContent=resultados.filter(r=>r.status==="rejected").map(r=>r.reason.message).join(" / ");
}
$("form-chamado").addEventListener("submit",criar);
$("filtro").addEventListener("change",atualizarTela);
atualizarTela();
