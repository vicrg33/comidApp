# Conexión de comidApp con GitHub

Destino acordado: **vicrg33/comidApp**, repositorio público único. Esta guía permite probar la sincronización desde la aplicación local antes de publicar el frontend en Pages.

## 1. Crear el repositorio si todavía no existe

**Comprobado el 28/11/2026 mediante el plugin GitHub:** `vicrg33/comidApp` ya existe, es público y tiene rama `main`. No crearlo de nuevo. Partía del README inicial, commit `a9f413d442757bc201690712a118281dc84e316f`. La aplicación ha publicado después `data/shared.json` con 11 recetas, menú y compra; conservar también esos datos y commits. Los pasos siguientes se conservan como referencia.

En [GitHub: nuevo repositorio](https://github.com/new), con tu cuenta `vicrg33`:

1. Owner: `vicrg33`.
2. Repository name: `comidApp` (respetar las mayúsculas).
3. Visibility: **Public**.
4. Activar **Add a README file**, para crear la rama inicial.
5. Crear y comprobar que aparece la rama **main**. Si tiene otro nombre, usar ese nombre también en Ajustes.

Resultado esperado: `https://github.com/vicrg33/comidApp`. No sustituir ni borrar un repositorio existente. Crear el repositorio no publica todavía la aplicación en GitHub Pages.

## 2. Crear el único token para los dos dispositivos

En GitHub: foto de perfil → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.

- Nombre sugerido: `comidApp compartido`.
- Elegir una caducidad y anotarla; la aplicación detectará el rechazo del token cuando caduque.
- Resource owner: **vicrg33**.
- Repository access: **Only select repositories**, seleccionando únicamente **comidApp**.
- Repository permissions: **Contents — Read and write**. Metadata de lectura es automático.
- No conceder permisos de administración, Actions ni Workflows para el token de la aplicación.

Generarlo y copiarlo de forma privada. **No pegarlo en el chat, capturas, código, terminal, README ni repositorio.** Se introduce en la aplicación. Para usar el mismo token en ambos Android tendrás que conservarlo o transferirlo de forma privada; GitHub solo lo muestra al generarlo.

GitHub explica el procedimiento y el alcance de los tokens en su [documentación oficial](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens). El token queda limitado al repositorio, pero puede modificar más archivos que los JSON.

## 3. Publicar los datos del navegador que ya estás usando

1. Con el servidor local activo, recargar `http://127.0.0.1:4173/`.
2. Abrir **Ajustes → Sincronización → Conectar con GitHub**. Para cambiar una conexión existente: **Opciones de conexión → Configurar o cambiar token**.
3. Usuario `vicrg33`, repositorio `comidApp`, rama `main`.
4. Pegar el token en el campo de contraseña. Marcar **Recordar el token en este navegador** solo si quieres conservarlo localmente con ese consentimiento.
5. Pulsar **Comprobar conexión**. Se comprueba el repositorio público, la rama y la lectura de los datos. La escritura se valida al guardar, no se da por probada por una lectura correcta.
6. Si aún no hay datos, revisar el número de recetas y semanas, marcar que entiendes que los datos y su historial serán públicos y pulsar **Publicar datos de este dispositivo**.
7. Esperar **Guardado en GitHub**. En el repositorio debe existir `data/shared.json` con las recetas, categorías, menús, notas y compra actuales. No debe contener el token.

Si es un navegador nuevo y ya hay datos compartidos, la acción principal es **Usar datos de GitHub**. Reemplaza la vista local con la remota y conserva una copia local previa para recuperación técnica (`nuestro-menu.antes-de-conectar.v1`). Si es una conexión anterior, la acción principal es **Reanudar sincronización**, que conserva los cambios pendientes y la base conocida. **Otras opciones para conectar** contiene las alternativas: cargar de nuevo los datos de GitHub o **Combinar con este dispositivo** si necesitas conservar también datos que solo existen aquí. Combinar puede requerir resolver cambios simultáneos; no se usa para la sincronización cotidiana.

### Uso habitual

La aplicación sincroniza automáticamente. **Sincronizar ahora** comprueba los cambios en ese momento; no es necesario cambiar el token ni volver a elegir cómo conectar. El mismo botón se convierte en **Revisar cambios** cuando hay un conflicto, o en **Conectar con GitHub** si falta una conexión activa. Las acciones de cambiar y olvidar el token están dentro de **Opciones de conexión**, con su explicación.

## 4. Verificar dos navegadores

Antes de la publicación, se puede usar otro navegador de este ordenador con la misma URL local. Los móviles necesitan la futura URL HTTPS de Pages: su `127.0.0.1` no apunta al ordenador.

1. En el segundo navegador, introducir el mismo token y elegir **Usar datos de GitHub**.
2. Crear una receta o cambiar una nota en el primero; esperar **Guardado en GitHub**.
3. En el segundo, pulsar **Sincronizar ahora** o volver a la pestaña. Debe aparecer el cambio.
4. Cambiar entidades distintas en ambos y verificar que se conservan ambos cambios.
5. Para probar un conflicto, mantener una misma receta o comida abierta en ambos; guardar cambios diferentes antes de sincronizar. La aplicación debe mostrar **Conflicto**, permitir comparar versiones y pedir una elección.

No declarar terminada la fase hasta comprobar lectura y escritura reales, recepción en otro navegador y conflicto real. Las pruebas automatizadas utilizan respuestas simuladas y no acreditan estas operaciones contra tu cuenta.

## Cómo funciona el guardado

Los cambios se conservan primero en este dispositivo y se marcan **Pendiente de GitHub**. Tras la respuesta correcta de la API aparecen como **Guardado en GitHub**. Un fallo de red o del token conserva los cambios locales pendientes; no simula un guardado compartido.

Se consulta al abrir, tras cambios locales, al volver al foco o visibilidad, y cada 30 segundos mientras la aplicación está visible. Se esperan los formularios abiertos para no reemplazar lo que estás escribiendo. Los límites de GitHub aplazan los reintentos. No es sincronización en tiempo real ni hay requisito de edición offline.

Se usa `data/shared.json` para guardar recetas, menú y compra juntos mediante una única escritura con SHA esperado. La combinación compara base, versión local y remota: recetas, comidas/cenas y productos son entidades independientes. Editar la misma entidad simultáneamente requiere resolución; borrado frente a edición también. Si las versiones cambian mientras decides, se pide revisar otra vez. No hay commits si los datos ya coinciden.

Corregido un caso que podía generar un conflicto contra una escritura del propio navegador si se editaba otra vez antes de recibir la respuesta. Ahora se conserva el snapshot local usado en una combinación confirmada hasta poder aplicarla; esto permite distinguir nuevas ediciones locales de cambios ajenos y reanudar si se abrió un formulario durante el guardado. Un conflicto ya generado por la versión anterior no se descarta automáticamente: comparar ambas versiones y conservar la deseada antes de repetir la prueba con la versión actual en ambos navegadores.

## Token caducado, revocación y sustitución

- Un rechazo 401 detiene los intentos automáticos y pide cambiar el token.
- Para olvidarlo localmente: **Ajustes → Sincronización → Opciones de conexión → Olvidar token en este navegador**. Esto no revoca el token en GitHub ni borra los datos. Las demás pestañas de este origen dejan de usarlo.
- Para revocarlo: GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → eliminar el token correspondiente.
- Para sustituirlo: generar otro con el mismo repositorio y Contents lectura/escritura; introducirlo desde Ajustes en ambos dispositivos y reanudar. Revocar el anterior cuando ya no se necesite.

Si se revoca o caduca el token compartido, ambos dispositivos necesitan el nuevo. Recordarlo implica almacenarlo en localStorage; un dispositivo comprometido o un XSS podría leerlo. No se cargan scripts de terceros ni se incrusta el token en los archivos de la aplicación.

## Estado de publicación

El plugin GitHub está conectado y sus herramientas funcionan para lectura autenticada. Se han confirmado la cuenta, el repositorio público y `main`. Aunque la cuenta tiene permisos de escritura, los intentos de crear un objeto Git y escribir `.gitignore` mediante el plugin devolvieron `403 Resource not accessible by integration`. Ninguno modificó el repositorio. No es un rechazo del PAT de la aplicación: son conexiones independientes.

La terminal del agente tampoco conecta con GitHub por HTTPS. El frontend ya se ha subido desde la terminal del usuario, commit cdbbd99, y el plugin ha verificado sus archivos. Pages sigue pendiente. La vista local responde HTTP 200 en `http://127.0.0.1:4173/`; no iniciar otro servidor si sigue accesible. Tras corregir el receptor del fetch nativo y el conflicto contra escritura propia, el usuario confirma recepción de un cambio en el segundo navegador sin conflicto. El plugin lee el JSON publicado con 11 recetas, menú y compra. El usuario confirma el conflicto deliberado y el plugin verifica la nota elegida Prueba B. Pasan 48 pruebas automatizadas y la comprobación de sintaxis; el usuario confirma también rechazo de token inválido y recuperación tras pérdida de conexión. La fase 5 espera su aprobación tras verificar la última subida.

### Alternativa de subida desde PowerShell del usuario

Está preparada una herramienta para esta subida, sin dependencias adicionales ni PAT en comandos. En otra terminal, manteniendo el servidor abierto:

```powershell
Set-Location D:\comidApp\nuestro_menu
node scripts/subir-github.mjs
```

Comprueba el remoto acordado, la rama, la identidad de Git y los archivos previstos; rechaza posibles credenciales. Recupera la rama remota y, si el repositorio local aún no tiene commits, conserva su historial y `data/shared.json` al incorporar el código. Solo prepara código, documentación, pruebas y referencias; no prepara cambios del JSON compartido. El push no se fuerza y se detiene si el remoto ha avanzado. Utiliza la autenticación normal de Git. El modo opcional `--comprobar` consulta y revisa, sin preparar archivos, crear commits ni subirlos.

Si falta identidad de commits, configurar `user.name` y `user.email` localmente antes de repetir. Si el remoto avanza, no forzar ni resetear: integrar sus nuevos commits conservando el JSON. Si falla tras preparar archivos, revisar `git status` y los cambios antes de continuar. La herramienta se ha probado contra repositorios temporales locales, conservando datos e historial y rechazando credenciales y avances remotos; la subida real se ha confirmado también mediante el plugin, conservando el JSON compartido.

Los comandos manuales equivalentes se conservan a continuación como referencia.

Solo para el estado comprobado: Git local sin commits y remoto con el README inicial más los datos publicados por la aplicación. Si ya hay código u otros archivos remotos, revisar antes de ejecutar. La terminal debe tener acceso a GitHub y autenticación propia de Git; no introducir el PAT de la aplicación en comandos ni URLs. Conservar el servidor local abierto en su terminal.

```powershell
Set-Location D:\comidApp\nuestro_menu
git status
git remote -v
git fetch origin main
```

Si `fetch` falla, detenerse y resolver la conexión/autenticación antes de seguir. Si funciona, revisar `git log origin/main --oneline` y comprobar con `git ls-tree -r --name-only origin/main` que solo hay `README.md` y `data/shared.json`. Entonces, sin commits locales previos y sin archivo compartido local:

```powershell
git reset --mixed origin/main
git restore --worktree -- data/shared.json
git add .
git diff --cached --stat
```

`reset --mixed` enlaza la rama local a la versión remota recibida y conserva los archivos del directorio de trabajo. `restore` recupera el JSON remoto, ausente localmente, para que `add .` no prepare su borrado. Si ya existe una copia local del JSON, revisar sus cambios antes de restaurar. Revisar los archivos preparados: código, documentación, pruebas y maquetas; nunca `.env`, tokens ni archivos privados. `data/shared.json` no debe aparecer como eliminado ni modificado en esta subida de código. El README inicial se amplía con la documentación del proyecto y permanece recuperable en el historial. Tras esa revisión:

```powershell
git commit -m "Incorporar comidApp hasta fase 5"
git push -u origin main
```

No usar `--force`. Si Git solicita identidad, configurar nombre y correo de commits antes de repetir `commit`. Si denuncia distinto propietario, usar `git -c safe.directory=D:/comidApp/nuestro_menu` en lugar de `git` en cada comando, sin cambiar la configuración global. Si `push` rechaza un avance remoto (por ejemplo, otra sincronización), detenerse y reconciliar los nuevos commits conservando el JSON actualizado.

Subir el código no activa Pages. `data/shared.json` lo crea la propia aplicación mediante su PAT, con los datos del navegador y el consentimiento indicado en el paso 3. La configuración de Pages y la instalación Android quedan para las fases posteriores a sus aprobaciones.
