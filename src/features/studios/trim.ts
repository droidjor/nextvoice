export const rate = 48000;
export const maxMs = 30000;
export const minMs = 100;
export const sourceMs = 300000;
export const sourceBytes = 30*1024*1024;
export const bytesPerMs = rate/1000*4;

export function eligible(name:string,bytes:number) {
  return /\.mp3$/i.test(name) && bytes>0 && bytes<=sourceBytes;
}

export function validRange(start:number,end:number,total:number) {
  return [start,end,total].every(Number.isInteger) && total<=sourceMs &&
    start>=0 && end<=total && end-start>=minMs && end-start<=maxMs;
}

export function seconds(value:number) {
  return (value/1000).toFixed(3).replace(".",",");
}

export function parseSeconds(value:string) {
  const clean=value.trim().replace(",",".");
  if (!/^\d{1,3}(?:\.\d{1,3})?$/.test(clean)) return NaN;
  return Math.round(Number(clean)*1000);
}

export function cut(left:Float32Array,right:Float32Array,start:number,end:number) {
  const frames=rate/1000;
  if (left.length!==right.length || !validRange(start,end,Math.floor(left.length/frames)))
    throw new Error("Selección no válida");
  const buffer=new ArrayBuffer((end-start)*bytesPerMs);
  const out=new DataView(buffer);
  const sample=(v:number)=>Math.max(-32768,Math.min(32767,Math.round(v*32768)));
  for (let i=start*frames,j=0;i<end*frames;i++,j+=4) {
    out.setInt16(j,sample(left[i]),true);
    out.setInt16(j+2,sample(right[i]),true);
  }
  return buffer;
}

export function playheadPercent(start:number,end:number,total:number,elapsedSeconds:number) {
  const position=Math.min(end,start+Math.max(0,elapsedSeconds)*1000);
  return 100*position/total;
}
