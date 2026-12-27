import {fft,ifft} from './dsp.js'
export function quick([l,r],progress){
 const N=2048,H=512,n=l.length,w=Float32Array.from({length:N},(_,i)=>Math.sin(i*Math.PI/N)),v=new Float32Array(n),a=new Float32Array(N),b=a.slice(),avg=a.slice()
 let stereo=0,energy=0
 for(let i=0;i<n;i+=8){stereo+=(l[i]-r[i])**2;energy+=l[i]**2+r[i]**2}
 const mono=stereo<energy*.001
 for(let t=-3*H;t<n;t+=H){
 for(let i=0;i<N;i++){let x=l[t+i]||0,y=r[t+i]||0;a[i]=(x+y)*w[i]*.5;b[i]=(x-y)*w[i]*.5}
 let m=fft(a),s=fft(b)
 for(let k=0;k<=N/2;k++){
 let p=m.real[k]**2+m.imag[k]**2,q=s.real[k]**2+s.imag[k]**2,f=k*44100/N
 avg[k]=avg[k]*.984+p*.016
 let mask=(mono?p/(p+avg[k]*1.8+1e-10):p/(p+q*6+1e-10))**1.6/(1+(96/(f||1))**6+(f/10500)**6)
 m.real[k]*=mask;m.imag[k]*=mask
 if(k&&k<N/2){m.real[N-k]=m.real[k];m.imag[N-k]=-m.imag[k]}
 }
 let z=ifft(m.real,m.imag).real
 for(let i=Math.max(-t,0);i<N&&i+t<n;i++)v[i+t]+=z[i]*w[i]*.5
 if(!(t%65536))progress(t/n)
 }
 return [v,v]
}
export async function ai(data,progress,archive){
 const {ONNXHTDemucs}=await import('./model.js'),{separateTracks}=await import('./apply.js')
 if(!archive){
 let res=await fetch('https://registry.npmjs.org/demucs/-/demucs-1.0.0.tgz',{cache:'force-cache',signal:AbortSignal.timeout(180000)})
 if(!res.ok)throw Error('Model download failed')
 archive=await res.blob()
 }
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await archive.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('')
 if(hash!=='83aadd00d48cd2a0c2e81e2a35616f4fa41a41f5c07efcc4a5c1959377b4ec42')throw Error('Invalid model')
 let bytes=new Uint8Array(await new Response(archive.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),i=0
 while(i<bytes.length){
 let h=new TextDecoder().decode(bytes.subarray(i,i+130)),size=parseInt(h.slice(124)+new TextDecoder().decode(bytes.subarray(i+130,i+136)),8)
 i+=512
 if(h.startsWith('package/htdemucs.onnx')){bytes=bytes.subarray(i,i+size);break}
 i+=Math.ceil(size/512)*512
 }
 progress(.05)
 let model=await ONNXHTDemucs.init(bytes)
 bytes=null
 let result=await separateTracks(model,{channelData:data,sampleRate:44100},(j,n)=>progress(.1+.9*j/n))
 const tracks=['vocals','drums','bass'].map(key=>{
   const pair=result[key].channelData
   for(let c=0;c<2;c++){
    const ch=pair[c],alt=pair[1-c]
    for(let i=0;i<ch.length;i++)if(!Number.isFinite(ch[i]))ch[i]=Number.isFinite(alt[i])?alt[i]:0
   }
   return pair
 })
 // Keep the remainder in Other so that all tracks together reproduce the input.
 const other=result.other.channelData
 for(let c=0;c<2;c++){
   const [v,d,b]=tracks.map(pair=>pair[c])
   for(let i=0;i<v.length;i++)other[c][i]=data[c][i]-v[i]-d[i]-b[i]
 }
 return [...tracks,other]
}
