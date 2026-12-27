const $=id=>document.getElementById(id),icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+({
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1M12 17v.1',
lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
upload:'M12 16V3m-6 6 6-6 6 6M3 15v5h18v-5',down:'M12 3v13m-6-6 6 6 6-6M3 16v5h18v-5',
play:'M6 3l14 9-14 9z',pause:'M8 4v16m8-16v16',cut:'M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 8l13 13M8 16L21 3',
Vocals:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6',
Music:'M9 17V5l12-2v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
vol:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6'
})[k]+'"/></svg>'
document.querySelectorAll('i').forEach(el=>el.outerHTML=icon(el.dataset.i))
let ctx,input,stems,duration=120,pos=0,offset=0,nodes=[],gains=[],worker,original=false,muted=[false,false],url,session=0
let names,solo=-1;const solos=[],rate=44100,canv=[],levels=[],speakers=[],clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
let bufferCache=new WeakMap()
function mixer(deep){
 bufferCache=new WeakMap()
 names=deep?['Vocals','Drums','Bass','Other']:['Vocals','Music']
 $('tracks').replaceChildren();canv.length=levels.length=speakers.length=solos.length=0
 solo=-1;muted=names.map(()=>false)
 document.body.classList.toggle('four',deep)
 $('choice').replaceChildren(new Option('Karaoke (music only)','music'),...names.slice(0,deep?4:1).map((n,i)=>new Option(n+' only',String(i))),new Option('Edited mix','mix'))
 names.forEach((name,j)=>{
 let d=document.createElement('div');d.className='track'
 d.innerHTML='<div class=label><span>'+icon(j?'Music':'Vocals')+name+'</span><div class=mini><button disabled aria-label="Mute '+name+'">'+icon('vol')+'</button><input disabled type=range min=0 max=100 aria-label="'+name+' volume" value="'+(j?69:86)+'"></div></div><div class=waveBox><canvas class=wave></canvas></div>'
 $('tracks').append(d)
 let c=canv[j]=d.querySelector('canvas'),level=levels[j]=d.querySelector('input'),btn=speakers[j]=d.querySelector('button')
 const soloBtn=solos[j]=document.createElement('button')
 soloBtn.className='solo';soloBtn.textContent='Solo';soloBtn.setAttribute('aria-label','Solo '+name);soloBtn.disabled=true
 d.querySelector('.label').append(soloBtn)
 soloBtn.onclick=()=>{solo=solo===j?-1:j;if(solo===j)muted[j]=false;adjust()}
 btn.onclick=()=>{solo=-1;muted[j]=!muted[j];adjust()}
 level.oninput=()=>{muted[j]=false;adjust()}
 c.onclick=e=>{if(stems&&!worker)jump(e.offsetX/c.clientWidth*duration)}
})
}
mixer(false)
function draw(){
 document.querySelector('.ruler').innerHTML=Array.from({length:9},(_,i)=>'<span>'+clock(duration*i/8)+'</span>').join('')
 canv.forEach((c,j)=>{
 let w=c.clientWidth,h=c.clientHeight;c.width=w*2;c.height=h*2
 let g=c.getContext('2d');g.scale(2,2);g.fillStyle=j?'#ad91ff':'#ff8459'
 let seed=72+j,r=()=>((seed=seed*16807%2147483647)/2147483647),ch=stems?.[j][0]
 for(let x=0;x<w;x+=2.3){
 let t=x/w,y=0
 if(ch){for(let i=Math.floor(t*ch.length);i<Math.min(ch.length,(x+2.3)/w*ch.length);i+=5)y=Math.max(y,Math.abs(ch[i]));y=Math.pow(y,.62)}
 else{
 let shape=j?[.18,.35,.61,.43,.72,.4,.33,.6,.76,.51,.32,.41,.83,.65,.49,.3,.54,.71,.55,.34,.66,.61,.49,.25,.16]:[.02,.08,.73,.36,.54,.03,.04,.43,.86,.46,.2,.03,.05,.62,.8,.28,.42,.02,.08,.41,.78,.43,.28,.13,.02]
 let k=t*24|0;y=(shape[k]+(shape[k+1]-shape[k])*(t*24-k))*(.45+r()*.87)
 }
 let a=Math.max(1,Math.min(1,y)*h*.46);g.fillRect(x,h/2-a,1.45,2*a)
 }
 if(stems){g.fillStyle='#0c0c11aa';g.fillRect(0,0,start()/duration*w,h);g.fillRect(end()/duration*w,0,w,h)}
 });render()
}
const start=()=>+$('from').value,end=()=>Math.min(duration,+$('to').value),vol=j=>muted[j]||(solo>=0&&solo!==j)?0:levels[j].value/100
function render(){
 let c=canv[0],fraction=stems?pos/duration:.396
 $('line').style.left=c.parentElement.offsetLeft+c.clientWidth*fraction+'px'
 $('console').style.setProperty('--pos',fraction*100+'%')
 $('time').textContent=clock(pos)+' / '+clock(duration);$('seek').value=pos
}
function invalidate(){$('msg').textContent='';if(url)URL.revokeObjectURL(url);url=null;$('download').hidden=true;$('save').hidden=false}
function adjust(){
 original=false;$('original').textContent='Hear original';invalidate()
 names.forEach((n,j)=>{solos[j].setAttribute('aria-pressed',solo===j);speakers[j].innerHTML=icon(muted[j]?'mute':'vol');speakers[j].setAttribute('aria-label',(muted[j]?'Unmute ':'Mute ')+n);canv[j].classList.toggle('muted',!vol(j));levels[j].title=levels[j].value+'%';if(gains[j])gains[j].gain.value=vol(j)})
}
function pause(){
 nodes.forEach(n=>n.stop());nodes=[];gains=[];$('play').innerHTML=icon('play');$('play').ariaLabel='Play'
}
function play(){
 if(pos>=end()||pos<start())pos=start()
 ctx.resume()
 nodes=stems.map((pair,j)=>{
 let buf=bufferCache.get(pair);if(!buf){buf=ctx.createBuffer(2,pair[0].length,rate);pair.forEach((a,c)=>buf.copyToChannel(a,c));bufferCache.set(pair,buf)}
 let node=ctx.createBufferSource(),gain=ctx.createGain();gain.gain.value=original?1:vol(j);gains.push(gain);node.buffer=buf;node.connect(gain).connect(ctx.destination);return node})
 const when=ctx.currentTime+.03;offset=when-pos;nodes.forEach(n=>n.start(when,pos,end()-pos))
 $('play').innerHTML=icon('pause');$('play').ariaLabel='Pause'
}
function tick(){if(nodes.length){pos=Math.min(end(),Math.max(start(),ctx.currentTime-offset));if(pos>=end())pause();render()}requestAnimationFrame(tick)}
function jump(t){let active=nodes.length;pause();pos=Math.max(start(),Math.min(end(),t));render();if(active&&pos<end())play()}
$('play').onclick=()=>nodes.length?pause():play()
$('seek').oninput=e=>jump(+e.target.value)
$('original').onclick=()=>{original=!original;$('original').textContent=original?'Hear edits':'Hear original';gains.forEach((g,j)=>g.gain.value=original?1:vol(j))}
function defaults(){pause();pos=0;solo=-1;muted=names.map(()=>false);levels.forEach(l=>l.value=100);$('from').value=0;$('to').value=Math.ceil(duration*100)/100;$('seek').max=duration;adjust();draw()}
$('undo').onclick=defaults
for(let k of ['from','to'])$(k).onchange=()=>{
 $('to').value=Math.max(.05,Math.min(duration,end()||duration));$('from').value=Math.max(0,Math.min(end()-.05,start()));jump(start());invalidate();draw()
}
function state(busy=false,message=''){
 $('msg').textContent=message;$('busy').hidden=!busy;$('start').hidden=busy||!!stems;$('editor').hidden=busy||!stems;$('intro').hidden=!!stems;$('heading').hidden=!stems;$('reset').disabled=busy
 document.body.classList.toggle('edited',!!stems)
 ;[...levels,...speakers,...solos].forEach(el=>el.disabled=busy||!stems)
 document.querySelector('progress').removeAttribute('value');draw()
}
function finish(message=''){session++;worker?.terminate();worker=null;state(false,message)}
$('cancel').onclick=()=>finish('Cancelled.')
$('reset').onclick=()=>{pause();aiTracks=twoSettings=fourSettings=input=stems=null;mixer(false);duration=120;invalidate();muted=[false,false];levels.forEach((l,j)=>l.value=j?69:86);adjust();finish()}
let aiTracks=null,twoSettings=null,fourSettings=null
function showMix(four){
 pause()
 const snapshot={levels:levels.map(l=>l.value),muted:[...muted],pick:$('choice').value}
 if(names.length===4)fourSettings=snapshot
 else twoSettings=snapshot
 const settings=four?fourSettings:twoSettings
 stems=four?aiTracks:[aiTracks[0],input.map((ch,c)=>ch.map((x,i)=>x-aiTracks[0][c][i]))]
 mixer(four)
 levels.forEach((l,j)=>{let k=j?1:0;l.value=settings?.levels[j]??snapshot.levels[k];muted[j]=settings?.muted[j]??snapshot.muted[k]})
 $('choice').value=settings?.pick??'music'
 $('ai').hidden=true
 $('mode').textContent=four?'Demucs AI · Instruments':'Demucs AI · Vocals & Music'
 $('instruments').textContent=four?'Back to vocals and music':'Separate instruments'
 $('detail').textContent=four?'Other includes guitar, keys and remaining sounds.':'Optional · Open drums, bass and other instruments.'
 adjust();finish()
}
function split(deep,four=false){
 pause();invalidate();state(true,deep?'Loading Demucs · 98 MB download. Keep this tab open.':'Separating vocals and music…')
 worker=new Worker('split.js',{type:'module'})
 let fail=()=>finish(deep?'AI unavailable. Your Quick tracks are still here. Try a desktop with internet access.':'Could not process this recording. Try a shorter file.')
 worker.onerror=fail
 worker.onmessage=({data:d})=>{
 if(d.error)return fail()
 if(d.p!=null){document.querySelector('progress').value=d.p;if(deep)$('msg').textContent='Running Demucs on your device · '+Math.floor(d.p*100)+'%';return}
 if(deep){aiTracks=d.tracks;showMix(four);return}
 aiTracks=twoSettings=fourSettings=null
 stems=d.tracks;mixer(false)
 $('instruments').textContent='Separate instruments'
 $('detail').textContent='Optional · Split music into drums, bass and other instruments with AI.'
 $('ai').hidden=false;$('mode').textContent='Vocals & Music · '+(input[0]===input[1]?'Mono estimate':'Stereo estimate')
 defaults();finish()
 }
 worker.postMessage({input,deep})
}
$('ai').onclick=()=>split(true)
$('instruments').onclick=()=>aiTracks?showMix(names.length===2):split(true,true)
async function load(file){
 if(!file||!$('busy').hidden)return
 pause();let id=++session;state(true,'Reading audio…')
 try{
 ctx??=new AudioContext({sampleRate:rate});ctx.resume()
 if(file.size>120*1024**2)throw Error('Choose a file under 120 MB.')
 if(file.type.startsWith('video/')&&!/\.(m4a|webm|ogg)$/i.test(file.name))throw Error('Please choose an audio file.')
 let raw=await file.arrayBuffer(),buf=await new OfflineAudioContext(2,1,rate).decodeAudioData(raw)
 if(id!==session)return
 if(buf.duration<.1||buf.duration>600)throw Error('Choose audio between 0.1 seconds and 10 minutes.')
 if(stems){pause();aiTracks=twoSettings=fourSettings=stems=null;mixer(false)}
 let left=buf.getChannelData(0);input=[left,buf.numberOfChannels>1?buf.getChannelData(1):left]
 duration=buf.duration;$('fileTitle').textContent=file.name;split(false)
 }catch(e){if(id===session)finish(e.message.match(/^(Choose|Please)/)?e.message:'Cannot read this file. For a voice message, save it to Files first. Try MP3, M4A or WAV in Safari or Chrome.')}
}

