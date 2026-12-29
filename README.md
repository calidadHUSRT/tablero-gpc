# Tablero de cumplimiento de Guías de Práctica Clínica

Versión web de `GUIAS2.pbix`, hecha con Vue 3 y Vite. Es un sitio estático: no necesita servidor ni base de datos.

## Publicar en GitHub Pages

1. Crea un repositorio vacío en GitHub, por ejemplo `tablero-gpc`.
2. En el repositorio, entra a **Settings > Pages** y en **Source** elige **GitHub Actions**.
3. Desde la carpeta del proyecto, cambiando `USUARIO` por la cuenta:

   ```bash
   git init -b main
   git add .
   git commit -m "Tablero de Guías de Práctica Clínica"
   git remote add origin https://github.com/USUARIO/tablero-gpc.git
   git push -u origin main
   ```

4. En la pestaña **Actions** se ve el avance. Al terminar, el tablero queda en `https://USUARIO.github.io/tablero-gpc/`.

GitHub compila el proyecto, así que para publicar no hace falta tener Node instalado. Cada `git push` a `main` vuelve a publicar.

Si el primer despliegue falla porque Pages no estaba activado, haz el paso 2 y en **Actions** pulsa **Re-run all jobs**.

> El sitio y los datos de `auditorias.json` son públicos. El Excel no se sube: `.gitignore` lo excluye porque tiene hojas internas.

## Actualizar los datos

Requiere [Node.js](https://nodejs.org) 22 o superior.

```bash
npm install          # solo la primera vez
npm run datos -- "C:\ruta\CONTROL TENDENCIAS GPC AUDITADAS DESDE 2016.xlsx"
npm run dev          # revisar en http://localhost:5173
git add . && git commit -m "Actualiza datos" && git push
```

El comando lee la hoja `Tabla1`, avisa si hay años, trimestres o porcentajes no válidos y reescribe `src/models/datos/auditorias.json`.

## Arquitectura

| Capa | Ubicación | Responsabilidad |
|---|---|---|
| Modelo | `src/models/` | Datos, reglas (`configuracion.js`) y cálculos (`AuditoriaModel.js`). No depende de Vue. |
| Controlador | `src/controllers/useTableroController.js` | Guarda los filtros, atiende las acciones y entrega los resultados del modelo. |
| Vista | `src/views/` | Componentes que solo muestran datos y emiten eventos. |

Flujo: la vista emite un evento, el controlador cambia el filtro, el modelo recalcula y la vista se actualiza.

## Reglas de cálculo

| Elemento | Regla | Medida DAX |
|---|---|---|
| Guías medidas | Guías con al menos una medición en el último año | `GUIAS` |
| Especialidades | Conteo distinto | `ESPECIALIDADES` |
| Línea | Promedio simple de % de cumplimiento por trimestre | Promedio de `%CUMPLIMIENTO` |
| Matriz | Valor máximo de la guía en el trimestre. Incluye toda guía con mediciones en los años mostrados (el Power BI solo las del último año) | `HTML_GPC` |
| Deben hacer rotación | No normativa y más de 90 % en los dos trimestres evaluados | `Cumple T2 y T3 2026` |
| Entran a rotación | No normativa, sin medición en esos dos trimestres y medida ese año | `Entran T2 y T3 2026` |

En el Power BI los trimestres de rotación están fijos (II y III de 2026). Aquí se toman los dos últimos con mediciones. Ese ajuste, el año inicial, los umbrales y la unión de guías que cambiaron de nombre están en `src/models/configuracion.js`.

`npm test` compara el modelo con las cifras del Power BI al corte del III trimestre de 2026.
