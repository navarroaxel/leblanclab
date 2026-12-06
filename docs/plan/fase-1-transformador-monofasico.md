# Fase 1 — Transformador monofásico y valores relativos

Simulador: `/simuladores/transformador-monofasico` (`src/lib/transformer.ts`).
El apunte 03 de Lemozy (transformador real / circuito equivalente) no está: usar las slides de Wulf `01-valores-nominales-y-relativos` y `03-ensayos-en-transformadores`.

## Teoría (orden de estudio)

1. Transformador ideal → `teoria/apuntes-lemozy/02`
2. Circuito equivalente aproximado (Gp, Bm, re, xe) → slides Wulf 01 / apunte 07
3. Valores nominales y relativos (pu) → apunte 04
4. Ensayos de vacío y cortocircuito, corrección a In → apunte 07 + IRAM 2106
5. Rendimiento, ηmáx, ecuación (15) → apunte 05
6. Regulación, ecuaciones (9) y (14), máximo en φ2 = φcc → apunte 06
7. Corrección de resistencia y de Pcc a 75 °C → apunte 07 (ecs. 12, 38–42), panel 5 del simulador. Calentamiento → IRAM 2018 (aún sin simulador)

## Problemas de examen que ya cubre el simulador

| Examen                                                | Qué pide                                            | Cómo resolverlo en el simulador                              |
| ----------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------ |
| Parcial 1 recup. 2024-12-17 tema B / Final 2024-08-01 | ucc, uRcc, uXcc de 1500 kVA con ensayo a 460 A      | preset «1500 kVA»                                            |
| Parcial 1 recup. 2025-12-23 tema B                    | Regulación a cos φ 0,8 desde ηmáx = 97 % en c = 3/4 | panel 4 «ηmáx conocido» (preset por defecto: Δ = 7,72 %)     |
| Final 2025-02-20                                      | P0 y Pcu desde dos rendimientos (100 kVA)           | panel 4 «Dos rendimientos» (preset por defecto: 2 kW y 4 kW) |
| Problema suelto «0,5 MVA»                             | ucc, uRcc, uXcc, Pcc, P0, Gp, Bm                    | preset «500 kVA»                                             |
| Parcial 1 recup. 2025-12-23 tema A                    | Corriente magnetizante en núcleo con entrehierro    | **no cubierto** (reactor, fase posterior)                    |

## Teóricos de examen que salen de este tema

- Circuito equivalente aproximado y diagrama fasorial con carga capacitiva (Final 2024-12-19)
- Regulación: definición y deducción (Final 2025-12-17)
- Corrección de la resistencia a 75 °C (Parcial 1 recup. 2025-12-23 tema B) → panel 5, «Resistencia»
- Pérdidas de potencia en transformadores y Pcc referidas a 75 °C (Final 2024-08-01) → panel 5, «Pérdidas»

## Pendiente

- Reactor con entrehierro (parcial 2025-12-23 tema A) y calentamiento (IRAM 2018): sin simulador ni apunte.

## Hecho: apuntes (`/apuntes`)

- Ensayos y circuito equivalente
- Rendimiento y pérdidas
- Regulación y diagrama fasorial
- Temperatura y problemas inversos
