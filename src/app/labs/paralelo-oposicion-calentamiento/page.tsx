import type { Metadata } from "next";
import { Defense } from "@/components/Defense";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { ParallelCircuitDiagram } from "@/components/diagrams/ParallelCircuit";
import { ParallelPhasors } from "@/components/diagrams/ParallelPhasors";
import { HeatingFigure } from "@/components/diagrams/CurveFigures";

export const metadata: Metadata = {
  title: "TP 2 · Paralelo, oposición y calentamiento",
  description:
    "Trabajo práctico 2 de Máquinas Eléctricas I: transformadores en paralelo, ensayo en oposición y ensayo de calentamiento, qué calcular en el informe y preguntas de la defensa.",
};

export default function Page() {
  return (
    <NotePage
      back={{ href: "/labs", label: "Labs" }}
      title="TP 2 · Paralelo, oposición y calentamiento"
      intro="Tres formas de estudiar un transformador bajo plena carga: dos unidades en paralelo, dos unidades enfrentadas que se ensayan a potencia nominal gastando solo las pérdidas, y la curva de calentamiento. Acá está qué se hace, qué hay que calcular en el informe y las preguntas de la defensa."
    >
      <NoteSection title="1 · Qué se hace en el laboratorio">
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>{String.raw`Paralelo de dos transformadores monofásicos en tres casos: gemelos; con distinta relación de transformación; y con distinta impedancia de cortocircuito en p.u. La carga es de factor de potencia unitario. Se mide la diferencia de tensiones secundarias, la corriente circulante en vacío y todas las tensiones y corrientes de ambos lados.`}</P>
          </li>
          <li>
            <P>{String.raw`Oposición: se mide el grupo en vacío (fuente de tensión nominal en el primario), en cortocircuito (fuente de tensión reducida que hace circular $I_n$) y con las dos fuentes a la vez. Con las dos fuentes se toma una lectura y otra invirtiendo la polaridad de la tensión del primario.`}</P>
          </li>
          <li>
            <P>{String.raw`Calentamiento: se miden las resistencias de los arrollamientos en frío, se aplica la carga nominal capacitiva, se lee la temperatura con un termómetro y antes de terminar se vuelven a medir las resistencias.`}</P>
          </li>
          <li>
            <P>{String.raw`Reactancia de dispersión: se miden las dimensiones del núcleo y de los arrollamientos de una fase y se toman $P_{cc}$, $U_{cc}$ e $I_{cc}$ de esa fase.`}</P>
          </li>
        </ul>
      </NoteSection>

      <NoteSection title="2 · Paralelo">
        <P>{String.raw`Las dos unidades comparten la misma tensión primaria y la misma tensión secundaria. Si las relaciones de transformación no son iguales, aparece una diferencia $\Delta U_{20}$ entre las tensiones secundarias en vacío, y en el lazo que forman circula una corriente aunque no haya carga:`}</P>
        <Eq tex="I_c=\frac{\Delta U_{20}}{Z_{cc\,A}+Z_{cc\,B}}" n="1" />
        <P>{String.raw`Con carga, la corriente se reparte en forma inversamente proporcional a las impedancias de cortocircuito. En por unidad de cada máquina, con $c$ el factor de carga:`}</P>
        <Eq tex="c_A\,u_{cc\,A}=c_B\,u_{cc\,B}" n="2" />
        <P>{String.raw`Por eso la máquina de menor $u_{cc}$ llega primero a su corriente nominal y limita la carga total del conjunto. Solo si las dos tienen la misma $u_{cc}$ se cargan en proporción a sus potencias y ninguna se sobrecarga antes que la otra.`}</P>
        <ParallelCircuitDiagram />
        <P>{String.raw`Lo que el informe pide: el circuito equivalente con las dos fuentes y las polaridades, la corriente circulante calculada y comparada con la medida, el fasorial de tensiones y corrientes de cada ensayo, y las corrientes, potencias y factores de potencia de cada unidad calculados con el circuito aproximado y comparados con los medidos.`}</P>
        <ParallelPhasors kind="sameRatio" />
        <ParallelPhasors kind="differentRatio" />
        <TryIt href="/simulators/transformadores-en-paralelo">
          Probar el reparto con dos unidades
        </TryIt>
        <TryIt href="/notes/transformador-monofasico/transformadores-en-paralelo">
          Apunte de transformadores en paralelo
        </TryIt>
      </NoteSection>

      <NoteSection title="3 · Oposición">
        <P>{String.raw`Se conectan dos transformadores iguales con los primarios en paralelo y los secundarios en serie y en oposición, de modo que la suma de sus tensiones secundarias es cero. Entonces:`}</P>
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>{String.raw`Una fuente de tensión nominal alimenta los primarios. Como el lazo secundario no tiene tensión neta, no hay corriente de carga: la fuente solo entrega las pérdidas en el hierro, $2P_0$.`}</P>
          </li>
          <li>
            <P>{String.raw`Otra fuente, de tensión reducida, se intercala en el lazo secundario y hace circular la corriente nominal por los dos arrollamientos. Solo entrega las pérdidas en el cobre, $2P_{cc}$.`}</P>
          </li>
          <li>
            <P>{String.raw`Con las dos fuentes, cada transformador trabaja a tensión y corriente nominales. La potencia nominal circula en un lazo cerrado entre las dos unidades: en una va del primario al secundario y en la otra del secundario al primario, y las fuentes solo reponen las pérdidas. Invertir la polaridad del primario intercambia los roles, por eso se toma una segunda lectura.`}</P>
          </li>
        </ul>
        <Callout title="Para qué sirve">
          <P>{String.raw`Permite ensayar a plena tensión y plena corriente, o sea con el flujo y el calentamiento reales, consumiendo solo la potencia de las pérdidas. Es la forma de hacer el ensayo de calentamiento de transformadores grandes sin tener una carga de esa potencia.`}</P>
        </Callout>
        <P>{String.raw`En el informe: de la lectura en vacío se calculan corriente, potencia, factor de potencia y los parámetros $G_p$ y $B_m$ de cada unidad. De la lectura en cortocircuito, las pérdidas en el cobre, el factor de potencia y $Z_{cc}$ con sus componentes $R_{cc}$ y $X_{cc}$. Con las dos fuentes se repiten los cálculos y se comparan, comentando el estado eléctrico y magnético de cada transformador respecto de los dos ensayos anteriores.`}</P>
      </NoteSection>

      <NoteSection title="4 · Calentamiento">
        <P>{String.raw`La sobreelevación de temperatura sigue una exponencial con una temperatura final $\theta_f$ y una constante de tiempo $\tau$:`}</P>
        <Eq tex="\theta(t)=\theta_f\left(1-e^{-t/\tau}\right)" n="3" />
        <P>{String.raw`La sobreelevación final es proporcional a la potencia de las pérdidas: $\theta_f=P_{pérd}/(\text{coeficiente de disipación})$. La constante de tiempo es el cociente entre la capacidad térmica y ese coeficiente. En el informe se pide marcar $\theta_f$ y $\tau$ sobre la curva con el método gráfico de la norma IRAM 2018 y escribir la expresión de la característica térmica.`}</P>
        <P>{String.raw`La temperatura media de un arrollamiento se obtiene de la variación de su resistencia, con $\theta_1$ la temperatura inicial (la ambiente, en frío) y $R_1$, $R_2$ las resistencias en frío y en caliente:`}</P>
        <Eq tex="\theta_2=\frac{R_2}{R_1}\,(234{,}5+\theta_1)-234{,}5" n="4" />
        <P>{String.raw`Este valor se compara con el del termómetro, que mide en la superficie y da menos. La temperatura máxima bajo carga nominal es la sobreelevación final más la temperatura ambiente normalizada, y se compara con el límite de la clase de aislación para opinar si la potencia nominal está bien fijada.`}</P>
        <P>{String.raw`El régimen que pide el informe (1 h a plena carga, 30 min sin carga y 30 min con 50 % de sobrecarga) se resuelve por tramos con las mismas $\tau$: en cada tramo la temperatura final es $\theta_f\,(P_0+c^2P_{cc})/(P_0+P_{cc})$ y se parte de la temperatura con que terminó el tramo anterior. En la interrupción completa no hay pérdidas y la temperatura cae exponencialmente hacia la ambiente con la misma $\tau$ (si el transformador quedara conectado en vacío, la final sería la que producen las pérdidas en el hierro). Se usan $P_0$ y $P_{cc}$ del TP 1.`}</P>
        <HeatingFigure />
        <P>{String.raw`El ensayo con la carga nominal capacitiva es una forma de calentar el transformador; otra es ponerlo en cortocircuito a tensión reducida con una corriente algo mayor que $I_n$, tal que las pérdidas en el cobre igualen a las totales: $I=I_n\sqrt{(P_0+P_{cc})/P_{cc}}$.`}</P>
        <TryIt href="/simulators/calentamiento">
          Simulador de calentamiento
        </TryIt>
      </NoteSection>

      <NoteSection title="5 · Reactancia de dispersión">
        <P>{String.raw`Para arrollamientos concéntricos, con $N$ espiras del lado en que se refiere, $l_m$ el perímetro medio de las espiras, $h$ la altura del bobinado, $a$ la separación entre los dos bobinados y $b_1$, $b_2$ sus espesores radiales:`}</P>
        <Eq
          tex="X_{\sigma}=2\pi f\,\mu_0\,N^2\,\frac{l_m}{h}\left(a+\frac{b_1+b_2}{3}\right)"
          n="5"
        />
        <P>{String.raw`El informe pide comparar este valor calculado con las dimensiones con el $X_{cc}$ que sale del ensayo de cortocircuito. Suelen diferir un poco porque la fórmula ignora el flujo disperso en las cabezas del bobinado.`}</P>
      </NoteSection>

      <NoteSection title="6 · Preguntas de la defensa">
        <Defense
          items={[
            {
              question:
                "En el circuito del ensayo de oposición, ¿en qué sentido circula la potencia nominal entre los dos transformadores?",
              answer:
                "En uno va del primario al secundario y en el otro del secundario al primario. El sentido concreto de cada uno lo da la polaridad marcada en el esquema.",
              why: "La pregunta trae una figura. Como se trata de un lazo cerrado, nunca circula en el mismo sentido en las dos unidades: se descartan de entrada las opciones que dicen «del primario al secundario» o «del secundario al primario» para las dos. Entre las que quedan se decide mirando en el esquema cuál unidad tiene su corriente en fase con la tensión de su primario.",
            },
            {
              question:
                "Hay que atender una demanda de 1715 kVA con tres transformadores en paralelo de 315, 600 y 800 kVA y distintas tensiones de cortocircuito. ¿Cuál queda sobrecargado?",
              answer: "El de menor tensión de cortocircuito.",
              why: String.raw`La demanda es exactamente la suma de las potencias nominales (315+600+800=1715). Como la carga se reparte en proporción a $S_n/u_{cc}$, solo con $u_{cc}$ iguales se carga cada uno al 100 %. Si no son iguales, la unidad de menor $u_{cc}$ toma más de lo suyo y se sobrecarga. En la tabla de la pregunta se lee cuál tiene el menor valor.`,
            },
            {
              question:
                "¿Qué condición evita que alguna máquina de un grupo en paralelo se sobrecargue?",
              answer: "Que todas tengan la misma tensión de cortocircuito.",
              why: String.raw`Por la ecuación (2), $c_A u_{cc\,A}=c_B u_{cc\,B}$: con la misma $u_{cc}$ todas tienen el mismo factor de carga. Que tengan la misma potencia nominal no alcanza, y que la más grande tenga la menor $u_{cc}$ la hace llegar primero al límite.`,
            },
            {
              question:
                "¿Cómo se distribuye la carga entre dos transformadores en paralelo?",
              answer:
                "En forma inversamente proporcional a sus impedancias de cortocircuito.",
              why: "Las dos unidades tienen la misma tensión aplicada en sus impedancias serie, así que la corriente es mayor en la de menor impedancia. No depende de las tensiones secundarias ni de las relaciones de transformación (que deben ser iguales).",
            },
            {
              question:
                "¿Cuál es una condición para poner transformadores en paralelo?",
              answer: String.raw`Igualdad de relación de transformación (además del mismo grupo de conexión, y $u_{cc}$ iguales para repartir bien la carga).`,
              why: "Si las relaciones son distintas circula corriente entre los transformadores incluso en vacío. En cambio las pérdidas en vacío, la reactancia de magnetización y la potencia nominal pueden ser distintas.",
            },
            {
              question:
                "Se agrega una batería de ventiladores para subir un 20 % la potencia de un transformador. ¿Qué cambia?",
              answer:
                "La temperatura máxima se mantiene igual y la constante de tiempo disminuye.",
              why: String.raw`La ventilación aumenta el coeficiente de disipación. Como $\tau$ es la capacidad térmica dividida por ese coeficiente, $\tau$ baja. La potencia sube porque se disipan más pérdidas con la misma sobreelevación final: la ventilación se dimensiona justamente para que $\theta_f$ siga en el límite de la aislación.`,
            },
            {
              question:
                "El transformador está a plena carga con un ventilador que se apaga automáticamente al sacar la carga. ¿El enfriamiento tarda más, igual o menos que el calentamiento?",
              answer: "Más.",
              why: String.raw`Con el ventilador apagado baja el coeficiente de disipación, por lo que $\tau$ es mayor en el enfriamiento que en el calentamiento.`,
            },
            {
              question:
                "¿De qué depende la sobreelevación máxima de temperatura que alcanza el transformador?",
              answer: "De la potencia de las pérdidas.",
              why: String.raw`$\theta_f=P_{pérd}/(\text{coeficiente de disipación})$. Para la temperatura no importa si la carga es resistiva, inductiva o capacitiva, sino cuánta pérdida produce.`,
            },
            {
              question:
                "¿Qué pasa si se lo hace trabajar un tiempo con una carga mayor que la nominal?",
              answer:
                "Se reduce la vida útil de la aislación y, con ella, la del transformador.",
              why: "El calentamiento excesivo envejece el aislante. No se perfora de inmediato ni cambian los parámetros del circuito equivalente.",
            },
          ]}
        />
      </NoteSection>
    </NotePage>
  );
}
