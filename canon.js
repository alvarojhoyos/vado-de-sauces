// Canon que usa el motor: trama de fondo por días, lugares, fichas de los NPC, rumores, trato según la confianza y objetos que regala cada NPC.
// Antes vivía en ia.js; la IA se retiró el 18-12-2026 (copia en la rama claude/project-thread-g8y7nu). Las fichas y rumores sirven de base para las charlas fijas (T02).
// Trama de fondo (biblia: la Piedra Sed). Avanza por días de juego, nunca por el nivel.
const TRAMA=ALDEA.trama; // de la ficha de la aldea (T40)
function tramaDia(dia){let i=0;TRAMA.forEach((t,k)=>{if(dia>=t[0])i=k});return{etapa:i+1,visible:TRAMA[i][1]}}

const LUGAR_DESC=ALDEA.lugares;

// Fichas canon de los NPC (resumen de la biblia). Secretos con la confianza que pide revelarlos.
const CANON=Object.fromEntries(Object.entries(ALDEA.npcs).filter(([,n])=>n.canon).map(([id,n])=>[id,[n.canon,n.secretos||[]]]));
// Lo que todo el pueblo sabe (rumores comunes): cualquier NPC puede hablar de esto con naturalidad.
const RUMORES=ALDEA.rumores;
const TRATO=c=>c<=-6?"Hostil":c<=-2?"Frío":c<=1?"Neutral":c<=5?"Cordial":"De confianza";
// Objetos que cada NPC puede regalar o dar (dar_objeto). Lo demás se compra en su tienda.
const OBJ_NPC=Object.fromEntries(Object.entries(ALDEA.npcs).filter(([,n])=>n.regala).map(([id,n])=>[id,n.regala]));
