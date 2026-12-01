const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict');
process.chdir(require('node:path').resolve(__dirname,'..')); A.equal(process.version,'v24.20.0');
const ts=require('typescript'),{createInstrumenter}=require('istanbul-lib-instrument'),{createFileCoverage}=require('istanbul-lib-coverage');
const html=fs.readFileSync('index.html','utf8'),src=fs.readFileSync('game.ts','utf8');A.match(html,/<script[^>]+src="game.js"/);
const i=createInstrumenter({esModules:false,parserPlugins:['typescript']});
const js=ts.transpileModule(i.instrumentSync(src,'game.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
const puzzle=Array.from('530070000600195000098000060800060003400803001700020006060000280000419005000080079',Number);
const solution=Array.from('534678912672195348198342567859761423426853791713924856961537284287419635345286179',Number);
const saveFixture={puzzle,solution,values:puzzle,fixed:puzzle.map(Boolean),notes:Array.from({length:81},()=>[]),selected:40,selectedDifficulty:'medium',elapsedSeconds:7};
const sc=[];
function boot(spec={}){
 let saved=spec.saved===undefined?null:typeof spec.saved==='string'?spec.saved:JSON.stringify(spec.saved);
 let timer,focused,streamStopped=0,media=spec.media||'insecure',pixels=spec.pixels||puzzle,ocrAt=0;
 const ids=new Map,wh=new Map;
 class E {
   constructor(tag,attrs={}){this.tagName=tag;this.attrs={...attrs};this.hidden='hidden'in attrs;this.disabled='disabled'in attrs;this.children=[];this.dataset={};this.style={};this.events=new Map;this.value=attrs.value??'';this.cls=new Set;
   this.classList={add:(x)=>this.cls.add(x),remove:(x)=>this.cls.delete(x),contains:(x)=>this.cls.has(x)};this.textContent='';}
   get className(){return [...this.cls].join(' ');}
   set className(v){this.cls=new Set(String(v).split(/\s+/));}
   setAttribute(k,v){this.attrs[k]=String(v);}
   append(b){b.parent=this;this.children.push(b);}
   replaceChildren(){this.children=[];}
   querySelectorAll(s){if(s==='button')return this.children.filter(e=>e.tagName==='button');throw Error(s);}
   querySelector(s){const m=/^\[data-index="(\d+)"\]$/.exec(s);A.ok(m,s);return this.children.find(e=>e.dataset.index===m[1])??null;}
   closest(s){return s[0]==='.'&&this.cls.has(s.slice(1))?this:null;}
   addEventListener(n,f){A.ok(!this.events.has(n));this.events.set(n,f);}
   dispatchEvent(ev){if(this.events.has(ev.type))return this.fire(ev.type,{target:ev.target||this});if(this.parent&&ev.bubbles)return this.parent.fire(ev.type,{target:this});}
   fire(n,e={}){let p=false;const raw={target:this,preventDefault(){p=true},...e};const f=this.events.get(n);A.ok(f,'missing '+n+' on '+this.tagName);return {result:f(raw),get prevented(){return p;}};}
   showModal(){this.open=true;}
   close(){if(this.open){this.open=false;if(this.events.has('close'))this.fire('close');}}
   focus(){focused=this.dataset.index;}
   setPointerCapture(){}
 }
 class Select extends E {constructor(...a){super(...a);this.value='medium';}}
 class Button extends E{} class Dialog extends E{} class Input extends E{}
 class Video extends E {constructor(...a){super(...a);this.videoWidth=spec.videoWidth??810;this.videoHeight=810;} async play(){}}
 class Canvas extends E {
  getBoundingClientRect(){return {left:0,top:0,width:this.width,height:this.height};}
  getContext(type){A.equal(type,'2d');const owner=this;return {clearRect(){},fillRect(){},strokeRect(){},setLineDash(){},putImageData(){},drawImage(...arg){if(arg.length===9&&owner.width===150){const col=Math.floor(arg[1]/89),row=Math.floor(arg[2]/89);owner.ink=!!pixels[row*9+col];}},
    getImageData(){const data=new Uint8ClampedArray(150*150*4);data.fill(255);if(owner.ink)data.fill(0,0,3000*4);return {data};}};}
  toBlob(cb){cb(spec.captureFails?null:{type:'image/jpeg'});}
 }
 function make(tag,a={}){const Cl={select:Select,button:Button,input:Input,dialog:Dialog,video:Video,canvas:Canvas}[tag]||E;return new Cl(tag,a);}
 for(const m of html.matchAll(/<([\w-]+)\b([^>]+)>/g)){const a=Object.fromEntries([...m[2].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map(x=>[x[1],x[2]??'']));if(a.id)ids.set(a.id,make(m[1],a));}
 const doc=new E('document');doc.querySelector=s=>ids.get(s.slice(1))??null;doc.createElement=make;doc.head={append(script){queueMicrotask(()=>script.onerror());}};
 const w={get isSecureContext(){return media!=='insecure';},addEventListener:(n,f)=>wh.set(n,f),clearInterval:()=>timer=null,setInterval:f=>{timer=f;return 1;}};
 const nav={mediaDevices:{getUserMedia:async()=>{if(media!=='ok'){const e=new Error(media);e.name=media;throw e;}return{getTracks:()=>[{stop:()=>streamStopped++}]};}}};
 class TestImg {set src(url){A.match(url,/^blob:test/);queueMicrotask(()=>{if(spec.badImage)this.onerror();else {this.naturalWidth=810;this.naturalHeight=810;this.onload();}});}}
 const recognized=pixels.filter(Boolean);
 if(spec.ocr!=='missing') w.Tesseract={PSM:spec.psm?{SINGLE_CHAR:'10'}:undefined,createWorker:async(_,__,opts)=>({setParameters:async p=>A.equal(p.tessedit_char_whitelist,'123456789'),recognize:async()=>{opts.logger({status:'recognizing text'});return {data:{text:String(recognized[ocrAt++]??'')}}}})};
 const c=vm.createContext({Error,window:w,navigator:nav,document:doc,Element:E,HTMLElement:E,HTMLButtonElement:Button,HTMLDialogElement:Dialog,HTMLSelectElement:Select,HTMLInputElement:Input,HTMLVideoElement:Video,HTMLCanvasElement:Canvas,Image:TestImg,URL:{createObjectURL:()=> 'blob:test-fixture',revokeObjectURL(){}},Event:class{constructor(type,o={}){Object.assign(this,{type,...o});}},
 localStorage:{getItem:()=>saved,setItem:(k,v)=>{if(spec.denied)throw Error('readonly');saved=v;}}});
 vm.runInContext('let seed=2029;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)',c);
 vm.runInContext(js,c,{timeout:3000});
 const el=n=>{A.ok(ids.has(n),n);return ids.get(n);};
 const cell=n=>el('sudoku-board').children[n], select=n=>el('sudoku-board').fire('click',{target:cell(n)}), press=(key,x={})=>doc.fire('keydown',{key,...x}).prevented;
 const click=(id,x={})=>el(id).fire('click',x).result;
 const drain=()=>new Promise(r=>setImmediate(r));
 const crop=async(big=true)=>{const x=el('crop-canvas');x.fire('pointerdown',{clientX:1,clientY:1,pointerId:1});x.fire('pointermove',{clientX:big?808:8,clientY:big?808:8});x.fire('pointerup');};
 const photo=async(type='image/png')=>{el('image-input').files=[{type}];el('image-input').fire('change');await drain();};
 const b={el,cell,select,press,click,snapshot:()=>JSON.parse(saved),tick:()=>timer?.(),focused:()=>focused,media:x=>media=x,tracks:()=>streamStopped,pagehide:()=>wh.get('pagehide')(),coverage:c.__coverage__['game.ts'],crop,photo,drain};
 sc.push(b);return b;
}
(async()=>{
 const b=boot(); A.equal(b.el('sudoku-board').children.length,81);A.equal(b.el('clue-count').textContent,'33');
 for(const [level,n] of [['easy','40'],['hard','28']]){b.el('difficulty').value=level;b.click('new-game-button');A.equal(b.el('clue-count').textContent,n);}
 const snapshot=b.snapshot(), blank=snapshot.puzzle.indexOf(0),fixed=snapshot.puzzle.findIndex(Boolean);
 b.select(fixed);b.press('9');A.equal(b.snapshot().values[fixed],snapshot.puzzle[fixed]);b.click('erase-button');
 b.select(blank);b.click('notes-button');b.press('1');A.deepEqual(b.snapshot().notes[blank],[1]);b.press('1');A.deepEqual(b.snapshot().notes[blank],[]);
 b.press('n');b.press('9');b.click('check-button');A.match(b.el('game-message').textContent,/Highlighted|second look/);
 b.press('Backspace');A.equal(b.snapshot().values[blank],0);b.click('check-button');A.match(b.el('game-message').textContent,/So far, so good/);
 b.click('hint-button');A.equal(b.snapshot().hintCount,1);b.tick();A.equal(b.el('timer').textContent,'00:01');
 const restore=boot({saved:b.snapshot()});A.equal(restore.el('hint-count').textContent,'1');A.equal(restore.el('timer').textContent,'00:01');
 for(const key of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']) A.equal(restore.press(key),true);
 A.equal(restore.press('1',{ctrlKey:true}),false);
 const corrupt=boot({saved:'invalid json'});A.equal(corrupt.el('clue-count').textContent,'33');
 const denied=boot({denied:true});A.equal(denied.snapshot(),null);
 const legacy=boot({saved:{...saveFixture,notes:null,selected:90,selectedDifficulty:null}});A.match(legacy.cell(40).attrs['aria-label'],/selected/);
 b.click('header-scan');A.equal(b.press('1'),false);
 await b.click('open-camera');A.match(b.el('upload-error').textContent,/HTTPS or localhost/);
 for (const [media,msg] of [['NotAllowedError',/blocked/],['NotFoundError',/No camera/],['UnknownError',/could not be opened/]]){b.media(media);await b.click('open-camera');A.match(b.el('upload-error').textContent,msg);}
 b.media('ok');await b.click('open-camera');A.equal(b.el('camera-panel').hidden,false);
 await b.click('capture-photo');await b.drain();A.equal(b.el('crop-step').hidden,false);A.equal(b.tracks(),1);
 b.click('choose-another');await b.photo('text/plain');A.match(b.el('upload-error').textContent,/choose an image/);
 await b.photo();await b.crop(false);A.equal(b.el('scan-image-button').disabled,true);
 await b.crop(true);A.equal(b.el('scan-image-button').disabled,false);
 await b.click('scan-image-button');A.match(b.el('review-summary').textContent,/30/);
 const input=(n,value)=>{const el=b.el('review-grid').children[n];el.value=value;b.el('review-grid').fire('input',{target:el});};
 input(1,'5');A.equal(b.el('review-warning').hidden,false);b.click('start-photo-game');A.ok(b.el('import-dialog').open);
 input(1,'3');A.equal(b.el('review-warning').hidden,true);
 b.click('start-photo-game');A.equal(b.el('difficulty').value,'imported');A.equal(b.el('import-dialog').open,false);
 for(let n=0;n<81;n++)if(!puzzle[n]){b.select(n);b.press(String(solution[n]));}
 A.match(b.el('game-message').textContent,/finished/);A.equal(b.snapshot().completed,true);
 const wrongImage=boot({badImage:true});wrongImage.click('scan-button');await wrongImage.photo();A.match(wrongImage.el('upload-error').textContent,/could not be opened/);
 const warmCamera=boot({media:'ok',videoWidth:0});warmCamera.click('scan-button');await warmCamera.click('open-camera');
 await warmCamera.click('capture-photo');A.match(warmCamera.el('upload-error').textContent,/still starting/);
 warmCamera.pagehide();A.equal(warmCamera.tracks(),1);A.equal(warmCamera.el('camera-panel').hidden,true);
 const failCamera=boot({media:'ok',captureFails:true});failCamera.click('scan-button');await failCamera.click('open-camera');
 await failCamera.click('capture-photo');A.match(failCamera.el('upload-error').textContent,/could not be saved/);failCamera.click('close-dialog');A.equal(failCamera.tracks(),1);
 const noInk=boot({pixels:Array(81).fill(0)});noInk.click('scan-button');await noInk.photo();await noInk.crop();
 await noInk.click('scan-image-button');A.match(noInk.el('scan-status').textContent,/No digits/);
 const noWorker=boot({ocr:'missing'});noWorker.click('scan-button');await noWorker.photo();await noWorker.crop();
 await noWorker.click('scan-image-button');A.match(noWorker.el('scan-status').textContent,/scanner could not be loaded/);
 const sparse=boot({pixels:[5,...Array(80).fill(0)]});sparse.click('scan-button');await sparse.photo();await sparse.crop();await sparse.click('scan-image-button');
 sparse.click('start-photo-game');A.match(sparse.el('review-warning').textContent,/almost empty/);
 const rg=sparse.el('review-grid');rg.fire('keydown',{key:'ArrowRight',target:rg.children[0]});A.equal(sparse.focused(),'1');
 rg.fire('keydown',{key:'Delete',target:rg.children[0]});A.equal(rg.children[0].value,'');
 sparse.click('back-to-photo');A.equal(sparse.el('crop-step').hidden,false);sparse.el('import-dialog').fire('click');A.equal(sparse.el('import-dialog').open,false);
 const unfilled=boot({saved:{...saveFixture,values:solution.map((x,k)=>k===2?1:x)}});
 unfilled.click('hint-button');A.match(unfilled.el('game-message').textContent,/no empty squares/);
 const go=boot({saved:{...saveFixture,values:solution,completed:true}});
 go.tick();A.equal(go.el('timer').textContent,'00:07');go.click('check-button');A.equal(go.snapshot().completed,true);

 const raw=structuredClone(i.lastFileCoverage()); A.ok([...Object.values(raw.s),...Object.values(raw.f),...Object.values(raw.b).flat()].every(n=>n===0));
 for(const s of sc){const t=s.coverage;for(const k of ['statementMap','fnMap','branchMap'])A.deepEqual(raw[k],structuredClone(t[k]));
  for(const k of ['s','f'])for(const id of Object.keys(raw[k]))raw[k][id]+=t[k][id];
  for(const id of Object.keys(raw.b))raw.b[id]=raw.b[id].map((v,j)=>v+t.b[id][j]);}
 const x=createFileCoverage(raw).toSummary().data;
 console.log(JSON.stringify({checkout:require('node:child_process').execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),scope:['game.ts'],lines:x.lines,branches:x.branches,scenarios:sc.length},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
