# Fase 2 — Calentamiento, trafos en paralelo y reactor

El alcance sale de los exámenes de `docs/sources/discord/examenes` (parciales 1 y finales 2021–2025), no del plan inicial: ahí el trifásico casi no aparece y estos cuatro temas se repiten.

| Tema                                            | Dónde aparece                                                                                                   | Estado                                                            |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Calentamiento (θmax, τ1/τ2, régimen de carga)   | Final 2024-07-22, parcial 1 recup. 2024-12-17, teórico 2 del 2025-12-23, final resuelto sin fecha               | **Simulador `/simuladores/calentamiento`** + apunte               |
| Dos trafos en paralelo con fasorial             | Parciales 1 recup. 2024-12-17 tema A (ZA=ZB, XA/RA > XB/RB, aA=aB, R-C) y 2025-12-23 tema A (ZA=ZB, aA<aB, R-L) | **Simulador `/simuladores/transformadores-en-paralelo`** + apunte |
| Reactor con entrehierro (Im, Ip, I0, fem)       | Parcial 1 recup. 2025-12-23 tema A; slides Wulf `00a`/`00b`; apunte Lemozy 01                                   | **Simulador `/simuladores/reactor`** + apunte                     |
| Conexión V-V y trafos monofásicos en trifásico  | Final 2021-03-10 pregunta 2                                                                                     | **Simulador `/simuladores/conexion-v-v`** + apunte                |
| Reactancia de magnetización vs. tensión (vacío) | Parcial 1 recup. 2024-12-17 tema A, teórico 2                                                                   | Pendiente (apunte, curva de saturación)                           |

## Calentamiento (hecho)

Modelo de un cuerpo (`src/lib/thermal.ts`): θmax = P/(h·S), calentamiento θ = θmax − (θmax − θ0)·e^(−t/τ1), enfriamiento θ = θ0·e^(−t/τ2). Con carga c las pérdidas son P0 + c²·Pcun. Un régimen es una lista de tramos (duración, c o desconectado).

Validado con tres ejercicios (tests en `src/lib/thermal.test.ts`):

- Final resuelto sin fecha: Pcun/P0 = θplena/θvacío − 1 = 68/18 − 1 = 25/9 → P0 = 180 W, Pcun = 500 W.
- Final 2024-07-22: 200 kVA, η = 97 %, PFe = Pcun/2, h·S = 100 W/°C → θmax = 61,86 °C; máximo a las 3 h = 58,78 °C (83,8 °C con ambiente 25 °C).
- Parcial 2024-12-17: τ = 1 h, 39 °C a las 2 h → θmax = 45,10 °C; régimen 1 h / ½ h apagado / ½ h a 150 % → máximo 42,39 °C.

Supuestos a tener presentes: el parcial 2024-12-17 no da τ2, se supone igual a τ1; el ambiente tampoco está dado.

## Trafos en paralelo (hecho)

`src/lib/parallel.ts`: cada unidad es U20 = U1/a en serie con Z (en ohm al secundario, a partir de ucc y uRcc en pu sobre su propia base). El nodo común sale por Millman; con aA ≠ aB aparece la corriente circulante Ic = (U20A − U20B)/(ZA + ZB) aun en vacío. Los enunciados de este tema son teóricos, sin números: los tests verifican las propiedades del libro (reparto ∝ Sn, inversamente ∝ ucc, |IA| = |IB| con distinto x/r, A atrasa y B adelanta, Ic).

Cuidado al armar ejemplos con distinta relación: «ZA = ZB» es en ohm, y en pu cambia porque Zb ∝ U2n².

## Reactor con entrehierro (hecho)

`src/lib/reactor.ts`: fmm por Ampère (hierro + entrehierro en serie), Im = Imax/√2, E = 4,44·f·N·S·Bmax, Ip = PFe/E, Rp, Xm, L por reluctancia. Validado con el parcial 2025-12-23 tema A (datos reales): Im = 3,394 A, Ip = 0,339 A, I0 = 3,411 A, E = 1443 V; el entrehierro aporta el 86,2 % de la fmm. Hierro lineal y sin dispersión en el entrehierro (el enunciado manda despreciar la deformación de Im).

## Conexión V-V (hecho)

`src/lib/open-delta.ts`: cada devanado lleva la corriente de línea y la tensión de línea → Su = S/√3; las dos unidades trabajan a φ+30° y φ−30° (suman P = S·cosφ, Q = S·sinφ); aprovechamiento √3/2 = 86,6 %; carga máxima √3·min(SnA, SnB); con un tercero igual (triángulo) 3·Sn = √3 × la del V-V. Validado con el final 2021-03-10 (300 kVA, cosφ = 1, 0,4 kV): Su = 173,2 kVA, I = 433 A, 150 kW por unidad, 519,6 kVA con el tercero. No se modela la regulación ni las pérdidas del banco V-V.

## Pendiente de esta fase

1. Apunte de reactancia de magnetización vs. tensión (curva de saturación; teórico 2 del parcial 2024-12-17).
