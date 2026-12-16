const fs = require('node:fs');
const path = require('node:path');
const root = 'D:\\dev\\editor\\mosaico-republish\\.sites-checkout';
for (const name of ['mosaico.html', path.join('out','index.html'), path.join('public','index.html')]) {
  let text = fs.readFileSync(path.join(root,name),'utf8');
  const swaps = [
    ['</style><style>#header{opacity:1;pointer-events:auto}</style>', '</style><style>#header{opacity:1;pointer-events:auto}.stop-overlay{position:absolute;z-index:4;bottom:8px;left:8px;width:36px;height:36px;padding:6px;border-color:#87919a;background:#161a1ecc;opacity:.92}.stop-overlay:hover{background:#343d45}</style>', 'visible stop control style'],
    ['controls.append(play,stop,sound,link,seek);const state=el', 'controls.append(play,sound,link,seek,stop);const state=el', 'stop control placement'],
    ["card.append(screen,reveal,top,controls,state);$('grid').append(card);", "card.append(screen,reveal,top,controls,state);if(v.type==='youtube'||v.type==='video'){stop.remove();card.append(stop)}$('grid').append(card);", 'stop control overlay'],
  ];
  for (const [before,after,label] of swaps) {
    const i=text.indexOf(before);
    if(i<0||text.indexOf(before,i+before.length)>=0)throw new Error(`${name}: no hay coincidencia única para ${label}`);
    text=text.slice(0,i)+after+text.slice(i+before.length);
  }
  fs.writeFileSync(path.join(root,name),text,'utf8');
}
console.log('El control para detener queda visible en las fichas de video.');
