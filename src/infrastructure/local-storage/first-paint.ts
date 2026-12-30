import { sceneForHour } from "@/domain/dates";
import { keyFor } from "./envelope";

/**
 * Runs before the app loads and puts the saved style and time of day on <html>,
 * so the page doesn't flash the colors of another theme.
 */
export const firstPaint = `(()=>{
let saved={};
try{saved=JSON.parse(localStorage.getItem(${JSON.stringify(keyFor("settings"))})).data||{}}catch{}
const {scene,artStyle}=saved,root=document.documentElement.dataset;
root.scene=scene&&scene!=="auto"?scene:(${sceneForHour.toString()})(new Date().getHours());
if(artStyle)root.art=artStyle;
})()`;
