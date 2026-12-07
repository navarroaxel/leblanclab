import type { DefenseQuestion } from "@/components/Defense";

/** Theory points asked in exams: special connections and autotransformer. */
export const ESPECIALES: DefenseQuestion[] = [
  {
    question:
      "Hay que alimentar una carga trifásica equilibrada en triángulo de 300 kVA, cos φ = 1, con dos transformadores monofásicos. ¿Cómo se conectan? ¿De qué potencia debe ser cada uno? ¿Qué carga máxima se podrá alimentar en el futuro al agregar un tercero?",
    answer: String.raw`En V–V (triángulo abierto). Cada transformador debe ser de al menos $300/\sqrt3=173{,}2$ kVA (de 200 kVA normalizado). Con un tercero, cerrando el triángulo, la carga máxima es $3\cdot200=600$ kVA.`,
    why: [
      String.raw`Con dos bobinados $uv$ y $vw$, la tensión entre $w$ y $u$ sigue siendo la suma fasorial de las otras dos: el sistema trifásico se mantiene.`,
      String.raw`Cada bobinado lleva la corriente de línea, $I_L=I_F$. En un triángulo cerrado, en cambio, $I_F=I_L/\sqrt3$.`,
      String.raw`Entonces $S_V=\sqrt3\,U_FI_F$ y $S_\Delta=3\,U_FI_F$.`,
      `La V entrega el 58 % de lo que entregan tres unidades en triángulo, y el 86,6 % de la potencia instalada de las dos.`,
      String.raw`Para 300 kVA hacen falta $300/\sqrt3=173{,}2$ kVA por unidad.`,
      `Con el tercero de 200 kVA queda un triángulo de $3\\cdot200=600$ kVA, frente a los 346 kVA que da la V con las dos unidades de 200 kVA (1,73 veces más).`,
    ],
    source: "Final · mar. 2021",
    see: { href: "/notes/conexion-v-v", label: "Apunte de la conexión V–V" },
  },
  {
    question:
      "Autotransformador reductor: dibujar el circuito con sus parámetros y variables y analizar las ecuaciones de fems, fmms, corrientes, tensiones y potencias.",
    answer: String.raw`Con $a=N_1/N_2>1$: $I_1=I_2/a$, $I_c=I_2-I_1=I_2(1-1/a)$ por la parte común, $S=U_1I_1=U_2I_2$, con $S_{ind}=(1-1/a)\,S$ por inducción y $S_{cond}=S/a$ por conexión directa.`,
    why: [
      String.raw`El bobinado tiene $N_1$ espiras con una toma en $N_2$. La parte serie, de $N_1-N_2$ espiras, lleva $I_1$. La común, de $N_2$ espiras, lleva $I_2-I_1$.`,
      String.raw`Fems, proporcionales a las espiras: $E_s/E_c=(N_1-N_2)/N_2=a-1$, con $U_1=E_s+E_c$ y $U_2=E_c$.`,
      String.raw`Fmm, despreciando la corriente de vacío: $(N_1-N_2)I_1=N_2(I_2-I_1)$, o sea $N_1I_1=N_2I_2$.`,
      String.raw`Los bobinados solo soportan la potencia inducida, $(U_1-U_2)I_1=(1-1/a)S$. El resto pasa directo.`,
      String.raw`Por eso, a igual potencia, necesita menos cobre y hierro, tiene menos pérdidas y menor $u_{cc}$: $u_{cc,auto}=u_{cc}\,(1-1/a)$, con más corriente de cortocircuito.`,
      `No aísla la entrada de la salida.`,
    ],
    source: "Parcial 2 · dic. 2025",
    see: {
      href: "/notes/autotransformador",
      label: "Apunte del autotransformador",
    },
  },
  {
    question:
      "Autotransformador: determinar el circuito equivalente exacto referido al primario e indicar cómo se obtienen sus parámetros.",
    answer: String.raw`Se lo trata como un transformador de dos bobinados, el serie ($N_1-N_2$) y el común ($N_2$), de relación $a-1$ entre ellos, con las impedancias de cada bobinado y la rama de magnetización. Los parámetros salen de un ensayo de vacío y uno de cortocircuito hechos en el autotransformador.`,
    why: [
      String.raw`Vacío: se alimenta por el lado de entrada con la salida abierta. Da $G_p$ y $B_m$. La rama paralelo puede ir del lado de la fuente porque $I_0$ es chica.`,
      String.raw`Cortocircuito: se alimenta por la entrada con la salida cortocircuitada y corriente nominal. Da $R_{cc}$ y $X_{cc}$ del conjunto.`,
      String.raw`En por unidad, la $u_{cc}$ medida así es la del transformador de dos bobinados multiplicada por $(1-1/a)$.`,
      `Las impedancias de cada bobinado se refieren con la relación de espiras correspondiente.`,
    ],
    source: "Manuscrito de finales",
    see: {
      href: "/notes/autotransformador",
      label: "Apunte del autotransformador",
    },
  },
  {
    question:
      "Conexión Scott: hacer el diagrama de conexiones, indicar las características de los transformadores, analizar tensiones y corrientes y dibujar el fasorial para carga equilibrada.",
    answer: String.raw`El principal tiene el primario de $N_1$ espiras con toma central y el teaser de $\tfrac{\sqrt3}{2}N_1=0{,}866\,N_1$, con los dos secundarios iguales de $N_2$ espiras. Con carga bifásica equilibrada, las corrientes de línea son trifásicas equilibradas, de módulo $\tfrac{2}{\sqrt3}\,I_2/a$, con $a=N_1/N_2$.`,
    why: [
      String.raw`Conexiones: el principal va entre dos líneas (tensión $U_L$, con la toma central $M$ en la mitad). El teaser va entre $M$ y la tercera línea (tensión $\tfrac{\sqrt3}{2}U_L$).`,
      `Como la tensión por espira es igual, las tensiones secundarias tienen el mismo módulo y están a 90°.`,
      String.raw`Corrientes: la del teaser es $I_T=\tfrac{N_2}{0{,}866N_1}I_2=\tfrac{2}{\sqrt3}\tfrac{I_2}{a}$ y la del principal es $I_P=I_2/a$, a 90° una de la otra.`,
      String.raw`La corriente del teaser se reparte en mitades en la toma central: $\underline{I}_B=\underline{I}_P-\underline{I}_T/2$ y $\underline{I}_C=-\underline{I}_P-\underline{I}_T/2$.`,
      `Las tres corrientes de línea tienen el mismo módulo que $I_T$ y están a 120°.`,
      String.raw`Las potencias coinciden: $2U_2I_2=\sqrt3\,U_LI_L$.`,
      `Fasorial: en el secundario, dos tensiones iguales a 90°. En el primario, la terna simétrica.`,
    ],
    source: "Parcial 2 · dic. 2026, final · dic. 2025, manuscrito de finales",
    see: {
      href: "/notes/conexion-scott",
      label: "Apunte de la conexión Scott",
    },
  },
];
