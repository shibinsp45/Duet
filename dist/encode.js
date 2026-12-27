onmessage=({data:{channels,format}})=>{
 const n=channels[0].length
 if(format==='WAV'){
   const buf=new ArrayBuffer(56+n*8),view=new DataView(buf)
   const str=(i,t)=>[...t].forEach((ch,j)=>view.setUint8(i+j,ch.charCodeAt(0)))
   const u32=(i,x)=>view.setUint32(i,x,true),u16=(i,x)=>view.setUint16(i,x,true)
   str(0,'RIFF');u32(4,buf.byteLength-8);str(8,'WAVEfmt ');u32(16,16);u16(20,3);u16(22,2)
   u32(24,44100);u32(28,352800);u16(32,8);u16(34,32);str(36,'fact');u32(40,4);u32(44,n);str(48,'data');u32(52,n*8)
   for(let i=0;i<n;i++){view.setFloat32(56+i*8,channels[0][i],true);view.setFloat32(60+i*8,channels[1][i],true)}
   postMessage({blob:new Blob([buf],{type:'audio/wav'})});return
 }
 importScripts('lame.js')
 const enc=new lamejs.Mp3Encoder(2,44100,320),parts=[]
 let peak=1
 for(const ch of channels)for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(ch[i]))
 for(let i=0;i<n;i+=1152){
 const block=channels.map(ch=>Int16Array.from(ch.subarray(i,i+1152),x=>Math.round(x*32767/peak)))
 parts.push(enc.encodeBuffer(...block))
 if(!(i%115200))postMessage({p:i/n})
 }
 parts.push(enc.flush())
 postMessage({blob:new Blob(parts,{type:'audio/mpeg'})})
}
