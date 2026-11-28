import {test} from 'node:test';
import assert from 'node:assert/strict';
import {INITIAL_SEESAW,WEIGHTS,balanceMessage,difference,isSolved,remaining,toggleWeight,type SeesawState,type Side} from '../shared/seesaw';

const remove=(...weights:[Side,number][])=>weights.reduce<SeesawState>((state,[side,index])=>toggleWeight(state,side,index),INITIAL_SEESAW);

/** Las 2^7 combinaciones de pesas puestas o quitadas. */
function allStates():SeesawState[]{
 const weights=(Object.keys(WEIGHTS) as Side[]).flatMap(side=>Array.from({length:WEIGHTS[side]},(_,index):[Side,number]=>[side,index]));
 return Array.from({length:2**weights.length},(_,mask)=>remove(...weights.filter((_weight,bit)=>mask&(1<<bit))));
}

test('al inicio está nivelada y sin resolver',()=>{
 assert.equal(difference(INITIAL_SEESAW),0);
 assert.equal(isSolved(INITIAL_SEESAW),false);
 assert.equal(remaining(INITIAL_SEESAW,'left'),2);
 assert.equal(remaining(INITIAL_SEESAW,'right'),5);
});

test('quitar de un solo lado inclina hacia el otro',()=>{
 // difference > 0 significa que baja el lado izquierdo.
 const withoutRight=remove(['right',4]),withoutLeft=remove(['left',1]);
 assert.ok(difference(withoutRight)>0);
 assert.match(balanceMessage(withoutRight).text,/izquierdo/);
 assert.ok(difference(withoutLeft)<0);
 assert.match(balanceMessage(withoutLeft).text,/derecho/);
});

test('quitar dos de cada lado la deja nivelada y resuelta',()=>{
 const state=remove(['left',1],['left',0],['right',4],['right',3]);
 assert.equal(difference(state),0);
 assert.equal(isSolved(state),true);
 assert.equal(balanceMessage(state).tone,'good');
});

test('volver a tocar una pesa la regresa',()=>{
 const state=toggleWeight(remove(['right',2]),'right',2);
 assert.deepEqual(state,INITIAL_SEESAW);
});

test('los índices inválidos no cambian nada',()=>{
 for(const side of Object.keys(WEIGHTS) as Side[])
  for(const index of [-1,WEIGHTS[side],1.5,Number.NaN])
   assert.equal(toggleWeight(INITIAL_SEESAW,side,index),INITIAL_SEESAW);
});

test('ningún mensaje alcanzable delata el peso de la caja ni regaña',()=>{
 const states=allStates();
 assert.equal(new Set(states.map(s=>JSON.stringify(s))).size,128);
 for(const state of states){
  const {text}=balanceMessage(state);
  assert.doesNotMatch(text,/3|\btres\b|incorrecto/i);
  assert.ok(text.split(/\s+/).length<20,text);
 }
});
