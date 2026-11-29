import { GitHubClient, GitHubError, equal, validateConfig } from './github.js';
import { SyncEngine } from './sync.js';
import { emptyShared, validateShared, normalizeShared } from './shared-state.js';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const keys={config:'nuestro-menu.github.config.v1',token:'nuestro-menu.github.token.v1',cache:'nuestro-menu.github.cache.v1',recipes:'nuestro-menu.recetario.v1',menu:'nuestro-menu.menu.v1',backup:'nuestro-menu.antes-de-conectar.v1'};
const defaultConfig={owner:'vicrg33',repo:'comidApp',branch:'main'};
const errors='<p data-sync-error class="form-error" role="alert" tabindex="-1"></p>';
export function createSync({book,planner,dialog,openDialog,render}) {
  let config={...defaultConfig},engine=null,stage=null,status={kind:'local',message:'Guardado solo en este navegador'},lastSync=null,debounce=null,applying=false;
  try {const saved=JSON.parse(localStorage.getItem(keys.config)||'null');if(saved)config=validateConfig(saved);}catch{/* Los datos locales siguen disponibles sin conexión. */}
  const snapshot=()=>validateShared({schemaVersion:1,recipes:book.read(),menu:planner.read()});
  function canApply() {
    if(dialog.open||document.activeElement?.matches('main input, main textarea, main select'))return false;
    // Otra pestaña puede haber actualizado el almacén: volver a validarlo antes de leerlo.
    book.reload();planner.reload();return true;
  }
  function apply(value) {
    value=normalizeShared(value);
    const oldRecipes=localStorage.getItem(keys.recipes),oldMenu=localStorage.getItem(keys.menu);
    applying=true;
    try {
      localStorage.setItem(keys.recipes,JSON.stringify(value.recipes));localStorage.setItem(keys.menu,JSON.stringify(value.menu));
      book.reload();planner.reload();render();
    } catch(error) {
      try {
        if(oldRecipes===null)localStorage.removeItem(keys.recipes);else localStorage.setItem(keys.recipes,oldRecipes);
        if(oldMenu===null)localStorage.removeItem(keys.menu);else localStorage.setItem(keys.menu,oldMenu);
        book.reload();planner.reload();
      } catch {/* Los datos remotos y la copia previa se conservan para recuperación. */}
      throw error;
    } finally {applying=false;}
  }
  const adapter={snapshot,canApply,apply,validate:validateShared,normalize:normalizeShared};
  function actionHelp() {
    if(!engine||engine.stopped)return 'Conecta este navegador con GitHub para compartir el menú, las recetas y la compra.';
    if(engine.pending)return 'Hay dos versiones de un mismo cambio. Revísalas y elige cuál conservar para continuar.';
    return 'Tus cambios se guardan y se reciben automáticamente. Usa el botón si quieres comprobarlos ahora. Si estás editando, termina el formulario primero.';
  }
  function paint() {
    document.querySelectorAll('[data-sync-message]').forEach(node=>{node.textContent=status.message;node.dataset.kind=status.kind;});
    document.querySelectorAll('[data-sync-last]').forEach(node=>node.textContent=lastSync?new Date(lastSync).toLocaleString('es-ES'):'Sin sincronizaciones confirmadas');
    document.querySelectorAll('[data-sync-repo]').forEach(node=>node.textContent=`${config.owner}/${config.repo} · ${config.branch}`);
    document.querySelectorAll('[data-sync-help]').forEach(node=>node.textContent=actionHelp());
    document.querySelectorAll('[data-sync-now]').forEach(node=>{
      node.textContent=engine?.pending?'Revisar cambios':!engine||engine.stopped?'Conectar con GitHub':'Sincronizar ahora';
      node.disabled=status.kind==='syncing';
    });
  }
  function setStatus(next) {status=next;paint();}
  function showError(error) {
    if(error?.name==='QuotaExceededError')error=new GitHubError('El almacenamiento de este navegador está lleno. No se pudo guardar la conexión. Tus datos se conservan.');
    if(error?.name==='SecurityError')error=new GitHubError('El navegador ha bloqueado el almacenamiento de esta web. Revisa los permisos del sitio para guardar la conexión.');
    // No se muestran respuestas HTTP, cabeceras ni excepciones que puedan reflejar un token.
    const text=error?.message?.startsWith('No se pudo')||error?.name==='GitHubError'?error.message:'No se pudo completar la operación. Revisa la conexión y el almacenamiento del navegador.';
    const node=dialog.querySelector('[data-sync-error]');if(node){node.textContent=text;node.focus();}else setStatus({kind:'error',message:text});
  }
  function cached() {
    try {const cache=JSON.parse(localStorage.getItem(keys.cache)||'null');if(cache&&equal(cache.config,config)){cache.base=normalizeShared(cache.base);return cache;}}catch{}
    return null;
  }
  function saveCache(base) {
    lastSync=new Date().toISOString();
    localStorage.setItem(keys.cache,JSON.stringify({config,base,lastSync}));paint();
  }
  function makeEngine(client,base) {
    engine?.stop();
    engine=new SyncEngine({client,adapter,base,onStatus:setStatus,onCommit:saveCache});
    return engine;
  }
  function schedule() {
    clearTimeout(debounce);
    debounce=setTimeout(()=>{if(engine)void engine.run();},1200);
  }
  function connectForm() {
    openDialog('Conectar con GitHub',`<form data-sync-connect>${errors}<p class="muted small">Un único token compartido, limitado a este repositorio público y con Contents de lectura/escritura. Introdúcelo aquí en cada dispositivo.</p><label>Usuario de GitHub<input name="owner" required value="${esc(config.owner)}" autocomplete="off"></label><label>Repositorio<input name="repo" required value="${esc(config.repo)}" autocomplete="off"></label><label>Rama<input name="branch" required value="${esc(config.branch)}" autocomplete="off"></label><label>Token de acceso<input name="token" type="password" required autocomplete="off" spellcheck="false" autocapitalize="off"></label><label class="category-choice"><input name="remember" type="checkbox"> Recordar el token en este navegador</label><p class="muted small">Si no lo recuerdas, se pedirá de nuevo al recargar. El repositorio y su historial son públicos; el token se conserva solo en este dispositivo. Quien acceda al token podrá modificar contenido del repositorio.</p><button class="primary-button full-width" type="submit">Comprobar conexión</button></form>`);
  }
  async function inspect(form) {
    const data=new FormData(form),candidate=validateConfig({owner:String(data.get('owner')).trim(),repo:String(data.get('repo')).trim(),branch:String(data.get('branch')).trim()});
    const token=String(data.get('token')).trim(),remember=data.has('remember');form.elements.token.value='';
    if(!token||/[\r\n]/.test(token))throw new Error('Token no válido.');
    const client=new GitHubClient(candidate,token);
    form.querySelector('button[type="submit"]').disabled=true;
    try {
      await client.verifyRepository();const remote=await client.read(true);
      try {if(remote.value)validateShared(remote.value);}catch {throw new GitHubError('GitHub ha respondido, pero esta versión de la aplicación no puede leer los datos compartidos. Actualiza la aplicación y vuelve a intentarlo.');}
      let local;
      try {local=snapshot();}catch {throw new GitHubError('La conexión con GitHub funciona, pero no se pudieron validar los datos de este navegador. Conserva sus datos e informa de este mensaje.');}
      const previous=equal(config,candidate)?cached():null;
      stage={client,config:candidate,remember,remote,resumeBase:previous?.base};
      const resuming=!!(previous?.base&&remote.value);
      const remoteChoice='<p>Carga el menú, recetario y compra compartidos. Sustituye los datos de este navegador; se conserva una copia local previa.</p><button class="secondary-button" type="submit" name="mode" value="remote">Usar datos de GitHub</button>';
      const mergeChoice='<p>Para conservar también recetas o menús que solo tienes en este navegador. Si hay cambios incompatibles, tendrás que elegir cuál conservar.</p><button class="secondary-button" type="submit" name="mode" value="merge">Combinar con este dispositivo</button>';
      openDialog(resuming?'Reanudar sincronización':'Primera sincronización',`<form data-sync-start>${errors}<p><strong>${esc(candidate.owner)}/${esc(candidate.repo)}</strong></p><p>En este navegador: ${local.recipes.recipes.length} recetas y ${Object.keys(local.menu.weeks).length} semanas.</p>${remote.value?`<p>Compartidos en GitHub: ${remote.value.recipes.recipes.length} recetas y ${Object.keys(remote.value.menu.weeks).length} semanas.</p><p>${resuming?'Continúa la conexión anterior y conserva tus cambios pendientes.':'Conecta este navegador a vuestro menú compartido. Sus datos sustituirán los de este navegador; se conserva una copia local previa.'}</p>`:'<p>Aún no hay datos compartidos. Publica los de este navegador para poder abrirlos desde el otro dispositivo.</p>'}<label class="category-choice"><input name="public" type="checkbox" required> Entiendo que estos datos y su historial serán públicos.</label><button class="primary-button full-width" type="submit" name="mode" value="${resuming?'resume':remote.value?'remote':'publish'}">${resuming?'Reanudar sincronización':remote.value?'Usar datos de GitHub':'Publicar datos de este dispositivo'}</button>${remote.value?`<details class="sync-options"><summary>Otras opciones para conectar</summary>${resuming?remoteChoice:''}${mergeChoice}</details>`:''}</form>`);
    } catch(error){client.token='';throw error;} finally {if(form.isConnected)form.querySelector('button[type="submit"]').disabled=false;}
  }
  async function start(mode) {
    if(!stage)throw new Error('Comprueba de nuevo la conexión.');
    const candidate=stage;stage=null;engine?.stop();engine=null;dialog.close();
    setStatus({kind:'syncing',message:'Preparando la conexión…'});
    try {
      const remote=await candidate.client.read(true);if(remote.value)remote.value=normalizeShared(remote.value);
      if(mode==='publish'&&remote.value)throw new Error('Ya hay datos compartidos. Comprueba de nuevo la conexión para combinarlos.');
      if(mode!=='publish'&&!remote.value)throw new Error('Los datos compartidos han desaparecido. Comprueba la conexión de nuevo.');
      if(!canApply())throw new Error('Termina de editar antes de conectar.');
      const local=snapshot();localStorage.setItem(keys.backup,JSON.stringify(local));
      let base;
      if(mode==='publish') {const saved=await candidate.client.write(local,null);base=saved.value;}
      else if(mode==='remote') {apply(remote.value);base=remote.value;}
      else base=mode==='resume'&&candidate.resumeBase?candidate.resumeBase:emptyShared();
      engine?.stop();engine=null;
      config=candidate.config;localStorage.setItem(keys.config,JSON.stringify(config));
      if(candidate.remember)localStorage.setItem(keys.token,candidate.client.token);else localStorage.removeItem(keys.token);
      if(mode==='merge'||mode==='resume')localStorage.setItem(keys.cache,JSON.stringify({config,base,lastSync}));else saveCache(base);
      const active=makeEngine(candidate.client,base);
      await active.run();render();paint();
      if(active.pending)conflictDialog();
    } catch(error){candidate.client.token='';showError(error);}
  }
  function conflictName(path) {
    if(path[0]==='recipes'&&path[1]==='recipes')return 'Receta modificada o eliminada';
    if(path.includes('shopping'))return `Compra de la semana ${path[2]||''}`;
    if(path.includes('days'))return `Semana ${path[2]} · Día ${Number(path[4])+1} · ${path[5]==='lunch'?'Comida':'Cena'}`;
    return path.includes('categories')?'Categorías del recetario':path.includes('defaultPeople')?'Personas por defecto':'Preferencias compartidas';
  }
  function conflictDialog() {
    if(!engine?.pending)return;
    const conflicts=engine.pending.conflicts;
    openDialog('Resolver cambios simultáneos',`<form data-sync-resolve>${errors}<p>No se han sobrescrito silenciosamente las versiones en conflicto. Elige cuál conservar.</p>${conflicts.map((conflict,index)=>`<fieldset class="conflict-choice"><legend>${esc(conflictName(conflict.path))}</legend><label><input type="radio" name="choice${index}" value="local" required> Este dispositivo</label><label><input type="radio" name="choice${index}" value="remote" required> GitHub</label><details><summary>Comparar versiones</summary><h3>Este dispositivo</h3><pre>${esc(conflict.local===undefined?'Eliminado':JSON.stringify(conflict.local,null,2))}</pre><h3>GitHub</h3><pre>${esc(conflict.remote===undefined?'Eliminado':JSON.stringify(conflict.remote,null,2))}</pre></details></fieldset>`).join('')}<button class="primary-button full-width" type="submit">Guardar decisiones y sincronizar</button></form>`);
  }
  function settingsMarkup() {
    const label=engine?.pending?'Revisar cambios':!engine||engine.stopped?'Conectar con GitHub':'Sincronizar ahora';
    return `<h2>Sincronización</h2><p data-sync-message role="status">${esc(status.message)}</p><p class="muted small" data-sync-help>${esc(actionHelp())}</p><button class="primary-button" data-sync-now ${status.kind==='syncing'?'disabled':''}>${label}</button><p class="muted small">Última comprobación: <span data-sync-last>${lastSync?esc(new Date(lastSync).toLocaleString('es-ES')):'Sin sincronizaciones confirmadas'}</span></p><details class="sync-options"><summary>Opciones de conexión</summary><p data-sync-repo>${esc(config.owner)}/${esc(config.repo)} · ${esc(config.branch)}</p><p class="muted small">Cambia el token si ha caducado o quieres usar otro. No hace falta cambiarlo para sincronizar.</p><button class="secondary-button" data-sync-config>Configurar o cambiar token</button><p class="muted small">Olvidar el token desconecta este navegador y elimina el token guardado aquí. Conserva tus datos y no desconecta el otro dispositivo.</p><button class="text-button" data-sync-forget>Olvidar token en este navegador</button></details>`;
  }
  document.addEventListener('submit',event=>{
    const form=event.target;
    if(!form.matches('[data-sync-connect],[data-sync-start],[data-sync-resolve]'))return;
    event.preventDefault();
    void (async()=>{
      try {
        if(form.hasAttribute('data-sync-connect'))await inspect(form);
        else if(form.hasAttribute('data-sync-start'))await start(event.submitter?.value||'remote');
        else {
          if(!engine?.pending)return;const choices={};engine.pending.conflicts.forEach((c,i)=>choices[c.id]=new FormData(form).get(`choice${i}`));
          dialog.close();await engine.run(choices);if(engine.pending)conflictDialog();else {render();paint();}
        }
      } catch(error){showError(error);}
    })();
  });
  document.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-sync-config'))connectForm();
    if(b.hasAttribute('data-sync-now')) {if(!engine||engine.stopped)connectForm();else if(engine.pending)conflictDialog();else void engine.run();}
    if(b.hasAttribute('data-sync-forget')) {
      engine?.stop();engine=null;
      try {localStorage.removeItem(keys.token);setStatus({kind:'local',message:'Token olvidado. Los datos locales se conservan.'});}catch{setStatus({kind:'error',message:'No se pudo borrar el token del almacenamiento. Revisa los datos del sitio.'});}
    }
  });
  dialog.addEventListener('close',()=>{if(stage){stage.client.token='';stage=null;}schedule();});
  window.addEventListener('nuestro-menu:change',()=>{if(applying||!engine)return;setStatus({kind:'pending',message:'Guardado en este dispositivo · Pendiente de GitHub'});schedule();});
  window.addEventListener('storage',event=>{if([keys.recipes,keys.menu].includes(event.key)){setStatus({kind:'pending',message:'Hay cambios de otra pestaña pendientes de comprobar.'});schedule();}if(event.key===keys.token&&event.newValue===null&&engine){engine.stop();engine=null;setStatus({kind:'local',message:'El token se olvidó desde otra pestaña.'});}});
  window.addEventListener('focus',schedule);window.addEventListener('online',schedule);
  window.addEventListener('offline',()=>{if(engine)setStatus({kind:'offline',message:'Sin conexión · Cambios pendientes en este dispositivo'});});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
  setInterval(()=>{if(!document.hidden&&engine)void engine.run();},30000);
  function resume() {
    try {
      const token=localStorage.getItem(keys.token),cache=cached();
      if(token&&cache){lastSync=cache.lastSync;makeEngine(new GitHubClient(config,token),cache.base);schedule();}
      else if(cache)setStatus({kind:'local',message:'Introduce el token para reanudar la sincronización.'});
    } catch {setStatus({kind:'error',message:'No se pudo recuperar la conexión guardada. Configúrala en Ajustes.'});}
    paint();
  }
  return {settingsMarkup,paint,resume};
}
