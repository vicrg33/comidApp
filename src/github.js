const clone = value => value===undefined ? undefined : structuredClone(value);
export function stable(value) {
  if(value===undefined)return 'undefined';
  if(Array.isArray(value))return `[${value.map(stable).join(',')}]`;
  if(value&&typeof value==='object')return `{${Object.keys(value).sort().map(k=>`${JSON.stringify(k)}:${stable(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}
export const equal = (a,b) => stable(a)===stable(b);

export function mergeShared(base, local, remote, choices = {}) {
  const conflicts=[];
  function merge(b,l,r,path=[]) {
    if(equal(l,r))return clone(l);
    if(equal(l,b))return clone(r);
    if(equal(r,b))return clone(l);
    const id=JSON.stringify(path);
    const atomic=(path[0]==='recipes'&&path[1]==='recipes'&&path.length===3)||(path[0]==='menu'&&path[1]==='weeks'&&path[3]==='days'&&path.length===6)||(path.includes('shopping')&&path.includes('items')&&path.length===6);
    const conflict=()=>{
      if(choices[id]==='local')return clone(l);
      if(choices[id]==='remote')return clone(r);
      conflicts.push({id,path,local:clone(l),remote:clone(r)});return clone(r);
    };
    if(atomic)return conflict();
    if(path.at(-1)==='seedBatches'&&[b,l,r].every(v=>v===undefined||Array.isArray(v)))return [...new Set([...(l||[]),...(r||[])])].sort();
    const objects=[b,l,r].every(v=>v&&typeof v==='object'&&!Array.isArray(v));
    if(objects) {
      const result=Object.create(null);
      for(const key of new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])) {
        const value=merge(b[key],l[key],r[key],[...path,key]);if(value!==undefined)result[key]=value;
      }
      return result;
    }
    // Un objeto añadido a ambos lados puede combinarse si ambos parten del vacío.
    if(b===undefined&&l&&r&&typeof l==='object'&&typeof r==='object'&&!Array.isArray(l)&&!Array.isArray(r))return merge({},l,r,path);
    if(Array.isArray(l)&&Array.isArray(r)&&(Array.isArray(b)||b===undefined)) {
      if(path.at(-1)==='days'&&l.length===7&&r.length===7)return l.map((_,i)=>merge(b?.[i],l[i],r[i],[...path,String(i)]));
      if(path.at(-1)==='recipes'||path.at(-1)==='items') {
        if(![...(b||[]),...l,...r].every(v=>v&&typeof v.id==='string'))return conflict();
        const maps=[b||[],l,r].map(rows=>new Map(rows.map(row=>[row.id,row]))),result=[];
        for(const key of new Set([...r.map(v=>v.id),...l.map(v=>v.id),...(b||[]).map(v=>v.id)])) {
          const value=merge(maps[0].get(key),maps[1].get(key),maps[2].get(key),[...path,key]);if(value!==undefined)result.push(value);
        }
        return result;
      }
    }
    return conflict();
  }
  return {value:merge(base,local,remote),conflicts};
}

export function validateConfig(config) {
  if(!config||typeof config.owner!=='string'||typeof config.repo!=='string'||!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/.test(config.owner)||!/^[a-zA-Z0-9_.-]+$/.test(config.repo)||['.','..'].includes(config.repo)||typeof config.branch!=='string'||!config.branch.trim())throw new Error('Introduce usuario, repositorio y rama válidos.');
  return {owner:config.owner,repo:config.repo,branch:config.branch};
}
export function toBase64(value) {
  const bytes=new TextEncoder().encode(JSON.stringify(value,null,2)+'\n');
  if(bytes.length>900_000)throw new Error('Los datos superan el tamaño admitido para esta versión. No se han enviado.');
  let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);
  return btoa(binary);
}
export function fromBase64(value) {
  const binary=atob(value.replace(/\s/g,''));
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(binary,c=>c.charCodeAt(0))));
}
export class GitHubError extends Error {
  constructor(message,status=0,retryAt=0) {super(message);this.name='GitHubError';this.status=status;this.retryAt=retryAt;}
}
export class GitHubClient {
  // fetch del navegador debe ejecutarse con el contexto global, no con el cliente como receptor.
  constructor(config,token,fetcher=globalThis.fetch.bind(globalThis)) {this.config=validateConfig(config);this.token=token;this.fetcher=fetcher;this.cached=null;}
  async request(path,options={}) {
    let response;
    try {
      response=await this.fetcher(`https://api.github.com/repos/${encodeURIComponent(this.config.owner)}/${encodeURIComponent(this.config.repo)}${path}`,{...options,cache:'no-store',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000),headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10',Authorization:`Bearer ${this.token}`,...options.headers}});
    } catch {throw new GitHubError('No se pudo conectar con GitHub. Los cambios siguen pendientes en este dispositivo.');}
    if(response.status===304)return response;
    if(!response.ok) {
      const limited=response.status===429||(response.status===403&&response.headers.get('x-ratelimit-remaining')==='0');
      const retrySeconds=Number(response.headers.get('retry-after')||60),reset=Number(response.headers.get('x-ratelimit-reset')||0)*1000;
      const retryAt=limited||response.status===403?Math.max(Date.now()+Math.max(60,retrySeconds)*1000,reset):0;
      const messages={401:'El token no es válido o ha caducado. Cámbialo en Ajustes.',403:'GitHub ha rechazado el acceso. Revisa el token y los permisos Contents de lectura/escritura.',404:'No se encontró el repositorio, la rama o el archivo. Revisa la conexión.',409:'Otra escritura ha cambiado los datos.',422:'GitHub rechazó la escritura. Comprueba la rama y sus reglas.'};
      throw new GitHubError(limited?'GitHub ha limitado las peticiones. Se esperará antes de reintentar.':messages[response.status]||'GitHub no pudo completar la operación.',response.status,retryAt);
    }
    return response;
  }
  async verifyRepository() {
    const response=await this.request('');const info=await response.json();
    if(info.private)throw new GitHubError('Este proyecto requiere el repositorio público acordado.');
    await this.request(`/branches/${encodeURIComponent(this.config.branch)}`);
    return info;
  }
  async read(force=false) {
    const headers={};if(!force&&this.cached?.etag)headers['If-None-Match']=this.cached.etag;
    let response;
    try {response=await this.request(`/contents/data/shared.json?ref=${encodeURIComponent(this.config.branch)}`,{headers});}
    catch(error) {if(error.status===404)return {value:null,sha:null};throw error;}
    if(response.status===304) {if(!this.cached)throw new GitHubError('No hay datos locales para esta respuesta de GitHub.');return clone(this.cached);}
    const file=await response.json();
    if(file.type!=='file'||file.encoding!=='base64'||typeof file.content!=='string'||typeof file.sha!=='string')throw new GitHubError('El archivo compartido no tiene un formato admitido.');
    let value;try {value=fromBase64(file.content);}catch{throw new GitHubError('El JSON compartido no es válido. No se han reemplazado tus datos.');}
    this.cached={value,sha:file.sha,etag:response.headers.get('etag')};return clone(this.cached);
  }
  async write(value,sha) {
    const body={message:'Actualizar datos de Nuestro menú',branch:this.config.branch,content:toBase64(value)};if(sha)body.sha=sha;
    const response=await this.request('/contents/data/shared.json',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const saved=await response.json();
    if(!saved.content?.sha)throw new GitHubError('GitHub no confirmó la versión guardada. Revisa la sincronización antes de continuar.');
    this.cached={value:clone(value),sha:saved.content.sha,etag:null};return clone(this.cached);
  }
}
