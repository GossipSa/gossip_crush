
import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BOARD,createGame,deepCopy,roll,next,buy,refuse,auctionOffer,improve,upgradeCost,hasGroup,netWorth,ownerOf,note} from './tycoon';
import './tycoon.css';
const names=['Декс','Руди','Говард','Даррен'],colors=['#e869ad','#e6af60','#ab85ed','#57c8d1'];
function load(){try{const g=JSON.parse(localStorage.getItem('saintfour-tycoon-v1')||'null');if(g&&g.players&&g.players.length>=2&&g.players.length<=4&&g.turn>=0&&g.turn<g.players.length)return g;}catch{}return null;}
function point(i){if(i<=9)return [9-i,9];if(i<=18)return [0,18-i];if(i<=27)return [i-18,0];return [9,i-27];}
function short(s){return s.replace('Сентфора','Сент.').replace('Лаборатория','Лаб.').replace('Железнодорожный','Ж/Д').replace('Автобусная','Автоб.').replace('Заброшенный','Забр.').replace('Электростанция','Электро').replace('Городской','Город.').replace('Старого','Стар.').replace('Нового','Нов.');}
function App(){
 const [g,setG]=useState(load),[me,setMe]=useState(0),[count,setCount]=useState(4),[mode,setMode]=useState('standard');
 const [sel,setSel]=useState(null),[inventory,setInventory]=useState(false),[rules,setRules]=useState(false),[trades,setTrades]=useState(false),[tradePrice,setTradePrice]=useState(100);
 function update(fn){setG(old=>{if(!old)return old;let d=deepCopy(old);fn(d);return d;});}
 useEffect(()=>{try{if(g)localStorage.setItem('saintfour-tycoon-v1',JSON.stringify(g));else localStorage.removeItem('saintfour-tycoon-v1');}catch{}},[g]);
 useEffect(()=>{
  if(!g||g.phase==='finished')return;
  let ai=g.phase==='auction'?g.auction?.current:g.turn;
  if(ai===undefined||!g.players[ai]?.bot)return;
  const timer=setTimeout(()=>update(x=>{
   if(x.phase==='auction'&&x.auction){let a=x.auction,p=x.players[a.current],max=Math.min(p.cash-250,Math.round((BOARD[a.cell].price||0)*(0.85+Math.random()*.25)));auctionOffer(x,max>=a.min?a.min:null);return;}
   if(x.phase==='buy'){let id=x.pending,price=BOARD[id].price||0,p=x.players[x.turn];if(p.cash-price>=360)buy(x);else refuse(x);return;}
   if(x.phase==='roll'){
    let p=x.players[x.turn],good=p.assets.filter(i=>BOARD[i].kind==='property'&&BOARD[i].group&&hasGroup(x,x.turn,BOARD[i].group)&&(p.levels[i]||0)<3);
    let cheapest=good.sort((a,b)=>upgradeCost(a,p.levels[a]||0)-upgradeCost(b,p.levels[b]||0))[0];
    if(cheapest!==undefined&&p.cash-upgradeCost(cheapest,p.levels[cheapest]||0)>650)improve(x,x.turn,cheapest);
    roll(x,1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6));
    if(x.phase==='roll'&&!x.lastWasDouble)next(x);
   }
  }),700);
  return()=>clearTimeout(timer);
 },[g]);
 function throwDice(){update(x=>{roll(x,1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6));if(x.phase==='roll'&&!x.lastWasDouble)next(x);});}
 function reset(){if(window.confirm('Начать заново? Текущая партия удалится.')){setG(null);setSel(null);}}
 function payJail(){update(x=>{let p=x.players[x.turn];if(p.jail&&p.cash>=100){p.cash-=100;p.jail=false;p.jailTries=0;note(x,p.name+' внёс залог.');}});}
 function propose(target,asset){update(x=>{let seller=x.players[0],buyer=x.players[target],price=BOARD[asset].price||0;let accepted=tradePrice>=price*1.1&&buyer.cash-tradePrice>450;if(accepted){seller.assets=seller.assets.filter(i=>i!==asset);buyer.assets.push(asset);buyer.cash-=tradePrice;seller.cash+=tradePrice;note(x,buyer.name+' купил '+BOARD[asset].name+' за '+tradePrice+'.');}else note(x,buyer.name+' отклонил сделку.');});}
 const human=g?.players[0],p=g?.players[g?.turn],a=g?.auction;
 const myAuction=g?.phase==='auction'&&a&&!g.players[a.current].bot;
 return <main className="tycoon">
 <header className="header"><div><div className="eyebrow">GOSSIP SAINTFOUR PRESENTS</div><h1>SAINTFOUR <em>TYCOON</em></h1><p>КУПИ ГОРОД. ПЕРЕЖИВИ СОСЕДЕЙ.</p></div><button onClick={()=>setRules(!rules)}>ПРАВИЛА ?</button></header>
 {!g?<section className="setup"><h2>НОВАЯ ПАРТИЯ</h2><p>Экономическая катастрофа начинается с выбора фаворита.</p><h3>Персонаж</h3><div className="characters">{names.map((n,i)=><button key={i} style={{borderColor:me===i?colors[i]:undefined}} onClick={()=>setMe(i)}><span>{['🏍️','🏀','👓','🐆'][i]}</span><b>{n}</b></button>)}</div><h3>Участники</h3><div className="buttons">{[2,3,4].map(n=><button key={n} className={count===n?'active':''} onClick={()=>setCount(n)}>{n}</button>)}</div><h3>Режим</h3><div className="buttons"><button className={mode==='standard'?'active':''} onClick={()=>setMode('standard')}>40 раундов</button><button className={mode==='endless'?'active':''} onClick={()=>setMode('endless')}>До банкротства</button></div><p>Тебе противостоят {count-1} бота. У всех по 2500 долларов. Без таймера.</p><button className="pink full" onClick={()=>setG(createGame(me,count,mode))}>НАЧАТЬ ЗАХВАТ СЕНТФОРА</button></section>:<>
 <div className="players">{g.players.map((v,i)=><div className={'player '+(g.turn===i?'turn ':'')+(!v.alive?'dead':'')} key={i} style={{borderColor:g.turn===i?colors[names.indexOf(v.name)]:undefined}}><div className="pname"><span style={{background:colors[names.indexOf(v.name)]}}>{v.name[0]}</span><b>{v.name}</b>{v.bot&&<small>BOT</small>}</div><strong>$ {v.cash.toLocaleString('ru-RU')}</strong><small>{v.assets.length} объектов {v.jail?' · У Уилсона':''}</small></div>)}</div>
 <div className="status"><span>РАУНД {g.round}{g.mode==='standard'?'/40':''}</span><b>{g.phase==='finished'?'КОНЕЦ ПАРТИИ':p.name+(p.bot?' · БОТ':' · ТВОЙ ХОД')}</b></div>
 <div className="board"><div className="center"><div className="logo">SAINTFOUR<strong>TYCOON</strong></div><div className="centertext">ЗДЕСЬ ВСЁ ПРОДАЁТСЯ.<br/>ДАЖЕ ТВОЁ ТЕРПЕНИЕ.</div><div className="dice"><span>{['⚀','⚁','⚂','⚃','⚄','⚅'][g.dice[0]-1]}</span><span>{['⚀','⚁','⚂','⚃','⚄','⚅'][g.dice[1]-1]}</span></div><p>{g.doubles?'ДУБЛЬ ×'+g.doubles:'Два кубика решают всё'}</p></div>
 {BOARD.map((t,i)=>{const [x,y]=point(i),owner=ownerOf(g,i);return <button key={i} className={'square '+(sel===i?'selected':'')} style={{gridColumn:x+1,gridRow:y+1,'--band':t.color||(t.kind==='gossip'?'#f465ba':t.kind==='warlock'?'#a878ef':t.kind==='anomaly'?'#55cda2':t.kind==='transport'?'#6c70a9':t.kind==='utility'?'#529da8':'#714a88')}} onClick={()=>setSel(i)}><span className="band"/><small className="num">{i+1}</small><span className="label">{short(t.name)}</span>{t.price&&<small className="price">$ {t.price}</small>}{owner>=0&&<b className="owner" style={{background:colors[names.indexOf(g.players[owner].name)]}}/>}<span className="pawns">{g.players.map((v,j)=>v.alive&&v.pos===i?<b key={j} style={{background:colors[names.indexOf(v.name)]}} title={v.name}>{v.name[0]}</b>:null)}</span></button>;})}
 </div>
 <section className="panel"><div className="actionhead"><div><small>ХОД ИГРОКА</small><h2>{p.name}</h2></div><div className="bigdice">{['⚀','⚁','⚂','⚃','⚄','⚅'][g.dice[0]-1]} {['⚀','⚁','⚂','⚃','⚄','⚅'][g.dice[1]-1]}</div></div>
 {g.phase==='finished'?<div className="decision"><h2>🏆 ПОБЕДИЛ {g.players[g.winner??0].name.toUpperCase()}!</h2><p>Общий капитал: {netWorth(g.players[g.winner??0])}</p><button className="pink" onClick={reset}>Новая партия</button></div>:g.phase==='auction'&&a?<div className="decision"><h3>🔨 АУКЦИОН: {BOARD[a.cell].name}</h3><p>Минимальная ставка: $ {a.min}. Сейчас: {g.players[a.current].name}.</p>{myAuction?<div className="buttons"><button className="pink" disabled={g.players[a.current].cash<a.min} onClick={()=>update(x=>auctionOffer(x,x.auction.min))}>Поставить $ {a.min}</button><button onClick={()=>update(x=>auctionOffer(x,null))}>Пас</button></div>:<p>Бот делает ставку…</p>}</div>:g.phase==='buy'&&g.pending!==null?<div className="decision"><h3>🏠 {BOARD[g.pending].name}</h3><p>Цена: $ {BOARD[g.pending].price} · базовая аренда: $ {BOARD[g.pending].rent??30}</p>{!p.bot?<div className="buttons"><button className="pink" disabled={p.cash<BOARD[g.pending].price} onClick={()=>update(x=>buy(x))}>Купить</button><button onClick={()=>update(x=>refuse(x))}>Аукцион</button></div>:<p>Бот выбирает…</p>}</div>:!p.bot?<div className="buttons"><button className="pink full" onClick={throwDice}>🎲 БРОСИТЬ КУБИКИ</button>{p.jail&&p.cash>=100&&<button onClick={payJail}>Залог $100</button>}</div>:<p className="waiting">Бот делает ход…</p>}
 <div className="buttons secondary"><button onClick={()=>setInventory(!inventory)}>🏘️ Собственность ({human.assets.length})</button><button onClick={()=>setTrades(!trades)}>🤝 Сделки</button><button onClick={reset}>↻ Новая игра</button></div>
 {inventory&&<div className="drawer"><h3>МОИ ОБЪЕКТЫ</h3>{!human.assets.length&&<p>Пока пусто.</p>}{human.assets.map(i=><div className="asset" key={i}><div><b>{BOARD[i].name}</b><small>Уровень {human.levels[i]||0} · {BOARD[i].group||'Инфраструктура'}</small></div><button disabled={g.turn!==0||g.phase!=='roll'||!BOARD[i].group||!hasGroup(g,0,BOARD[i].group)||(human.levels[i]||0)>=3||human.cash<upgradeCost(i,human.levels[i]||0)} onClick={()=>update(x=>improve(x,0,i))}>Улучшить $ {upgradeCost(i,Math.min(human.levels[i]||0,2))}</button></div>)}</div>}
 {trades&&<div className="drawer"><h3>ПРЕДЛОЖИТЬ ОБЪЕКТ БОТУ</h3><p>Бот оценивает цену и свой денежный запас.</p><label>Цена $ {tradePrice}<input type="range" min="50" max="1200" step="25" value={tradePrice} onChange={e=>setTradePrice(Number(e.target.value))}/></label>{human.assets.map(i=><div className="asset" key={i}><b>{BOARD[i].name}</b><div>{g.players.map((v,j)=>v.bot&&v.alive?<button key={j} onClick={()=>propose(j,i)}>{v.name}</button>:null)}</div></div>)}</div>}
 </section>
 {sel!==null&&<section className="panel detail"><button className="dismiss" onClick={()=>setSel(null)}>✕</button><small>КЛЕТКА {sel+1}</small><h2>{BOARD[sel].name}</h2>{BOARD[sel].price?<><p>Цена: $ {BOARD[sel].price}</p><p>Базовая аренда: $ {BOARD[sel].rent??'зависит от сети'}</p><p>Владелец: {ownerOf(g,sel)<0?'Банк':g.players[ownerOf(g,sel)].name}</p></>:<p>Особая клетка.</p>}</section>}
 <section className="history"><h3>ЛЕНТА ГОРОДА</h3>{g.lastCard&&<div className={'event '+g.lastCard.deck}><small>{g.lastCard.deck==='gossip'?'GOSSIP SAINTFOUR':g.lastCard.deck==='warlock'?'WARLOCK · INTERNAL':'ЧЁРНЫЙ МОРОЗНИК'}</small><h3>{g.lastCard.title}</h3><p>«{g.lastCard.text}»</p><b>{g.lastCard.type==='cash'?(g.lastCard.effect>=0?'+':'')+'$'+g.lastCard.effect:g.lastCard.type==='move'?'ПЕРЕМЕЩЕНИЕ':'ОСОБАЯ КАРТА'}</b></div>}{g.logs.slice(0,12).map((text,i)=><p key={i}>{text}</p>)}</section>
 </>}
 {rules&&<div className="overlay" onClick={()=>setRules(false)}><div className="rules" onClick={e=>e.stopPropagation()}><button onClick={()=>setRules(false)} className="dismiss">✕</button><h2>ПРАВИЛА СЕНТФОРА</h2><p>Бросай два кубика, покупай недвижимость, собирай цветовые группы и получай аренду.</p><p>Дубль — дополнительный бросок. Три дубля подряд отправляют к шерифу. Выйти можно за $100 или дублем за три попытки.</p><p>За полный круг +$200. Полная группа даёт бонус к аренде +50% и позволяет улучшать здания до третьего уровня.</p><p>Отказ от покупки запускает аукцион. Карты Gossip, Warlock и чёрного морозника меняют деньги и положение.</p><p>В стандартном режиме победитель по общему капиталу после 40 раундов, либо досрочно при банкротстве соперников.</p><p>Прогресс сохраняется в браузере. В этой версии боты, онлайн появится позже.</p></div></div>}
 <footer>GOSSIP SAINTFOUR · SAINTFOUR TYCOON 0.1</footer>
 </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
