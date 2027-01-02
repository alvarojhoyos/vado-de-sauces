// Canon que usa el motor: trama de fondo por días, lugares, fichas de los NPC, rumores, trato según la confianza y objetos que regala cada NPC.
// Antes vivía en ia.js; la IA se retiró el 18-12-2026 (copia en la rama claude/project-thread-g8y7nu). Las fichas y rumores sirven de base para las charlas fijas (T02).
// Trama de fondo (biblia: la Piedra Sed). Avanza por días de juego, nunca por el nivel.
// Sale de la ficha de la aldea donde está el jugador (T40).
function tramaDia(dia){const TRAMA=ALDEA.trama;let i=0;TRAMA.forEach((t,k)=>{if(dia>=t[0])i=k});return{etapa:i+1,visible:TRAMA[i][1]}}

const TRATO=c=>c<=-6?"Hostil":c<=-2?"Frío":c<=1?"Neutral":c<=5?"Cordial":"De confianza";
