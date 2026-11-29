import { equal, mergeShared, GitHubError } from './github.js';

// El adaptador es síncrono; nunca se aplican respuestas remotas sobre un formulario abierto.
export class SyncEngine {
  constructor({client,adapter,base=null,onStatus=()=>{},onCommit=()=>{}}) {
    Object.assign(this,{client,adapter,base,onStatus,onCommit});
    this.running=false;this.pending=null;this.retryAt=0;this.lastWrite=0;
  }
  status(kind,message) {this.onStatus({kind,message});}
  stop() {this.stopped=true;this.client.token='';}
  async run(choices=null) {
    if(this.running||this.stopped)return;
    if(globalThis.navigator?.onLine===false) {this.status('offline','Sin conexión · Cambios pendientes en este dispositivo');return;}
    if(this.pending&&!choices) {this.status('conflict','Hay cambios en conflicto. Revisa qué versión conservar.');return;}
    if(Date.now()<this.retryAt) {this.status('error','GitHub ha limitado el acceso. Se reintentará más tarde.');return;}
    try {
      if(!this.adapter.canApply()) {this.status('pending','Termina la edición para sincronizar.');return;}
    } catch {this.status('error','No se pudieron leer los datos locales. No se ha enviado ningún cambio.');return;}
    this.running=true;
    this.status('syncing','Sincronizando con GitHub…');
    try {
      let remote=await this.client.read(!!choices);
      if(this.stopped)return;
      if(!remote.value)throw new GitHubError('El archivo compartido ya no existe. Revisa la conexión antes de publicar datos.');
      remote.value=this.adapter.normalize?this.adapter.normalize(remote.value):remote.value;
      if(this.base&&this.adapter.normalize)this.base=this.adapter.normalize(this.base);
      this.adapter.validate(remote.value);
      let source=this.adapter.snapshot();
      this.adapter.validate(source);
      if(!this.base)throw new GitHubError('Completa la primera conexión antes de sincronizar.');
      let selected=choices;
      if(choices&&(!this.pending||this.pending.sha!==remote.sha||!equal(this.pending.local,source)))selected=null;
      this.pending=null;
      for(let attempt=0;attempt<3;attempt++) {
        const merged=mergeShared(this.base,source,remote.value,selected||{});
        if(merged.conflicts.length) {
          this.pending={...merged,sha:remote.sha,local:structuredClone(source)};
          this.status('conflict','Hay cambios en la misma receta, comida o producto. Elige qué versión conservar.');return;
        }
        this.adapter.validate(merged.value);
        if(!equal(merged.value,remote.value)) {
          const delay=Math.max(0,1000-(Date.now()-this.lastWrite));if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
          if(this.stopped)return;
          try {this.lastWrite=Date.now();remote=await this.client.write(merged.value,remote.sha);}
          catch(error) {
            if((error.status===409||error.status===422)&&attempt<2) {
              remote=await this.client.read(true);if(!remote.value)throw error;if(this.adapter.normalize)remote.value=this.adapter.normalize(remote.value);this.adapter.validate(remote.value);source=this.adapter.snapshot();selected=null;continue;
            }
            throw error;
          }
        }
        if(this.stopped)return;
        // La combinación ya está confirmada en GitHub (también al resolver un conflicto).
        // Hasta aplicarla, el snapshot local usado es la base de las nuevas ediciones.
        // Conservarlo permite reanudar si se abre un formulario o se recarga la página.
        if(!equal(this.base,source)) {
          this.base=structuredClone(source);
          this.onCommit(this.base);
        }
        // Puede haber ediciones mientras la escritura viajaba a GitHub.
        if(!this.adapter.canApply()) {this.status('pending','GitHub ha respondido. Termina la edición para recibir los cambios.');return;}
        const latest=this.adapter.snapshot();
        const refreshed=mergeShared(source,latest,remote.value);
        if(refreshed.conflicts.length&&!equal(latest,source)) {
          this.pending={...refreshed,sha:remote.sha,local:structuredClone(latest)};
          this.status('conflict','Han coincidido cambios durante el guardado. Revisa las versiones.');return;
        }
        // Si la fuente no cambió, el resultado de la resolución explícita prevalece.
        const value=equal(latest,source)?merged.value:refreshed.value;
        this.adapter.validate(value);
        if(!equal(value,latest))this.adapter.apply(value);
        this.base=structuredClone(remote.value);
        this.onCommit(this.base);
        const upToDate=equal(this.adapter.snapshot(),this.base);
        this.status(upToDate?'saved':'pending',upToDate?'Guardado en GitHub':'Hay cambios recientes pendientes de guardar.');return;
      }
    } catch(error) {
      if(this.stopped)return;
      this.retryAt=error.retryAt||0;
      if(error.status===401)this.stopped=true;
      this.status(error.status===401?'auth-error':'error',error instanceof GitHubError?error.message:'No se pudo completar la sincronización. Tus cambios locales se conservan.');
    } finally {this.running=false;}
  }
}
