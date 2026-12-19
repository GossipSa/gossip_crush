export const SIZE = 8;
export const TYPES = 6;
export type Board = number[];
export type Run = { cells: number[]; axis: 'row' | 'column' };
const randomTile = () => Math.floor(Math.random() * TYPES);
export const adjacent = (a: number,b: number) => a>=0 && b>=0 && a<64 && b<64 && Math.abs(Math.floor(a/SIZE)-Math.floor(b/SIZE))+Math.abs(a%SIZE-b%SIZE)===1;
export function swap(board: Board,a:number,b:number) {const copy=board.slice();[copy[a],copy[b]]=[copy[b],copy[a]];return copy;}
export function runs(board: Board): Run[] {
 const result: Run[]=[];
 for(const axis of ['row','column'] as const) for(let line=0;line<SIZE;line++){
  const index=(n:number)=>axis==='row'?line*SIZE+n:n*SIZE+line;
  let start=0;
  while(start<SIZE){let end=start+1;while(end<SIZE&&board[index(end)]===board[index(start)])end++;
   if(end-start>=3&&board[index(start)]>=0)result.push({axis,cells:Array.from({length:end-start},(_,i)=>index(start+i))});
   start=end;
  }
 }
 return result;
}
export function findMove(board:Board):[number,number]|null {
 for(let a=0;a<64;a++)for(const b of [a+1,a+SIZE]){
  if(adjacent(a,b)&&board[a]!==board[b]&&runs(swap(board,a,b)).length)return [a,b];
 }
 return null;
}
export function newBoard():Board {
 while(true){const board:Board=[];
  for(let i=0;i<64;i++){const allowed=Array.from({length:TYPES},(_,v)=>v).filter(v=>!(i%SIZE>=2&&board[i-1]===v&&board[i-2]===v)&&!(i>=2*SIZE&&board[i-SIZE]===v&&board[i-2*SIZE]===v));board.push(allowed[Math.floor(Math.random()*allowed.length)]);}
  if(findMove(board))return board;
 }
}
export function collapse(board:Board,removed:Set<number>):Board {
 const out=board.slice();
 for(let col=0;col<SIZE;col++){let dest=SIZE-1;for(let row=SIZE-1;row>=0;row--){const i=row*SIZE+col;if(!removed.has(i))out[dest--*SIZE+col]=board[i];}while(dest>=0)out[dest--*SIZE+col]=randomTile();}
 return out;
}
export function validBoard(value:unknown):value is Board {return Array.isArray(value)&&value.length===64&&value.every(n=>Number.isInteger(n)&&n>=0&&n<TYPES)&&runs(value).length===0&&!!findMove(value);}
