import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { ExternalCharacteristicsFigure } from "@/components/diagrams/CurveFigures";

export const metadata: Metadata = {
  title: "Características externas y reacción de armadura",
  description:
    "Curva de tensión contra corriente de carga del generador de continua con excitación independiente, derivación y compuesta, y efecto de la reacción de armadura.",
};

export default function Page() {
  return (
    <NotePage
      title="Características externas y reacción de armadura"
      intro="Cómo cae la tensión de un generador de continua con la carga según cómo esté excitado, y por qué el campo serie y la reacción de armadura cambian la curva."
    >
      <NoteSection title="1 · Reacción de armadura">
        <P>{String.raw`La corriente de armadura crea un campo propio, perpendicular al de los polos. Deforma el flujo: lo refuerza en un lado del polo y lo debilita en el otro. Con el hierro saturado el refuerzo es menor que el debilitamiento, y el flujo útil baja con la carga. Eso es una fuerza magnetomotriz desmagnetizante que crece con $I_a$, y se modela como:`}</P>
        <Eq tex="F=N_f\,I_f\pm N_s\,I_s-k_{AR}\,I_a" n="1" />
        <P>{String.raw`con $+$ si el campo serie ayuda (acumulativo) y $-$ si se opone (diferencial). La fem se lee en la curva de vacío con esa excitación efectiva: $E=E_{vacío}(F)\cdot n/n_0$.`}</P>
      </NoteSection>

      <NoteSection title="2 · Las tres excitaciones">
        <P>{String.raw`En todas la tensión en bornes es la fem menos las caídas:`}</P>
        <Eq tex="U=E-I_a\,r_a-\Delta U_b\ (-\,I_s\,r_s)" n="2" />
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>{String.raw`Independiente: $I_f$ no cambia, y la tensión cae por $r_a$ y por la reacción de armadura. Es la que menos cae.`}</P>
          </li>
          <li>
            <P>{String.raw`Derivación: $I_f=U/r_f$ depende de la tensión. Al bajar $U$ baja la excitación y la fem, y $U$ baja más: cae más que la independiente. Si la carga sigue aumentando, la tensión colapsa y la corriente llega a un máximo y después disminuye hacia el cortocircuito (la curva se dobla hacia atrás).`}</P>
          </li>
          <li>
            <P>{String.raw`Compuesta: agrega un campo serie recorrido por la corriente. Acumulativo, refuerza el flujo con la carga y compensa la caída; diferencial, lo debilita y la tensión cae muy rápido.`}</P>
          </li>
        </ul>
        <ExternalCharacteristicsFigure />
      </NoteSection>

      <NoteSection title="3 · Grado de compoundaje">
        <P>{String.raw`Según las vueltas del serie, el generador acumulativo puede quedar:`}</P>
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>{String.raw`Hipocompuesto: la tensión a plena carga queda por debajo de la de vacío, pero cae menos que en derivación.`}</P>
          </li>
          <li>
            <P>{String.raw`Normal: la tensión a plena carga es igual a la de vacío.`}</P>
          </li>
          <li>
            <P>{String.raw`Hipercompuesto: la tensión a plena carga es mayor que en vacío, para compensar la caída de la línea.`}</P>
          </li>
        </ul>
        <Callout title="Diferencial">
          <P>{String.raw`En el compuesto diferencial la tensión cae tan rápido con la carga que la corriente queda casi limitada. Se usa en generadores de soldadura, donde se necesita corriente casi constante.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="4 · Conexión larga y corta">
        <P>{String.raw`Largo o corto sólo cambia dónde se conecta el campo derivación. En la larga el serie lleva $I_a$ y el derivación ve $U$. En la corta el serie lleva la corriente de carga $I$ y el derivación ve $U+I\,r_s$. Las dos curvas son casi iguales: la diferencia es la pequeña caída en el serie.`}</P>
        <TryIt href="/simuladores/caracteristicas-externas">
          Comparar las cuatro curvas en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
