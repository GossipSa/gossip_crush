
import test from 'node:test';
import assert from 'node:assert/strict';
import {BOARD,CARDS,createGame,roll,buy,next,ownerOf,hasGroup,rent,sendToJail,upgradeCost,improve,netWorth} from '../src/tycoon.ts';
test('board consists of 36 cells including one of each event',()=>{
 assert.equal(BOARD.length,36);
 for(const type of ['gossip','warlock','anomaly'])assert.equal(BOARD.filter(c=>c.kind===type).length,1);
 assert.equal(BOARD.filter(c=>c.kind==='property').length,22);
 assert.equal(BOARD.filter(c=>c.kind==='transport').length,4);
 assert.equal(BOARD.filter(c=>c.kind==='utility').length,2);
});
test('all 60 event cards are available',()=>{
 assert.equal(CARDS.gossip.length,24);
 assert.equal(CARDS.warlock.length,24);
 assert.equal(CARDS.anomaly.length,12);
});
test('three consecutive doubles send player to sheriff before third move',()=>{
 const g=createGame(0,2,'standard');roll(g,1,1);assert.equal(g.players[0].pos,2);buy(g);
 roll(g,2,2);assert.equal(g.players[0].pos,6);buy(g);
 roll(g,3,3);assert.equal(g.players[0].pos,9);assert.equal(g.players[0].jail,true);assert.equal(g.lastWasDouble,false);
});
test('purchase, set bonus and upgrades change rent',()=>{
 const g=createGame(0,2,'standard');
 g.players[0].assets=[1,2];assert.ok(hasGroup(g,0,'Декс'));
 const base=rent(g,0,1,7);assert.equal(base,15);
 assert.ok(improve(g,0,1));assert.equal(g.players[0].levels[1],1);
 assert.ok(rent(g,0,1,7)>base);
 assert.ok(netWorth(g.players[0])>0);
});
test('jail requires bail on third failed roll',()=>{
 const g=createGame(0,2,'standard');sendToJail(g,0);
 roll(g,1,2);assert.equal(g.players[0].jail,true);
 roll(g,2,3);assert.equal(g.players[0].jail,true);
 const cash=g.players[0].cash;
 roll(g,3,4);assert.equal(g.players[0].jail,false);
 assert.equal(g.players[0].cash,cash-100);
});
