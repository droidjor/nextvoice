export function inspectTake(name:string,size:number):"audio"|"video"|null {
  if (!Number.isSafeInteger(size) || size<=0) return null;
  if (/\.mp4$/i.test(name) && size<=20*1024*1024) return "video";
  if (/\.mp3$/i.test(name) && size<=3*1024*1024) return "audio";
  return null;
}

export function fits(seconds:number) {
  return Number.isFinite(seconds) && seconds>0 && seconds<=30;
}

export function clock(seconds:number) {
  return "0:"+String(Math.ceil(seconds)).padStart(2,"0");
}

export function replaceTake<T>(items:readonly [T,T],slot:0|1,next:T):[T,T] {
  return slot===0 ? [next,items[1]] : [items[0],next];
}
