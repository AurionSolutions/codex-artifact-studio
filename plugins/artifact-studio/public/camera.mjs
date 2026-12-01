export const clampZoom=z=>Math.min(2,Math.max(.08,z));
export function zoomAt(c,x,y,z){z=clampZoom(z);const k=z/c.z;return {z,x:x-(x-c.x)*k,y:y-(y-c.y)*k};}
export function fitCamera(frames,w,h,pad=56){if(!frames.length)return {x:w/2,y:h/2,z:.45};const l=Math.min(...frames.map(f=>f.x)),t=Math.min(...frames.map(f=>f.y)),r=Math.max(...frames.map(f=>f.x+f.width)),b=Math.max(...frames.map(f=>f.y+f.height));const z=clampZoom(Math.min(1,(w-2*pad)/Math.max(1,r-l),(h-2*pad)/Math.max(1,b-t)));return {z,x:(w-(r+l)*z)/2,y:(h-(b+t)*z)/2};}
export const interpolate=(a,b,k)=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,z:a.z+(b.z-a.z)*k});
export function normalizedPoint(rect,x,y){return {x:Math.max(0,Math.min(1,(x-rect.left)/Math.max(1,rect.width))),y:Math.max(0,Math.min(1,(y-rect.top)/Math.max(1,rect.height)))};}
