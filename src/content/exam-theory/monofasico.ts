import type { DefenseQuestion } from "@/components/Defense";

const TESTS = {
  href: "/notes/transformador-monofasico/ensayos-y-circuito-equivalente",
  label: "Apunte de ensayos y circuito equivalente",
};
const REGULATION = {
  href: "/notes/transformador-monofasico/regulacion-y-fasorial",
  label: "Apunte de regulación y fasorial",
};
const LOSSES = {
  href: "/notes/transformador-monofasico/temperatura-e-inversos",
  label: "Apunte de temperatura y problemas inversos",
};

/** Theory points asked in exams: single-phase transformer. */
export const MONOFASICO: DefenseQuestion[] = [
  {
    question:
      "Dibujar la forma típica de la corriente de vacío de un transformador real a partir de la curva de magnetización con histéresis. ¿Qué componentes tiene, de qué depende su forma y qué armónicas contiene?",
    answer: String.raw`Es una corriente picuda y no senoidal, con la fundamental y armónicas impares (3.ª, 5.ª…), dominada por la 3.ª. Se descompone en $I_p$, en fase con la fem, e $I_m$, atrasada 90°.`,
    why: [
      String.raw`Con tensión senoidal la fem es senoidal y, por lo tanto, el flujo también ($e=N\,d\Phi/dt$).`,
      `La corriente que produce ese flujo sale de la curva flujo–corriente: se toma el flujo senoidal punto a punto y se lee la corriente de cada punto.`,
      `Como la curva se aplana al saturar, la corriente crece mucho más que el flujo cerca del pico y queda picuda.`,
      String.raw`El ciclo de histéresis hace que la corriente adelante al flujo. Esa diferencia es la componente de pérdidas $I_p$.`,
      `Por la simetría de media onda solo hay armónicas impares.`,
      `Cuanto más saturado trabaja el núcleo (más tensión), más picuda es la corriente y más pesa la 3.ª armónica.`,
      `La tensión del secundario no se deforma, porque la induce el flujo, que es senoidal.`,
    ],
    source: "Manuscrito de finales",
    see: TESTS,
  },
  {
    question:
      "Dibujar el circuito equivalente aproximado referido al secundario, indicando cada componente y cómo se obtiene, y el fasorial con una carga capacitiva pura.",
    answer: String.raw`Una impedancia serie $r_{e2}+j\,x_{e2}$ con $r_{e2}=r_2+r_1/a^2$ y $x_{e2}=x_2+x_1/a^2$, y una rama paralelo $G_p\parallel jB_m$ puesta del lado de la fuente. Con carga capacitiva pura, $\underline{U}_{20}$ queda menor que $\underline{U}_2$.`,
    why: [
      String.raw`$r_e$ y $x_e$ salen del ensayo de cortocircuito: $r_e=P_{cc}/I^2$ y $z_e=U_{cc}/I$.`,
      String.raw`$G_p$ y $B_m$ salen del ensayo de vacío: $G_p=P_0/U^2$ y $B_m=\sqrt{Y_0^2-G_p^2}$. Todo se refiere al secundario con la relación $a$.`,
      String.raw`Fasorial: $\underline{U}_2$ es la referencia e $\underline{I}_2$ está adelantada 90°.`,
      String.raw`Entonces $r_e\underline{I}_2$ queda en la dirección de $\underline{I}_2$ y $j\,x_e\underline{I}_2$ apunta en sentido opuesto a $\underline{U}_2$.`,
      String.raw`$\underline{U}_{20}=\underline{U}_2+r_e\underline{I}_2+j\,x_e\underline{I}_2$ da un módulo menor que $U_2$.`,
      `La tensión sube al cargar: la regulación es negativa. Es el efecto Ferranti.`,
    ],
    source: "Final · dic. 2024",
    see: TESTS,
  },
  {
    question:
      "Regulación de tensión: dar la definición, deducir la expresión a partir del fasorial con carga R-L y decir qué valores puede tomar según el tipo de carga.",
    answer: String.raw`$\Delta=(U_{20}-U_2)/U_{2n}$. En valores relativos, con $c=I_2/I_{2n}$: $\Delta\approx c\,(u_{Rcc}\cos\varphi\pm u_{Xcc}\sin\varphi)$, con el signo $+$ para carga inductiva y $-$ para capacitiva.`,
    why: [
      String.raw`Del fasorial: $\underline{U}_{20}=\underline{U}_2+(r_e+j\,x_e)\underline{I}_2$.`,
      String.raw`Con $U_2=1$ y $\underline{I}_2=c\,(\cos\varphi-j\sin\varphi)$ (R-L): $u_{20}=\sqrt{[1+c(r_e\cos\varphi+x_e\sin\varphi)]^2+[c(x_e\cos\varphi-r_e\sin\varphi)]^2}$.`,
      String.raw`La regulación exacta es $\Delta=u_{20}-1$. El segundo término de la raíz es chico y se desprecia en la fórmula aproximada.`,
      String.raw`Carga resistiva: $\Delta\approx c\,r_e$.`,
      String.raw`Carga inductiva: $\Delta$ es positiva y llega a su máximo, $\Delta\approx c\,z_e$, cuando $\varphi=\varphi_{cc}$ ($\tan\varphi=x_e/r_e$).`,
      String.raw`Carga capacitiva: $\Delta$ baja, se anula en $\tan\varphi=-r_e/x_e$ y es negativa más allá: la tensión sube al cargar.`,
    ],
    source: "Final · jul. 2024 y dic. 2025",
    see: REGULATION,
  },
  {
    question:
      "Pérdidas en un transformador: describir las que hay en carga, a qué se deben y sus expresiones, y deducir las pérdidas de cortocircuito a 75 °C a partir del ensayo y de las resistencias medidas a temperatura ambiente.",
    answer: String.raw`Hierro $P_0$ (histéresis y corrientes parásitas, casi constante), cobre $P_{cu}=c^2P_{cc}$ y adicionales. $P_{cc}(75)=P_j(t)\,\dfrac{234{,}5+75}{234{,}5+t}+P_{ad}(t)\,\dfrac{234{,}5+t}{234{,}5+75}$.`,
    why: [
      `Hierro: depende de la tensión y la frecuencia, no de la carga.`,
      String.raw`Cobre: $r_1I_1^2+r_2I_2^2$, crece con el cuadrado de la corriente.`,
      `Adicionales: corrientes parásitas en los conductores y flujo disperso en la cuba. También crecen con $I^2$.`,
      String.raw`Del ensayo se obtiene $P_{cc}(t)$. De las resistencias en continua, $P_j(t)=R_{1}I_1^2+R_{2}I_2^2$. Entonces $P_{ad}(t)=P_{cc}(t)-P_j(t)$.`,
      String.raw`Las Joule suben con la temperatura (proporcionales a $234{,}5+\theta$) y las adicionales bajan (proporcionales a $1/\rho$).`,
      `Por eso cada parte se corrige con su propio factor y después se suman.`,
    ],
    source: "Final · ago. 2024",
    see: LOSSES,
  },
  {
    question:
      "Deducir la expresión que lleva una resistencia medida a la temperatura $t$ a la temperatura normalizada de 75 °C.",
    answer: String.raw`$R_{75}=R_t\,\dfrac{234{,}5+75}{234{,}5+t}$ para el cobre ($225$ en lugar de $234{,}5$ para el aluminio).`,
    why: [
      String.raw`La resistividad crece linealmente con la temperatura: $\rho(\theta)=\rho_0(1+\alpha_0\theta)=\rho_0\alpha_0\,(1/\alpha_0+\theta)$.`,
      String.raw`Con $1/\alpha_0=234{,}5\,^\circ\mathrm{C}$ para el cobre, la resistencia es proporcional a $234{,}5+\theta$.`,
      `El cociente entre dos temperaturas da la fórmula.`,
      `Ese 234,5 °C es la temperatura a la que se extrapolaría la resistencia a cero.`,
    ],
    source: "Parcial 1 recup. · dic. 2025",
    see: LOSSES,
  },
  {
    question:
      "Un transformador diseñado para 50 Hz se conecta a una red de la misma tensión pero de 60 Hz. ¿Cómo cambian su funcionamiento y sus parámetros?",
    answer: String.raw`Baja la inducción (en proporción 5/6), la corriente de vacío disminuye, las pérdidas en el hierro bajan algo y las reactancias de dispersión suben 20 %.`,
    why: [
      String.raw`De $U=4{,}44\,f\,N\,\Phi_m$, con $U$ constante, $\Phi_m\propto1/f$. El núcleo trabaja menos saturado.`,
      String.raw`$I_m$ baja mucho (más que $B$) y $X_m=U/I_m$ sube.`,
      String.raw`Pérdidas por corrientes parásitas, $\propto(fB)^2$: no cambian. Pérdidas por histéresis, $\propto f\,B^2\propto1/f$: bajan.`,
      String.raw`Las reactancias de dispersión $x=2\pi fL$ suben un 20 % y las resistencias no cambian.`,
      `Crece $u_{Xcc}$, aumenta la regulación con cargas inductivas y baja la corriente de cortocircuito.`,
      `Al revés, uno de 60 Hz conectado en 50 Hz se satura, y por eso no se debe hacer.`,
    ],
    source: "Parcial 1 recup. · dic. 2024",
    see: TESTS,
  },
];
