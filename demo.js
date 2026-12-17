const flow=JSON.parse(document.querySelector('#flow').textContent)
const panel=document.querySelector('#demo')
function show(id){
  const [message,...choices]=flow[id]
  const status=document.createElement('p')
  status.tabIndex=-1
  status.textContent=message
  panel.replaceChildren(status)
  for(const [label,next] of choices){
    const button=document.createElement('button')
    button.textContent=label
    button.onclick=()=>show(next)
    panel.append(button)
  }
  if(id!==0 || document.activeElement===document.body && window.started) status.focus({preventScroll:true})
  window.started=true
}
show(0)
