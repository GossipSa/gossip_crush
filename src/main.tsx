import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {adjacent,swap,runs,findMove,newBoard,collapse,validBoard,type Board} from './engine.ts';
import './style.css';
const tiles=[
 {name:'Декс',mark:'D',color:'#f15b9b',file:'dex.webp'},
 {name:'Руди',mark:'R',color:'#fbad59',file:'rudy.webp'},
 {name:'Говард',mark:'H',color:'#a78cff',file:'howard.webp'},
 {name:'Даррен',mark:'A',color:'#53c9de',file:'darren.webp'},
 {name:'Надин',mark:'N',color:'#71dfa5',file:'nadine.webp'},
 {name:'Поппи',mark:'P',color:'#e4d66e',file:'poppy.webp'},
];
const KEY='gossip-crush-v1';
type Save={board:Board;score:number;best:number;moves:number};
const empty=(best=0):Save=>({board:newBoard(),score:0,best,moves:0});
function load():Save{try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&validBoard(s.board)&&[s.score,s.best,s.moves].every(n=>Number.isSafeInteger(n)&&n>=0))return {...s,best:Math.max(s.score,s.best)};}catch{}return empty();}
const delay=(ms:number)=>new Promise<void>(r=>setTimeout(r,ms));
function TileArt({id}:{id:number}){const t=tiles[id];const [failed,setFailed]=useState(false);return <>{!failed?<img src={import.meta.env.BASE_URL+'portraits/'+t.file} alt="" draggable={false} onError={()=>setFailed(true)}/>:<span aria-hidden="true">{t.mark}</span>}</>}

// Original synthesized game effects. No audio assets or background music.
type Sound = 'select'|'swap'|'match'|'miss'|'hint'|'restart'|'shuffle';
type AudioBus = { context: AudioContext; master: GainNode };
const SOUND_KEY='gossip-crush-sound';
function readSound(){try{return localStorage.getItem(SOUND_KEY)!=='off';}catch{return true;}}
function effect(bus:AudioBus,kind:Sound,chain=1){
 const {context,master}=bus;
 const now=context.currentTime+0.006;
 const tone=(freq:number,at:number,duration:number,volume:number,type:OscillatorType='sine',end=freq)=>{
  const osc=context.createOscillator(),gain=context.createGain();
  osc.type=type;osc.frequency.setValueAtTime(freq,now+at);
  if(end!==freq)osc.frequency.exponentialRampToValueAtTime(end,now+at+duration);
  gain.gain.setValueAtTime(0.0001,now+at);
  gain.gain.exponentialRampToValueAtTime(volume,now+at+Math.min(0.008,duration/3));
  gain.gain.exponentialRampToValueAtTime(0.0001,now+at+duration);
  osc.connect(gain);gain.connect(master);osc.start(now+at);osc.stop(now+at+duration+0.01);
  osc.onended=()=>{osc.disconnect();gain.disconnect();};
 };
 switch(kind){
  case 'select':tone(650,0,.065,.09,'sine',880);break;
  case 'swap':tone(380,0,.09,.07,'triangle',620);break;
  case 'match':{
   const base=440*Math.pow(2,Math.min(chain-1,5)/12);
   [1,1.25,1.5,2].forEach((ratio,i)=>tone(base*ratio,i*.038,.13,.11,'sine'));
   tone(145,0,.09,.10,'triangle',78);break;
  }
  case 'miss':tone(240,0,.13,.075,'triangle',120);tone(165,.065,.09,.04,'sine');break;
  case 'hint':tone(660,0,.09,.06);tone(880,.065,.12,.07);break;
  case 'restart': [330,440,550,660].forEach((f,i)=>tone(f,i*.05,.15,.07));break;
  case 'shuffle':[330,500,400,620].forEach((f,i)=>tone(f,i*.04,.12,.07,'triangle'));break;
 }
}

