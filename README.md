# Superliga

Juego de futbol por divisiones desarrollado con React y Vite. Incluye temporada regular, liguilla, copas, ascensos, descensos y un modo carrera profundo.

## Modo carrera

- Plantillas 2026-27 de 22 jugadores reales para los 40 clubes de Premier y America (corte del 1 de agosto de 2026).
- Los 20 clubes personalizados del Ascenso conservan plantillas generadas.
- Archivo de 200 leyendas desbloqueables con reputacion y puntos de legado, limitado a dos iconos activos.
- Posicion, edad, media jugable, potencial, valor, salario y contrato para cada futbolista.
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

Las medias y los valores son estimaciones propias de balance para SUPERLIGA; no representan calificaciones oficiales. Las plantillas estan aisladas en `src/playerData.js` para facilitar futuras actualizaciones del mercado.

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
