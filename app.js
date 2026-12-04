const channels = [
 {id:"tc",name:"TC Televisión",short:"TC",group:"national",priority:true,desc:"Entretenimiento y noticias"},
 {id:"rts",name:"RTS",short:"RTS",group:"national",priority:true,desc:"Noticias y variedades"},
 {id:"gama",name:"GamaTV",short:"GAMA",group:"national",priority:true,desc:"Programación nacional"},
 {id:"ecuavisa",name:"Ecuavisa",short:"ECU",group:"national",desc:"Canal nacional"},
 {id:"teleamazonas",name:"Teleamazonas",short:"TA",group:"national",desc:"Noticias y entretenimiento"},
 {id:"ecuadortv",name:"Ecuador TV",short:"ECTV",group:"national",desc:"Canal público"},
 {id:"tvc",name:"TVC / Televicentro",short:"TVC",group:"national",desc:"Noticias y actualidad"},
 {id:"oromar",name:"Oromar TV",short:"ORO",group:"national",desc:"Canal nacional"},
 {id:"rtu",name:"RTU",short:"RTU",group:"national",desc:"Información y opinión"},
 {id:"telerama",name:"Telerama",short:"TEL",group:"national",desc:"Cultura y entretenimiento"},
 {id:"canaluno",name:"Canal Uno",short:"C1",group:"national",desc:"Canal nacional"},
 {id:"canela",name:"Canela TV",short:"CAN",group:"national",desc:"Música y variedades"},
 {id:"educa",name:"Educa TV",short:"EDU",group:"national",desc:"Educación"},
 {id:"ecdf",name:"ECDF",short:"ECDF",group:"national",desc:"Deportes"},
 {id:"telesucesos",name:"Telesucesos",short:"TS",group:"regional",desc:"Canal regional"},
 {id:"ecotel",name:"Ecotel TV",short:"ECO",group:"regional",desc:"Loja"},
 {id:"manavision",name:"Manavisión",short:"MANA",group:"regional",desc:"Manabí"},
 {id:"unsion",name:"Unsion TV",short:"UNS",group:"regional",desc:"Azuay"},
 {id:"america",name:"América Estéreo TV",short:"AM",group:"regional",desc:"Señal regional"},
 {id:"latacunga",name:"Latacunga TV",short:"LAT",group:"regional",desc:"Cotopaxi"},
 {id:"redtve",name:"Red TVE Ventanas",short:"TVE",group:"regional",desc:"Los Ríos"}
];

