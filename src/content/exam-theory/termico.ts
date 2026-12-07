import type { DefenseQuestion } from "@/components/Defense";

const TRANSIENTS = {
  href: "/notes/transformador-monofasico/transitorios",
  label: "Apunte de transitorios",
};
const HEATING = {
  href: "/notes/transformador-monofasico/calentamiento",
  label: "Apunte de calentamiento",
};

/** Theory points asked in exams: heating and transients. */
export const TERMICO: DefenseQuestion[] = [
  {
    question:
      "Transitorio de cortocircuito de un transformador: dibujar el circuito equivalente, plantear la ecuación diferencial y resolverla, graficar la corriente transitoria y permanente y analizar la condición más favorable y la más desfavorable.",
    answer: String.raw`$i(t)=\dfrac{\sqrt2\,U}{Z_{cc}}\left[\sin(\omega t+\alpha-\varphi)-\sin(\alpha-\varphi)\,e^{-t/\tau}\right]$, con $\tau=L_{cc}/R_{cc}$ y $\varphi=\arctan(X_{cc}/R_{cc})$.`,
    why: [
      String.raw`Circuito: una $R_{cc}$ en serie con una $L_{cc}$ (la rama de magnetización se desprecia, es muy grande), alimentado con $u=\sqrt2\,U\sin(\omega t+\alpha)$.`,
      String.raw`Ecuación: $L_{cc}\,di/dt+R_{cc}\,i=u$.`,
      String.raw`Solución: una parte permanente senoidal más una transitoria que decae con $\tau$ y compensa que la corriente inicial es nula.`,
      String.raw`Peor condición: $\alpha-\varphi=\pm90^\circ$. Se cierra en el instante en que la corriente permanente valdría $\pm I_m$ y la transitoria tiene que cancelarla (con $X\gg R$ equivale a cerrar con la tensión en cero).`,
      String.raw`El primer pico, medio ciclo después, es $\sqrt2\,I_{cc}\,(1+e^{-\pi R_{cc}/X_{cc}})$, hasta casi $2\sqrt2\,I_{cc}$.`,
      String.raw`Mejor condición: $\alpha=\varphi$. No hay componente transitoria y la corriente entra directo en régimen.`,
      `Esos picos determinan los esfuerzos electrodinámicos sobre los bobinados.`,
    ],
    source: "Parcial 2 · dic. 2024 y dic. 2025",
    see: TRANSIENTS,
  },
  {
    question:
      "Analizar la conexión de un transformador en vacío: circuito equivalente, ecuación diferencial y su solución, constante de tiempo, efecto del flujo remanente, gráfico de la corriente y condición más desfavorable.",
    answer: String.raw`El flujo evoluciona como $\Phi(t)=-\Phi_m\cos(\omega t+\alpha)+\Phi_m\cos\alpha+\Phi_r$ (sin amortiguar), así que el máximo es $2\Phi_m+\Phi_r$ y la corriente de conexión puede ser muchas veces la nominal.`,
    why: [
      String.raw`En vacío la tensión se equilibra con la caída resistiva y la variación de flujo: $u=R\,i+N\,d\Phi/dt$.`,
      String.raw`Si se desprecia $R$, el flujo es el de régimen más una constante que lo hace coincidir con $\Phi_r$ en $t=0$.`,
      String.raw`Peor condición: cerrar con la tensión en cero ($\alpha=0$) y con el remanente del mismo signo que el pico. El flujo llega a $2\Phi_m+\Phi_r$.`,
      `El hierro se satura y la corriente magnetizante, que normalmente es chica, se dispara en picos muy angostos.`,
      `Mejor condición: cerrar con la tensión en su máximo y sin remanente, así el flujo arranca en régimen.`,
      String.raw`La resistencia amortigua el transitorio con $\tau=L/R$, que en la práctica va de decenas de ciclos a varios segundos.`,
      `En el gráfico, la corriente tiene picos de un solo sentido que van decayendo, con mucha 2.ª armónica (de ahí la protección que bloquea por ella).`,
    ],
    source: "Parcial 2 recup. · dic. 2023",
    see: TRANSIENTS,
  },
  {
    question:
      "¿Qué parámetros definen la sobreelevación máxima de temperatura $\\theta_{max}$ y la constante de tiempo $\\tau$ de un transformador? Describir cada constante y cómo se determinan en el ensayo.",
    answer: String.raw`$\theta(t)=\theta_{max}\,(1-e^{-t/\tau})$, con $\theta_{max}=P_{pérd}/k$ y $\tau=C/k$: $k$ es el coeficiente de disipación (W/°C) y $C$ la capacidad calorífica.`,
    why: [
      String.raw`Balance térmico: $P_{pérd}\,dt=C\,d\theta+k\,\theta\,dt$. Lo que se genera se acumula y se disipa.`,
      `La solución es una exponencial.`,
      `La sobreelevación final depende solo de las pérdidas y de la disipación, no de la masa.`,
      `La constante de tiempo depende de la masa y de la disipación.`,
      String.raw`Ensayo: se mide $\theta(t)$ hasta que se estabilice. $\tau$ es el tiempo en que se alcanza el 63,2 % de $\theta_{max}$, o donde la tangente en el origen corta la asíntota.`,
      String.raw`Si el ensayo no llega al régimen, se toman tres puntos equidistantes $\theta_1,\theta_2,\theta_3$ y $\theta_{max}=(\theta_1\theta_3-\theta_2^2)/(\theta_1+\theta_3-2\theta_2)$.`,
      `En enfriamiento, $\\tau$ es mayor si se apaga la ventilación.`,
    ],
    source: "Parcial 1 recup. · dic. 2025",
    see: HEATING,
  },
];
