import type { Metadata } from "next";
import { Defense } from "@/components/Defense";
import { Rich } from "@/components/Tex";
import { Callout, NotePage, NoteSection, P, TryIt } from "@/components/Note";
import {
  DeltaBankWaves,
  StarDeltaBankConnection,
} from "@/components/diagrams/DeltaBankDiagrams";
import { GroupFigure } from "@/components/diagrams/GroupFigure";

export const metadata: Metadata = {
  title: "TP 3 · Ensayo de transformadores trifásicos",
  description:
    "Trabajo práctico 3 de Máquinas Eléctricas I: armónicas en vacío de un banco trifásico, cargas simétricas y asimétricas, cifra horaria, qué calcular en el informe y preguntas de la defensa.",
};

const HARMONICS: Array<[string, string, string, string]> = [
  [
    "Y con neutro – Y (banco, neutro conectado)",
    "1.ª, 3.ª, 5.ª, 7.ª, 9.ª…",
    "Por el neutro: 3.ª, 9.ª, 15.ª…",
    "Senoidales",
  ],
  [
    "Y sin neutro – Y (banco)",
    "1.ª, 5.ª, 7.ª, 11.ª…",
    "No hay camino para la 3.ª",
    "Fase: 1.ª, 3.ª, 9.ª… (el neutro oscila a 3f). Línea: sin deformar",
  ],
  [
    "Y sin neutro – Δ cerrado",
    "1.ª, 5.ª, 7.ª, 11.ª…",
    "En el triángulo circula la 3.ª, 9.ª, 15.ª…",
    "Senoidales",
  ],
  [
    "Y sin neutro – Δ abierto",
    "1.ª, 5.ª, 7.ª, 11.ª…",
    "Entre los extremos del triángulo: 3.ª, 9.ª, 15.ª…",
    "Fase: 1.ª, 3.ª, 9.ª…",
  ],
];

