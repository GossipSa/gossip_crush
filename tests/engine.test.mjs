import test from 'node:test';
import assert from 'node:assert/strict';
import {newBoard,validBoard,runs,findMove,swap,collapse,adjacent} from '../src/engine.ts';
test('every generated board is stable and has a legal move',()=>{for(let i=0;i<100;i++){const b=newBoard();assert.ok(validBoard(b));const m=findMove(b);assert.ok(adjacent(...m));assert.ok(runs(swap(b,...m)).length);}});
test('detect horizontal and vertical matches and no wraparound adjacency',()=>{const b=Array.from({length:64},(_,i)=>(i+Math.floor(i/8))%6);b[0]=b[1]=b[2]=b[8]=b[16]=0;const rs=runs(b);assert.ok(rs.some(r=>r.axis==='row'&&r.cells.includes(2)));assert.ok(rs.some(r=>r.axis==='column'&&r.cells.includes(16)));assert.equal(adjacent(7,8),false);});
test('gravity preserves survivors from bottom to top',()=>{const b=Array.from({length:64},(_,i)=>Math.floor(i/8)%6);const c=collapse(b,new Set([56,40]));assert.equal(c[56],b[48]);assert.equal(c[48],b[32]);assert.equal(c[57],b[57]);assert.equal(c.length,64);});
