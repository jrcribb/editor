const fs=require('node:fs');
const path=require('node:path');
const root='D:\\dev\\editor\\mosaico-republish\\.sites-checkout';
for(const name of ['mosaico.html',path.join('out','index.html'),path.join('public','index.html')]){
 let text=fs.readFileSync(path.join(root,name),'utf8');
 for(const [before,after] of [
  ["if(v.type==='youtube'||v.type==='video'){stop.remove();card.append(stop)}", "if(v.type==='youtube'||v.type==='video'){stop.classList.add('stop-overlay');stop.remove();card.append(stop)}"],
  ['play.disabled=sound.disabled=stop.disabled=placeholderAction.disabled=true', 'play.disabled=sound.disabled=placeholderAction.disabled=true']
 ]){
  const i=text.indexOf(before);
  if(i<0||text.indexOf(before,i+before.length)>=0)throw new Error(`${name}: no se encontró una coincidencia única`);
  text=text.slice(0,i)+after+text.slice(i+before.length);
 }
 fs.writeFileSync(path.join(root,name),text,'utf8');
}
console.log('El control visible de detener ya se aplica también a YouTube.');
