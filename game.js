'use strict';
const $ = id => document.getElementById(id);
const fields = [
'Start','Pijemo vsi','Kiko pije','Oba soseda pijeta','Nazaj za 2 polji','Pojdi na polje 32','Pij','Pijejo vsi, samo ti ne',
'Določi enega','Vse ženske pijejo','Desni sosed pije','Žiga pije','Oseba najbližje startu pije','Kdor se prvi nasmeje, pije','14','Pij in počivaj 1 rundo',
'Vrzi še 1 put','Vsi pod 21 pijejo','Spij, kolikor si vrgu','Vsi, ki majo brado, pijejo','Spet pij','Sosed kadi','Kdor je star na sodo število, pije','Čik pavza',
'Pojdi na 62','Pejt na 56','Zapoj','Oponašaj žival','Kdor ima najmanj kovancev, pije','Vsi vržejo kocko. Kdo dobi 1, pije','Vsi, ki majo 1 v datumu, pijejo','Vsi pijete',
'Kdor ima domačo žival, pije','Določi enega (namig: Kiko)','Kdor ima najmanj let, pije','Kdor ni prinesu darila, pije','Vrzi kovanec. Številka – ti, glava – vsi','Če imaš sestro, piješ','Kdor kadi, pije','Pojdi na 2',
'Pohvali pico','Častiš pivo','Natoči rundo','Kdor ni jedu pice, pije','Pokliči … in mu zaželi novo leto','Polje 2','Povej neki','Pij',
'Polje 31','Določi enega','Pij','Pejt domov, sej ne','Polje 26','Roke v zrak','Pij','Nimam več idej. Izbira je tvoja',
'Eks pa na 2!','Povej glasbeno željo','Pejt do hladilnika in …','Vrzi kocko. Pij, kolikor si vrgu','Pojej neki','Kdor nima kocke, pije','Pojdi na 25','Bruhi!'];
const jumps = {4:2,5:32,24:62,25:56,39:2,45:2,48:31,52:26,56:2,62:25};
const tokens = [['🎸','Kitara'],['🚀','Raketa'],['🛼','Kotalka'],['🐸','Žaba'],['🍒','Češnji'],['⚓','Sidro'],['🎺','Trobenta'],['🍕','Pica']];
const marks = ['✴','✦','♬','✿','⚄','☾'];
function spiral(){
 const path=[]; let x=0,y=0,dx=1,dy=0; const used=new Set();
 for(let n=0;n<64;n++){path.push([x,y]);used.add(x+','+y);
 const nx=x+dx,ny=y+dy;if(nx<0||nx>7||ny<0||ny>7||used.has(nx+','+ny)){[dx,dy]=[-dy,dx]} x+=dx;y+=dy}return path;
}
const path=spiral(), cells=[];
function makeBoard(root, mini){
 path.forEach(([x,y],n)=>{const tile=document.createElement('div'); tile.className='tile tone'+((n*7+Math.floor(n/5))%6)+(n===63?' finish':'');
 tile.style.gridArea=(y+1)+'/'+(x+1);let glyph=n===63?'★':n===0?'➜':jumps[n]!==undefined?'↗':marks[n%marks.length];
 tile.innerHTML='<small>'+String(n).padStart(2,'0')+'</small><b>'+glyph+'</b>';
 if(!mini){tile.title=n+' · '+fields[n];cells[n]=tile}root.append(tile)});
}
makeBoard($('mini'),true);makeBoard($('board'),false);
const pips=['','5','19','159','1379','13579','134679'];
function face(el,n){el.replaceChildren();for(const k of pips[n]){const dot=document.createElement('i');dot.style.gridArea=(Math.floor((k-1)/3)+1)+'/'+((k-1)%3+1);el.append(dot)}}
face(document.querySelector('.die-one'),5);face(document.querySelector('.die-two'),3);
const die=document.querySelector('.die'); face(die,5);
const page=id=>['home','setup','game'].forEach(s=>$(s).hidden=id!==s);
let audio=null,sound=false;
$('sound').onclick=()=>{sound=!sound;if(sound){audio??=new AudioContext();audio.resume()}$('sound').textContent='Zvok · '+(sound?'vklopljen':'izklopljen');$('sound').setAttribute('aria-pressed',String(sound));tone(440)};
function tone(hz){if(!sound||!audio)return;const osc=audio.createOscillator(),gain=audio.createGain();osc.frequency.value=hz;gain.gain.setValueAtTime(.055,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.09);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+.1)}
let players=[],turn=0,round=1,busy=false;
const names=tokens.map((_,i)=>'Igralec '+(i+1)), choices=tokens.map((_,i)=>i);
for(let i=1;i<=8;i++)$('count').add(new Option(i,i));$('count').value=2;
function setup(){
 $('inputs').replaceChildren();for(let i=0;i<Number($('count').value);i++){const row=document.createElement('div');row.className='entry';
 const figure=document.createElement('select');figure.ariaLabel='Figura igralca '+(i+1);tokens.forEach(([icon,name],j)=>figure.add(new Option(icon+' '+name,j)));figure.value=choices[i];figure.onchange=()=>{const j=choices.indexOf(+figure.value);[choices[i],choices[j]]=[choices[j],choices[i]];setup()};
 const name=document.createElement('input');name.ariaLabel='Ime igralca '+(i+1);name.maxLength=24;name.value=names[i];name.oninput=()=>names[i]=name.value;row.append(figure,name);$('inputs').append(row)}
}
$('count').onchange=setup;$('back').onclick=()=>page('home');$('start').onclick=()=>{setup();page('setup');$('count').focus()};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function popup(label,title,button,opts={}){
 const dialog=$('modal'),box=$('modalcontent');box.replaceChildren();dialog.className=opts.host?'host':'';
 if(opts.host){const img=new Image();img.src='host.webp';img.alt='Kiko';box.append(img)}
 const copy=document.createElement('div');copy.className='popupcopy';const cap=document.createElement('div');cap.className='eyebrow';cap.textContent=label;
 const heading=document.createElement('h2');heading.textContent=title;copy.append(cap,heading);if(opts.text){const p=document.createElement('p');p.textContent=opts.text;copy.append(p)}
 const btn=document.createElement('button');btn.className='primary';btn.textContent=button;copy.append(btn);box.append(copy);dialog.showModal();btn.focus();
 if(opts.tile&&!reduced){const a=opts.tile.getBoundingClientRect(),b=dialog.getBoundingClientRect();dialog.animate([{transform:'translate('+((a.left+a.width/2)-(b.left+b.width/2))+'px,'+((a.top+a.height/2)-(b.top+b.height/2))+'px) scale(.16)',opacity:.25},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.16,.78,.22,1)'})}
 return new Promise(resolve=>{let timer;function done(){clearTimeout(timer);dialog.close();resolve()}btn.onclick=done;if(opts.auto)timer=setTimeout(done,2100)});
}
$('modal').oncancel=e=>e.preventDefault();
$('begin').onclick=async()=>{players=names.slice(0,+$('count').value).map((name,i)=>({name:name.trim()||'Igralec '+(i+1),icon:tokens[choices[i]][0],pos:0,skip:false}));turn=0;round=1;busy=true;page('game');draw();await popup('GOSTITELJ KIKO','Dobrodošli v igri življenja, ki še nihče ni zmagal.','Začnimo →',{host:true,text:'Danes z vami 2x Prešernov nagrajenec in 2x Kenguru, 47x zvit gleženj – Kiko!'});busy=false;draw()};
function draw(){document.querySelectorAll('.pieces').forEach(e=>e.remove());cells.forEach(c=>c.classList.remove('current'));$('roster').replaceChildren();
 players.forEach((p,i)=>{const tile=cells[p.pos];let stack=tile.querySelector('.pieces');if(!stack){stack=document.createElement('span');stack.className='pieces';tile.append(stack)}const pawn=document.createElement('span');pawn.className='pawn';pawn.dataset.seat=i;pawn.textContent=p.icon;stack.append(pawn);if(i===turn)tile.classList.add('current');
 const row=document.createElement('div');row.className='player'+(i===turn?' chosen':'');const name=document.createElement('span');name.textContent=p.icon+' '+p.name;const pos=document.createElement('small');pos.textContent=p.skip?'počiva':'#'+p.pos;row.append(name,pos);$('roster').append(row)});
 $('active').textContent=players[turn].name;$('round').textContent='Krog '+round;$('status').textContent=busy?'Poteza v teku':'Klikni na kocko';$('roll').disabled=busy}
async function move(to) {
 const player = players[turn];
 const selector = '.pawn[data-seat="' + turn + '"]';
 while (player.pos !== to) {
  const before = document.querySelector(selector).getBoundingClientRect();
  player.pos += Math.sign(to - player.pos);
  draw();
  tone(190 + player.pos * 6);
  if (reduced) {
   await delay(15);
   continue;
  }
  const pawn = document.querySelector(selector);
  const after = pawn.getBoundingClientRect();
  const dx = before.left - after.left;
  const dy = before.top - after.top;
  cells[player.pos].classList.add('stepping');
  await pawn.animate([
   {transform: 'translate(' + dx + 'px,' + dy + 'px)'},
   {transform: 'translate(' + dx/2 + 'px,' + (dy/2-9) + 'px) scale(1.12)'},
   {transform: 'none'}
  ], {duration: 125, easing: 'ease-in-out'}).finished;
  cells[player.pos].classList.remove('stepping');
 }
}
function next(){turn=(turn+1)%players.length;if(!turn)round++}
async function roll(){if(busy)return;busy=true;draw();const n=1+Math.floor(Math.random()*6);die.classList.add('rolling');
 for(let i=0;i<9;i++){face(die,1+Math.floor(Math.random()*6));tone(210+i*19);await delay(reduced?10:65)}die.classList.remove('rolling');face(die,n);
 const p=players[turn];await move(Math.min(63,p.pos+n));
 while(jumps[p.pos]!==undefined){const dest=jumps[p.pos];await popup('POLJE '+p.pos,fields[p.pos],'Naprej →',{tile:cells[p.pos],auto:true});await move(dest)}
 const end=p.pos===63;await popup('POLJE '+p.pos+' · '+p.name,fields[p.pos],end?'Nova igra →':'V redu →',{tile:cells[p.pos],text:end?p.name+' je na cilju!':''});
 if(end){page('setup');setup();busy=false;return}
 if(p.pos===15)p.skip=true;if(p.pos!==16){next();while(players[turn].skip){players[turn].skip=false;await popup('POČITEK',players[turn].name+' počiva eno rundo.','Naprej →',{auto:true});next()}}
 busy=false;draw();$('roll').focus({preventScroll:true})}
$('roll').onclick=roll;
