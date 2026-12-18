const cache=new Map()
function art(id,wide=false){
 let key=id+'-'+wide;if(cache.has(key))return cache.get(key)
 let c=document.createElement("canvas"),w=c.width=wide?256:52,h=c.height=wide?110:52,g=c.getContext("2d"),seed=id+777;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const rect=(x,y,a,b,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))};
 const poly=(k,...p)=>{for(let y=Math.min(...p.filter((_,j)=>j%2));y<Math.max(...p.filter((_,j)=>j%2));y++){
 let xs=[];for(let i=0;i<p.length;i+=2){let j=(i+2)%p.length;if((p[i+1]>y)!=(p[j+1]>y))xs.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]))}
 xs.sort((a,b)=>a-b);for(let i=0;i<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i],1,k)}};
 function oval(x,y,a,b,k){for(let i=-b;i<=b;i++){let r=Math.round(a*Math.sqrt(1-i*i/b/b));rect(x-r,y+i,2*r+1,1,k)}}
 let hue=(180+id*49)%360;
 function star(x,y,r,k='#fff'){rect(x-r,y,2*r+1,1,k);rect(x,y-r,1,r*2+1,k);if(r>2)rect(x-1,y-1,3,3,k)}
 function gem(x,y,r,l,tilt,H){
 let t=x+tilt,u=y-l,d=u+Math.round(l*(.19+id%4*.035)),p=t-r,q=t+r,mid=t+Math.floor(r*.25);
 let col=(l,a=0)=>'hsl('+(H+a)+' 94% '+l+'%)';
 poly(col(42,47),p,d,t,u,q,d,x+r,y,x,y+4,x-r,y);
 poly(col(72),p,d,mid,d+3,x,y+3,x-r,y);
 poly(col(55,18),mid,d+3,q,d,x+r,y,x,y+3);
 poly(col(33,54),x-r,y-l*.36,x,y-2,x+r,y-l*.6,x+r,y,x,y+4,x-r,y);
 poly(col(88),p,d,t,u,mid,d+3);
 poly(col(64,8),mid,d+3,t,u,q,d);
 poly('#f7ffff',p,d,t,u,t-1,u+4,p+2,d+2);
 poly(col(89),p+1,d+2,p+3,d+3,x-r+3,y-4);
 poly(col(79,6),mid,d+3,q-2,d+1,x+2,y-l*.42);
 poly(col(46,32),p+3,d+7,x,y-5,x-r+4,y-2)
 for(let i=0;i<l/4;i++){
  let a=(i*7%13)/16,b=x+tilt*a,v=y-a*(y-d-3)
  if(id%3===1)rect(b-r*.6,v,r,1,'#ffffff55')
  if(id%3===2)rect(b+Math.sin(i*8)*r*.5,v,2,2,i%2?'#ffefab':'#331d7966')
 }
 }
 if(wide){
 let H=230+id%7*19;
 for(let i=0;i<h;i++)rect(0,i,w,1,'hsl('+(H+i*.45)+' 62% '+(12+Math.floor(i/4)*1.5)+'%)');
 for(let i=0;i<145;i++)rect(rand()*256,rand()*74,1,1,rand()>.6?'#fff':'#978dcf');
 oval(199,31,17,17,'#bb9dff');oval(199,31,15,15,'#ffe4e4');oval(204,26,14,14,'#6150a6');
 for(let i=0;i<23;i++)rect(rand()*248,36+rand()*35,rand()*32,1,'#ae87ed');
 for(let j=0;j<3;j++)for(let i=-10;i<285;i+=12){
 let y=Math.round(63+12*j-rand()*24+Math.sin(i/20)*7);
 poly(['#644499','#362877','#19194c'][j],i-30,90,i,y,i+25,90);
 poly(['#9561ba','#544197','#303273'][j],i,y,i+25,90,i+9,85)
 }
 rect(0,80,256,30,'#392d83');
 for(let i=0;i<240;i++)rect(rand()*256,81+rand()*29,1+rand()*12,1,rand()>.8?'#9d76ee':'#5046a4');
 for(let x of [0,225])for(let i=0;i<15;i++){let a=x+rand()*31,b=12+rand()*33;poly('#13163f',a-7,93,a,93-b,a+7,93);rect(a-1,90,2,12,'#13163f')}
 oval(128,97,77,12,'#13123a');oval(128,93,72,10,'#5652ad');oval(128,91,64,9,'#141740');oval(128,90,54,7,'#83edff');oval(128,90,51,6,'#21628d');
 for(let i=0;i<22;i++){let a=rand()*116+68;oval(a,92+rand()*6,2+Math.floor(rand()*5),2,'#282260')}
 for(let j of [-1,1]){gem(128+j*18,87,10,39+id%6,j*14,hue+40);gem(128+j*27,90,6,18,j*11,hue-18)}
 gem(128,87,12+id%10,44+id%24,(id%7-3)*5,hue);
 gem(118,92,7,25,-6,hue+12);gem(138,92,6,18,6,hue+45);
 for(let [x,y,r] of [[88,36,3],[150,27,2],[116,41,4],[164,69,3],[42,18,2],[70,62,1],[210,56,2],[136,62,2]])star(x,y,r)
 }else{
 oval(26,44,21,4,'#080c22');
 switch(id%5){
 case 1:
  for(let i=0;i<7;i++)gem(25,38,4,30-Math.abs(i-3)*5,6*(i-3),hue+i*7)
  break
 case 2:
  for(let i=0;i<4;i++)oval(26,25,23-i*4,20-i*4,['#523662','#ffcc98','#b36399','#151436'][i])
  gem(25,32,6,17,3,hue)
  break
 case 3:
  for(let i=0;i<3;i++){let x=8+i*11,y=31-i*8
   poly('#caeeff',x,y,x+7,y-5,x+17,y,x+9,y+5)
   poly('hsl('+hue+' 80% 46%)',x,y,x+9,y+5,x+9,y+16,x,y+11)
   poly('#684798',x+9,y+5,x+17,y,x+17,y+11,x+9,y+16)}
  break
 case 4:
  oval(26,26,22,3,'#ffa765')
  gem(26,35,12,29,0,hue)
  for(let i=0;i<6;i++)star(7+i*7,31+Math.round(8*Math.sin(i)),1)
  break
 default:
 for(let j of [-1,1])gem(26+j*7,41,5,15+Math.floor(rand()*12),j*8,hue+35);
 gem(26,41,8+id%3,34,Math.round(rand()*6-3),hue);
 for(let i=0;i<3;i++)gem(17+i*9,43,4,6+Math.floor(rand()*8),(i-1)*4,hue+i*16);
 }
 star(9,14,2);star(41,10,3);star(23,17,2)
 }
 let uri=c.toDataURL();cache.set(key,uri);return uri
}
let audio,beat=0;
function note(n,d=.25,v=.035,type='sine',delay=0){
 if(!audio)return;let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
 o.type=type;o.frequency.value=220*2**(n/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.00001,t+d);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d)
}
const songs=['Glass Tide','Slow Orbit','Violet Rain'];
setInterval(()=>{
 if(!audio||!s.music)return;
 let t=s.track,b=beat++%64,k=[[0,7,14,19,16,14,7,11],[12,10,7,3,0,7,10,15],[7,12,16,21,19,14,12,4]][t][b%8],r=[[0,-5,-3,-7],[0,3,-2,-5],[0,-3,5,2]][t][b>>4];
 if(!(b%8)){note(r-12,2.8,.048,'triangle');note(r+7,2.2,.012)}
 if(b%4!==3)note(r+k,1,.024,'sine');if(b%8===6)note(r+k+12,.7,.009,'triangle',.16)
},315)
