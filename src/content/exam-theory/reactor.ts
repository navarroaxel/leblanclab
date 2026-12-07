import type { DefenseQuestion } from "@/components/Defense";

const NOTE = {
  href: "/notes/reactor-con-entrehierro",
  label: "Apunte del reactor con entrehierro",
};

/** Theory points asked in exams: iron-core reactor. */
export const REACTOR: DefenseQuestion[] = [
  {
    question:
      "Graficar cómo varía la reactancia de magnetización $X_m$ de un transformador en vacío con la tensión aplicada y justificar analíticamente su forma.",
    answer: String.raw`$X_m=U/I_m$ crece a bajas tensiones hasta un máximo cerca del codo de la curva de magnetización y después cae: la curva tiene forma de campana.`,
    why: [
      String.raw`La tensión impone la inducción: $U=4{,}44\,f\,N\,A\,B_{max}$, o sea $B\propto U$.`,
      String.raw`La corriente magnetizante sale de la curva $B$–$H$: $I_m\propto H$.`,
      String.raw`Entonces $X_m=U/I_m\propto B/H$, que es la permeabilidad del hierro.`,
      `A tensiones bajas la permeabilidad es la inicial, que es baja, y crece hasta un máximo al acercarse al codo.`,
      String.raw`Pasado el codo el hierro se satura: $H$ crece mucho más que $B$ y $X_m$ baja. Por eso, con más tensión que la nominal, $I_0$ crece más rápido que la tensión.`,
      `En un reactor con entrehierro el tramo plano es más largo, porque el entrehierro linealiza la curva.`,
    ],
    source: "Parcial 1 recup. · dic. 2024",
    see: NOTE,
  },
  {
    question:
      "Deducir la expresión de la energía específica puesta en juego en un ciclo de histéresis de un núcleo de hierro y analizarla.",
    answer: String.raw`La energía por unidad de volumen y por ciclo es el área del ciclo, $w_h=\oint H\,dB$, y se aproxima con $w_h=k_h B_{max}^{\,n}$ con $n\approx 2$ (Steinmetz).`,
    why: [
      String.raw`La fuente entrega la energía $u\,i\,dt$, con $u=N\,A\,dB/dt$ e $i=H\,l/N$.`,
      String.raw`En un ciclo: $\oint u\,i\,dt=A\,l\oint H\,dB=V\oint H\,dB$, con $V$ el volumen del núcleo.`,
      `La energía por unidad de volumen es entonces el área del ciclo de histéresis.`,
      String.raw`Parte se devuelve al campo en cada semiciclo y el resto queda en el hierro como calor: $P_h=f\,w_h\,V$ (una vez por ciclo).`,
      `Las pérdidas crecen con la frecuencia y con la inducción máxima, y se reducen con chapas de acero al silicio, de ciclo angosto.`,
    ],
    source: "Parcial 1 recup. · dic. 2024",
    see: NOTE,
  },
  {
    question:
      "Dos transformadores iguales en espiras, longitud media del hierro y tensión aplicada, pero con distinta sección de núcleo: ¿cómo se comparan el flujo, la inducción y la corriente de vacío?",
    answer: String.raw`El flujo es igual en los dos. La inducción es inversamente proporcional a la sección, y la corriente de vacío es mayor en el de menor sección.`,
    why: [
      String.raw`De $U=4{,}44\,f\,N\,\Phi_m$, con la misma tensión, frecuencia y espiras, el flujo es el mismo.`,
      String.raw`La inducción es $B=\Phi/S$: mayor en el núcleo de menor sección.`,
      String.raw`La corriente sale de la ley de Ampère, $N\,I_m=H\,l$, con $H$ el que corresponde a $B$ en la curva del hierro.`,
      `El de menor sección tiene más $B$, entonces más $H$ y más corriente.`,
      `Mientras el hierro no sature, $B$ y $H$ son proporcionales y las corrientes de vacío están en relación inversa a las secciones. Si satura, la diferencia crece mucho más.`,
    ],
    source: "Final (sin fecha)",
    see: NOTE,
  },
];
