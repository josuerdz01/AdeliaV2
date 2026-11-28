import type {LessonId} from './types';
export const LAB_EXPERIENCES:Partial<Record<LessonId,{invite:string;compare:string}>>={
 fracciones:{invite:'Usa el cuchillo para cortar los dos pasteles y arrástralos a la charola.',compare:'Prueba distintos cortes en los dos pasteles. ¿Cuándo puedes juntar rebanadas del mismo tamaño sin cambiar la cantidad?'},
 foco:{invite:'Toca el interruptor o pulsa «Cambiar estado». Sigue la secuencia que vas creando.',compare:'Prueba uno, dos y tres cambios. ¿Cuándo vuelve el foco al estado inicial?'},
 optica:{invite:'Arrastra el prisma, mueve el ángulo y cambia el material para explorar el camino de la luz.',compare:'Mantén el mismo ángulo y cambia solo el material. ¿Qué sucede con el rayo?'},
 balanza:{invite:'Quita y devuelve pesas para dejar la caja sola sin que se incline la balanza.',compare:'Quita una pesa de un lado y después una del otro. ¿Qué sucede con la inclinación?'},
 sombras:{invite:'Mueve la linterna y observa cómo cambia la sombra en la pantalla.',compare:'Acerca y aleja la linterna sin mover el objeto. ¿En qué posición crece la sombra?'},
 'linea-tiempo':{invite:'Desliza el año y descubre cuánto tiempo ha pasado desde el inicio.',compare:'Recorre la línea del tiempo de un extremo al otro. ¿Cómo se cuenta la distancia entre dos fechas?'},
 colores:{invite:'Elige dos pinturas y descubre el color de su mezcla.',compare:'Mantén una pintura y cambia la otra. ¿Qué mezclas nuevas aparecen?'},
 brujula:{invite:'Usa los puntos cardinales para llevar al explorador hasta el parque.',compare:'Prueba dos recorridos distintos desde el centro. ¿Los dos pueden llegar al parque?'},
 tiros:{invite:'Alterna entre las rondas originales y la comparación con ocho tiros.',compare:'Compara los aciertos cuando ambos tienen la misma cantidad de oportunidades.'},
 ritmo:{invite:'Muestra los sonidos uno a uno y encuentra el grupo que se repite.',compare:'Antes de mostrar otro sonido, predice cuál viene. ¿Qué grupo te ayuda a saberlo?'},
 robot:{invite:'Toca un punto vecino para mover al robot hacia la estrella y construir tu programa.',compare:'Vuelve al punto anterior para deshacer un paso y prueba otra dirección. ¿Cómo cambian las coordenadas?'},
 'pistas-lectura':{invite:'Abre las pistas de la historia y conecta lo que descubres.',compare:'Abre una pista y luego otra. ¿Qué conclusión explica las dos sin inventar detalles?'},
 puentes:{invite:'Activa las dos llaves en distintas combinaciones y prueba cuándo se abre el puente.',compare:'Prueba cada llave por separado y después ambas. ¿Qué condición necesita el puente?'},
};
