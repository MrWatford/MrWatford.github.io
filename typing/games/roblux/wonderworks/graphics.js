const low=Object.freeze({mode:'low',shadows:false,antialias:false,pixelRatio:1,frameMs:31,leafClusters:4,leafDetail:0});
const standard=Object.freeze({mode:'standard',shadows:true,antialias:true,pixelRatio:1.6,frameMs:15,leafClusters:5,leafDetail:1});
export const parkGraphics=({touch=false,quality=null}={})=>touch||quality==='low'?low:standard;
