import type { DefenseQuestion } from "@/components/Defense";

const NOTE = {
  href: "/notes/transformador-monofasico/transformadores-en-paralelo",
  label: "Apunte de transformadores en paralelo",
};

/** Theory points asked in exams: parallel transformers. */
export const PARALELO: DefenseQuestion[] = [
  {
    question:
      "Dibujar el circuito equivalente y el diagrama fasorial de dos transformadores en paralelo con la misma potencia nominal, la misma relación de transformación e impedancias de igual módulo pero con distinto $x/r$ ($x_A/r_A>x_B/r_B$), con carga R-C. Justificar cada vector.",
    answer: String.raw`Las dos corrientes tienen el mismo módulo pero distinto ángulo: $\underline{I}_A$ queda más atrasada que $\underline{I}_2$ e $\underline{I}_B$ más adelantada, y su suma geométrica es menor que la aritmética.`,
    why: [
      String.raw`Los dos transformadores tienen la misma tensión en vacío ($a_A=a_B$) y la misma tensión de salida, así que $\underline{Z}_A\underline{I}_A=\underline{Z}_B\underline{I}_B$.`,
      String.raw`Con $|Z_A|=|Z_B|$ resulta $|I_A|=|I_B|$.`,
      String.raw`El cociente $\underline{I}_A/\underline{I}_B=\underline{Z}_B/\underline{Z}_A$ tiene ángulo $\varphi_B-\varphi_A<0$: A, con más reactancia relativa, atrasa respecto de B.`,
      String.raw`Se dibuja: $\underline{U}_2$ de referencia; $\underline{I}_2$ adelantada $\varphi$ (carga R-C); se descompone en $\underline{I}_A$ e $\underline{I}_B$ cerrando el paralelogramo.`,
      String.raw`A $\underline{U}_2$ se le suman, en cada rama, $r\underline{I}$ (en fase con la corriente) y $j\,x\underline{I}$ (a 90° adelante). Los triángulos de caídas van sin escala.`,
      String.raw`Los dos caminos terminan en el mismo punto, $\underline{U}_1/a$.`,
      `Como las corrientes no están en fase, el conjunto entrega menos que la suma de las placas.`,
    ],
    source: "Parcial 1 recup. · dic. 2024 y dic. 2025",
    see: NOTE,
  },
  {
    question:
      "Dibujar el circuito equivalente y el fasorial de dos transformadores en paralelo con igual potencia, impedancias iguales en módulo y en $x/r$, pero con distinta relación de transformación ($a_A<a_B$), con carga R-L. Justificar cada vector.",
    answer: String.raw`La diferencia de tensiones en vacío hace circular una corriente $\underline{I}_c=(\underline{U}_{20A}-\underline{U}_{20B})/(\underline{Z}_A+\underline{Z}_B)$, y las corrientes de carga son $\underline{I}_A=\underline{I}_2/2+\underline{I}_c$ e $\underline{I}_B=\underline{I}_2/2-\underline{I}_c$.`,
    why: [
      String.raw`Con $a_A<a_B$ resulta $U_{20A}>U_{20B}$: la tensión en vacío es distinta en las dos unidades.`,
      String.raw`La corriente circulante existe aunque no haya carga y atrasa respecto de la diferencia un ángulo $\varphi_{cc}$, porque la impedancia es mayormente inductiva.`,
      String.raw`Con $\underline{Z}_A=\underline{Z}_B$, la carga se reparte por mitades, $\underline{I}_2/2$ cada una, y la circulante se suma a una y se resta a la otra.`,
      String.raw`Con carga R-L, $\underline{I}_c$ forma con $\underline{I}_2$ menos de 90°, así que la unidad A, de mayor tensión en vacío, se carga más.`,
      `Con carga R-C ese ángulo puede superar los 90° y entonces es B la más cargada.`,
      `En el diagrama, las dos corrientes parten de $\\underline{I}_2/2$ y se apartan $\\pm\\underline{I}_c$.`,
      `El efecto es grande: con 4 % de diferencia en la relación, la circulante puede ser cercana al 40 % de la nominal.`,
    ],
    source: "Parcial 1 recup. · dic. 2025",
    see: NOTE,
  },
  {
    question:
      "Dibujar el circuito equivalente y el fasorial de dos transformadores en paralelo de igual potencia, con $a_A<a_B$, $Z_{cc\\,A}>Z_{cc\\,B}$ y la misma relación $x/r$, con carga resistiva. Justificar cada fasor.",
    answer: String.raw`Circula una corriente $\underline{I}_c$ aun en vacío; con carga, $\underline{I}_A=\dfrac{\underline{Z}_B}{\underline{Z}_A+\underline{Z}_B}\underline{I}_2+\underline{I}_c$ e $\underline{I}_B=\dfrac{\underline{Z}_A}{\underline{Z}_A+\underline{Z}_B}\underline{I}_2-\underline{I}_c$. El transformador B, de menor impedancia, llega primero a su corriente nominal.`,
    why: [
      String.raw`Con $a_A<a_B$, la diferencia de tensiones en vacío es $\underline{U}_{20}=\underline{U}_1/a_A-\underline{U}_1/a_B$.`,
      String.raw`La corriente circulante es $\underline{I}_c=\underline{U}_{20}/(\underline{Z}_A+\underline{Z}_B)$, y forma un ángulo $\varphi_{cc}$ de retraso con $\underline{U}_{20}$.`,
      String.raw`Como la relación $x/r$ es igual en las dos ramas, las impedancias tienen el mismo ángulo y las corrientes de reparto $\underline{I}_A^*$ e $\underline{I}_B^*$ están en fase entre sí y con $\underline{I}_2$: $\underline{I}_2=\underline{I}_A^*+\underline{I}_B^*$.`,
      `La circulante se suma a una de las corrientes de reparto y se resta a la otra.`,
      String.raw`Como $Z_B<Z_A$, B toma más corriente de la carga.`,
    ],
    source: "Manuscrito de finales",
    see: NOTE,
  },
];
