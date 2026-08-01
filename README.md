# Superliga

Juego de futbol por divisiones desarrollado con React y Vite. Incluye temporada regular, liguilla, copas, ascensos, descensos y un modo carrera profundo.

## Modo carrera

- Plantillas de 22 jugadores con posicion, edad, media, potencial, valor, salario y contrato.
- Eleccion manual del XI titular con reemplazos automaticos por lesion y limites por formacion.
- Estado fisico, moral, forma, lesiones y estadisticas individuales por temporada.
- Formaciones, mentalidad, presion y planes de entrenamiento con impacto directo en rendimiento y desgaste.
- Mercado de fichajes, agentes libres, ventas, renovaciones y control de masa salarial.
- Cantera con prospectos que evolucionan y pueden ascender al primer equipo.
- Contabilidad de taquilla, derechos de television, primas, nomina y transferencias.
- Instalaciones mejorables: entrenamiento, cantera, ojeadores y estadio.
- Objetivos de directiva, confianza, reputacion del DT y ofertas de otros clubes.
- Desarrollo, envejecimiento, fin de contratos, retiros y juveniles entre temporadas.
- Expediente del DT con resultados, efectividad, palmares, premios e historial de temporadas.
- Copias de seguridad de cada perfil mediante exportacion e importacion JSON.

## Ejecutar localmente

Requiere Node.js 18 o posterior.

```bash
npm install
npm run dev
```

## Compilar

```bash
npm run build
```

El resultado de produccion se genera en `dist/`.

## Probar reglas de carrera

```bash
npm test
```
