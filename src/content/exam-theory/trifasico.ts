import type { DefenseQuestion } from "@/components/Defense";

const GROUPS = {
  href: "/notes/transformador-trifasico/grupos-de-conexion",
  label: "Apunte de grupos de conexión y cargas desequilibradas",
};
const BANK = {
  href: "/notes/transformador-trifasico/banco-estrella-triangulo",
  label: "Apunte del banco estrella–triángulo",
};
const PARAMS = {
  href: "/notes/transformador-trifasico/parametros-del-circuito-equivalente",
  label: "Apunte de parámetros del circuito equivalente",
};

/** Theory points asked in exams: three-phase transformers. */
export const TRIFASICO: DefenseQuestion[] = [
  {
    question:
      "Banco de tres monofásicos en Yy en vacío: describir y justificar las ondas de tensión, flujo y corriente con el neutro primario conectado y desconectado.",
    answer: String.raw`Con neutro, el flujo y las tensiones son senoidales y la corriente de vacío es picuda; la 3.ª armónica circula por el neutro. Sin neutro, la corriente de línea no tiene 3.ª armónica y entonces el flujo y las tensiones de fase sí la tienen. Las tensiones de línea no se deforman.`,
    why: String.raw`La corriente de vacío tiene 1.ª, 3.ª, 5.ª… Las 3.ªs de las tres fases (y las múltiplos de tres) están en fase, o sea que son de secuencia cero. Con neutro conectado suman $3I_3$ por el neutro y las demás armónicas se cancelan allí: $I_N=3I_3+3I_9+\dots$ Las corrientes de línea son picudas y el flujo es senoidal. Sin neutro, $I_N=0$ obliga a que $I_3=0$ en cada fase: la corriente queda sin 3.ª armónica (1.ª, 5.ª, 7.ª…), por lo que el flujo, que sí la necesita, aparece con 3.ª armónica y las tensiones de fase quedan deformadas y picudas, pues $e=N\,d\Phi/dt$ multiplica por tres a esa armónica. El fasorial es una terna simétrica cuyo punto neutro oscila a $3f$ respecto del neutro de la fuente. En las tensiones de línea, que son diferencias de dos fases, la 3.ª armónica se cancela. En un transformador de tres columnas esto no ocurre, porque no hay camino para el flujo homopolar.`,
    source: "Final · mar. 2021, manuscrito de finales",
    see: BANK,
  },
  {
    question:
      "Banco trifásico en Y sin neutro y Δ en el secundario, en vacío: analizar corrientes, tensiones y flujo con el triángulo cerrado y con el triángulo abierto.",
    answer: String.raw`Cerrado: la 3.ª armónica circula como corriente por el triángulo, y el flujo y las tensiones son senoidales; las corrientes de línea tienen 1.ª, 5.ª, 7.ª… Abierto: sin camino para la 3.ª, el flujo y las tensiones de fase la tienen, y entre los extremos del triángulo aparece una tensión de 3.ª, 9.ª… armónica.`,
    why: String.raw`Con el triángulo cerrado, las fems de 3.ª armónica de las tres fases están en fase y hacen circular una corriente de circulación de frecuencia $3f$ por dentro del triángulo, que aporta la magnetización de 3.ª que el primario no puede dar. Así el flujo queda senoidal. Con el triángulo abierto esa corriente no existe: el flujo tiene 3.ª armónica y las tensiones de fase de ambos lados quedan deformadas, con el neutro primario oscilante. En los extremos abiertos la suma de las tres fems da el fundamental cancelado y las múltiplos de tres sumadas: $3E_3$, con $E_3$ la 3.ª armónica de cada fase, y puede ser una tensión importante. Las tensiones de línea no se deforman.`,
    source: "Parcial 2 · dic. 2025, final · dic. 2024",
    see: BANK,
  },
  {
    question:
      "Transformador con carga asimétrica fase–neutro en Yy sin neutro primario: plantear las ecuaciones, indicar las corrientes resultantes y las amperevueltas por columna.",
    answer: String.raw`Con $I$ en la fase $u$ del secundario, el primario lleva $\left(\tfrac23,-\tfrac13,-\tfrac13\right)I/a$. Las amperevueltas netas por columna son iguales, $-N_2I/3$ en cada una, y forman un flujo homopolar que desequilibra las tensiones.`,
    why: String.raw`En cada columna, $N_1I_{1k}-N_2I_{2k}$ es la fmm neta que magnetiza. Sin neutro, $I_{1u}+I_{1v}+I_{1w}=0$, y la corriente secundaria $(I,0,0)$ tiene una componente homopolar $I/3$ que el primario no puede reflejar. Si no hay fmm homopolar neta, el primario solo toma las componentes de secuencia directa e inversa: $(\tfrac23,-\tfrac13,-\tfrac13)\,I/a$. Entonces $N_1I_{1u}-N_2I=-N_2I/3$ en $u$ y $N_1I_{1v}=-N_2I/3$ en $v$ y en $w$: las tres columnas tienen la misma fmm, que suma $-N_2I$ y es homopolar. Esa fmm necesita un flujo que se cierre por fuera del núcleo (aire y cuba), y es alto en un transformador de tres columnas. En un banco de monofásicos, cada núcleo tiene su hierro y el flujo es grande: el neutro del secundario se desplaza, la tensión de la fase cargada cae y las otras dos suben. Con neutro primario, el primario reproduce la corriente y no hay desplazamiento.`,
    source: "Parcial 2 (sin fecha), temas A y B",
    see: GROUPS,
  },
  {
    question:
      "Transformador Dy5 con una carga asimétrica entre las fases $u$ y $w$ del secundario: dibujar las conexiones con justificación, hallar las corrientes en bobinados y líneas, e indicar la fmm por columna.",
    answer: String.raw`El secundario en estrella lleva $I_u=-I_w=I_L$ e $I_v=0$. El primario en triángulo tiene corrientes de bobinado de $I_L/(\sqrt3\,a_L)$ en dos columnas con sentido opuesto y cero en la tercera, y las líneas llevan $2I_L/(\sqrt3\,a_L)$ en una y $I_L/(\sqrt3\,a_L)$ en cada una de las otras dos.`,
    why: String.raw`Con $a_L=U_{1L}/U_{2L}$ la relación entre tensiones de línea, la relación de espiras es $N_1/N_2=\sqrt3\,a_L$ y por columna $N_1I_1=N_2I_2$. La corriente de cada bobinado primario es entonces la del secundario dividida por $\sqrt3\,a_L$: en $u$ y en $w$, y cero en $v$. Las corrientes de línea del triángulo son las diferencias de dos corrientes de bobinado: $(2,-1,-1)\cdot I_L/(\sqrt3\,a_L)$. La fmm de cada bobinado es $N_2I_L$ en las columnas $u$ y $w$ y se compensa con la del otro lado, y la neta es cero en las tres. El triángulo conduce la componente homopolar, por eso la carga asimétrica no desequilibra las tensiones. El índice horario 5 se justifica con el fasorial (ver el apunte de grupos).`,
    source: "Manuscrito de finales",
    see: GROUPS,
  },
  {
    question:
      "Parámetros del circuito equivalente de un transformador trifásico: dibujar los ensayos con sus instrumentos, indicar las condiciones de medición, deducir los parámetros en valores absolutos y relativos y dibujar el equivalente completo referido a AT.",
    answer: String.raw`Vacío: alimentado por BT a tensión nominal, AT abierto. Cortocircuito: alimentado por AT con tensión reducida que hace circular $I_n$, BT en cortocircuito. Por fase: $G_p=P_0/U_L^2$, $Y_0=\sqrt3\,I_0/U_L$, $B_m=\sqrt{Y_0^2-G_p^2}$, $Z_{cc}=\dfrac{U_{cc}/\sqrt3}{I_{cc}}$, $R_{cc}=\dfrac{P_{cc}}{3I_{cc}^2}$.`,
    why: String.raw`Se mide con tensión simétrica y senoidal a frecuencia nominal, con tres amperímetros y vatímetros (o dos vatímetros en conexión Aron). Los datos de vacío valen para la tensión nominal y los de cortocircuito para la corriente nominal. $P_{cc}$ se lleva a 75 °C. En valores relativos: $G_p=P_0/S_n$, $Y_0=I_0/I_n$, $u_{cc}=U_{cc}/U_n$, $u_{Rcc}=P_{cc}/S_n$ y $u_{Xcc}=\sqrt{u_{cc}^2-u_{Rcc}^2}$. El circuito equivalente por fase referido al primario tiene la rama paralelo $G_p\parallel jB_m$ y la impedancia serie $R_{cc}+jX_{cc}$, con la relación de transformación de fase.`,
    source: "Parcial 2 · dic. 2024, manuscrito de finales",
    see: PARAMS,
  },
  {
    question:
      "Dibujar las conexiones de un grupo (por ejemplo Yd7, Yd11 o Dy5) con el fasorial y demostrar el defasaje entre primario y secundario.",
    answer: String.raw`Se dibuja el fasorial de las tensiones de AT, se obtiene el de BT según la conexión y la polaridad de cada columna, y el índice horario es el ángulo en que BT atrasa a AT dividido por 30°.`,
    why: String.raw`En cada columna las tensiones de AT y de BT están en fase si los bobinados tienen la misma polaridad (o a 180° si están invertidos). En estrella, la tensión entre bornes de línea y neutro es la de un bobinado. En triángulo, la tensión de línea es la de un bobinado y la corriente de línea es la diferencia de dos. Se pegan los fasoriales en una misma figura con $U$ y $u$ coincidentes, y se lee el ángulo de $u$ respecto de $U$. Por ejemplo, Yd11 (BT adelanta 30°) y Yd1 (BT atrasa 30°) difieren por la orientación del triángulo, y Yd7 es Yd1 con los bobinados de BT invertidos (180° más). Si los bobinados no son iguales en polaridad, la hora cambia en 6.`,
    source: "Parciales 2 · 2023 a 2026 (primer ítem de varios problemas)",
    see: GROUPS,
  },
];
