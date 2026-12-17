'use strict'
;(() => {
const root=document.querySelector('#demo'), kind=Number(root.dataset.kind)
const lang=document.documentElement.lang, t=s=>s.split('|')[lang==='en'?1:lang==='es'?2:0]
const $=selector=>root.querySelector(selector)
const menu=t('Menu|Menu|Menú'), reset=t('Reiniciar|Restart|Reiniciar'), send=t('Enviar|Send|Enviar')
const names=['Central Aurora','Barbearia Cedro','Estúdio Coral']
const intro=t('Simulador independente • Dados fictícios|Independent simulator • Fictional data|Simulador independiente • Datos ficticios')
root.innerHTML=`<div class="chat"><div class="chathead"><b aria-hidden="true">${['CA','BC','EC'][kind]}</b><div><strong>${names[kind]}</strong><div>${intro}</div></div><button id="restart">${reset}</button></div>
<div id="log" role="log" tabindex="0" aria-label="${t('Conversa|Chat|Conversación')}"></div>
<div id="typing" role="status"></div><div id="choices"></div>
<form autocomplete="off"><input aria-label="${t('Mensagem|Message|Mensaje')}" maxlength="120" placeholder="${t('Use dados fictícios|Use fictional data|Usa datos ficticios')}" required><button>${send}</button></form></div>
<div class="desk"><small>${t('Painel demonstrativo|Demo dashboard|Panel de demostración')}</small><h3>${t(['Fila de atendimento|Service queue|Cola de atención','Agenda de terça-feira|Tuesday appointments|Agenda del martes','Vistorias em andamento|Inspections in progress|Inspecciones en curso'][kind])}</h3><dl aria-live="polite"></dl><p>${t('As alterações ficam só nesta página. Reinicie para limpar.|Changes stay on this page. Restart to clear.|Los cambios permanecen en esta página. Reinicia para borrar.')}</p></div>`
const log=$('#log'),input=$('input'),options=$('#choices')
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const clock=()=>new Date().toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit'})
let timer,stage,data,service,time,booking,seq,after
function bubble(text,out=false){
 const item=document.createElement('div'),stamp=document.createElement('time')
 item.className=out?'sent':'received'
 item.textContent=text
 stamp.textContent=clock()
 item.append(stamp);log.append(item);log.scrollTop=log.scrollHeight
}
function panel(){
 $('dl').replaceChildren()
 for(const [key,value] of Object.entries(data)){
  const dt=document.createElement('dt'),dd=document.createElement('dd')
  dt.textContent=key;dd.textContent=value||'—';$('dl').append(dt,dd)
 }
}
function reply(message,choices=[],next='home'){
 stage=next; bubble(message);panel();options.replaceChildren()
 for(const label of new Set([...choices,menu])){
  const button=document.createElement('button')
  button.textContent=label;button.onclick=()=>submit(label);options.append(button)
 }
}
const open=t('Registrar pedido|New request|Registrar solicitud'),lookup=t('Consultar protocolo|Track ticket|Consultar protocolo'),hours=t('Expediente|Office hours|Horario laboral'),late=t('Fora do expediente|After hours|Fuera de horario')
const access=t('Acesso|Access|Acceso'),repair=t('Reparo|Repair|Reparación'),yes=t('Confirmar|Confirm|Confirmar')
const price=t('Serviços e preços|Services and prices|Servicios y precios'),slots=t('Ver horários|Show times|Ver horarios'),cut=t('Corte|Haircut|Corte'),beard=t('Barba|Beard|Barba'),both=cut+' + '+beard
const move=t('Remarcar|Reschedule|Reprogramar'),cancel=t('Cancelar|Cancel|Cancelar')
const start=t('Registrar vistoria|New inspection|Registrar inspección'),track=t('Consultar orçamento|Track quote|Consultar presupuesto'),paint=t('Pintura|Painting|Pintura'),wall=t('Parede de 12 m²|12 m² wall|Pared de 12 m²'),roof=t('Telhado|Roof|Tejado'),leak=t('Corrigir infiltração|Fix leak|Reparar filtración'),media=t('Simular fotos e vídeo|Simulate photos and video|Simular fotos y vídeo'),advance=t('Atualizar status|Update status|Actualizar estado')
const status=t('Status|Status|Estado'),category=t('Categoria|Category|Categoría'),key=t('Protocolo|Ticket|Protocolo'),job=t('Serviço|Service|Servicio'),date=t('Registro|Logged|Registro'),description=t('Atividade|Task|Actividad'),proof=t('Evidências|Evidence|Evidencias')
const booked=t('Confirmado|Confirmed|Confirmado'),free=t('Livre|Available|Libre'),busy=t('Ocupado|Busy|Ocupado')
function home(prefix=''){
 reply(prefix+t('Olá! Como posso ajudar?|Hello! How can I help?|¡Hola! ¿Cómo puedo ayudarte?'),[[open,lookup,hours,late],[price,slots,...(booking?[move,cancel]:[])],[start,track]][kind])
}
function resetChat(){
 clearTimeout(timer);timer=null;log.replaceChildren();input.value='';$('#typing').textContent=''
 seq=0;service=time=booking=after=null
 data=[{[key]:'A12',[category]:access,[status]:t('Em análise|Under review|En revisión'),[date]:'08/12/2026 · 10:15'},
 {'09:00':busy,'14:00':free,'16:30':free,[job]:'',[status]:''},
 {ORC:'',[t('Cliente|Customer|Cliente')]:'',[job]:'',[description]:'',[proof]:'',[status]:''}][kind]
 home()
}
function respond(text){
 const x=norm(text),has=(...items)=>items.some(y=>norm(y)===x)
 if(has(menu)||/^(oi|ola|hello|hi|hola|inicio|voltar|back|volver)\b/.test(x))return home()
 const unknown=()=>home(t('Não entendi. Tente uma das opções. |I didn’t understand. Try an option. |No entendí. Prueba una opción. '))
 if(kind===0){
  if(has(late)||/fora|after hours|fuera/.test(x)){after=true;return reply(t('Estamos fechados. Registre agora para a próxima abertura.|We are closed. Log a request for the next business day.|Estamos cerrados. Registra tu pedido para la próxima apertura.'),[open,hours])}
  if(has(hours)||/expediente|horario|hours/.test(x))return reply(t('Segunda a sexta, 8h às 18h. Horário fictício.|Monday to Friday, 08:00–18:00. Sample hours.|Lunes a viernes, de 8 a 18 h. Horario ficticio.'),[late,open])
  if(has(lookup)||/consult|protocol|track|ticket/.test(x)&&!/[a-z]\d+/.test(x))return reply(t('Qual protocolo?|Which ticket?|¿Qué protocolo?'),[data[key]],'lookup')
  if(/\b[a-z]\d+\b/.test(x))return reply(x.split(/\s+/).includes(norm(data[key]))?Object.values(data).join(' · '):t('Protocolo não encontrado.|Ticket not found.|Protocolo no encontrado.'),[lookup])
  if(has(open)||/pedido|solicit|request|chamado/.test(x))return reply(t('Qual categoria?|Which category?|¿Qué categoría?'),[access,repair],'category')
  if(/acesso|acceso|access|repar|repair/.test(x)){service=/acess|acces/.test(x)?access:repair;return reply(service+' · '+yes+'?',[yes],'register')}
  if(stage==='register'&&has(yes)){
   data[key]='A'+(++seq+12);data[category]=service;data[date]=new Date().toLocaleDateString(lang)+' · '+clock()
   data[status]=after?t('Aguardando abertura|Waiting for opening|En espera de apertura'):t('Registrado|Logged|Registrado');after=false
   return reply(data[key]+' · '+data[status],[lookup])
  }
 }else if(kind===1){
  const choose=()=>reply(t('Corte R$ 40, barba R$ 25 ou os dois por R$ 65. Qual prefere?|Haircut R$ 40, beard R$ 25 or both for R$ 65. Which one?|Corte R$ 40, barba R$ 25 o ambos por R$ 65. ¿Cuál prefieres?'),[cut,beard,both])
  const times=()=>reply(service+' · '+t('Terça, 09:00 ocupado. Escolha um horário.|Tuesday, 09:00 taken. Choose a time.|Martes, 09:00 ocupado. Elige una hora.'),['09:00','14:00','16:30'],'slot')
  if(/cancel|desmarc|anular/.test(x)){
   if(!booking)return reply(t('Sem reserva ativa.|No active booking.|Sin reserva activa.'),[price])
   data[booking]=free;booking=service=null;data[status]=t('Cancelado|Cancelled|Cancelado');return reply(data[status],[price])
  }
  if(/remarc|reagend|resched|reprogram|mudar|cambiar|change/.test(x)){
   if(!booking)return choose()
   service=data[job];return times()
  }
  const hair=/cort[eia]?|cotr[e]|cotrte|cabel|hair|pelo|aparar/.test(x),facial=/barb|braba|beard|shave/.test(x)
  if(hair||facial||/ambos|both|combo/.test(x)){
   service=hair&&facial||/ambos|both|combo/.test(x)?both:hair?cut:beard;return times()
  }
  if(has(price)||/servi|preco|valor|price|precio|catalog|quanto/.test(x))return choose()
  if(has(slots)||/horar|agend|marcar|book|dispon|times|cita/.test(x))return service?times():choose()
  const match=x.match(/\b(0?9|14|16)(?::|h)?(00|30)?\b/)
  if(match&&service){
   time=match[1].padStart(2,'0')+':'+(match[2]||'00')
   if(data[time]!==free)return reply(t('Horário indisponível. Tente outro.|Time unavailable. Try another.|Hora no disponible. Prueba otra.'),['14:00','16:30'].filter(y=>data[y]===free),'slot')
   return reply(service+' · '+time+' · '+yes+'?',[yes,slots],'confirm')
  }
  if(stage==='confirm'&&/confirm|sim|yes|^si$|^ok$/.test(x)){
   if(booking)data[booking]=free
   booking=time;data[time]=booked;data[job]=service;data[status]=booked+' · '+time
   return reply(data[status]+' · '+service,[move,cancel])
  }
 }else{
  if(has(track)||/orcamento|presupuesto|quote|orc-?\d+/.test(x)){
   if(!data.ORC||/orc-?\d+/.test(x)&&!x.includes(norm(data.ORC)))return reply(t('Orçamento não encontrado.|Quote not found.|Presupuesto no encontrado.'),[start])
   return reply(data.ORC+' · '+data[status],seq<3?[advance]:[])
  }
  if(has(start)||/vistoria|inspe/.test(x)){
   Object.keys(data).forEach(k=>data[k]='');seq=0;data[t('Cliente|Customer|Cliente')]='Alex Demo'
   return reply('Alex Demo · '+job+'?',[paint,roof],'job')
  }
  if(stage==='job'&&/pint|paint|roof|telhado|tejado/.test(x)){
   data[job]=/pint|paint/.test(x)?paint:roof
   return reply(description+'?',[data[job]===paint?wall:leak],'task')
  }
  if(stage==='task'&&(has(wall,leak)||/parede|pared|wall|infiltr|leak|filtr/.test(x))){
   data[description]=data[job]===paint?wall:leak
   return reply(t('Adicionar exemplos sem enviar arquivos?|Add examples without uploading files?|¿Añadir ejemplos sin subir archivos?'),[media],'proof')
  }
  if(stage==='proof'&&/foto|video|photo/.test(x)){
   data[proof]=t('2 fotos e 1 vídeo simulados|2 mock photos and 1 mock video|2 fotos y 1 vídeo simulados')
   data.ORC='ORC-104';data[status]=t('Vistoria registrada|Inspection logged|Inspección registrada');seq=1
   return reply(data.ORC+' · '+data[status],[track,advance])
  }
  if((has(advance)||/atualiz|update|actualiz/.test(x))&&seq>0&&seq<3){
   data[status]=++seq===2?t('Em análise|Under review|En revisión'):t('Orçamento pronto para aprovação|Quote ready for approval|Presupuesto listo para aprobación')
   return reply(data.ORC+' · '+data[status],[track,...(seq<3?[advance]:[])])
  }
 }
 unknown()
}
function submit(value){
 const text=value.trim()
 if(!text||timer)return
 input.value='';bubble(text,true);options.replaceChildren()
 $('#typing').textContent=t('Digitando…|Typing…|Escribiendo…')
 input.focus({preventScroll:true})
 timer=setTimeout(()=>{timer=null;$('#typing').textContent='';respond(text)},350)
}
$('form').onsubmit=e=>{e.preventDefault();submit(input.value)}
$('#restart').onclick=()=>{resetChat();input.focus({preventScroll:true})}
resetChat()
})()
new ResizeObserver(([{target}])=>{target.scrollTop=target.scrollHeight}).observe(document.querySelector("#log"))
