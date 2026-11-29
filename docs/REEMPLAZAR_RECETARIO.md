# Un solo comando para publicar código y recetas

## Uso habitual

Desde PowerShell:

```powershell
Set-Location D:\comidApp\nuestro_menu
node scripts/subir-github.mjs
```

Publica los cambios pendientes de código, documentación y `data/shared.json` juntos. No necesitas otro publicador ni hacer git add, commit o push por separado. No vuelve a importar el CSV ni reclasifica recetas en una subida normal.

Las recetas editadas desde la app se sincronizan directamente, sin ejecutar este comando. Si las editas en el JSON del ordenador, usa este mismo comando para subirlas. Antes de editarlo, sincroniza la app y descarga los últimos datos como explica [EDITAR_RECETAS_JSON.md](EDITAR_RECETAS_JSON.md). Mientras publiques cambios de datos, guarda las ediciones de la app y ciérrala para reducir escrituras simultáneas.

La herramienta descarga main y lo incorpora mediante fast-forward cuando no hay divergencia. Conserva los datos remotos si no los has editado en local. Si tanto el móvil como el ordenador cambiaron shared.json desde la versión común, se detiene por defecto. Si has revisado las diferencias y autorizas que el JSON local reemplace el remoto, puedes usar `--preferir-local`: primero incorpora el commit remoto mediante fast-forward, restaura tu JSON local completo y lo publica en el commit siguiente. No fuerza la rama ni descarta el historial remoto. Si las ramas divergieron o hay solapamiento de otros archivos, sigue deteniéndose.

Comprueba el modelo compartido, las rutas previstas y posibles credenciales; exige el repositorio y rama acordados y el índice de Git vacío. Incluye eliminaciones de herramientas antiguas, pero impide borrar el documento compartido completo. No usa force ni crea copias adicionales del recetario. Un push rechazado deja el commit local disponible para reconciliarlo.

## Comprobar sin publicar

```powershell
node scripts/subir-github.mjs --comprobar
```

Consulta GitHub y valida los cambios; no prepara archivos, modifica el árbol de trabajo, crea commits ni hace push. No ejecuta las pruebas del proyecto: para ellas, usa `npm.cmd run check` y `npm.cmd test`.

Para comprobar una publicación que conserva el JSON local frente a cambios remotos:

```powershell
node scripts/subir-github.mjs --comprobar --preferir-local
```

Publica después con `node scripts/subir-github.mjs --preferir-local`.

## Operaciones puntuales de recetas

El publicador anterior `publicar-recetario-recipebox.mjs` se ha retirado. Sus operaciones son opciones explícitas del mismo comando:

| Operación | Comando |
|---|---|
| Publicar cambios habituales | `node scripts/subir-github.mjs` |
| Reclasificar recetas existentes | `node scripts/subir-github.mjs --categorias` |
| Sustituir el recetario por el CSV revisado | `node scripts/subir-github.mjs --recipebox` |

Se puede añadir `--comprobar` a cualquiera de las opciones para validarla sin aplicarla. Las dos operaciones puntuales son excluyentes entre sí.

`--categorias` conserva identificadores, ediciones, ingredientes, pasos y nutrición; retira Primero/Segundo/Postre y utiliza las categorías originales. Postres (plural) se conserva. No necesita el CSV.

`--recipebox` sustituye toda la lista de recetas por las 31 adaptadas de `D:\comidApp\export_myrecipebox_csv_2026-11-29.csv`. Requiere ese archivo exacto revisado, con su SHA-256. No lo uses para subir ediciones posteriores: las sustituiría por la adaptación inicial. El CSV ya no está en la ruta original; solo hace falta recuperarlo si se solicita repetir esa importación.

Ambas opciones conservan menú, compra y snapshots. Las estimaciones y asignaciones iniciales están en [ADAPTACION_RECIPEBOX.md](ADAPTACION_RECIPEBOX.md). El módulo `preparar-recipebox.mjs` contiene la lógica de esa adaptación; no es otro publicador que debas ejecutar.

## Después de publicar

Para cambios de datos, abrir la app y sincronizar. Para cambios de frontend, esperar el despliegue de Actions y actualizar la aplicación cuando lo ofrezca. No hay que reinstalar. Los commits exclusivos de datos no despliegan Pages.

La subida utiliza la autenticación normal de Git desde la terminal del usuario. No introducir el PAT de la aplicación en comandos ni archivos. El plugin GitHub permite verificar datos y código; sus escrituras siguen rechazadas con 403, y la terminal del agente no alcanza GitHub.
