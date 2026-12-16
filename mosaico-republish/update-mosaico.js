const fs = require('node:fs');
const path = require('node:path');

const root = 'D:\\dev\\editor\\mosaico-republish\\.sites-checkout';
const targets = ['mosaico.html', path.join('out', 'index.html'), path.join('public', 'index.html')];
const files = targets.map(name => ({ name, text: fs.readFileSync(path.join(root, name), 'utf8') }));

function replaceOnce(text, before, after, label) {
  const first = text.indexOf(before);
  if (first < 0 || text.indexOf(before, first + before.length) >= 0) throw new Error(`No se encontró una coincidencia única para ${label}`);
  return text.slice(0, first) + after + text.slice(first + before.length);
}

function replaceSection(text, start, end, replacement, label) {
  const from = text.indexOf(start);
  const to = text.indexOf(end, from + start.length);
  if (from < 0 || to < 0) throw new Error(`No se encontró la sección ${label}`);
  return text.slice(0, from) + replacement + text.slice(to);
}

const changes = files.map(({ name, text }) => {
  text = replaceOnce(text, '</style>', '</style><style>#header{opacity:1;pointer-events:auto}</style>', `${name}: controles de menú visibles`);
  text = replaceOnce(text, 'let iptvLists=[],catalogPage=0;const PAGE_SIZE=60;', 'let iptvLists=[],catalogPage=0;const PAGE_SIZE=60;let hlsPromise=null;', `${name}: estado HLS`);

  text = replaceSection(text, 'function stopOutput(r){', 'function silenceAll(){', `function stopOutput(r){
 r.fadingOut=false;
 if(r.type==='youtube'){if(r.ready)r.player.mute();return}
 if(r.media){r.media.muted=true;r.media.pause();if(r.hls){r.hls.destroy();r.hls=null}if(r.type==='radio'||isHlsUrl(r.url)){r.media.removeAttribute('src');r.media.load()}if(r.type==='video'){try{r.media.currentTime=0}catch{}}}
 if(r.frame){r.frame.remove();r.frame=null}
 if(r.placeholder&&(r.type==='radio'||r.type==='web'||r.type==='video'))r.placeholder.hidden=false;
 setIcon(r.play,'play',r.type==='web'?'Abrir página':'Reproducir');
}
`, `${name}: parada de fuentes`);

  text = replaceSection(text, 'function makeCard(v){', 'function makeMedia(r){', `function makeCard(v){
 const card=el('article',undefined,'card'+(v.type==='web'?' web-source':'')),heading=el('h3',label(v)),top=el('div',undefined,'card-top');heading.id='title-'+v.id;
 const focus=iconButton('focus','Enfocar',()=>openFocus(v.id));focus.classList.add('focus-button');const close=iconButton('close','Cerrar enfoque',closeFocus);close.classList.add('close-focus');top.append(heading,focus,close);
 const screen=el('div',undefined,'screen'),controls=el('div',undefined,'controls'),play=iconButton('play','Reproducir',()=>playSource(v.id)),stop=iconButton('stop','Detener y ocultar video',()=>stopSource(v.id)),sound=iconButton('muted','Activar audio',()=>toggleAudio(v.id)),seek=el('input');
 seek.type='range';seek.min=0;seek.value=0;seek.step=.1;seek.className='seek';seek.setAttribute('aria-label','Posición del video');seek.disabled=true;seek.hidden=!['youtube','video'].includes(v.type);
 seek.onchange=()=>{const r=players.get(v.id);if(r.type==='youtube'&&r.ready)r.player.seekTo(Number(seek.value),true);else if(r.media)r.media.currentTime=Number(seek.value)};
 const link=el('a');setIcon(link,'external','Abrir fuera de Mosaico');link.href=v.type==='youtube'?'https://www.youtube.com/watch?v='+v.url:v.url;link.target='_blank';link.rel='noopener noreferrer';link.title='Abrir fuera de Mosaico (audio independiente)';
 controls.append(play,stop,sound,link,seek);const state=el('div','','status');state.setAttribute('role','status');
 const placeholder=el('div',undefined,'source-placeholder'),placeholderTitle=el('strong',label(v));placeholder.style.zIndex='2';
 const description=v.type==='radio'?'Radio online · una emisora a la vez':v.type==='web'?'La página se abre al seleccionarla y se cierra al activar otra fuente de audio':'Transmisión detenida';
 const placeholderAction=button(v.type==='radio'?'Escuchar':v.type==='web'?'Abrir página':'Reproducir',()=>{if(v.type==='radio'||v.type==='web')selectAudio(v.id);else playSource(v.id)});
 placeholder.append(placeholderTitle,el('p',description),placeholderAction);screen.append(placeholder);
 const reveal=button('',()=>{card.classList.toggle('touch-controls');reveal.blur()});reveal.className='touch-reveal';reveal.tabIndex=-1;reveal.setAttribute('aria-label','Mostrar u ocultar controles');card.append(screen,reveal,top,controls,state);$('grid').append(card);
 const r={id:v.id,type:v.type,url:v.url,card,heading,screen,play,stop,sound,seek,status:state,close,focus,ready:false,player:null,media:null,frame:null,placeholder,placeholderTitle,placeholderAction,hls:null};players.set(v.id,r);
 if(v.type==='youtube'){const mount=el('div');mount.id='yt-'+(++serial);screen.append(mount);r.mount=mount;play.disabled=sound.disabled=stop.disabled=placeholderAction.disabled=true;status(r,'Esperando a YouTube.');ensureYouTube();if(apiReady)createPlayer(v.id,r)}
 else if(v.type==='web'||v.type==='radio'){r.ready=true;status(r,v.type==='web'?'Si el sitio impide la inserción, usá el enlace externo.':'Lista · no conectada')}
 else{r.ready=true;makeMedia(r);screen.append(r.media);if(!isHlsUrl(r.url))r.media.src=r.url;status(r,'Video directo · listo')}
}
`, `${name}: creación de fichas`);

  text = replaceSection(text, 'function makeMedia(r){', 'function createPlayer(id,r){', `function makeMedia(r){if(r.media)return r.media;const media=document.createElement(r.type==='radio'?'audio':'video');media.preload='none';media.muted=true;media.playsInline=true;r.media=media;
 media.addEventListener('error',()=>{if(!media.getAttribute('src')&&!r.hls)return;if(audioOwner===r.id){audioEpoch++;audioOwner=null;stopOutput(r);updateAudio()}r.placeholder.hidden=false;status(r,isHlsUrl(r.url)?'No se pudo reproducir el canal HLS. Verificá la URL, CORS y el códec del stream.':'No se pudo reproducir: revisá la URL, HTTPS y el formato del stream.',true)});
 media.addEventListener('playing',()=>{if(players.get(r.id)===r){setIcon(r.play,'pause','Pausar');if(r.type!=='radio')r.placeholder.hidden=true;status(r,'Reproduciendo')}});
 media.addEventListener('pause',()=>setIcon(r.play,'play','Reproducir'));
 media.addEventListener('waiting',()=>status(r,'Cargando transmisión.'));
 media.addEventListener('ended',()=>{if(audioOwner===r.id){audioOwner=null;updateAudio()}r.placeholder.hidden=false;status(r,'Finalizado')});
 // Defend against native controls or delayed events changing ownership.
 media.addEventListener('volumechange',()=>{if(audioOwner!==r.id&&!media.muted&&!r.fadingOut)media.muted=true});return media;
}
`, `${name}: eventos multimedia`);

  text = replaceSection(text, 'function mediaCheck(r){', 'async function selectAudio(id){', `function isHlsUrl(url){try{return new URL(url).pathname.toLowerCase().endsWith('.m3u8')}catch{return false}}
function loadHls(){if(window.Hls)return Promise.resolve(window.Hls);if(!hlsPromise)hlsPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/hls.js@1.7.0/dist/hls.min.js';script.async=true;script.onload=()=>window.Hls?resolve(window.Hls):reject(Error('No se pudo inicializar el soporte HLS.'));script.onerror=()=>{hlsPromise=null;reject(Error('No se pudo cargar el soporte HLS. Revisá la conexión.'))};document.head.append(script)});return hlsPromise}
async function startMedia(r){const media=makeMedia(r);if(!isHlsUrl(r.url)){if(!media.src)media.src=r.url;return media.play()}let H=null;try{H=await loadHls()}catch{}if(H&&H.isSupported()){if(!r.hls){r.hls=new H({enableWorker:true});r.hls.on(H.Events.ERROR,(_,data)=>{if(data.fatal)status(r,'No se pudo cargar el canal HLS. Verificá que el servidor permita CORS y que el códec sea compatible.',true)});r.hls.loadSource(r.url);r.hls.attachMedia(media)}}else if(media.canPlayType('application/vnd.apple.mpegurl'))media.src=r.url;else throw Error('Este navegador no tiene soporte HLS disponible. Revisá también la conexión para cargar el reproductor.');return media.play()}
function mediaCheck(r){const u=new URL(r.url);if(location.protocol==='https:'&&u.protocol==='http:')throw Error('El sitio HTTPS necesita una transmisión HTTPS.');if(/\.(m3u|pls)$/i.test(u.pathname))throw Error('Ingresá el stream directo; importá las listas con el botón Listas IPTV.')}
`, `${name}: compatibilidad HLS`);

  text = replaceSection(text, 'async function selectAudio(id){', 'function toggleAudio(id){', `async function selectAudio(id){
 const r=id?players.get(id):null;if(id&&(!r||!r.ready))return;
 const epoch=++audioEpoch;
 const oldRadios=[...players.values()].filter(p=>p.type==='radio'&&p.id!==id&&p.media&&!p.media.paused&&!p.media.muted);
 for(const p of players.values()){p.fadingOut=oldRadios.includes(p);if(p.id!==id&&!p.fadingOut)stopOutput(p)}
 audioOwner=id;updateAudio();
 let started=Promise.resolve(null),timer;
 try{
 if(r?.media||r?.type==='radio'){mediaCheck(r);const m=makeMedia(r);m.muted=true;m.volume=r.type==='radio'?0:1;status(r,'Conectando.');started=Promise.race([Promise.resolve(startMedia(r)).then(()=>null,e=>e),new Promise(resolve=>{timer=setTimeout(()=>resolve(Error('La transmisión no respondió a tiempo.')),15000)})])}
 await Promise.all(oldRadios.map(p=>fade(p,0,epoch)));
 if(epoch!==audioEpoch)return;
 for(const p of oldRadios){p.fadingOut=false;stopOutput(p)}
 for(const v of videos)if(v.type==='radio'&&v.id!==id)v.active=false;
 if(r?.type==='youtube'){r.player.setVolume(100);r.player.unMute()}
 else if(r?.type==='web'){
 mediaCheck(r);if(!r.frame){const frame=document.createElement('iframe');frame.title=r.heading.textContent;frame.setAttribute('sandbox','allow-scripts allow-forms allow-same-origin allow-presentation');frame.allow='autoplay; fullscreen';frame.referrerPolicy='strict-origin-when-cross-origin';frame.src=r.url;r.frame=frame;r.screen.append(frame);r.placeholder.hidden=true}status(r,'Página seleccionada · su audio se controla cerrándola.');setIcon(r.play,'stop','Cerrar página');
 }else if(r?.media){const error=await started;clearTimeout(timer);if(epoch!==audioEpoch)return;if(error)throw error;r.media.muted=false;if(r.type==='radio')await fade(r,1,epoch)}
 if(epoch!==audioEpoch)return;save();render();
 }catch(error){if(epoch===audioEpoch){audioEpoch++;audioOwner=null;for(const p of players.values()){p.fadingOut=false;stopOutput(p)}updateAudio();if(r){r.placeholder.hidden=false;status(r,error.name==='NotAllowedError'?'El navegador bloqueó la reproducción. Tocá Reproducir para reintentar.':error.message||'No se pudo abrir la fuente.',true)}toast(error.message||'No se pudo abrir la fuente.')}}finally{clearTimeout(timer)}
}
`, `${name}: selección de transmisión`);

  text = replaceSection(text, 'function playSource(id){', 'function updateAudio(){', `function playSource(id){
 const r=players.get(id);if(!r?.ready)return;
 if(r.type==='youtube'){if(r.player.getPlayerState()===1)r.player.pauseVideo();else{r.placeholder.hidden=true;r.player.playVideo()}return}
 if(r.type==='radio'||r.type==='web'){selectAudio(audioOwner===id?null:id);return}
 if(!r.media.paused){r.media.pause();return}
 try{mediaCheck(r);r.placeholder.hidden=true;let timer;Promise.race([startMedia(r),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('La transmisión no respondió a tiempo.')),15000)})]).catch(e=>{r.placeholder.hidden=false;status(r,e.message||'No se pudo reproducir.',true);toast(e.message||'No se pudo reproducir.')}).finally(()=>clearTimeout(timer))}catch(e){r.placeholder.hidden=false;status(r,e.message,true)}
}
function stopSource(id){const r=players.get(id);if(!r)return;if(audioOwner===id)selectAudio(null);else stopOutput(r);if(r.type==='youtube'&&r.ready){r.player.pauseVideo();r.player.seekTo(0,true)}if(r.placeholder){r.placeholder.hidden=false;status(r,'Transmisión detenida')}}
`, `${name}: controles reproducir y detener`);

  text = replaceOnce(text, "r.ready=true;e.target.mute();r.play.disabled=r.stop.disabled=r.sound.disabled=false;e.target.getIframe().title=r.heading.textContent;status(r,'Listo · presioná Reproducir')", "r.ready=true;e.target.mute();r.play.disabled=r.stop.disabled=r.sound.disabled=r.placeholderAction.disabled=false;e.target.getIframe().title=r.heading.textContent;status(r,'Listo · presioná Reproducir')", `${name}: habilitación del reproductor`);
  text = replaceOnce(text, "setIcon(r.play,e.data===1?'pause':'play',e.data===1?'Pausar':'Reproducir');status(r,({1:'Reproduciendo',2:'En pausa',0:'Finalizado',3:'Cargando…'})[e.data]||'Listo')", "setIcon(r.play,e.data===1?'pause':'play',e.data===1?'Pausar':'Reproducir');if(e.data===1)r.placeholder.hidden=true;else if(e.data===0)r.placeholder.hidden=false;status(r,({1:'Reproduciendo',2:'En pausa',0:'Finalizado',3:'Cargando…'})[e.data]||'Listo')", `${name}: estado del video YouTube`);
  return { name, text };
});

for (const file of changes) fs.writeFileSync(path.join(root, file.name), file.text, 'utf8');

const readmePath = path.join(root, 'README.md');
let readme = fs.readFileSync(readmePath, 'utf8');
readme = replaceOnce(readme, 'HLS (`.m3u8`) funciona sólo si el navegador lo reproduce de forma nativa.', 'HLS (`.m3u8`) se reproduce con hls.js cuando el navegador lo admite; Safari puede usar HLS nativo. El servidor debe permitir CORS y ofrecer un códec compatible.', 'README: HLS');
readme = replaceOnce(readme, 'El reproductor depende del navegador y de cada servidor. HLS requiere soporte nativo; no se admiten DRM ni URLs que necesiten cabeceras especiales.', 'El reproductor depende del navegador y de cada servidor. HLS usa hls.js cuando está disponible y puede recurrir al soporte nativo. El stream debe permitir CORS y usar un códec compatible; no se admiten DRM ni URLs que necesiten cabeceras especiales.', 'README: limitaciones HLS');
fs.writeFileSync(readmePath, readme, 'utf8');

console.log('Actualizados mosaico.html, out/index.html, public/index.html y README.md');