const builtInSources = {
 tc:[
  {name:"TC · reproductor oficial",url:"https://geo.dailymotion.com/player.html?video=x7wijay",type:"iframe",note:"Reproductor oficial enlazado por TC"},
  {name:"TC · página oficial en vivo",url:"https://www.tctelevision.com/en-vivo/",type:"iframe",note:"Alternativa oficial; el sitio puede bloquear inserción"}
 ],
 rts:[
  {name:"RTS · señal oficial en vivo",url:"https://www.rts.com.ec/envivo/",type:"iframe",note:"Página oficial; inserción sujeta al proveedor"}
 ],
 gama:[
  {name:"GamaTV · señal oficial en vivo",url:"https://www.gamatv.com.ec/tvenvivo/",type:"iframe",note:"Página oficial; emisión continua por confirmar"}
 ],
 ecuavisa:[{name:"Ecuavisa · señal oficial",url:"https://www.ecuavisa.com/envivo",type:"iframe"}],
 teleamazonas:[{name:"Teleamazonas · señal oficial",url:"https://www.teleamazonas.com/teleamazonas-en-vivo/",type:"iframe"}],
 oromar:[{name:"Oromar · señal oficial",url:"https://oromartv.com/en-vivo/",type:"iframe"}],
 ecuadortv:[{name:"Ecuador TV · sitio oficial",url:"https://www.ecuadortv.ec/",type:"iframe"}],
 telerama:[{name:"Telerama · sitio oficial",url:"https://www.telerama.ec/",type:"iframe"}]
};
const $=s=>document.querySelector(s);
let userSources={};
try { userSources=JSON.parse(localStorage.getItem("tv-ecuador-sources")||"{}")||{}; }
catch(e) { userSources={}; localStorage.removeItem("tv-ecuador-sources"); }
let selected=null, hls=null, currentFilter="all";
const allChannels=()=>channels.map(c=>({...c,sources:[...(builtInSources[c.id]||[]),...(userSources[c.id]||[])]}));
function sourceCount(c){return (builtInSources[c.id]||[]).length+(userSources[c.id]||[]).length}
function render(){
 const searchEl=$("#search");
 const query=(searchEl?.value||"").toLowerCase();
 const list=allChannels().filter(c=>{
  const filterOk=currentFilter==="all"||(currentFilter==="priority"&&c.priority)||(currentFilter==="national"&&c.group==="national")||(currentFilter==="regional"&&c.group==="regional")||(currentFilter==="custom"&&c.sources.length);
  return filterOk&&(c.name.toLowerCase().includes(query)||c.desc.toLowerCase().includes(query));
 });
 const grid=$("#channelGrid");
 if(grid) grid.innerHTML=list.length?list.map(c=>`<button class="channel-card" data-id="${c.id}" type="button"><span class="channel-logo">${c.short}</span><span><b>${c.name}</b><small>${c.sources.length?c.sources.length+" reproductor(es)/fuente(s) disponible(s)":"Catálogo · fuente pendiente"}</small>${c.priority?'<small class="star">★ PRIORIDAD</small>':""}</span><span class="play">▶</span></button>`).join(""):'<div class="empty">No hay canales que coincidan con tu búsqueda.</div>';
 const priorities=$("#priorityList");
 if(priorities) priorities.innerHTML=channels.filter(c=>c.priority).map(c=>`<button class="priority-item" data-id="${c.id}" type="button"><span class="channel-logo">${c.short}</span><span><b>${c.name}</b><small>${sourceCount(c)} reproductor(es)/fuente(s)</small></span></button>`).join("");
 const select=$("#channelSelect");
 if(select) select.innerHTML=channels.map(c=>`<option value="${c.id}">${c.name}</option>`).join("");
}
function stopPlayback(){
 if(sourceAttemptTimer){clearTimeout(sourceAttemptTimer);sourceAttemptTimer=null}
 if(hls){hls.destroy();hls=null}
 const v=$("#video");v.pause();v.removeAttribute("src");v.load();
 $("#frame").src="about:blank";$("#frame").hidden=true;v.hidden=false;
}
function showError(msg){$("#screenError").textContent=msg;$("#screenError").hidden=false;$("#placeholder").hidden=true}
let sourceAttemptIndex=0, sourceAttemptTimer=null, activeChannelSources=[];
function tryNextSource(channel, reason){
 if(sourceAttemptTimer){clearTimeout(sourceAttemptTimer);sourceAttemptTimer=null}
 if(sourceAttemptIndex>=activeChannelSources.length){
  $("#playingStatus").textContent="No hay otra fuente integrada disponible.";
  showError("No se pudo mostrar la señal dentro de esta app. El proveedor puede bloquear iframe o no ofrecer una transmisión pública compatible. Agrega otra fuente autorizada.");
  return;
 }
 const source=activeChannelSources[sourceAttemptIndex++];
 stopPlayback();$("#screenError").hidden=true;$("#placeholder").hidden=true;
 $("#playingTitle").textContent=channel.name;$("#playingStatus").textContent="Probando "+source.name+"…";$("#sourceLabel").textContent="Fuente "+sourceAttemptIndex+" de "+activeChannelSources.length+": "+source.name;
 const url=source.url;const type=source.type||"auto";
 if(type==="iframe"||(!type||type==="auto")&&!/\.(m3u8|mp4)(\?|$)/i.test(url)){
  $("#video").hidden=true;$("#frame").hidden=false;
  $("#frame").onload=()=>{
   if(sourceAttemptTimer){clearTimeout(sourceAttemptTimer);sourceAttemptTimer=null}
   $("#playingStatus").textContent="Reproductor del proveedor cargado dentro de la app.";
  };
  $("#frame").onerror=()=>tryNextSource(channel,"iframe-error");
  $("#frame").src=url;
  // El navegador no permite saber si un iframe cross-origin está reproduciendo video.
  // Solo se pasa a la siguiente fuente si el propio navegador reporta error.
  return;
 }
 const video=$("#video");video.hidden=false;
 if(type==="mp4"||/\.mp4(\?|$)/i.test(url)){video.src=url;video.play().catch(()=>{});return}
 if(video.canPlayType("application/vnd.apple.mpegurl")){video.src=url;video.play().catch(()=>{});return}
 if(window.Hls&&Hls.isSupported()){
  hls=new Hls({enableWorker:true,lowLatencyMode:false,backBufferLength:30});
  hls.loadSource(url);hls.attachMedia(video);
  hls.on(Hls.Events.MANIFEST_PARSED,()=>{video.play().catch(()=>{$("#playingStatus").textContent="Pulsa reproducir para iniciar."})});
  hls.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal){if(data.type===Hls.ErrorTypes.NETWORK_ERROR){$("#playingStatus").textContent="Error de red. Reintentando…";hls.startLoad()}else if(data.type===Hls.ErrorTypes.MEDIA_ERROR){hls.recoverMediaError()}else{hls.destroy();hls=null;tryNextSource(channel,"hls-fatal")}}});
 }else{showError("Este navegador no admite este formato. Prueba una fuente HLS compatible o MP4.");}
}
function playChannel(id){
 const c=allChannels().find(x=>x.id===id);if(!c)return;selected=id;
 activeChannelSources=[...(c.sources||[])];sourceAttemptIndex=0;
 if(!activeChannelSources.length){stopPlayback();$("#playingTitle").textContent=c.name;$("#playingStatus").textContent="No hay una fuente pública compatible configurada.";$("#sourceLabel").textContent="Fuente: pendiente";$("#placeholder").hidden=false;$("#screenError").hidden=false;$("#screenError").textContent="Este canal está en el catálogo, pero aún no tiene señal pública integrada. Puedes agregar una URL autorizada.";return}
 tryNextSource(c);
}
function openConfig(id){
 $("#channelSelect").value=id;
 const c=channels.find(x=>x.id===id);
 $("#sourceName").value=c ? "Fuente para "+c.name : "";
 $("#sourceUrl").value="";
 $("#sourceType").value="auto";
 $("#sourceDialog").showModal();
}
$("#addChannel").onclick=()=>{ $("#channelSelect").value="tc"; $("#sourceForm").reset(); $("#sourceDialog").showModal(); };
$("#sourceForm").addEventListener("submit",e=>{
 if(e.submitter&&e.submitter.value==="cancel")return;
 e.preventDefault();
 const id=$("#channelSelect").value,source={name:$("#sourceName").value.trim(),url:$("#sourceUrl").value.trim(),type:$("#sourceType").value};
 if(!source.name||!/^https?:\/\//i.test(source.url)){alert("Escribe un nombre y una URL http/https válida.");return}
 userSources[id]=userSources[id]||[];userSources[id].push(source);localStorage.setItem("tv-ecuador-sources",JSON.stringify(userSources));
 $("#sourceDialog").close();$("#sourceForm").reset();
render();playChannel(id);
});
$("#retryBtn").onclick=()=>selected&&playChannel(selected);
$("#fullscreenBtn").onclick=()=>{const target=$("#screen");if(document.fullscreenElement)document.exitFullscreen();else target.requestFullscreen?.()};
$("#search").addEventListener("input",render);
document.addEventListener("click",e=>{
 const channelButton=e.target.closest("[data-id]");
 if(channelButton){playChannel(channelButton.dataset.id);return;}
 const filterButton=e.target.closest("[data-filter]");
 if(filterButton){currentFilter=filterButton.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===filterButton));render();}
});
$("#installHelp").onclick=()=>$("#helpDialog").showModal();
$("#importBtn").onclick=async e=>{
 e.preventDefault();const file=$("#m3uFile").files[0];if(!file){alert("Selecciona un archivo M3U.");return}
 const text=await file.text();const lines=text.split(/\r?\n/);let name="",added=0;
 for(let i=0;i<lines.length;i++){const line=lines[i].trim();if(line.startsWith("#EXTINF")){name=line.split(",").pop().trim()}else if(line&&!line.startsWith("#")&&/^https?:\/\//i.test(line)){
  const lower=(name+" "+line).toLowerCase();let c=channels.find(x=>lower.includes(x.name.toLowerCase())||lower.includes(x.short.toLowerCase()));
  if(c){userSources[c.id]=userSources[c.id]||[];userSources[c.id].push({name:name||"Fuente importada",url:line,type:"auto"});added++}name="";
 }}
 localStorage.setItem("tv-ecuador-sources",JSON.stringify(userSources));$("#importDialog").close();render();alert("Fuentes importadas: "+added+". Revisa cada señal antes de usarla.");
};
$("#sourceDialog").addEventListener("click",e=>{if(e.target===e.currentTarget)$("#sourceDialog").close()});
render();