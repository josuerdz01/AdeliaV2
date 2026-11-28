import type {LessonId} from './types';
export const LAB_EXPERIENCES:Partial<Record<LessonId,{invite:string;compare:string}>>={
 fracciones:{invite:'Divide las barras y toca las piezas para construir tu propia suma.',compare:'Cambia de las piezas originales a doceavos. ¿Qué cambia y qué cantidad se conserva?'},
 foco:{invite:'Toca el interruptor o pulsa «Cambiar estado». Sigue la secuencia que vas creando.',compare:'Prueba uno, dos y tres cambios. ¿Cuándo vuelve el foco al estado inicial?'},
 optica:{invite:'Arrastra el prisma, mueve el ángulo y cambia el material para explorar el camino de la luz.',compare:'Mantén el mismo ángulo y cambia solo el material. ¿Qué sucede con el rayo?'},
 balanza:{invite:'Mueve el peso de la caja hasta que los dos lados de la balanza se equilibren.',compare:'Prueba un peso menor y otro mayor. ¿Qué te indica la inclinación de la balanza?'},
 sombras:{invite:'Mueve la linterna y observa cómo cambia la sombra en la pantalla.',compare:'Acerca y aleja la linterna sin mover el objeto. ¿En qué posición crece la sombra?'},
 'linea-tiempo':{invite:'Desliza el año y descubre cuánto tiempo ha pasado desde el inicio.',compare:'Recorre la línea del tiempo de un extremo al otro. ¿Cómo se cuenta la distancia entre dos fechas?'},
 colores:{invite:'Elige dos pinturas y descubre el color de su mezcla.',compare:'Mantén una pintura y cambia la otra. ¿Qué mezclas nuevas aparecen?'},
 brujula:{invite:'Usa los puntos cardinales para llevar al explorador hasta el parque.',compare:'Prueba dos recorridos distintos desde el centro. ¿Los dos pueden llegar al parque?'},
 tiros:{invite:'Alterna entre las rondas originales y la comparación con ocho tiros.',compare:'Compara los aciertos cuando ambos tienen la misma cantidad de oportunidades.'},
 ritmo:{invite:'Muestra los sonidos uno a uno y encuentra el grupo que se repite.',compare:'Antes de mostrar otro sonido, predice cuál viene. ¿Qué grupo te ayuda a saberlo?'},
 robot:{invite:'Arma una lista de pasos y pulsa «Probar recorrido» para mover al robot.',compare:'Cambia una instrucción y vuelve a probar. ¿Cómo cambia el lugar al que llega el robot?'},
 'pistas-lectura':{invite:'Abre las pistas de la historia y conecta lo que descubres.',compare:'Abre una pista y luego otra. ¿Qué conclusión explica las dos sin inventar detalles?'},
 puentes:{invite:'Activa las dos llaves en distintas combinaciones y prueba cuándo se abre el puente.',compare:'Prueba cada llave por separado y después ambas. ¿Qué condición necesita el puente?'},
};
