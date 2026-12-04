/* TV ECUADOR PRO - HLS.js con fallback y lista M3U importable.
   Las señales públicas pueden cambiar o dejar de estar disponibles. */
const $=id=>document.getElementById(id);
const SEED=[
 {name:"Ecuavisa",urls:["https://jireh-4-hls-video-us-isp.dps.live/hls-video/c54ac2799874375c81c1672abb700870537c5223/ecuavisa/ecuavisa.smil/playlist.m3u8","https://jireh-6-hls-video-cl-isp.dps.live/hls-video/c54ac2799874375c81c1672abb700870537c5223/ecuavisa/ecuavisa.smil/playlist.m3u8","https://dai.google.com/linear/hls/event/GyPkTVDZSXGhpOvxPK7m2g/master.m3u8"]},
 {name:"Gamavisión",urls:["https://stream.esradioecuador.com/hls/stream.m3u8","http://45.224.97.181:9999/Gamavision/index.m3u8"]},
 {name:"Oromar TV",urls:["https://stream.oromartv.com:8082/hls/oromartv_hi/index.m3u8"]},
 {name:"Teleamazonas",urls:["https://teleamazonas-live.cdn.vustreams.com/live/0fc97608-6057-4db8-9af7-102c21ac18af/live.isml/0fc97608-6057-4db8-9af7-102c21ac18af.m3u8"]},
 {name:"Telerama",urls:["https://envivo.telerama.ec/stream.m3u8","https://play.once.net.ec/telerama/live.tv/538.m3u8"]},
 {name:"Ecuador TV",urls:["https://samson.streamerr.co:8081/shogun/index.m3u8"]},
 {name:"Educa TV",urls:["https://avm.ecuamedia.net/educatv/live/playlist.m3u8"]},
 {name:"América Estéreo TV",urls:["https://video.makrodigital.com/americaestereoguayaquil/americaestereoguayaquil/playlist.m3u8"]},
 {name:"Sono Onda TV",urls:["https://live.obslivestream.com/sonoondatv/index.m3u8"]},
 {name:"Hechos Ecuador",urls:["https://online.hechosecuador.com:5443/WebRTCApp/streams/hechosecuador.m3u8"]},
 {name:"TC Televisión",urls:[],note:"No se encontró una URL HLS directa confirmada. Añádela cuando exista una fuente autorizada."},
 {name:"RTS",urls:[],note:"No se encontró una URL HLS directa confirmada. Añádela cuando exista una fuente autorizada."},
 {name:"TVC",urls:["http://157.100.248.242:8080/TVCHD/index.m3u8","http://45.224.97.181:9999/TVC/index.m3u8"]}
];
let channels=SEED.map(x=>({...x,urls:[...x.urls]})), current=null, hls=null, attempt=0, retryTimer=null;
const norm=u=>/^https?:\/\//i.test(u||"") && /\.m3u8?($|[?#])/i.test(u);
function say(t){$("status").textContent=t}
function render(){
 const q=$("filter").value.toLowerCase();
 const list=channels.filter(c=>c.name.toLowerCase().includes(q));
 $("channels").innerHTML="";
 list.forEach(c=>{
  const b=document.createElement("button");b.className="channel"+(current===c?" active":"");
  const strong=document.createElement("strong");strong.textContent=c.name;
  const small=document.createElement("small");small.textContent=c.urls.length?`${c.urls.length} fuente(s) · HLS`:"Sin URL directa confirmada";
  b.append(strong,small);b.onclick=()=>play(c);$("channels").append(b);
 });
 $("count").textContent=`${list.length} canales`;
}
function stop(){if(retryTimer)clearTimeout(retryTimer);retryTimer=null;if(hls){hls.destroy();hls=null}const v=$("video");v.pause();v.removeAttribute("src");v.load()}
function play(c){
 current=c;attempt=0;stop();$("nowName").textContent=c.name;$("placeholder").hidden=true;$("notice").textContent="";
 if(!c.urls.length){$("placeholder").hidden=false;say("Sin señal directa disponible");$("notice").textContent=c.note||"Agrega una URL M3U8 autorizada para este canal.";render();return}
 startSource();
}
function startSource(){
 const c=current;if(!c)return;
 if(attempt>=c.urls.length){$("busy").hidden=true;say("No se pudo reproducir");$("notice").textContent="Se probaron todas las fuentes disponibles. Puede ser una señal caída, bloqueada o no compatible.";return}
 const url=c.urls[attempt++];$("busy").hidden=false;say(`Probando fuente ${attempt} de ${c.urls.length}…`);
 const v=$("video");v.onerror=()=>fallback("Error de reproducción");
 if(window.Hls&&Hls.isSupported()){
   hls=new Hls({enableWorker:true,lowLatencyMode:true,manifestLoadingTimeOut:12000,levelLoadingTimeOut:12000});
   hls.loadSource(url);hls.attachMedia(v);
   hls.on(Hls.Events.MANIFEST_PARSED,()=>{v.play().then(()=>{$("busy").hidden=true;say("Transmitiendo · fuente "+attempt)}).catch(()=>{$("busy").hidden=true;say("Pulsa reproducir para iniciar")})});
   hls.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal)fallback("Fuente no disponible")});
 }else if(v.canPlayType("application/vnd.apple.mpegurl")){
   v.src=url;v.addEventListener("loadedmetadata",()=>v.play().then(()=>{$("busy").hidden=true;say("Transmitiendo")}).catch(()=>say("Pulsa reproducir")), {once:true});
 }else fallback("Este navegador no admite HLS");
}
function fallback(msg){if(!current)return;if(hls){hls.destroy();hls=null}if(attempt<current.urls.length){say(msg+" · cambiando a alternativa…");retryTimer=setTimeout(startSource,500)}else{$("busy").hidden=true;say("Sin señal");$("notice").textContent="No hay otra fuente disponible para este canal."}}
function parseM3U(txt){
 const lines=txt.split(/\r?\n/);let name="",added=0;
 for(const line0 of lines){const line=line0.trim();if(line.startsWith("#EXTINF")){name=line.split(",").slice(1).join(",").trim()||"Canal importado";continue}
 if(line && !line.startsWith("#") && /^https?:\/\//i.test(line)){let n=name||"Canal importado";let c=channels.find(x=>x.name.toLowerCase()===n.toLowerCase());if(!c){c={name:n,urls:[]};channels.push(c)}if(!c.urls.includes(line))c.urls.push(line);added++;name=""}}
 return added;
}
async function scan(){
 $("scanStatus").textContent="Consultando listas públicas…";
 const sources=["https://teleonline.github.io/listas/tv.m3u8","https://iptv-org.github.io/iptv/countries/ec.m3u"];
 let total=0;
 for(const url of sources){
  try{const r=await fetch(url,{cache:"no-store"});if(!r.ok)throw Error("HTTP "+r.status);const txt=await r.text();
   // Solo incorpora líneas de Ecuador/canales ecuatorianos del playlist nacional.
   if(url.includes("teleonline")){let keep=false,name="";for(const ln of txt.split(/\r?\n/)){if(ln.startsWith("#EXTINF")){name=ln.split(",").pop().trim();keep=/ecuador|ecuavisa|gamavisi[oó]n|oromar|teleamazonas|telerama|ecuador tv|rts|tc televis/i.test(ln)}else if(ln.startsWith("http")&&keep){const c=channels.find(x=>x.name.toLowerCase()===name.toLowerCase())||{name,urls:[]};if(!channels.includes(c))channels.push(c);if(!c.urls.includes(ln.trim())){c.urls.push(ln.trim());total++}keep=false}}}
   else total+=parseM3U(txt);
  }catch(e){console.warn("No se pudo consultar",url,e)}
 }
 render();$("scanStatus").textContent=total?`Búsqueda terminada: ${total} dirección(es) agregadas. Las señales se prueban al seleccionarlas.`:"No se pudieron descargar listas automáticamente (CORS/red). Puedes importar un archivo M3U desde tu dispositivo.";
}
$("filter").addEventListener("input",render);
$("scanBtn").onclick=scan;
$("retryBtn").onclick=()=>{if(current)play(current)};
$("fullBtn").onclick=()=>{const el=$("video");if(el.requestFullscreen)el.requestFullscreen()};
$("importBtn").onclick=()=>$("m3uFile").click();
$("m3uFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;const n=parseM3U(await f.text());render();$("scanStatus").textContent=`Importación terminada: ${n} señales agregadas.`;e.target.value=""};
$("addBtn").onclick=()=>$("addDialog").showModal();
$("cancelAdd").onclick=()=>$("addDialog").close();
$("addForm").onsubmit=e=>{e.preventDefault();const name=$("customName").value.trim(),url=$("customUrl").value.trim();if(!name||!/^https?:\/\//i.test(url)){return}let c=channels.find(x=>x.name.toLowerCase()===name.toLowerCase());if(!c){c={name,urls:[]};channels.push(c)}if(!c.urls.includes(url))c.urls.push(url);$("addDialog").close();e.target.reset();render();play(c)};
render();
