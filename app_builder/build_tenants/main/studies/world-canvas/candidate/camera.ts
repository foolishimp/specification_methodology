export type Point = {x:number;y:number}
export type Camera = Point & {k:number}
type Frame = {w:number;h:number}

export function project(p:Point,c:Camera,s:Frame):Point {
  return {x:(p.x-c.x)*c.k+s.w/2,y:(p.y-c.y)*c.k+s.h/2}
}
export function unproject(p:Point,c:Camera,s:Frame):Point {
  return {x:(p.x-s.w/2)/c.k+c.x,y:(p.y-s.h/2)/c.k+c.y}
}
export function zoomAt(c:Camera,p:Point,factor:number,s:Frame):Camera {
  const anchor=unproject(p,c,s)
  const k=Math.max(.025,Math.min(3.4,c.k*factor))
  return {x:anchor.x-(p.x-s.w/2)/k,y:anchor.y-(p.y-s.h/2)/k,k}
}
export function fit(points:Point[],s:Frame):Camera {
  if (!points.length) return {x:0,y:0,k:1}
  const x=points.map(p=>p.x),y=points.map(p=>p.y)
  const x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y)
  return {x:(x0+x1)/2,y:(y0+y1)/2-15,
    k:Math.max(.000001,Math.min(1.25,(s.w-32)/(x1-x0+298),(s.h-48)/(y1-y0+272)))}
}
