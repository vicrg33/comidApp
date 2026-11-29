import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

// Una sola geometría para SVG y PNG; dentro de la zona segura maskable.
const head = [[16,36],[16,17],[26,23],[38,23],[48,17],[48,36],[46,43],[40,48],[24,48],[18,43]];
const nose = [[29,38],[35,38],[32,41]];
const whiskers = [[11,33,21,36],[11,42,21,39],[53,33,43,36],[53,42,43,39]];
const mouth = [[32,41,32,43],[32,43,29,45],[32,43,35,45]];
const background = [82,107,69], foreground = [247,247,240];
function inside(x,y,points) {
  let result=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++) {
    const [ax,ay]=points[i],[bx,by]=points[j];
    if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)result=!result;
  }
  return result;
}
function cream(x,y) {
  const shape=inside(x,y,head)||whiskers.some(segment=>distance(x,y,segment)<=1);
  const features=Math.hypot(x-25,y-33)<=1.8||Math.hypot(x-39,y-33)<=1.8||inside(x,y,nose)||mouth.some(segment=>distance(x,y,segment)<=.75);
  return shape&&!features;
}
function distance(x,y,[ax,ay,bx,by]) {
  const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
  return Math.hypot(x-ax-t*dx,y-ay-t*dy);
}
function crc32(data) {
  let crc=0xffffffff;
  for(const byte of data) {
    crc^=byte;
    for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
  }
  return (crc^0xffffffff)>>>0;
}
function chunk(type,data) {
  const name=Buffer.from(type),length=Buffer.alloc(4),checksum=Buffer.alloc(4);
  length.writeUInt32BE(data.length);checksum.writeUInt32BE(crc32(Buffer.concat([name,data])));
  return Buffer.concat([length,name,data,checksum]);
}
function icon(size) {
  const raw=Buffer.alloc((size*3+1)*size),samples=4;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
    let coverage=0;
    for(let sy=0;sy<samples;sy++)for(let sx=0;sx<samples;sx++) {
      const px=(x+(sx+.5)/samples)*64/size,py=(y+(sy+.5)/samples)*64/size;
      if(cream(px,py))coverage++;
    }
    const ratio=coverage/(samples*samples),offset=y*(size*3+1)+1+x*3;
    for(let channel=0;channel<3;channel++)raw[offset+channel]=Math.round(background[channel]*(1-ratio)+foreground[channel]*ratio);
  }
  const header=Buffer.alloc(13);header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}
const polygon=points=>points.map(point=>point.join(',')).join(' ');
const lines=segments=>segments.map(([ax,ay,bx,by])=>`M${ax} ${ay}L${bx} ${by}`).join('');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#526b45"/><polygon points="${polygon(head)}" fill="#f7f7f0"/><path d="${lines(whiskers)}" fill="none" stroke="#f7f7f0" stroke-width="2" stroke-linecap="round"/><g fill="#526b45"><circle cx="25" cy="33" r="1.8"/><circle cx="39" cy="33" r="1.8"/><polygon points="${polygon(nose)}"/></g><path d="${lines(mouth)}" fill="none" stroke="#526b45" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>\n`;
for(const name of ['favicon-cat.svg','favicon.svg','favicon-vp.svg'])writeFileSync(new URL(`../icons/${name}`,import.meta.url),svg);
for(const size of [192,512]) {
  const png=icon(size);
  for(const prefix of ['icon-cat','icon-vp','icon'])writeFileSync(new URL(`../icons/${prefix}-${size}.png`,import.meta.url),png);
  if(size===512)for(const prefix of ['icon-cat','icon-vp','icon'])writeFileSync(new URL(`../icons/${prefix}-maskable-512.png`,import.meta.url),png);
}
console.log('Iconos de gato SVG y PNG generados, incluidas rutas anteriores de compatibilidad.');
