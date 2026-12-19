export type Kind='start'|'property'|'transport'|'utility'|'gossip'|'warlock'|'anomaly'|'jail'|'fence'|'rest'|'tax';
export type Cell={name:string;kind:Kind;price?:number;rent?:number;group?:string;color?:string};
const c=(name:string,kind:Kind,price?:number,rent?:number,group?:string,color?:string):Cell=>({name,kind,price,rent,group,color});
export const BOARD:Cell[]=[
c('Новый Сентфор','start'),c('Прачечная Декса','property',100,10,'Декс','#99674e'),c('Гараж Декса','property',120,15,'Декс','#99674e'),c('Gossip Saintfour','gossip'),c('АЗС','transport',200),c('Школа Сентфора','property',140,15,'Школа','#46a8e9'),c('Спортзал','property',160,20,'Школа','#46a8e9'),c('Редакция','property',180,20,'Школа','#46a8e9'),c('Электростанция','utility',180),c('Шериф Уилсон','jail'),
c('Дом Надин','property',210,25,'Дома','#e16baa'),c('Дом Руди','property',230,30,'Дома','#e16baa'),c('Дом Миранды','property',250,30,'Дома','#e16baa'),c('Warlock','warlock'),c('Автобусная остановка','transport',200),c('Закусочная','property',280,35,'Город','#e69a42'),c('Магазин','property',300,35,'Город','#e69a42'),c('Библиотека','property',320,40,'Город','#e69a42'),c('Забор Старого Сентфора','fence'),
c('Свалка','property',350,40,'Окраины','#dd595f'),c('Заброшенный лагерь','property',370,45,'Окраины','#dd595f'),c('Лес','property',390,45,'Окраины','#dd595f'),c('Чёрный морозник','anomaly'),c('Железнодорожный вокзал','transport',200),c('Роллердром','property',420,50,'Старый Сентфор','#edc75d'),c('Старый дом','property',440,55,'Старый Сентфор','#edc75d'),c('Старая больница','property',460,55,'Старый Сентфор','#edc75d'),c('Передышка','rest'),
c('Офис Warlock','property',500,60,'Warlock','#5bca99'),c('Лаборатория Warlock','property',540,65,'Warlock','#5bca99'),c('Особняк Говарда','property',580,70,'Warlock','#5bca99'),c('Городской налог','tax'),c('Автовокзал','transport',200),c('Водоснабжение','utility',180),c('Мёртвая зона','property',640,75,'Запретная зона','#ac8bf9'),c('Башня','property',680,80,'Запретная зона','#ac8bf9')
];
export type Player={name:string;cash:number;pos:number;jail:boolean;jailTries:number;alive:boolean;bot:boolean;assets:number[];levels:Record<number,number>;held:string[]};
export type Phase='roll'|'buy'|'auction'|'finished';
export type Game={players:Player[];turn:number;round:number;phase:Phase;dice:[number,number];doubles:number;logs:string[];pending:number|null;mode:'standard'|'endless';winner:number|null;auction:Auction|null;lastCard:Card|null;lastWasDouble:boolean};
export type Auction={cell:number;bids:Record<number,number>;passed:number[];current:number;min:number};
export type Card={title:string;text:string;effect:number;type:'cash'|'move'|'skip'|'discount'|'fine'|'hold';deck:'gossip'|'warlock'|'anomaly'};
const data=(deck:Card['deck'],raw:[string,string,Card['type'],number][]):Card[]=>raw.map(([title,text,type,effect])=>({deck,title,text,type,effect}));
export const CARDS:Record<Card['deck'],Card[]>={
gossip:data('gossip',[
['Всё уже в комментах','Выложили фотку с батла. За десять минут вы нашли троих бывших.','cash',80],
['Декс, там только одна шуба','По словам Даррена, шуба села. По словам Декса, Даррен поправился.','cash',-60],
['Руди сказал, что зал пустой','Пустая только одна трибуна.','cash',40],
['Кто выложил черновик?','Не удаляйте. Я хочу посмотреть, что они ещё придумают.','hold',1],
['Интервью вышло раньше','Участник узнал об интервью из комментариев.','cash',60],
['Удалите второй слайд','Его уже поставили на аватарку чата.','cash',-50],
['Пост закрепили случайно','Случайно. На неделю. За деньги.','cash',70],
['Подарок от DON DARO','Даррен дважды уточнил, что шубу не разыгрываем.','cash',-80],
['Судя по голосованию','Вариант «мне всё равно» победил.','cash',45],
['Надин попросила пруфы','Из доказательств у нас пока только «мне сказали».','cash',-45],
['Снято с первой попытки','Первые шесть попыток в видео не вошли.','cash',30],
['Чат скинулся','На микрофон собрали за час. Старый был выключен.','cash',55],
['Кто заказал столько пиццы?','Декс сказал «на всех». Курьер понял буквально.','cash',-70],
['Хозяин попросил убрать геометку','Хозяин сам оставил адрес в комментариях.','cash',-65],
['Надин уже на месте','Она пришла на пять минут и взяла два интервью.','cash',50],
['На заправке видели Декса','Он приехал за кофе. В комментариях уже уехал навсегда.','cash',40],
['Две версии одной драки','В каждой версии рассказчик разнял всех первым.','cash',30],
['Эфир из закусочной','Официантка трижды спросила, кто оплатит стол.','cash',-50],
['Поппи взяла микрофон','Через минуту интервью давал осветитель.','cash',35],
['Руди обещал вернуть мяч','Мяч вернулся. Окно редакции — нет.','cash',-55],
['Даррен заказал гримёрку','У нас была кладовка и убедительная табличка.','cash',45],
['Тот самый скрин','Имя замазали. Аватарку забыли.','cash',-75],
['Репортаж с окраины','На свалку поехали за сюжетом. Сюжет приехал за нами.','cash',50],
['Жалоба шерифу','Уилсон попросил сначала установить личность Gossip Saintfour.','cash',-40]
]),
warlock:data('warlock',[
['Срочный заказ № 200','Двести халатов. Срок исполнения — вчера.','cash',70],
['Внеплановая проверка','Уведомление направлено после завершения проверки.','cash',-90],
['Отключение по графику','График отключений временно недоступен.','cash',-40],
['Субсидия на модернизацию','Не присылайте смету в общий чат.','hold',2],
['Допуск согласован','Пропуск действителен до ближайшей проверки.','hold',3],
['Документ передан в архив','Запрос на выдачу тоже передан в архив.','cash',-45],
['Закупка по закрытому списку','Участие в тендере подтвердили до получения заявки.','cash',60],
['Согласование сметы','Объясните строку «на всякий случай».','cash',-55],
['Проверка коммунальных линий','Работы завершены. Причина отключения установлена в ходе отключения.','cash',70],
['Транспортный контракт','Маршрут утверждён. Пассажиров не указывайте.','cash',75],
['Утилизация оборудования','Списанное оборудование верните в рабочем состоянии.','cash',-60],
['Корпоративный аванс','Ускоренная выплата платная.','cash',35],
['Договор о неразглашении','Нельзя разглашать просьбу объяснить его содержание.','cash',50],
['Залог за ключи','Из трёх ключей два не подходят. Вернуть нужно все.','cash',-40],
['Заявка на ремонт','Рекомендовано повторно подать заявку.','cash',-50],
['Отчёт принят','Приложения никто не открывал.','cash',55],
['Командировка на окраину','Остановки по пути в отчёт не включать.','move',19],
['Повторный анализ образца','Второй результат расходится с первым. Оплачиваются оба.','cash',-75],
['Внеочередная инвентаризация','В реестре числится лишняя дверь.','cash',-60],
['Премия за процедуру','Нарушений не выявлено. Проверку проведём повторно.','cash',75],
['Контракт с подрядчиком','Стоимость работ включает согласование стоимости.','hold',4],
['Уведомление от Говарда','Если получили письмо повторно, значит, на первое не ответили.','cash',-65],
['Кабинет временно закрыт','Встреча переносится. Сохраняйте готовность.','cash',25],
['Корпоративный приём','Вопросы о башне в программу вечера не включены.','cash',70]
]),
anomaly:data('anomaly',[
['Дверь была здесь','Ты даже держался за ручку.','move',-2],
['Башня стала ближе','На один шаг. Потом ещё на два.','move',3],
['Табличка с завтрашней датой','Под датой записан твой ход.','cash',35],
['Двери поменялись местами','Одна открывается сразу. Под второй лежат деньги.','cash',25],
['Окна загорелись одновременно','В этих домах давно никто не живёт.','move',25],
['Чужие шаги','Ты остановился. Шаги — нет.','move',-1],
['Пустой пропуск','Имени нет. Фотография твоя.','hold',3],
['Свет в старой больнице','На стойке талон с твоим номером.','move',26],
['Не твоя сдача','Купюры тёплые. Карман был пуст.','cash',60],
['Мокрые следы','От двери к кассе. Обратно следов нет.','cash',-50],
['Табличка «Передышка»','Стрелка указывает в стену. За стеной тихо.','move',27],
['Лишний ступенчатый пролёт','Снизу было девять ступеней. Сверху — восемь.','cash',40]
])};
export const grouped=(group:string)=>BOARD.map((v,i)=>v.group===group?i:-1).filter(i=>i>=0);
export const ownerOf=(g:Game,cell:number)=>g.players.findIndex(p=>p.alive&&p.assets.includes(cell));
export const hasGroup=(g:Game,who:number,group:string)=>grouped(group).every(i=>g.players[who].assets.includes(i));
export const upgradeCost=(cell:number,level:number)=>Math.round(((BOARD[cell].price||0)*[.45,.65,.85][level])/5)*5;
export function rent(g:Game,who:number,cell:number,diceTotal:number){const tile=BOARD[cell],p=g.players[who];
 if(tile.kind==='transport'){const n=p.assets.filter(i=>BOARD[i].kind==='transport').length;return [0,30,65,125,240][n];}
 if(tile.kind==='utility'){const n=p.assets.filter(i=>BOARD[i].kind==='utility').length;return diceTotal*(n===2?11:5);}
 let amount=tile.rent||0,level=p.levels[cell]||0;
 if(level){const mult=[0,2.4,4.4,7.2][level];amount=Math.round(amount*mult/5)*5;}
 else if(tile.group&&hasGroup(g,who,tile.group))amount=Math.round(amount*1.5/5)*5;
 return amount;
}
export function netWorth(p:Player){return p.cash+p.assets.reduce((n,i)=>n+(BOARD[i].price||0)+Array.from({length:p.levels[i]||0},(_,j)=>upgradeCost(i,j)).reduce((a,b)=>a+b,0),0);}
export function createGame(me:number,count:number,mode:'standard'|'endless'):Game{
 const names=['Декс','Руди','Говард','Даррен'];const players=[me,...names.map((_,i)=>i).filter(i=>i!==me).slice(0,count-1)].map((id,i)=>({name:names[id],cash:2500,pos:0,jail:false,jailTries:0,alive:true,bot:i!==0,assets:[],levels:{},held:[]} as Player));
 return{players,turn:0,round:1,phase:'roll',dice:[1,1],doubles:0,logs:['Партия началась. Добро пожаловать в Сентфор!'],pending:null,mode,winner:null,auction:null,lastCard:null,lastWasDouble:false};
}
export function note(g:Game,s:string){g.logs=[s,...g.logs].slice(0,35);}
export function bank(g:Game,p:number,change:number){g.players[p].cash+=change;if(g.players[p].cash<0)bankrupt(g,p);}
export function bankrupt(g:Game,p:number){const pl=g.players[p];if(!pl.alive)return;pl.alive=false;pl.cash=0;pl.assets=[];pl.levels={};note(g,pl.name+' обанкротился! Его собственность вернулась банку.');}
export function relocate(g:Game,player:number,to:number,passStart=false){const p=g.players[player];if(passStart&&to<p.pos){p.cash+=200;note(g,p.name+' проходит Старт: +$200');}p.pos=(to+36)%36;}
export function resolveCard(g:Game,who:number,deck:Card['deck'],forced?:Card){const cards=CARDS[deck];const card=forced||cards[Math.floor(Math.random()*cards.length)];g.lastCard=card;note(g,'🃏 '+card.title+' — '+card.text);
 if(card.type==='cash'||card.type==='fine')bank(g,who,card.effect);
 else if(card.type==='hold'){g.players[who].held.push(card.title);note(g,'Карта сохранена.');}
 else if(card.type==='move'){const to=card.effect>=0&&card.effect<36&&card.effect>12?card.effect:(g.players[who].pos+card.effect+36)%36;relocate(g,who,to);note(g,g.players[who].name+' перемещается на «'+BOARD[to].name+'».');land(g,who,true);}
}
export function land(g:Game,who:number,fromCard=false){
 const p=g.players[who];if(!p.alive)return;const cell=p.pos,tile=BOARD[cell];
 if(tile.kind==='property'||tile.kind==='transport'||tile.kind==='utility'){
  const owner=ownerOf(g,cell);
  if(owner<0){g.pending=cell;g.phase='buy';note(g,p.name+' попал на свободный объект: '+tile.name+' ($'+tile.price+').');}
  else if(owner===who)note(g,'Это собственность '+p.name+'.');
  else {const amount=rent(g,owner,cell,g.dice[0]+g.dice[1]);bank(g,who,-amount);if(p.alive)bank(g,owner,amount);note(g,p.name+' платит '+g.players[owner].name+' $'+amount+' за «'+tile.name+'».');}
 }else if(tile.kind==='gossip'||tile.kind==='warlock'||tile.kind==='anomaly'){if(!fromCard)resolveCard(g,who,tile.kind);}
 else if(tile.kind==='tax'){bank(g,who,-100);note(g,p.name+' платит городской налог $100.');}
 else if(tile.kind==='fence'){bank(g,who,40);note(g,'У старого забора '+p.name+' нашёл $40.');}
 else if(tile.kind==='start')note(g,p.name+' на площади Нового Сентфора.');
 else if(tile.kind==='jail')note(g,p.name+' заглянул к Уилсону в участок — просто в гости.');
 else note(g,p.name+' отдыхает.');
}
export function sendToJail(g:Game,who:number){g.players[who].pos=9;g.players[who].jail=true;g.players[who].jailTries=0;g.doubles=0;g.lastWasDouble=false;note(g,'🚨 '+g.players[who].name+' отправлен к шерифу Уилсону!');}
export function roll(g:Game,d1:number,d2:number){
 if(g.phase!=='roll')return;const who=g.turn,p=g.players[who];if(!p.alive)return;g.dice=[d1,d2];g.lastCard=null;
 const double=d1===d2;g.lastWasDouble=double;
 note(g,p.name+' бросил '+d1+' + '+d2+'.');
 if(p.jail){if(double){p.jail=false;p.jailTries=0;g.lastWasDouble=false;note(g,p.name+' вышел из участка дублем.');}
 else{p.jailTries++;if(p.jailTries<3){note(g,'Уилсон оставляет '+p.name+' под стражей.');g.lastWasDouble=false;return;}bank(g,who,-100);p.jail=false;p.jailTries=0;note(g,p.name+' заплатил $100 и вышел из участка.');g.lastWasDouble=false;}}
 else if(double){g.doubles++;if(g.doubles>=3){sendToJail(g,who);return;}}
 else g.doubles=0;
 const from=p.pos;relocate(g,who,(from+d1+d2)%36,true);land(g,who);
}
export function next(g:Game){
 if(g.phase==='finished')return;
 let n=g.turn;let switched=false;
 for(let i=0;i<g.players.length;i++){n=(n+1)%g.players.length;if(g.players[n].alive){switched=true;break;}}
 if(!switched)return;
 if(n<=g.turn)g.round++;
 g.turn=n;g.phase='roll';g.pending=null;g.auction=null;g.doubles=0;g.lastWasDouble=false;g.lastCard=null;
 const alive=g.players.map((p,i)=>p.alive?i:-1).filter(i=>i>=0);
 if(alive.length<=1||(g.mode==='standard'&&g.round>40)){g.phase='finished';g.winner=alive.sort((a,b)=>netWorth(g.players[b])-netWorth(g.players[a]))[0]??null;note(g,'🏆 Победитель: '+(g.winner===null?'никто':g.players[g.winner].name)+'!');}
}
export function finishAction(g:Game){g.pending=null;g.phase='roll';if(!g.players[g.turn].alive||!g.lastWasDouble)next(g);}
export function buy(g:Game){const id=g.pending;if(id===null)return;const p=g.players[g.turn],price=BOARD[id].price||0;if(p.cash<price)return;p.cash-=price;p.assets.push(id);note(g,p.name+' купил '+BOARD[id].name+' за $'+price+'.');finishAction(g);}
export function refuse(g:Game){const id=g.pending;if(id===null)return;const bidders=g.players.map((p,i)=>p.alive?i:-1).filter(i=>i>=0);g.phase='auction';g.auction={cell:id,bids:{},passed:[],current:bidders[0],min:10};note(g,'Аукцион: '+BOARD[id].name+'.');}
export function auctionOffer(g:Game,amount:number|null){const a=g.auction;if(!a)return;const who=a.current,p=g.players[who];
 if(amount===null){a.passed.push(who);note(g,p.name+' пасует.');}
 else if(amount>=a.min&&amount<=p.cash){a.bids[who]=amount;a.min=amount+10;note(g,p.name+' ставит $'+amount+'.');}
 else return;
 const eligible=g.players.map((pl,i)=>pl.alive&&!a.passed.includes(i)?i:-1).filter(i=>i>=0);
 if(!eligible.length||eligible.length===1&&Object.keys(a.bids).length){
  const best=Object.entries(a.bids).sort((x,y)=>y[1]-x[1])[0];
  if(best){const winner=Number(best[0]),sum=best[1];g.players[winner].cash-=sum;g.players[winner].assets.push(a.cell);note(g,g.players[winner].name+' выиграл аукцион за $'+sum+'.');}
  else note(g,'Аукцион завершился без покупки.');
  g.auction=null;finishAction(g);return;
 }
 const currentIndex=eligible.indexOf(who);
 a.current=eligible[(currentIndex+1)%eligible.length]??eligible[0];
}
export function improve(g:Game,who:number,cell:number){
 const p=g.players[who],tile=BOARD[cell],level=p.levels[cell]||0;
 if(!p.assets.includes(cell)||tile.kind!=='property'||!tile.group||!hasGroup(g,who,tile.group)||level>=3)return false;
 const peers=grouped(tile.group);if(peers.some(i=>(p.levels[i]||0)<level))return false;
 const cost=upgradeCost(cell,level);if(p.cash<cost)return false;
 p.cash-=cost;p.levels[cell]=level+1;note(g,p.name+' улучшил «'+tile.name+'» до ур. '+(level+1)+' за $'+cost+'.');return true;
}
export function botDecision(g:Game){
 const p=g.players[g.turn];if(!p.bot)return;
 if(g.phase==='roll'){roll(g,1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6));if(g.phase==='roll'&&(!g.lastWasDouble||p.jail))next(g);}
 else if(g.phase==='buy'){const cell=g.pending!,price=BOARD[cell].price||0;const group=BOARD[cell].group;const needs=group&&grouped(group).filter(i=>!p.assets.includes(i)).length===1;
 if(p.cash-price> (needs?160:450))buy(g);else refuse(g);}
 else if(g.phase==='auction'&&g.auction?.current===g.turn){const max=Math.min(p.cash-250,Math.round((BOARD[g.auction.cell].price||0)*(.8+Math.random()*.35)));auctionOffer(g,max>=g.auction.min?g.auction.min:null);}
}
export function deepCopy(g:Game):Game{return JSON.parse(JSON.stringify(g)) as Game;}