export default function Page() {
  return (
    <NotePage
      back={{ href: "/labs", label: "Labs" }}
      title="TP 3 · Ensayo de transformadores trifásicos"
      intro="Se observan las ondas de un banco trifásico en vacío con distintas conexiones, se carga un transformador trifásico en forma simétrica y asimétrica, y se comprueba la cifra horaria de un banco. Acá está qué se hace, qué pasa en cada caso y por qué, y las preguntas de la defensa."
    >
      <NoteSection title="1 · Qué se hace en el laboratorio">
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <P>{String.raw`Un banco de tres transformadores monofásicos en vacío y a plena tensión, conectado en Yy y en Yd, con el neutro del primario conectado a la fuente y desconectado. Se miden y registran las tensiones de fase y las corrientes de vacío de las tres fases y del neutro, y se analiza su composición armónica. En Yd se mide la tensión entre los extremos del triángulo abierto antes de cerrarlo.`}</P>
          </li>
          <li>
            <P>{String.raw`Un transformador trifásico de tres columnas, conectado en Yy, Yd e Yz, con carga óhmica trifásica simétrica (en una conexión) y con carga monofásica (fase–neutro en estrella, entre dos fases en triángulo), siempre con el neutro primario cerrado y abierto. Se miden tensiones y corrientes de fase, de línea y de neutro.`}</P>
          </li>
          <li>
            <P>{String.raw`El banco en Yy e Yd con las tensiones que permiten verificar el grupo de conexión, y cargado con una carga monofásica óhmica en Yy, con y sin neutro primario.`}</P>
          </li>
        </ul>
      </NoteSection>

      <NoteSection title="2 · Banco en vacío: armónicas">
        <P>{String.raw`La tensión impone un flujo senoidal, pero la corriente que lo produce tiene tercera armónica por la saturación. Las armónicas múltiplos de tres de las tres fases están en fase entre sí (son de secuencia cero): no se cancelan en la suma, y solo pueden circular si hay un camino de retorno, que es el neutro o un triángulo. Si ese camino no existe, el flujo se queda sin tercera armónica de corriente y aparece en el flujo, y de ahí en las tensiones de fase.`}</P>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th>Conexión</th>
                <th>Corriente de línea (primaria)</th>
                <th>Camino de la 3.ª armónica</th>
                <th>Tensiones</th>
              </tr>
            </thead>
            <tbody>
              {HARMONICS.map(([conn, line, path, volt]) => (
                <tr key={conn} className="align-top">
                  <td>{conn}</td>
                  <td>{line}</td>
                  <td>{path}</td>
                  <td>{volt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="Qué recordar">
          <ul className="ml-5 list-disc space-y-1">
            <li>
              <P>{String.raw`Si no hay camino para la 3.ª armónica de corriente, la tensión de fase tiene 3.ª armónica. Si lo hay (neutro o triángulo), las tensiones son senoidales y la 3.ª circula como corriente.`}</P>
            </li>
            <li>
              <P>{String.raw`Las tensiones de línea no tienen armónicas múltiplos de tres aunque las de fase sí, porque la línea es la diferencia de dos fases y esas armónicas están en fase y se restan a cero.`}</P>
            </li>
            <li>
              <P>{String.raw`En un transformador de tres columnas no hay camino para el flujo de 3.ª armónica, porque la suma de los flujos de las tres columnas es nula: la tensión sale senoidal. Por eso el efecto se ve en el banco de tres monofásicos y no en un trifásico de columnas.`}</P>
            </li>
          </ul>
        </Callout>
        <StarDeltaBankConnection open={false} />
        <DeltaBankWaves kind="closed" />
        <StarDeltaBankConnection open />
        <DeltaBankWaves kind="open" />
        <TryIt href="/simulators/banco-estrella-triangulo">
          Simulador del banco Y–Δ en vacío
        </TryIt>
        <TryIt href="/notes/transformador-trifasico/banco-estrella-triangulo">
          Apunte del banco estrella–triángulo
        </TryIt>
      </NoteSection>

      <NoteSection title="3 · Transformador de tres columnas con carga monofásica">
        <P>{String.raw`Con una corriente $I$ en una carga monofásica del secundario y $a=N_1/N_2$ la relación de espiras por fase, cada columna cumple $N_1 I_1=\pm N_2 I_2$ mientras no haya flujo homopolar. Lo que cambia entre casos es si el primario puede conducir la parte homopolar (la que suma $I$ en las tres fases) o no:`}</P>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th>Primario – secundario y carga</th>
                <th>Corrientes primarias</th>
              </tr>
            </thead>
            <tbody>
              <tr className="align-top">
                <td>
                  <Rich text="Y sin neutro – Y con neutro, fase $u$–neutro" />
                </td>
                <td>{`(2/3, −1/3, −1/3)·I/a`}</td>
              </tr>
              <tr className="align-top">
                <td>
                  <Rich text="Y con neutro – Y con neutro, fase $u$–neutro" />
                </td>
                <td>{`(1, 0, 0)·I/a, y por el neutro I/a`}</td>
              </tr>
              <tr className="align-top">
                <td>
                  <Rich text="Y sin neutro – Y con neutro, entre fases $u$ y $v$" />
                </td>
                <td>{`(1, −1, 0)·I/a`}</td>
              </tr>
              <tr className="align-top">
                <td>
                  <Rich text="Y sin neutro – Δ, entre fases $u$ y $v$" />
                </td>
                <td>{`(2/3, −1/3, −1/3)·I/a, con 2/3 en la fase del bobinado cargado`}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <P>{String.raw`En el primer caso la corriente homopolar del secundario ($I/3$ por fase) no tiene reflejo en un primario sin neutro: queda como flujo homopolar por fuera del núcleo y la tensión de la fase cargada cae (en un banco de monofásicos no hay equilibrio posible sin neutro, y las tensiones de fase se desplazan). Con neutro primario conectado, el neutro conduce esa componente y el primario responde con la corriente $I/a$ solo en la fase cargada.`}</P>
        <P>{String.raw`En el caso Δ en el secundario, la corriente $I$ de la carga entre dos líneas se divide en el triángulo: $2I/3$ por el bobinado entre las dos líneas y $I/3$ por los otros dos en serie. Esa distribución se reproduce en el primario. La conexión Yz reparte la corriente de la carga monofásica en dos columnas con sentidos opuestos, no produce fmm homopolar y mantiene equilibradas las tensiones aun sin neutro primario.`}</P>
        <TryIt href="/simulators/trafo-trifasico">
          Simulador del transformador trifásico
        </TryIt>
        <TryIt href="/notes/transformador-trifasico/grupos-de-conexion">
          Apunte de grupos de conexión y cargas desequilibradas
        </TryIt>
      </NoteSection>

      <NoteSection title="4 · Grupos de conexión y cifra horaria">
        <P>{String.raw`Para determinar el grupo de un banco se unen un borne de AT y el correspondiente de BT (por ejemplo $U$ con $u$), se alimenta con un sistema trifásico reducido y se miden las tensiones entre cada borne de AT y cada borne de BT. Con esas distancias se dibuja el triángulo de BT apoyado sobre el de AT, con $u$ coincidente con $U$, y el ángulo del triángulo de BT respecto del de AT es la cifra horaria (30° por hora).`}</P>
        <P>{String.raw`Una permutación cíclica de los bornes de un lado cambia la cifra horaria en múltiplos de 4: por ejemplo, un Dy1 pasa a Dy5 o Dy9 con solo rotar los nombres de las líneas, sin tocar las conexiones internas. Cambiar de 1 a 3, en cambio, exige modificar las conexiones.`}</P>
        <GroupFigure name="Yy0" />
        <GroupFigure name="Yd11" />
      </NoteSection>

      <NoteSection title="5 · Preguntas de la defensa">
        <Defense
          items={[
            {
              question:
                "Banco de tres monofásicos en vacío, primario en estrella sin neutro y secundario en triángulo abierto. ¿Hay neutro «rotante» (vivo) en el primario?",
              answer: "Sí.",
              why: String.raw`Sin camino para la 3.ª armónica de corriente, las tensiones de fase del primario llevan 3.ª armónica y el punto neutro oscila respecto del neutro de la fuente a tres veces la frecuencia.`,
            },
            {
              question:
                "Banco en Y con neutro – Y con neutro en vacío: ¿qué armónicas tiene la corriente del neutro primario?",
              answer: "3.ª, 9.ª, 15.ª… (los múltiplos impares de tres).",
              why: "Las armónicas múltiplos de tres de las tres corrientes de vacío están en fase y suman tres veces su valor en el neutro. La 1.ª, la 5.ª y la 7.ª se cancelan en la suma.",
            },
            {
              question:
                "Mismo banco, ahora sin el neutro primario: ¿qué armónicas tienen las tensiones de fase del primario?",
              answer:
                "1.ª, 3.ª, 9.ª… (la fundamental y las múltiplos de tres).",
              why: "La corriente ya no puede llevar 3.ª armónica, así que la que falta aparece en el flujo y, derivada, en la tensión.",
            },
            {
              question:
                "Mismo banco sin neutro primario: ¿qué armónicas tienen las corrientes de línea?",
              answer: "1.ª, 5.ª, 7.ª, 11.ª… (sin múltiplos de tres).",
              why: "Las de secuencia cero no tienen por dónde circular, y quedan las demás impares.",
            },
            {
              question:
                "Banco en Y con neutro – Y con neutro en vacío: si se desconecta el neutro primario, ¿se deforman por 3.ª armónica las tensiones de línea del secundario? (verdadero o falso)",
              answer: "Falso.",
              why: String.raw`Se deforman las de fase, pero la tensión de línea es la diferencia de dos de fase, y la 3.ª armónica es igual en las tres, así que se cancela.`,
            },
            {
              question:
                "Banco en Y sin neutro – Δ en vacío: ¿qué armónicas tiene la corriente de línea del primario?",
              answer: "1.ª, 5.ª, 7.ª, 11.ª…",
              why: "La 3.ª armónica circula por dentro del triángulo y no sale a la línea. Como además el primario no tiene neutro, la corriente de línea no tiene múltiplos de tres.",
            },
            {
              question:
                "Banco en Y sin neutro – Δ abierto en vacío: ¿qué armónicas hay en la tensión entre los extremos del triángulo?",
              answer: "3.ª, 9.ª, 15.ª… solamente.",
              why: String.raw`Con el triángulo abierto, la tensión entre los extremos es la suma de las tres tensiones de fase del secundario. La fundamental suma cero y las múltiplos de tres suman tres veces su valor.`,
            },
            {
              question:
                "Banco en Y con neutro – Δ abierto: ¿qué armónicas tiene la corriente del neutro primario?",
              answer: "3.ª, 9.ª, 15.ª…",
              why: "El neutro primario está conectado, así que es el camino de retorno de las corrientes de secuencia cero. El triángulo abierto no cambia eso.",
            },
            {
              question:
                "Transformador de tres columnas, primario Y sin neutro y secundario Y con neutro, con una carga entre la fase u y el neutro de corriente I. ¿Qué corrientes circulan por el primario?",
              answer: String.raw`$(\tfrac23,\,-\tfrac13,\,-\tfrac13)\,I/a$.`,
              why: "El primario sin neutro no puede conducir corriente homopolar, así que solo refleja la parte de secuencia directa e inversa de la corriente de la carga, que es dos tercios en la fase cargada y un tercio con signo contrario en las otras. Siempre suman cero.",
            },
            {
              question:
                "Mismo transformador pero con neutro primario conectado: ¿qué corrientes primarias hay?",
              answer: String.raw`$I/a$ solamente en la fase cargada, y $I/a$ por el neutro.`,
              why: "Con neutro, el primario puede conducir la corriente homopolar y reproduce la corriente de la carga en la columna donde está.",
            },
            {
              question:
                "Primario en Y sin neutro y secundario en Δ, con una carga monofásica entre dos líneas del secundario y corriente I. ¿Qué corrientes circulan por las líneas del primario?",
              answer: String.raw`Dos tercios de $I/a$ en una fase y un tercio de $I/a$, con signo contrario, en las otras dos.`,
              why: String.raw`En el triángulo, la corriente de la carga se reparte en $2I/3$ por el bobinado entre las líneas cargadas y $I/3$ por los otros dos en serie. El primario en Y refleja esa distribución, y la mayor corriente queda en la fase de ese bobinado.`,
            },
            {
              question:
                "Banco con primario Y sin neutro y secundario Y con neutro, con una carga resistiva entre la fase u y el neutro. ¿Qué pasa con las tensiones secundarias?",
              answer:
                "Las tensiones de línea no cambian; la tensión de la fase cargada baja y las de las otras dos suben.",
              why: String.raw`Las líneas del primario están conectadas a la fuente, por lo que las tensiones de línea están impuestas. Sin neutro primario, el neutro se desplaza hacia la fase cargada: esa tensión de fase cae y las otras dos crecen.`,
            },
            {
              question:
                "¿Se puede pasar un transformador Dy1 a Dy5 sin modificar las conexiones internas?",
              answer: "Sí.",
              why: "Rotando cíclicamente los nombres de las líneas de un lado, la cifra horaria cambia de a 4: de 1 a 5 o a 9.",
            },
            {
              question:
                "Se unen U y u en un banco alimentado con 3×100 V y se miden las tensiones entre los demás bornes. ¿Cómo se obtiene la cifra horaria?",
              answer:
                "Dibujando el triángulo de BT sobre el de AT a partir de las distancias medidas y midiendo el ángulo entre ellos.",
              why: String.raw`Se construye el triángulo de AT con lados de 100 V, se ubica $u$ en $U$ y se encuentran $v$ y $w$ con las distancias medidas a cada borne de AT. El ángulo del triángulo de BT respecto del de AT, dividido 30°, es la cifra horaria.`,
            },
          ]}
        />
      </NoteSection>
    </NotePage>
  );
}