$('file').onchange=e=>{load(e.target.files[0]);e.target.value=''}
$('demo').onclick=async()=>{try{load(new File([await(await fetch('demo.mp3')).blob()],'Studio sample.mp3',{type:'audio/mpeg'}))}catch{finish('Sample unavailable.')}}
$('help').onclick=()=>$('info').showModal()
ondragover=e=>{e.preventDefault();document.body.classList.add('drag')}
ondragleave=()=>document.body.classList.remove('drag')
ondrop=e=>{e.preventDefault();ondragleave();load(e.dataTransfer.files[0])}
$('choice').onchange=invalidate
$('save').onclick=()=>{
 pause();let pick=$('choice').value,format=$('format').value
 const weights=names.map((_,j)=>pick==='mix'?vol(j):pick==='music'?(j&&!muted[j]?levels[j].value/100:0):+pick===j?levels[j].value/100:0)
 if(!weights.some(Boolean)){$('msg').textContent='Unmute the selected track or raise its volume first.';return}
 state(true,'Preparing '+format+'…')
 let lo=Math.round(start()*rate),hi=Math.round(end()*rate)
 const channels=[0,1].map(c=>{
 const out=new Float32Array(hi-lo)
 weights.forEach((w,j)=>{if(w){let ch=stems[j][c];for(let i=0;i<out.length;i++)out[i]+=ch[i+lo]*w}})
 return out
 })
 worker=new Worker('encode.js');worker.onerror=()=>finish('Encoding failed. Try a shorter selection.')
 worker.onmessage=({data:d})=>{
 if(!d.blob){document.querySelector('progress').value=d.p;return}
 let link=$('download');link.href=url=URL.createObjectURL(d.blob);link.download=$('fileTitle').textContent.replace(/\.[^.]+$/,'')+' - '+(pick==='music'?'Karaoke':pick==='mix'?'Mix':names[+pick])+'.'+format.toLowerCase();link.hidden=false;$('save').hidden=true;finish();link.click()
 }
 worker.postMessage({channels,format},channels.map(x=>x.buffer))
}
onresize=draw;draw();tick()
$('format').onchange=()=>{
 invalidate()
 const f=$('format').value
 $('save').innerHTML=icon('down')+'Save '+f
 $('download').textContent='Download '+f
 $('quality').textContent=f==='WAV'?'32-bit float WAV · 44.1 kHz · No additional compression':'320 kbps MP3 · 44.1 kHz · Lossy compression'
}
$('format').onchange()
const splash=$('splash')
splash.onclick=()=>splash.remove()
splash.onanimationend=e=>{if(e.target===splash)splash.remove()}
document.addEventListener('keydown',()=>splash.remove(),{once:true})
