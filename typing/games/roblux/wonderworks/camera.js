import {coords,BASE_SIZE} from './park.js';
export const PLOT_METERS=2.55;
export function cameraFrame({east=false,focused=false,cursor=0,width=700,height=450}={}){
 const aspect=width>0&&height>0?width/height:700/450;
 const [col,row]=coords(Number.isInteger(cursor)&&cursor>=0&&cursor<(east?70:BASE_SIZE)?cursor:0);
 const x=focused?(col-3.5)*PLOT_METERS:east?2.55:0;
 const z=focused?(row-3)*PLOT_METERS:.6;
 const vertical=focused?Math.max(4.1,4.5/aspect):Math.max(east?14.5:13,(east?17:14.5)/aspect);
 return {x,y:focused?.8:0,z,vertical,horizontal:vertical*aspect};
}
