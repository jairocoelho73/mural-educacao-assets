/* SME — biblioteca de acessibilidade v1.0 */
(() => {
'use strict';
const synth = window.speechSynthesis;
const supported = !!(synth && window.SpeechSynthesisUtterance);
let active = null;
function init(article) {
 if(article.dataset.smeReady) return;
 article.dataset.smeReady='true';
 const bar=document.createElement('div'); bar.className='sme-acess';
 bar.innerHTML=`<div class="sme-controles"><button type="button" data-a="play">🔊 Ouvir texto</button><button type="button" data-a="pause" disabled>Pausar</button><button type="button" data-a="stop" disabled>Parar</button></div><details><summary>Opções de acessibilidade</summary><div class="sme-controles"><label>Voz <select data-a="voice"><option value="">Automática (pt-BR)</option></select></label><label>Velocidade <select data-a="rate"><option value="0.75">0,75x</option><option value="1" selected>1x</option><option value="1.25">1,25x</option><option value="1.5">1,5x</option></select></label><label>Volume <input data-a="volume" type="range" min="0" max="1" step="0.1" value="1"></label><button type="button" data-a="minus" aria-label="Diminuir fonte">A−</button><button type="button" data-a="plus" aria-label="Aumentar fonte">A+</button><button type="button" data-a="contrast" aria-pressed="false">Alto contraste</button><button type="button" data-a="reset">Restaurar visual</button></div></details><p class="sme-status" role="status"></p>`;
 article.before(bar);
 const get=n=>bar.querySelector(`[data-a="${n}"]`), play=get('play'), pause=get('pause'), stop=get('stop'), voice=get('voice'), status=bar.querySelector('.sme-status');
 let generation=0, current=null, highlighted=null, running=false, paused=false, zoom=1;
 function clearHighlight(){if(highlighted) highlighted.classList.remove('sme-lendo');highlighted=null;}
 function finish(message='Leitura encerrada.') {generation++; if(active===finish){active=null;synth.cancel();} running=false;paused=false;current=null;clearHighlight();play.disabled=!supported;pause.disabled=true;stop.disabled=true;pause.textContent='Pausar';status.textContent=message;}
 function voices(){if(!supported)return;const old=voice.value;voice.replaceChildren(new Option('Automática (pt-BR)',''));synth.getVoices().filter(v=>/^pt(?:-|_)/i.test(v.lang)).forEach(v=>voice.add(new Option(v.name+' — '+v.lang,v.voiceURI)));if([...voice.options].some(o=>o.value===old))voice.value=old;}
 if(supported){voices();synth.addEventListener('voiceschanged',voices);}else{play.disabled=true;status.textContent='Leitura em voz alta indisponível neste navegador.';}
 play.onclick=()=>{
  if(!supported||running)return;
  if(active)active();synth.cancel();active=finish;
  const selection=window.getSelection();const selected=selection && article.contains(selection.anchorNode)&&article.contains(selection.focusNode)?selection.toString().trim():'';
  const nodes=[...article.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,blockquote,figcaption')].filter(n=>!n.querySelector('h1,h2,h3,h4,h5,h6,p,li,blockquote,figcaption')&&n.getClientRects().length);
  const sources=selected?[{text:selected,node:null}]:nodes.length?nodes.map(n=>({text:n.innerText,node:n})):[{text:article.innerText,node:article}];
  const chunks=sources.flatMap(({text,node})=>(text.match(/[^.!?;\n]+[.!?;]*/g)||[]).flatMap(s=>{const words=s.trim().split(/\s+/);const out=[];let part='';for(const w of words){if(part&&part.length+w.length>180){out.push(part);part='';}part+=(part?' ':'')+w;}if(part)out.push(part);return out.map(text=>({text,node}));}));
  if(!chunks.length){finish('Nenhum texto para leitura.');return;}
  const token=++generation;let i=0;running=true;play.disabled=true;pause.disabled=false;stop.disabled=false;status.textContent='Lendo texto.';
  function next(){if(token!==generation||!running)return;if(i>=chunks.length){finish('Leitura concluída.');return;}const part=chunks[i++];clearHighlight();highlighted=part.node;if(highlighted)highlighted.classList.add('sme-lendo');current=new SpeechSynthesisUtterance(part.text);current.lang='pt-BR';current.rate=Number(get('rate').value);current.volume=Number(get('volume').value);const available=synth.getVoices();const chosen=available.find(v=>v.voiceURI===voice.value)||available.find(v=>v.lang.toLowerCase()==='pt-br');if(chosen){current.voice=chosen;current.lang=chosen.lang;}current.onend=next;current.onerror=()=>{if(token===generation)finish('Não foi possível continuar a leitura. Tente outra voz ou navegador.');};synth.speak(current);}
  next();
 };
 pause.onclick=()=>{if(!running)return;if(paused){synth.resume();paused=false;pause.textContent='Pausar';status.textContent='Lendo texto.';}else{synth.pause();paused=true;pause.textContent='Continuar';status.textContent='Leitura pausada.';}};
 stop.onclick=()=>finish();
 function applyZoom(){article.dataset.smeZoom='true';article.style.setProperty('--sme-zoom',zoom);status.textContent=`Tamanho do texto: ${Math.round(zoom*100)}%.`;}
 get('plus').onclick=()=>{zoom=Math.min(2,zoom+.1);applyZoom();};get('minus').onclick=()=>{zoom=Math.max(.9,zoom-.1);applyZoom();};
 get('contrast').onclick=()=>{const on=article.toggleAttribute('data-sme-contraste');get('contrast').setAttribute('aria-pressed',String(on));};
 get('reset').onclick=()=>{zoom=1;applyZoom();article.removeAttribute('data-sme-contraste');get('contrast').setAttribute('aria-pressed','false');};
}
function start(){document.querySelectorAll('.sme-leitura').forEach(init);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.addEventListener('pagehide',()=>{if(active)active();});
})();
