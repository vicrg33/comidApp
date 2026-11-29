export function createPwa({canReload, openDialog, host=globalThis.window, doc=globalThis.document, nav=globalThis.navigator, appUrl=new URL('../',import.meta.url)}) {
  let installPrompt=null,installing=false,installed=false,registration=null,needsReload=false,reloadRequested=false,lastCheck=0;
  let hadController=!!nav.serviceWorker?.controller;
  let message='Puedes abrir Nuestro menú desde la pantalla de inicio. La instalación depende del navegador.';
  let updateMessage='Hay una nueva versión de Nuestro menú. Actualiza cuando hayas terminado de editar.';
  const standalone=()=>installed||host.matchMedia?.('(display-mode: standalone)').matches||nav.standalone===true;
  function paint() {
    doc.querySelectorAll('[data-pwa-install]').forEach(button=>{
      button.textContent=standalone()?'Aplicación instalada':installing?'Abriendo instalación…':installPrompt?'Instalar aplicación':'Cómo instalar';
      button.disabled=!!(standalone()||installing);
    });
    doc.querySelectorAll('[data-pwa-message]').forEach(node=>node.textContent=standalone()?'Nuestro menú ya se abre como aplicación en este dispositivo.':message);
    doc.querySelectorAll('[data-pwa-update-banner]').forEach(node=>node.hidden=!(registration?.waiting||needsReload));
    doc.querySelectorAll('[data-pwa-update-message]').forEach(node=>node.textContent=updateMessage);
  }
  function settingsMarkup() {
    return `<h2>Instalar aplicación</h2><p class="muted small" data-pwa-message role="status">${standalone()?'Nuestro menú ya se abre como aplicación en este dispositivo.':message}</p><button class="secondary-button" data-pwa-install ${standalone()?'disabled':''}>${standalone()?'Aplicación instalada':installPrompt?'Instalar aplicación':'Cómo instalar'}</button>`;
  }
  function instructions() {
    openDialog('Instalar Nuestro menú',`<p>En tu Android, abre la dirección HTTPS de Nuestro menú en Chrome.</p><ol class="steps"><li>Abre el menú de Chrome (los tres puntos).</li><li>Busca <strong>Instalar aplicación</strong> o <strong>Añadir a pantalla de inicio</strong>.</li><li>Si ofrece instalar, confirma y abre Nuestro menú desde su icono.</li></ol><p class="muted small">El nombre de la opción puede variar. Si no aparece, puede que ya esté instalada o que ese navegador no la ofrezca. Un acceso directo puede abrirse en el navegador.</p><p class="muted small">La dirección local del ordenador no abre esta aplicación desde el móvil. La instalación en vuestros Android se comprobará con la dirección publicada.</p><button class="primary-button full-width" data-close>Entendido</button>`);
  }
  async function install() {
    if(standalone()||installing)return;
    if(!installPrompt){instructions();return;}
    const prompt=installPrompt;installPrompt=null;installing=true;paint();
    try {
      await prompt.prompt();
      const result=await prompt.userChoice;
      message=result.outcome==='accepted'?'Instalación solicitada. Espera la confirmación del navegador.':'Puedes instalarla más adelante desde el menú del navegador.';
    } catch {message='No se pudo abrir la instalación. Puedes usar el menú del navegador.';}
    finally {installing=false;paint();}
  }
  function update() {
    if(!registration?.waiting&&!needsReload)return;
    if(!canReload()) {updateMessage='Termina y guarda o cierra el formulario antes de actualizar la aplicación.';paint();return;}
    if(!registration?.waiting){host.location.reload();return;}
    reloadRequested=true;
    try {registration.waiting.postMessage({type:'ACTIVATE_UPDATE'});}
    catch {reloadRequested=false;updateMessage='No se pudo activar la actualización. Vuelve a intentarlo más tarde.';paint();}
  }
  function watch(worker) {
    worker?.addEventListener('statechange',()=>{
      if(worker.state==='installed'&&nav.serviceWorker.controller){needsReload=true;paint();}
    });
  }
  function checkUpdate() {
    if(!registration||doc.hidden||nav.onLine===false||Date.now()-lastCheck<60000)return;
    lastCheck=Date.now();
    void registration.update().catch(()=>{/* El siguiente acceso podrá reintentarlo; la sincronización sigue independiente. */});
  }
  host.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;paint();});
  host.addEventListener('appinstalled',()=>{installed=true;installPrompt=null;paint();});
  host.addEventListener('focus',checkUpdate);
  host.addEventListener('online',checkUpdate);
  doc.addEventListener('visibilitychange',checkUpdate);
  doc.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;
    if(button.hasAttribute('data-pwa-install'))void install();
    if(button.hasAttribute('data-pwa-update'))update();
  });
  nav.serviceWorker?.addEventListener('controllerchange',()=>{
    if(reloadRequested&&canReload()){reloadRequested=false;host.location.reload();return;}
    if(hadController||reloadRequested){needsReload=true;reloadRequested=false;paint();}
    hadController=!!nav.serviceWorker.controller;
  });
  async function start() {
    if(!host.isSecureContext||!nav.serviceWorker){message='La instalación completa necesita un navegador compatible y una dirección HTTPS.';paint();return;}
    try {
      registration=await nav.serviceWorker.register(new URL('sw.js',appUrl).href,{scope:appUrl.href,updateViaCache:'none'});
      watch(registration.installing);
      registration.addEventListener('updatefound',()=>watch(registration.installing));
      lastCheck=Date.now();paint();
    } catch {message='No se pudo preparar la instalación. La aplicación y la sincronización pueden seguir utilizándose en el navegador.';paint();}
  }
  return {settingsMarkup,paint,start};
}
