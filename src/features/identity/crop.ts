export type Kind = "avatar" | "cover";
export const sizes = {avatar:[320,320],cover:[1200,720]} as const;
export const center = {x:50,y:50,zoom:100};

export function crop(width:number,height:number,kind:Kind,position:typeof center) {
  const [w,h] = sizes[kind];
  const {x,y,zoom} = position;
  if (![width,height,x,y,zoom].every(Number.isFinite) || width<1 || height<1 ||
      width*height>32000000 || zoom<100 || zoom>300 || x<0 || x>100 || y<0 || y>100)
    throw new Error("Dimensiones o encuadre no admitidos");
  const scale = Math.min(width/w,height/h)*100/zoom;
  const sw = w*scale, sh = h*scale;
  return {sx:(width-sw)*x/100,sy:(height-sh)*y/100,sw,sh,w,h};
}

export function accepts(type:string,bytes:number) {
  return ["image/jpeg","image/png","image/webp"].includes(type) && bytes>0 && bytes<=10*1024*1024;
}
