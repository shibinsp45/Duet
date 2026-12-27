import {quick,ai} from './engine.js'
onmessage=async({data:{input,deep}})=>{
 try{
 const progress=p=>postMessage({p})
 let tracks
 if(deep)tracks=await ai(input,progress)
 else{
 const vocals=quick(input,progress)
 tracks=[vocals,input.map((ch,c)=>ch.map((x,i)=>x-vocals[c][i]))]
 }
 postMessage({tracks},[...new Set(tracks.flat().map(x=>x.buffer))])
 }catch(e){postMessage({error:e.message})}
}
