import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import {
  DeltaBankWaves,
  StarDeltaBankConnection,
} from "@/components/diagrams/DeltaBankDiagrams";

export const metadata: Metadata = {
  title: "Banco estrella – triángulo en vacío",
  description:
    "Funcionamiento en vacío de un banco de tres monofásicos con primario en estrella sin neutro y secundario en triángulo, abierto y cerrado: tensiones, corrientes y flujo.",
};

export default function Page() {
  return (
    <NotePage
      title="Banco estrella – triángulo en vacío"
      intro="Por qué el triángulo secundario importa aunque no tenga carga: tensiones, corrientes y flujo con el triángulo abierto y cerrado."
    >
      <NoteSection title="1 · La corriente de magnetización no es senoidal">
        <P>{String.raw`Para una tensión senoidal el flujo también lo es, pero la curva de magnetización del hierro satura, así que la corriente que crea ese flujo no es senoidal. Es una onda simétrica de media onda que, además de la fundamental, tiene armónicas impares, y la más importante es la tercera. Con un modelo cúbico $i=i_0(\varphi+\kappa\varphi^3)$ y $\varphi=\sin\theta$:`}</P>
        <Eq
          tex="i=i_0\left[\left(1+\tfrac{3\kappa}{4}\right)\sin\theta-\tfrac{\kappa}{4}\sin3\theta\right]"
          n="1"
        />
        <P>{String.raw`En un banco de tres unidades con flujos desfasados $120^\circ$, las terceras armónicas de las tres corrientes están a $3\cdot120^\circ=360^\circ$: son iguales y están en fase. Son corrientes homopolares y solo pueden circular si el circuito las deja volver, es decir, con un neutro o con un triángulo.`}</P>
      </NoteSection>

      <NoteSection title="2 · Triángulo cerrado">
        <P>{String.raw`El primario en estrella sin neutro no ofrece camino a la tercera armónica, pero el triángulo secundario cerrado sí. La tercera armónica de las fem, que está en fase en las tres fases, hace circular una corriente de frecuencia triple por el triángulo. Por la ley de los amperevueltas, esa corriente aporta justo la tercera armónica que necesita la magnetización.`}</P>
        <Callout title="Resultado">
          <P>{String.raw`El flujo es senoidal, las tensiones de fase son senoidales y el triángulo hace de arrollamiento terciario. Por el triángulo circula una corriente de tercera armónica de amplitud $i_0\kappa/4$ (referida al primario), que se mide con un amperímetro dentro del triángulo y es nula en las líneas.`}</P>
        </Callout>
        <StarDeltaBankConnection open={false} />
        <DeltaBankWaves kind="closed" />
      </NoteSection>

      <NoteSection title="3 · Triángulo abierto">
        <P>{String.raw`Si el triángulo se abre en un vértice, la tercera armónica de corriente no tiene dónde circular en ninguno de los dos lados. La corriente del primario queda obligada a ser senoidal. Entonces es el flujo el que se deforma, para que la curva de magnetización dé una corriente senoidal: se aplana en las crestas, lo que equivale a tener una tercera armónica de flujo.`}</P>
        <P>{String.raw`La fem inducida es la derivada del flujo, y la tercera armónica se multiplica por 3 al derivar. Aparece una tercera armónica de tensión en cada fase, que además de la fundamental se ve como picos en la onda:`}</P>
        <Eq
          tex="e=\frac{d\varphi}{d\theta}=e_1\cos\theta+e_3\cos3\theta+\dots\qquad e_3\approx\tfrac{3\kappa}{4}\,e_1\ \ (\kappa\ \text{chica})"
          n="2"
        />
        <P>{String.raw`Las terceras armónicas de las tres fases están en fase, así que:`}</P>
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>{String.raw`En las tensiones de línea se restan y se anulan: la tensión de línea es senoidal, solo fundamental.`}</P>
          </li>
          <li>
            <P>{String.raw`Las tensiones de fase a neutro (primario) están deformadas: el neutro del primario se desplaza respecto del centro del sistema a frecuencia triple.`}</P>
          </li>
          <li>
            <P>{String.raw`Las fundamentales de las tres fases suman cero, pero las terceras armónicas se suman: entre los bornes de la apertura del triángulo aparece $3\,E_3$.`}</P>
          </li>
        </ul>
        <Eq tex="U_{apertura}=3\,E_3" n="3" />
        <Callout title="Es una tensión que se mide">
          <P>{String.raw`Un voltímetro en la apertura del triángulo marca la suma de las terceras armónicas, que puede ser considerable, y por eso es peligroso cerrar el triángulo sin verificar. Con el triángulo cerrado el voltímetro marca cero y circula la corriente de tercera armónica.`}</P>
        </Callout>
        <StarDeltaBankConnection open />
        <DeltaBankWaves kind="open" />
        <TryIt href="/simuladores/banco-estrella-triangulo">
          Ver las ondas con el triángulo abierto y cerrado
        </TryIt>
      </NoteSection>

      <NoteSection title="4 · Resumen">
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>{String.raw`Triángulo cerrado: flujo y tensión de fase senoidales, corriente de magnetización con tercera armónica (que circula por el triángulo), tensión nula entre los extremos del triángulo.`}</P>
          </li>
          <li>
            <P>{String.raw`Triángulo abierto: corriente senoidal, flujo aplanado, tensión de fase con tercera armónica y tensión $3E_3$ en la apertura. Las tensiones de línea siguen siendo senoidales.`}</P>
          </li>
          <li>
            <P>{String.raw`Un banco de monofásicos en estrella–estrella sin neutro y sin terciario tiene el mismo problema que el triángulo abierto, por eso se le agrega un terciario en triángulo. En un núcleo de tres columnas el flujo homopolar no tiene camino de hierro y el efecto es otro.`}</P>
          </li>
        </ul>
      </NoteSection>
    </NotePage>
  );
}
