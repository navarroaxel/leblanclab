import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NotePage,
  NoteSection,
  P,
  TryIt,
} from "@/components/Note";
import { AutotransformerDiagram } from "@/components/diagrams/AutotransformerDiagram";

export const metadata: Metadata = {
  title: "Autotransformador reductor",
  description:
    "Circuito, fem, fmm, corrientes, tensiones y potencias del autotransformador reductor, y comparación con el transformador de dos bobinados.",
};

export default function Page() {
  return (
    <NotePage
      title="Autotransformador reductor"
      intro="Un solo bobinado con una derivación. Cómo se plantean las fem, las fmm, las corrientes, las tensiones y las potencias, y qué se gana y qué se pierde frente a dos bobinados."
    >
      <NoteSection title="1 · Circuito y variables">
        <P>{String.raw`Un único bobinado de $N_1$ espiras va del borne 1 al borne común 0. En la derivación, a $N_2$ espiras del común, se conecta el borne 2. La fuente $U_1$ se aplica entre 1 y 0 y la carga $U_2$ se toma entre 2 y 0. Como $N_2<N_1$ es un reductor, y la relación es:`}</P>
        <Eq tex="a=\frac{N_1}{N_2}=\frac{U_1}{U_2}>1" n="1" />
        <P>{String.raw`El bobinado queda dividido en dos partes. La parte serie, de $N_1-N_2$ espiras, está entre los bornes 1 y 2, y por ella pasa la corriente de entrada $I_1$. La parte común, de $N_2$ espiras, está entre 2 y 0, y por ella pasa la diferencia entre la corriente de salida y la de entrada, $I_c=I_2-I_1$. En el borne 2 la corriente $I_1$ que viene de la parte serie se suma a la $I_c$ de la común, y el total $I_2$ sale a la carga.`}</P>
        <AutotransformerDiagram />
      </NoteSection>

      <NoteSection title="2 · Fuerzas electromotrices y tensiones">
        <P>{String.raw`El mismo flujo atraviesa todas las espiras, así que la fem por espira $e$ es igual en todo el bobinado. Despreciando las caídas:`}</P>
        <Eq
          tex="E_1=N_1\,e\qquad E_2=N_2\,e\qquad E_{serie}=(N_1-N_2)\,e=E_1-E_2"
          n="2"
        />
        <P>{String.raw`La tensión sobre la parte serie es $U_1-U_2$ y la de la parte común es $U_2$. Si se quita la conexión entre el primario y el secundario, la parte serie y la común son los dos bobinados de un transformador de relación $(U_1-U_2):U_2$.`}</P>
      </NoteSection>

      <NoteSection title="3 · Fuerzas magnetomotrices y corrientes">
        <P>{String.raw`Despreciando la corriente de vacío, las fmm de las dos partes se equilibran sobre el mismo núcleo:`}</P>
        <Eq tex="(N_1-N_2)\,I_1=N_2\,I_c" n="3" />
        <P>{String.raw`Con $I_c=I_2-I_1$ esto da $N_1I_1=N_2I_2$, y de ahí las corrientes:`}</P>
        <Eq
          tex="I_1=\frac{I_2}{a}\qquad I_c=I_2-I_1=I_2\left(1-\frac{1}{a}\right)"
          n="4"
        />
        <P>{String.raw`La parte común lleva menos corriente que la carga, y la serie lleva la corriente de entrada. Si $a$ está cerca de 1, la corriente en la común es chica: casi toda pasa directamente de la fuente a la carga.`}</P>
      </NoteSection>

      <NoteSection title="4 · Potencias">
        <P>{String.raw`Sin pérdidas, la potencia aparente de entrada y de salida es la misma:`}</P>
        <Eq tex="S=U_1\,I_1=U_2\,I_2" n="5" />
        <P>{String.raw`Pero no toda se transforma por inducción. La parte serie toma una tensión $U_1-U_2$ con la corriente $I_1$, y la común una tensión $U_2$ con la corriente $I_c$, y las dos potencias son iguales:`}</P>
        <Eq
          tex="S_{ind}=(U_1-U_2)\,I_1=U_2\,I_c=S\left(1-\frac{1}{a}\right)"
          n="6"
        />
        <P>{String.raw`El resto pasa por conexión eléctrica directa, sin transformarse:`}</P>
        <Eq
          tex="S_{cond}=U_2\,I_1=\frac{S}{a}\qquad S_{ind}+S_{cond}=S"
          n="7"
        />
        <Callout title="Ventaja y límite">
          <P>{String.raw`Los bobinados solo deben soportar $S_{ind}$, la potencia propia o típica. Un autotransformador de potencia $S$ es tan chico como un transformador de dos bobinados de $S(1-1/a)$: con $a=2$, la mitad. La ventaja es grande si $a$ es cercano a 1, y desaparece cuando $a$ es grande.`}</P>
        </Callout>
        <P>{String.raw`En el trifásico en estrella se usan los mismos resultados por fase, con $S=\sqrt{3}\,U\,I$ y valores de línea.`}</P>
      </NoteSection>

      <NoteSection title="5 · Ventajas y desventajas">
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <P>{String.raw`Menos hierro y cobre, menores pérdidas y mayor rendimiento, porque los bobinados son de $S_{ind}$ pero la potencia entregada es $S$.`}</P>
          </li>
          <li>
            <P>{String.raw`Menor caída de tensión: $u_{cc}$ en pu de su potencia es $u_{cc}\,(1-1/a)$, con $u_{cc}$ el de los mismos bobinados conectados como transformador de dos bobinados. Resulta mejor regulación, pero también mayor corriente de cortocircuito, $1/u_{cc}$ veces la nominal.`}</P>
          </li>
          <li>
            <P>{String.raw`No hay aislamiento galvánico entre la entrada y la salida: una falla o una sobretensión del lado de alta pasa directamente al de baja. Si se interrumpe la parte común (un mal contacto o un borne suelto), la carga queda alimentada a través de la parte serie con una tensión cercana a la de entrada, mucho mayor que $U_2$.`}</P>
          </li>
        </ul>
      </NoteSection>

      <NoteSection title="6 · Ejemplo: 380/220 V, 10 kVA">
        <P>{String.raw`Ejemplo numérico propio, porque el enunciado solo pide las ecuaciones. Relación $a=380/220=1{,}727$ y corriente de salida $I_2=10000/220=45{,}45\,\mathrm{A}$.`}</P>
        <Eq tex="I_1=\frac{45{,}45}{1{,}727}=26{,}32\,\mathrm{A}\qquad I_c=45{,}45-26{,}32=19{,}14\,\mathrm{A}" />
        <P>{String.raw`La parte serie soporta $380-220=160\,\mathrm{V}$ con $26{,}32\,\mathrm{A}$, y la común $220\,\mathrm{V}$ con $19{,}14\,\mathrm{A}$. Las dos manejan la misma potencia:`}</P>
        <Eq tex="S_{ind}=160\cdot26{,}32=220\cdot19{,}14=4{,}21\,\mathrm{kVA}\qquad S_{cond}=220\cdot26{,}32=5{,}79\,\mathrm{kVA}" />
        <P>{String.raw`O sea que de los 10 kVA solo el 42 % pasa por inducción, y bastaría un transformador de 4,2 kVA.`}</P>
        <TryIt href="/simuladores/autotransformador">
          Probar otras relaciones en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
