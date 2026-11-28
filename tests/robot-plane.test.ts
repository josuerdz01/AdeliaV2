import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GOAL,GRID,MAX_STEPS,START,message,reached,trace,type Move} from '../shared/robot-plane';

test('el recorrido empieza en el inicio y suma una posición por paso',()=>{
 assert.deepEqual(trace([]).path,[START]);
 const {path,bumps}=trace(['right','right','up']);
 assert.deepEqual(path,[{x:0,y:0},{x:1,y:0},{x:2,y:0},{x:2,y:1}]);
 assert.deepEqual(bumps,[]);
});

test('arriba suma y, abajo la resta',()=>{
 assert.deepEqual(trace(['up','up','down']).path.at(-1),{x:0,y:1});
});

test('en los bordes el robot se queda y el paso cuenta como choque',()=>{
 const left=trace(['left','right']);
 assert.deepEqual(left.path,[{x:0,y:0},{x:0,y:0},{x:1,y:0}]);
 assert.deepEqual(left.bumps,[0]);
 assert.deepEqual(trace(['down']).bumps,[0]);
 const top=trace(Array<Move>(5).fill('up'));
 assert.deepEqual(top.path.at(-1),{x:0,y:GRID.rows-1});
 assert.deepEqual(top.bumps,[3,4]);
 const right=trace(Array<Move>(6).fill('right'));
 assert.deepEqual(right.path.at(-1),{x:GRID.cols-1,y:0});
 assert.deepEqual(right.bumps,[4,5]);
});

test('solo se ejecutan 6 pasos',()=>{
 assert.equal(trace(Array<Move>(10).fill('up')).path.length,MAX_STEPS+1);
});

test('reached solo es verdadero si el programa termina en la meta',()=>{
 assert.equal(reached(['right','right','up']),true);
 assert.equal(reached(['up','right','right']),true);
 assert.equal(reached(['left','right','right','up']),true);
 assert.equal(reached([]),false);
 assert.equal(reached(['right','right']),false);
 assert.equal(reached(['up','up','right']),false);
 assert.equal(reached(['right','right','up','up']),false);
 assert.deepEqual(GOAL,{x:2,y:1});
});

test('el mensaje es corto, no da la solución y muestra la posición final',()=>{
 const programs:Move[][]=[[],['up'],['right','right'],['right','right','up'],['left','down'],['up','up','up','up','up','up']];
 for(const program of programs)for(const played of [false,true]){
  const {text,tone}=message(program,played);
  assert.ok(text.split(/\s+/).length<=14,text);
  assert.doesNotMatch(text,/derecha, derecha|dos a la derecha|\(2, 1\)/i);
  assert.ok(['neutral','retry','good'].includes(tone));
 }
 assert.equal(message(['right','right','up'],true).tone,'good');
 assert.equal(message(['right','right','up'],false).tone,'neutral');
 assert.match(message(['right','up'],true).text,/\(1, 1\)/);
 assert.equal(message(['right','up'],true).tone,'retry');
});
