import type { Metadata } from "next";
import {
  Callout,
  Eq,
  NoteSection,
  NotePage,
  P,
  TryIt,
} from "@/components/Note";
import { EquivalentCircuitDiagram } from "@/components/diagrams/EquivalentCircuit";

export const metadata: Metadata = {
  title: "Ensayos y circuito equivalente",
  description:
    "Valores relativos, ensayo de vacío, ensayo de cortocircuito y circuito equivalente aproximado del transformador monofásico.",
};

export default function Page() {
  return (
    <NotePage
      title="Ensayos y circuito equivalente"
      intro="Cómo pasar de los datos de placa y de dos ensayos al circuito equivalente aproximado, con la notación de la cátedra."
    >
      <NoteSection title="1 · Valores base y relativos">
        <P>{String.raw`Se eligen como bases la potencia y la tensión nominales. Las demás bases salen de ellas:`}</P>
        <Eq tex="I_n=\frac{S_n}{U_n}\qquad Z_b=\frac{U_n^2}{S_n}" />
        <P>{String.raw`Un valor relativo (pu) es el valor real dividido por su base. Con esto las impedancias dan lo mismo vistas desde el primario o desde el secundario, y los transformadores de distinta potencia se pueden comparar.`}</P>
        <Callout title="Cuidado con el lado">
          <P>{String.raw`$U_n$ e $I_n$ dependen del lado donde se midió. $S_n$ es la misma en ambos, y $Z_b$ cambia con el cuadrado de la relación de espiras.`}</P>
        </Callout>
      </NoteSection>

      <NoteSection title="2 · Ensayo de vacío">
        <P>{String.raw`Se alimenta un arrollamiento a tensión nominal con el otro abierto. Se miden $U_0$, $I_0$ y $P_0$. Como la corriente es chica, las pérdidas en el cobre son despreciables y $P_0$ son las pérdidas en el hierro.`}</P>
        <Eq tex="G_p=\frac{P_0}{S_n}\qquad i_0=\frac{I_0}{I_n}" n="1" />
        <Eq
          tex="B_m=\sqrt{i_0^{\,2}-G_p^{\,2}}\qquad \cos\varphi_0=\frac{G_p}{i_0}"
          n="2"
        />
        <P>{String.raw`Si el ensayo no se hizo a $U_n$, se lleva a nominal suponiendo $P\propto U^2$ e $I\propto U$. Esto vale lejos de la saturación.`}</P>
        <Eq
          tex="P_0'=P_0\left(\frac{U_n}{U_0}\right)^{2}\qquad I_0'=I_0\,\frac{U_n}{U_0}"
          n="3"
        />
        <P>{String.raw`En el circuito equivalente, con el secundario abierto la corriente del secundario es cero y solo circula $I_0$ por la rama de magnetización, que es lo que mide este ensayo:`}</P>
        <EquivalentCircuitDiagram output="open" />
      </NoteSection>

      <NoteSection title="3 · Ensayo de cortocircuito">
        <P>{String.raw`Se cortocircuita un arrollamiento y se alimenta el otro con tensión reducida hasta que circula $I_n$. Se miden $U_{cc}$, $I_{cc}$ y $P_{cc}$. Con tensión chica el hierro casi no pierde, entonces $P_{cc}$ son las pérdidas en el cobre.`}</P>
        <Eq
          tex="u_{cc}=\frac{U_{cc}}{U_n}\qquad u_{Rcc}=\frac{P_{cc}}{S_n}"
          n="4"
        />
        <Eq
          tex="u_{Xcc}=\sqrt{u_{cc}^{\,2}-u_{Rcc}^{\,2}}\qquad \varphi_{cc}=\arctan\frac{u_{Xcc}}{u_{Rcc}}"
          n="5"
        />
        <P>{String.raw`Si $I_{cc}\neq I_n$, se normaliza con $P_{cc}\propto I^2$ y $U_{cc}\propto I$.`}</P>
        <Eq
          tex="P_{cc}'=P_{cc}\left(\frac{I_n}{I_{cc}}\right)^{2}\qquad U_{cc}'=U_{cc}\,\frac{I_n}{I_{cc}}"
          n="6"
        />
        <P>{String.raw`Con el secundario en cortocircuito la tensión es casi nula y la corriente de magnetización es despreciable: queda solo la impedancia serie, que es lo que mide este ensayo:`}</P>
        <EquivalentCircuitDiagram output="short" />
      </NoteSection>

      <NoteSection title="4 · Circuito equivalente aproximado">
        <P>{String.raw`El circuito aproximado lleva la rama de magnetización en paralelo ($G_p$ y $B_m$) y la impedancia serie $r_e+jx_e$ referida al secundario. En valores relativos:`}</P>
        <Eq tex="r_e=u_{Rcc}\qquad x_e=u_{Xcc}" n="7" />
        <P>{String.raw`Para pasar a ohm se multiplica por la impedancia base del lado elegido:`}</P>
        <Eq
          tex="R_e=r_e\,Z_b\qquad X_e=x_e\,Z_b\qquad R_p=\frac{Z_b}{G_p}\qquad X_m=\frac{Z_b}{B_m}"
          n="8"
        />
        <P>{String.raw`El circuito completo se dibuja así: la rama de magnetización ($G_p$ en paralelo con $jB_m$) en los bornes de entrada, y a continuación la impedancia serie $r_e+jx_e$.`}</P>
        <EquivalentCircuitDiagram output="load" />
      </NoteSection>

      <NoteSection title="5 · Ejemplo: 500 kVA, 10000/1000 V">
        <P>{String.raw`Ensayo de vacío en el lado de 10000 V, con $I_0=2\,\mathrm{A}$ y $P_0=8013\,\mathrm{W}$. Ensayo de cortocircuito con $U_{cc}=800\,\mathrm{V}$, $I_{cc}=50\,\mathrm{A}$ y $P_{cc}=12520\,\mathrm{W}$.`}</P>
        <P>{String.raw`La corriente nominal en ese lado es $I_n=500000/10000=50\,\mathrm{A}$, así que el cortocircuito ya está a corriente nominal.`}</P>
        <Eq tex="G_p=\frac{8013}{500000}=0{,}01603\qquad i_0=\frac{2}{50}=0{,}04\qquad B_m=0{,}03665" />
        <Eq tex="u_{cc}=\frac{800}{10000}=0{,}08\qquad u_{Rcc}=\frac{12520}{500000}=0{,}02504\qquad u_{Xcc}=0{,}07598" />
        <P>{String.raw`Es decir $u_{cc}=8\,\%$, $r_e=2{,}504\,\%$ y $x_e=7{,}598\,\%$. Los mismos valores salen en el simulador con el preset «500 kVA».`}</P>
        <TryIt href="/simuladores/transformador-monofasico">
          Probarlo en el simulador
        </TryIt>
      </NoteSection>
    </NotePage>
  );
}
