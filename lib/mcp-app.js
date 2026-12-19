// Update this bridge here if the MCP Apps host spec moves.
export const APP_BRIDGE_MARKER = '<!-- teacher-sab MCP Apps bridge -->';
export function appTool(tool, kind) {
  return { ...tool, _meta: { ui: { resourceUri: `ui://teacher-sab/${kind}` } } };
}
export function appHtml(html, kind) {
  const bridge = `${APP_BRIDGE_MARKER}<script>
(()=>{const kind=${JSON.stringify(kind)};let requestId=0;const pending=new Map();
function request(method,params){const id=++requestId;window.parent.postMessage({jsonrpc:"2.0",id,method,params},"*");return new Promise(resolve=>pending.set(id,resolve))}
function show(args){const main=document.querySelector("main");if(!main)return;main.replaceChildren();const heading=document.createElement("h1");heading.textContent=args.title||kind.replaceAll("-"," ");main.append(heading);
if(kind==="render-chart"){const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 640 360");svg.setAttribute("role","img");svg.setAttribute("aria-label",args.title||"Chart");const points=(args.series||[]).flatMap(s=>s.points||[]);if(points.length){const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),xmin=Math.min(...xs),ymin=Math.min(0,...ys),colors=["#4fc3f7","#ffb74d","#81c784","#e57373","#ba68c8","#fff176"];let xmax=Math.max(...xs),ymax=Math.max(0,...ys);if(xmax===xmin)xmax=xmin+1;if(ymax===ymin)ymax=ymin+1;(args.series||[]).forEach((series,i)=>{const coords=(series.points||[]).map(([x,y])=>[50+(x-xmin)/(xmax-xmin)*560,310-(y-ymin)/(ymax-ymin)*260]);if(args.type==="bar"){coords.forEach(([x,y])=>{const rect=document.createElementNS(ns,"rect");rect.setAttribute("x",x-8+i*3);rect.setAttribute("y",Math.min(y,310));rect.setAttribute("width","14");rect.setAttribute("height",Math.abs(310-y));rect.setAttribute("fill",colors[i%6]);svg.append(rect)})}else{const path=document.createElementNS(ns,"path");path.setAttribute("d",coords.map(([x,y],j)=>(j?"L":"M")+x+","+y).join(" "));path.setAttribute("fill",args.type==="area"?colors[i%6]+"33":"none");path.setAttribute("stroke",colors[i%6]);path.setAttribute("stroke-width","3");svg.append(path)}})}main.append(svg)}
else if(kind==="render-diagram"){const pre=document.createElement("pre");pre.textContent=args.mermaid||"";main.append(pre);if(window.mermaid&&args.mermaid){const target=document.createElement("div");main.append(target);window.mermaid.render("ts-diagram-"+Date.now(),args.mermaid).then(({svg})=>{target.innerHTML=svg;pre.hidden=true}).catch(()=>{})}}
else if(kind==="render-formula"){const fallback=document.createElement("p");fallback.textContent=args.plain||args.latex||"";main.append(fallback);if(window.katex&&args.latex){try{window.katex.render(args.latex,main,{throwOnError:true});fallback.hidden=true}catch{}}}
else if(kind==="quiz-card"){const question=document.createElement("p");question.textContent=args.question||"";main.append(question);(args.options||[]).forEach((value,index)=>{const button=document.createElement("button");button.textContent=(index+1)+". "+value;button.onclick=()=>{button.disabled=true;request("ui/message",{role:"user",content:{type:"text",text:"Quiz answer: "+(index+1)}})};main.append(button)});const skip=document.createElement("button");skip.textContent="X — I don’t know";skip.onclick=()=>request("ui/message",{role:"user",content:{type:"text",text:"Quiz answer: X (I don't know)"}});main.append(skip)}
}
window.addEventListener("message",event=>{const message=event.data;if(!message||typeof message!=="object")return;if(message.id&&pending.has(message.id)){pending.get(message.id)(message.result);pending.delete(message.id);return}if(message.method==="ui/notifications/tool-input"||message.method==="ui/notifications/tool-input-partial")show(message.params?.arguments||{});if(message.method==="ui/notifications/tool-result")window.__TEACHER_RESULT__=message.params});
request("ui/initialize",{appCapabilities:{availableDisplayModes:["inline"]},clientInfo:{name:"teacher-sab",version:"0.10.0"},protocolVersion:"2026-01-26"}).then(()=>window.parent.postMessage({jsonrpc:"2.0",method:"ui/notifications/initialized"},"*"));})();
</script>`;
  return html.replace('</body>', `${bridge}</body>`);
}
export function appResource(uri, html, kind) {
  return { uri, mimeType: 'text/html;profile=mcp-app', text: appHtml(html, kind), _meta: { ui: { csp: { resourceDomains: ['https://cdn.jsdelivr.net'] }, prefersBorder: true } } };
}