function App(){
 const [game,setGame]=useState(load);
 const [board,setBoard]=useState(game.board);
 const [selected,setSelected]=useState<number|null>(null);
 const [removed,setRemoved]=useState<Set<number>>(new Set());
 const [hint,setHint]=useState<number[]>([]);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('Собери три одинаковые фишки.');
 const [combo,setCombo]=useState(0);
 const [showHelp,setShowHelp]=useState(false);
 const [sound,setSound]=useState(readSound);
 const soundRef=useRef(sound);
 const audioBus=useRef<AudioBus|null>(null);
 function play(kind:Sound,chain=1){
  if(!soundRef.current)return;
  try{
   if(!audioBus.current){
    const Context=window.AudioContext||(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
    if(!Context)return;
    const context=new Context(),master=context.createGain();
    master.gain.value=.65;master.connect(context.destination);audioBus.current={context,master};
   }
   const bus=audioBus.current;
   if(bus.context.state==='running')effect(bus,kind,chain);
   else void bus.context.resume().then(()=>{if(soundRef.current&&bus.context.state==='running')effect(bus,kind,chain);}).catch(()=>{});
  }catch{}
 }
 function toggleSound(){
  const next=!soundRef.current;soundRef.current=next;setSound(next);
  try{localStorage.setItem(SOUND_KEY,next?'on':'off');}catch{}
  if(audioBus.current)audioBus.current.master.gain.setValueAtTime(next ? .65 : 0,audioBus.current.context.currentTime);
  if(next)play('select');
 }
 const lock=useRef(false);
 const pointer=useRef<{i:number;x:number;y:number}|null>(null);
 const ignoreClick=useRef(false);
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(game));}catch{}},[game]);
 async function move(a:number,b:number){
  if(lock.current||!adjacent(a,b))return;
  play('swap');lock.current=true;setBusy(true);setSelected(null);setHint([]);setCombo(0);
  let current=swap(board,a,b);setBoard(current);await delay(145);
  let matched=runs(current);
  if(!matched.length){play('miss');setBoard(board);setMessage('Нет комбинации. Попробуй ещё!');await delay(110);}
  else{
   let total=0,chain=0;
   while(matched.length){chain++;const cells=new Set(matched.flatMap(r=>r.cells));total+=cells.size*10*chain+matched.reduce((n,r)=>n+Math.max(0,r.cells.length-3)*20,0);
    play('match',chain);setCombo(chain);setRemoved(cells);setMessage(chain>1?'КАСКАД ×'+chain:'+'+total+' очков');await delay(210);
    current=collapse(current,cells);setBoard(current);setRemoved(new Set());await delay(175);matched=runs(current);
   }
   if(!findMove(current)){play('shuffle');setMessage('Нет ходов — поле перемешивается!');await delay(500);current=newBoard();setBoard(current);}
   else setMessage('+'+total.toLocaleString('ru-RU')+' очков'+(chain>1?' · Каскад ×'+chain:''));
   setGame(g=>({board:current,score:g.score+total,best:Math.max(g.best,g.score+total),moves:g.moves+1}));
  }
  lock.current=false;setBusy(false);
 }
 function choose(i:number){if(lock.current)return;setHint([]);if(selected===i){play('select');setSelected(null);}else if(selected!==null&&adjacent(selected,i))void move(selected,i);else{play('select');setSelected(i);}}
 function restart(){if(lock.current||!window.confirm('Начать заново? Рекорд сохранится.'))return;play('restart');const next=empty(game.best);setGame(next);setBoard(next.board);setSelected(null);setHint([]);setCombo(0);setMessage('Новая игра!');}
 function showHint(){if(lock.current)return;const found=findMove(board);if(found){play('hint');setSelected(null);setHint(found);setMessage('Поменяй местами подсвеченные фишки.');}}
 return <main className="shell">
  <header><div className="brand"><div className="eyebrow">GOSSIP SAINTFOUR</div><h1>GOSSIP<span> CRUSH</span></h1></div><div style={{display:'flex',gap:6}}><button className="icon-btn" onClick={toggleSound} aria-label={sound?'Выключить звук':'Включить звук'} aria-pressed={sound} title={sound?'Звук включён':'Звук выключен'}>{sound?'🔊':'🔇'}</button><button className="icon-btn" onClick={()=>setShowHelp(v=>!v)} aria-label="Правила">?</button></div></header>
  <div className="mode"><span className="dot"/> БЕСКОНЕЧНЫЙ РЕЖИМ</div>
  {showHelp&&<section className="help"><strong>Как играть</strong><p>Нажми на две соседние фишки или проведи пальцем, чтобы поменять их местами. Собери минимум три одинаковые в ряд. Чем больше комбинаций и каскадов, тем больше очков. Таймера нет.</p><button onClick={()=>setShowHelp(false)}>Понятно</button></section>}
  <section className="stats"><div><small>ОЧКИ</small><strong>{game.score.toLocaleString('ru-RU')}</strong></div><div><small>РЕКОРД</small><strong>{game.best.toLocaleString('ru-RU')}</strong></div><div><small>ХОДЫ</small><strong>{game.moves}</strong></div></section>
  <section className="board-frame"><div className="board" aria-label="Игровое поле">
   {board.map((id,i)=><button key={i} style={{'--tile':tiles[id].color} as React.CSSProperties} className={'tile'+(selected===i?' picked':'')+(removed.has(i)?' clearing':'')+(hint.includes(i)?' hinted':'')} aria-label={tiles[id].name+', ряд '+(Math.floor(i/8)+1)+', столбец '+(i%8+1)} aria-pressed={selected===i} disabled={busy}
     onClick={()=>{if(ignoreClick.current){ignoreClick.current=false;return;}choose(i);}}
     onPointerDown={e=>{ignoreClick.current=false;pointer.current={i,x:e.clientX,y:e.clientY};}}
     onPointerUp={e=>{const p=pointer.current;pointer.current=null;if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.max(Math.abs(dx),Math.abs(dy))<15)return;ignoreClick.current=true;const b=Math.abs(dx)>Math.abs(dy)?p.i+Math.sign(dx):p.i+8*Math.sign(dy);if(adjacent(p.i,b))void move(p.i,b);}}
     onPointerCancel={()=>{pointer.current=null;}}
     onKeyDown={e=>{const offsets:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8};if(e.key in offsets){e.preventDefault();const n=i+offsets[e.key];if(adjacent(i,n)){(e.currentTarget.parentElement?.children[n] as HTMLElement)?.focus();}}}}>
    <TileArt key={id} id={id}/></button>)}</div></section>
  <div className="status" role="status">{combo>1&&<b>×{combo} </b>}{message}</div>
  <div className="actions"><button disabled={busy} onClick={showHint}>Подсказка</button><button disabled={busy} onClick={restart}>Новая игра</button></div>
  <div className="legend">{tiles.map(t=><span key={t.file}><i style={{background:t.color}}/>{t.name}</span>)}</div>
  <footer>Gossip Saintfour · прототип 0.2</footer>
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>);
