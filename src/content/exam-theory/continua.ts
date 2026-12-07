import type { DefenseQuestion } from "@/components/Defense";

const SELF = {
  href: "/notes/maquinas-de-continua/generador-y-autoexcitacion",
  label: "Apunte de generador y autoexcitación",
};
const SHUNT = {
  href: "/notes/maquinas-de-continua/motor-derivacion",
  label: "Apunte del motor derivación",
};
const SERIES = {
  href: "/notes/maquinas-de-continua/motor-serie-estabilidad",
  label: "Apunte del motor serie y su estabilidad",
};
const EXTERNAL = {
  href: "/notes/maquinas-de-continua/caracteristicas-externas",
  label: "Apunte de características externas",
};
const WINDING = {
  href: "/notes/maquinas-de-continua/arrollamiento-inducido",
  label: "Apunte del arrollamiento del inducido",
};

/** Theory points asked in exams: DC machines. */
export const CONTINUA: DefenseQuestion[] = [
  {
    question:
      "Explicar el fenómeno de autoexcitación de un generador derivación y las causas por las que no se autoexcita, demostrándolas en un gráfico.",
    answer: String.raw`La tensión crece sola hasta el punto donde la curva de vacío corta a la recta del circuito de excitación, $U=R_fI_f$. No se autoexcita si falta flujo remanente, si el campo está conectado en sentido contrario al remanente, si $R_f$ supera la resistencia crítica o si la velocidad es menor que la crítica.`,
    why: [
      String.raw`El remanente da una pequeña $E_r$ que hace circular $I_f$. Esa corriente refuerza el flujo, y eso aumenta $E$, y así sucesivamente.`,
      String.raw`Se plantea $E\approx R_fI_f+L_f\,dI_f/dt$. Mientras la curva de vacío esté por encima de la recta, $I_f$ crece. Se detiene en la intersección ($E=U=U_0$).`,
      String.raw`Resistencia crítica: si $R_f$ aumenta, la recta se levanta hasta ser tangente a la parte lineal de la curva. Más allá, la recta corta solo cerca del origen y la tensión se queda en el remanente.`,
      `Velocidad: si baja, la curva $E(I_f)$ baja y la resistencia crítica también.`,
      `Polaridad: si el campo está invertido, su fmm resta al remanente y la tensión cae a cero.`,
      `Para invertir la polaridad de salida hay que invertir el giro y la excitación a la vez.`,
    ],
    source:
      "Parcial 2 · dic. 2025, final · feb. 2025, parcial 2 (sin fecha), manuscrito de finales",
    see: SELF,
  },
  {
    question:
      "Reacción de armadura: describir cómo se produce analizando los campos de excitación, de armadura y resultante, qué efectos tiene y cómo se reduce.",
    answer: String.raw`La fmm del inducido es transversal y distorsiona el campo: refuerza una punta del polo y debilita la otra, desplaza la línea neutra y, por la saturación, reduce el flujo. Se reduce con polos auxiliares, con un devanado de compensación y, parcialmente, desplazando las escobillas.`,
    why: [
      `Solo con la excitación, el campo es simétrico y la línea neutra magnética coincide con el eje transversal.`,
      `Con carga, la corriente del inducido crea un campo transversal que se suma al de excitación.`,
      `Efecto 1, distorsión: la inducción crece en una punta del polo y baja en la otra.`,
      `Efecto 2, corrimiento de la neutra: la línea neutra magnética se corre un ángulo $\\theta$ (en el sentido de giro en un generador, en contra en un motor). Las escobillas siguen en la neutra geométrica y chispean.`,
      `Efecto 3, desmagnetización: como la punta reforzada se satura, el flujo total baja. El generador entrega menos tensión y el motor se acelera.`,
      `Remedio, polos auxiliares: crean un campo en la zona de conmutación.`,
      `Remedio, devanado de compensación: alojado en ranuras de las expansiones polares, anula la fmm transversal.`,
      `Los dos van en serie con el inducido y conectados de modo que su fmm se oponga a la de la armadura.`,
    ],
    source: "Parcial 2 (sin fecha), manuscrito de finales",
    see: WINDING,
  },
  {
    question:
      "Arrollamientos imbricado y ondulado: describirlos, dar sus diferencias, el circuito equivalente y comparar con un ejemplo (100 bobinas de 10 V y 5 A, 4 polos).",
    answer: String.raw`El imbricado tiene $2p$ ramas en paralelo (poca tensión y mucha corriente) y el ondulado tiene 2 ramas (mucha tensión y poca corriente). Con el ejemplo: imbricado 250 V y 20 A, ondulado 500 V y 10 A, los dos de 5 kW.`,
    why: [
      String.raw`Imbricado: los extremos de cada bobina van a delgas contiguas y el inducido forma $2a=2p$ ramas, con $B/2p$ bobinas en serie cada una.`,
      String.raw`Ejemplo imbricado: $B/2p=25$ bobinas por rama, $U=25\cdot10=250$ V e $I=4\cdot5=20$ A.`,
      `Ondulado: la bobina avanza alrededor de dos pasos polares y el inducido forma 2 ramas.`,
      String.raw`Ejemplo ondulado: 50 bobinas por rama, $U=500$ V e $I=2\cdot5=10$ A.`,
      `La potencia es la misma: 5 kW. Lo que cambia es la tensión y la corriente.`,
      `Circuito equivalente: esas ramas en paralelo, cada una con su fem en serie con una resistencia.`,
      `El imbricado necesita tantas escobillas como polos y conexiones equipotenciales. El ondulado se conforma con dos escobillas.`,
      String.raw`La fem es $E=\dfrac{Zp}{2\pi a}\Phi\,\Omega$, con $a=p$ (imbricado) o $a=1$ (ondulado).`,
    ],
    source: "Parcial 2 (sin fecha), manuscrito de finales",
    see: WINDING,
  },
  {
    question:
      "Desarrollar el inducido de un generador con arrollamiento imbricado simple progresivo, 6 ranuras de doble capa, paso diametral y 2 polos; ubicar polos, escobillas y el circuito equivalente.",
    answer: String.raw`Con 6 ranuras de doble capa hay 6 bobinas y 6 delgas. El paso de bobina es diametral (3 ranuras) y el de colector es $+1$. Con 2 polos hay 2 ramas en paralelo, de 3 bobinas en serie cada una.`,
    why: [
      `Cada bobina tiene un lado en la capa superior de una ranura y el otro en la inferior de la que está a medio círculo, es decir a 3 ranuras.`,
      `Su principio y su fin van a delgas consecutivas, con el paso progresivo.`,
      `Se dibujan los polos N y S enfrentados al desarrollo y el sentido de giro. De ahí se ve en qué lados la fem tiene un sentido y en cuáles el contrario.`,
      `Las escobillas, de ancho una delga, se colocan sobre las delgas de las bobinas que están en la zona neutra (fem nula). La polaridad la da el sentido de las fems.`,
      `Entre las dos escobillas quedan 2 ramas de 3 bobinas.`,
    ],
    source: "Final · mar. 2021",
    see: WINDING,
  },
  {
    question:
      "Generador compuesto: dibujar los circuitos de la conexión larga y corta, aditivos y diferenciales, sus características externas comparadas con la independiente y la derivación, y las expresiones de $U$ y de las corrientes.",
    answer: String.raw`Larga: $U=E-(r_a+r_s)I_a$, $I_f=U/R_f$, $I_a=I+I_f$. Corta: $U=E-r_aI_a-r_sI$, $I_f=(E-r_aI_a)/R_f$, $I_a=I+I_f$. El aditivo queda casi plano o sube con la carga, y el diferencial cae rápido.`,
    why: [
      `Conexión larga: la derivación está en paralelo con la serie y el inducido (en bornes de la carga).`,
      `Conexión corta: la derivación está en paralelo con el inducido solo.`,
      String.raw`Aditivo: la fmm serie refuerza la derivación y el flujo crece con la carga. Eso compensa la caída $r_aI_a$ y la reacción de armadura: se puede lograr tensión constante o creciente.`,
      `Diferencial: la fmm serie se opone y el flujo baja con la carga. La tensión cae mucho y la corriente de cortocircuito queda limitada (usos como soldadura).`,
      String.raw`Independiente: baja poco, por la caída en $r_a$.`,
      `Derivación: baja más y, pasado un máximo de corriente, se dobla hacia atrás.`,
    ],
    source: "Final · jul. 2024, manuscrito de finales",
    see: EXTERNAL,
  },
  {
    question:
      "Motor derivación: se reduce a la mitad la tensión de bornes manteniendo constante la corriente de excitación. ¿Cómo cambian la corriente de armadura y la velocidad si se mantiene constante (a) el par de carga y (b) la potencia de salida?",
    answer: String.raw`(a) La corriente de armadura no cambia y la velocidad cae a un poco menos de la mitad. (b) La corriente de armadura se duplica (un poco más) y la velocidad cae a un poco menos de la mitad.`,
    why: [
      String.raw`Con $I_f$ constante, $\Phi$ es constante: $T=K\Phi I_a$, $E=K\Phi\Omega$ y $\Omega=(U-r_aI_a)/(K\Phi)$.`,
      String.raw`(a) Con el mismo par, $I_a$ es la misma. Entonces $\Omega_2/\Omega_1=(U/2-r_aI_a)/(U-r_aI_a)$, un poco menor que $1/2$ porque la caída $r_aI_a$ no se reduce.`,
      String.raw`(b) Con potencia constante, $P\approx E\,I_a$. Con $E$ casi a la mitad, $I_a$ debe duplicarse.`,
      String.raw`Como $E_2=U/2-r_aI_{a2}$ es algo menor que $E_1/2$, $I_{a2}$ resulta algo mayor que $2I_{a1}$ y la velocidad algo menor que la mitad.`,
      `El par se duplica ($T=P/\\Omega$), consistente con la corriente.`,
    ],
    source: "Parcial 2 recup. · dic. 2023, final · ago. 2024",
    see: SHUNT,
  },
  {
    question:
      "Condición de estabilidad de un motor de continua y un mecanismo accionado: analizar con las curvas características mecánicas.",
    answer: String.raw`El punto de funcionamiento, donde se cortan $T_m(\Omega)$ y $T_L(\Omega)$, es estable si $\dfrac{dT_m}{d\Omega}<\dfrac{dT_L}{d\Omega}$.`,
    why: [
      String.raw`Ecuación dinámica: $J\,d\Omega/dt=T_m-T_L$, con $J>0$.`,
      String.raw`Si una perturbación sube la velocidad a $\Omega_1>\Omega_0$ y la curva del motor cae más rápido que la del mecanismo, resulta $T_m-T_L<0$: la velocidad baja y vuelve al punto.`,
      `Si la velocidad baja, $T_m-T_L>0$ y vuelve a subir.`,
      `Si la pendiente del motor fuera mayor que la de la carga, la perturbación crecería.`,
      `Motores derivación e independiente, de curva decreciente: estables con casi cualquier carga.`,
      String.raw`Motor serie: $T_m=kU^2/(k\Omega+R)^2$ cae con la velocidad y la estabilidad depende de la carga. Con $T_L\propto\Omega^n$ es estable si $n>-2\Omega/(\Omega+R/k)$.`,
      `Con par constante o creciente siempre lo es. Con cargas de par fuertemente decreciente, no.`,
    ],
    source: "Parcial 2 · dic. 2026, manuscrito de finales",
    see: SERIES,
  },
  {
    question:
      "Motor de excitación independiente: dibujar y justificar la regulación de velocidad $n=f(i_F)$ y $n=f(U)$, y cómo resultarían las características $E=f(i_F)$.",
    answer: String.raw`$n=(U-r_aI_a)/(K\Phi)$: $n=f(U)$ es una recta que sube con la tensión, y $n=f(i_F)$ es una hipérbola, porque $n\propto1/\Phi$ y $\Phi$ crece con $i_F$.`,
    why: [
      `Tensión del inducido con $\\Phi$ constante: la velocidad cambia linealmente. Es el método del grupo Ward-Leonard, sin pérdidas adicionales.`,
      `Debilitando el campo, la velocidad sube sobre la base, hasta un límite por conmutación y esfuerzo mecánico. La curva se aplana a corrientes de campo altas por la saturación.`,
      String.raw`Con resistencia en serie con el inducido, las curvas caen más rápido con $I_a$, pero se pierde energía.`,
      String.raw`$E=f(i_F)$ es la curva de vacío, proporcional a la velocidad: con otra $n$ queda otra curva de igual forma.`,
      String.raw`Como $E=U-r_aI_a$, para $I_a$ casi constante $E$ queda cerca de $U$.`,
    ],
    source: "Parcial 2 (sin fecha), manuscrito de finales",
    see: SHUNT,
  },
  {
    question:
      "Dibujar y justificar la característica de velocidad $\\Omega=f(I_a)$ de un motor con excitación independiente, derivación y compuesta.",
    answer: String.raw`En independiente y derivación la velocidad cae un poco con $I_a$, casi en recta. En compuesta aditiva cae más (el flujo crece con la carga) y en diferencial puede subir con la carga.`,
    why: [
      String.raw`Se parte de $\Omega=(U-r_aI_a)/(K\Phi)$: la caída $r_aI_a$ reduce la velocidad.`,
      `Independiente y derivación: $\\Phi$ es casi constante (la reacción de armadura lo reduce un poco y compensa parte de la caída).`,
      `Compuesta aditiva: $\\Phi$ crece con $I_a$ y la velocidad cae más, con muy buen par de arranque.`,
      `Compuesta diferencial: $\\Phi$ baja con la carga y la velocidad puede crecer, con riesgo de inestabilidad.`,
      `En los circuitos se indican los bornes normalizados: A–B del inducido, C–D de la derivación, E–F de la serie y J–K de la excitación independiente.`,
    ],
    source: "Manuscrito de finales",
    see: SHUNT,
  },
  {
    question:
      "Deducir la expresión de la cupla electromagnética de un motor de continua para los arrollamientos imbricado y ondulado, a partir de un conductor de longitud $l$ en un campo $B$ con corriente $i$.",
    answer: String.raw`$T=K\Phi I_a$ con $K=\dfrac{Zp}{2\pi a}$, y con $a=p$ para el imbricado y $a=1$ para el ondulado.`,
    why: [
      String.raw`Fuerza sobre un conductor: $F=B\,i\,l$.`,
      String.raw`Inducción media: el flujo por polo repartido en el área polar, $B=\Phi/S_p$ con $S_p=2\pi r l/2p$, es decir $B=p\Phi/(\pi r l)$.`,
      String.raw`Corriente por conductor: $i=I_a/2a$ (hay $2a$ ramas).`,
      String.raw`Cupla de los $Z$ conductores: $T=Z\,F\,r=Z\,B\,i\,l\,r=\dfrac{Zp}{2\pi a}\Phi\,I_a$.`,
      String.raw`Verificación: la fem es $E=K\Phi\Omega$ con la misma $K$, y $E\,I_a=K\Phi\Omega I_a=T\Omega$ es la potencia electromagnética.`,
    ],
    source: "Manuscrito de finales",
    see: WINDING,
  },
  {
    question:
      "Esquema de flujo de potencias y pérdidas de un motor derivación, cómo se determina cada una y dónde van en el circuito equivalente.",
    answer: String.raw`$P_1=UI\to P_F=U I_f\to P_{cu}=r_aI_a^2\to P_{esc}=\Delta U_{esc}I_a\to P_{em}=E\,I_a=T_{em}\Omega\to P_{rot}\to P_{util}$.`,
    why: [
      String.raw`La potencia absorbida de la red, $UI$, se reparte en la excitación ($I_f^2R_f$), el cobre del inducido, las escobillas y la potencia electromagnética $E\,I_a$.`,
      String.raw`Escobillas: aproximadamente 1 V por polaridad, es decir $2I_a$ vatios.`,
      `A la potencia electromagnética se le restan las pérdidas rotacionales (hierro y mecánicas) y las adicionales (a veces el 1 % de la nominal). Queda la potencia útil en el eje.`,
      String.raw`Las rotacionales no se calculan con fórmula: se miden en el ensayo en vacío, como $UI_{a0}-r_aI_{a0}^2-P_{esc}$, y se supone que no cambian con la carga.`,
      String.raw`Rendimiento: $\eta=P_{util}/P_1$.`,
    ],
    source: "Manuscrito de finales, parcial 2 · dic. 2024 (problema)",
    see: SHUNT,
  },
];
