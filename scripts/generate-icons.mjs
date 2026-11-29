import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

// Rasterización del monograma vectorial existente en icons/favicon.svg.
// El dibujo queda dentro del círculo central seguro de los iconos maskable.
const segments = [[14,21,22,43],[22,43,30,21],[38,43,38,21],[38,21,46,21],[46,21,50,25],[50,25,50,30],[50,30,46,34],[46,34,38,34]];
const background = [82,107,69], foreground = [247,247,240];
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
      if(segments.some(segment=>distance(px,py,segment)<=2.25))coverage++;
    }
    const ratio=coverage/(samples*samples),offset=y*(size*3+1)+1+x*3;
    for(let channel=0;channel<3;channel++)raw[offset+channel]=Math.round(background[channel]*(1-ratio)+foreground[channel]*ratio);
  }
  const header=Buffer.alloc(13);header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}
for(const size of [192,512])writeFileSync(new URL(`../icons/icon-vp-${size}.png`,import.meta.url),icon(size));
writeFileSync(new URL('../icons/icon-vp-maskable-512.png',import.meta.url),icon(512));
console.log('Iconos PNG generados a partir del monograma del proyecto.');
