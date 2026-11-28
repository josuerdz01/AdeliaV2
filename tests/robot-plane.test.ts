import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GOAL,GRID,MAX_STEPS,START,atGoal,go,message,moveBetween,nextPoints,programOf,stepTo,type Move,type Outcome,type Point} from '../shared/robot-plane';

// Aplica varias flechas seguidas, como si el niño tocara los puntos vecinos.
const walk=(moves:Move[],from:Point[]=[START])=>moves.reduce(({path},move)=>go(path,move),{path:from,outcome:null as Outcome|null});

test('el robot empieza en el origen y la estrella está en (2, 1)',()=>{
 assert.deepEqual(START,{x:0,y:0});
 assert.deepEqual(GOAL,{x:2,y:1});
 assert.deepEqual(GRID,{cols:5,rows:4});
});

test('tocar un punto vecino avanza un paso; arriba suma y, derecha suma x',()=>{
 const {path,outcome}=stepTo([START],{x:1,y:0});
 assert.equal(outcome,'moved');
 assert.deepEqual(path,[{x:0,y:0},{x:1,y:0}]);
 assert.deepEqual(go(path,'up').path.at(-1),{x:1,y:1});
 assert.deepEqual(walk(['up','up','down']).path.at(-1),{x:0,y:1});
});

test('un punto lejano o en diagonal no mueve al robot',()=>{
 assert.equal(stepTo([START],{x:2,y:0}).outcome,'far');
 assert.equal(stepTo([START],{x:1,y:1}).outcome,'far');
 assert.deepEqual(stepTo([START],{x:1,y:1}).path,[START]);
 assert.equal(stepTo([START],START).outcome,'same');
});

test('en los bordes del plano el robot no sale',()=>{
 assert.equal(go([START],'left').outcome,'edge');
 assert.equal(go([START],'down').outcome,'edge');
 const top=walk(['up','up','up']);
 assert.deepEqual(top.path.at(-1),{x:0,y:GRID.rows-1});
 assert.equal(go(top.path,'up').outcome,'edge');
 const right=walk(['right','right','right','right','right']);
 assert.equal(right.outcome,'edge');
 assert.deepEqual(right.path.at(-1),{x:GRID.cols-1,y:0});
});

test('tocar el punto anterior deshace el último paso',()=>{
 const {path}=walk(['right','up']);
 const back=stepTo(path,{x:1,y:0});
 assert.equal(back.outcome,'undo');
 assert.deepEqual(back.path,[{x:0,y:0},{x:1,y:0}]);
 assert.equal(go(back.path,'left').outcome,'undo');
 assert.deepEqual(go(back.path,'left').path,[START]);
});

test(`el programa tiene como máximo ${MAX_STEPS} pasos, pero siempre se puede regresar`,()=>{
 const moves:Move[]=['up','up','up','right','down','down','down','right'];
 const full=walk(moves);
 assert.equal(full.path.length,MAX_STEPS+1);
 assert.equal(go(full.path,'right').outcome,'limit');
 assert.equal(go(full.path,'left').outcome,'undo');
 assert.deepEqual(nextPoints(full.path),[]);
});

test('al llegar a la estrella ya no avanza, solo regresa',()=>{
 const {path}=walk(['right','right','up']);
 assert.equal(atGoal(path),true);
 assert.equal(go(path,'up').outcome,'done');
 assert.equal(go(path,'down').outcome,'undo');
 assert.equal(atGoal(walk(['up','right','right']).path),true);
 assert.equal(atGoal(walk(['right','right']).path),false);
});

test('los puntos vecinos válidos no incluyen bordes ni el punto de regreso',()=>{
 const key=(ps:Point[])=>ps.map(p=>`${p.x},${p.y}`).sort();
 assert.deepEqual(key(nextPoints([START])),['0,1','1,0']);
 assert.deepEqual(key(nextPoints(walk(['right','up']).path)),['0,1','1,2','2,1']);
});

test('el recorrido se traduce a flechas en orden',()=>{
 assert.deepEqual(programOf([START]),[]);
 assert.deepEqual(programOf(walk(['right','up','left']).path),['right','up','left']);
 assert.equal(moveBetween({x:1,y:1},{x:1,y:0}),'down');
 assert.equal(moveBetween({x:1,y:1},{x:2,y:2}),null);
});

test('el mensaje es corto y no da la solución',()=>{
 const cases:[Move[],Outcome|null][]=[[[],null],[['up'],'moved'],[['right','right'],'moved'],[['right','up','left'],'undo'],[['left'],'edge'],[['right','right','up'],'moved'],[['up','up','up','right','down','down','down','right'],'limit']];
 for(const [moves,outcome] of cases){
  const {path}=walk(moves),{text,tone}=message(path,outcome);
  assert.ok(text.split(/\s+/).length<=14,text);
  assert.doesNotMatch(text,/derecha|izquierda|arriba|abajo|\(2, 1\)/i);
  assert.ok(['neutral','retry','good'].includes(tone));
 }
 assert.equal(message(walk(['right','right','up']).path,'moved').tone,'good');
 assert.equal(message([START],'far').tone,'retry');
 assert.match(message(walk(['right','up']).path,'moved').text,/\(1, 1\)/);
});
