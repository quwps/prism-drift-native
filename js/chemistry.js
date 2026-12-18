"use strict";
const zones=[
["First Light","Oxides","Quartz SiO2|Periclase MgO|Corundum Al2O3|Hematite Fe2O3|Rutile TiO2|Magnetite Fe3O4|Spinel MgAl2O4|Chrysoberyl BeAl2O4","The first signal is a tiny pulse inside clear quartz."],
["Salt Sea","Halides","Halite NaCl|Sylvite KCl|Fluorite CaF2|Villiaumite NaF|Chlorargyrite AgCl|Bromargyrite AgBr|Cryolite Na3AlF6|Neighborite NaMgF3","A vanished ocean left a record in cubic salt."],
["Pearl Shelf","Carbonates","Calcite CaCO3|Magnesite MgCO3|Siderite FeCO3|Rhodochrosite MnCO3|Witherite BaCO3|Strontianite SrCO3|Dolomite CaMgC2O6|Huntite Mg3CaC4O12","Shells line the old shore. Some still catch the light."],
["Brass Hollow","Sulfides","Pyrite FeS2|Galena PbS|Sphalerite ZnS|Chalcocite Cu2S|Molybdenite MoS2|Chalcopyrite CuFeS2|Bornite Cu5FeS4|Pentlandite Fe4Ni5S8","Metallic seams carry the pulse deep underground."],
["Moon Pools","Sulfates","Anhydrite CaSO4|Barite BaSO4|Celestine SrSO4|Anglesite PbSO4|Thenardite Na2SO4|Arcanite K2SO4|Langbeinite K2Mg2S3O12|Gypsum CaSO6H4","Water hides in the lattice. Count its atoms too."],
["Glass Garden","Silicates","Forsterite Mg2SiO4|Fayalite Fe2SiO4|Willemite Zn2SiO4|Zircon ZrSiO4|Enstatite MgSiO3|Diopside CaMgSi2O6|Beryl Be3Al2Si6O18|Topaz Al2SiO4F2","Six-sided towers split the signal into colors."],
["Ember Crown","Garnets","Pyrope Mg3Al2Si3O12|Almandine Fe3Al2Si3O12|Spessartine Mn3Al2Si3O12|Grossular Ca3Al2Si3O12|Andradite Ca3Fe2Si3O12|Uvarovite Ca3Cr2Si3O12|Goldmanite Ca3V2Si3O12|Knorringite Mg3Cr2Si3O12","The same framework sings a new note with every substitution."],
["Aurora Bay","Phosphates","Xenotime YPO4|Monazite CePO4|Berlinite AlPO4|Triphylite LiFePO4|Lithiophilite LiMnPO4|Fluorapatite Ca5P3O12F|Chlorapatite Ca5P3O12Cl|Hydroxylapatite Ca5P3O13H","Tiny needles point toward the northern sky."],
["Heavy Sky","Tungstates & molybdates","Scheelite CaWO4|Ferberite FeWO4|Hübnerite MnWO4|Stolzite PbWO4|Powellite CaMoO4|Wulfenite PbMoO4|Lindgrenite Cu3Mo2O10H2|Chillagite Pb2MoWO8","The beacon bends under a rain of heavy stars."],
["Polar Veil","Hydroxides","Brucite MgO2H2|Gibbsite AlO3H3|Goethite FeO2H|Diaspore AlO2H|Portlandite CaO2H2|Manganite MnO2H|Malachite Cu2CO5H2|Azurite Cu3C2O8H2","A green stain becomes a map of the buried city."],
["Sky Loom","Frameworks","Albite NaAlSi3O8|Anorthite CaAl2Si2O8|Orthoclase KAlSi3O8|Leucite KAlSi2O6|Nepheline NaAlSiO4|Petalite LiAlSi4O10|Spodumene LiAlSi2O6|Cordierite Mg2Al4Si5O18","A scaffold of tetrahedra lifts the city into orbit."],
["Last Horizon","Optical archive","Anatase TiO2|Aragonite CaCO3|Kyanite Al2SiO5|Andalusite Al2SiO5|Sillimanite Al2SiO5|Coesite SiO2|Stishovite SiO2|Tridymite SiO2","Identical formulas, different structures. Align the last light to bring the sky back."]
];
const catalog=zones.flatMap(z=>z[2].split('|').map(str=>{
 let [name,formula]=str.split(' '), atoms=Array.from(formula.matchAll(/([A-Z][a-z]?)(\d*)/g),m=>[m[1],+m[2]||1]);
 return {name,formula,atoms,total:atoms.reduce((v,a)=>v+a[1],0)}
}));
const sum=a=>a.reduce((v,n)=>v+n,0), zone=s=>Math.floor(s.i/8), mineral=s=>catalog[s.i];
function trial(s){
 let n=(s.trials*137+37+s.run*11)%239;
 let a=1+n%3,b=1+(n>>2)%3,c=1+(n>>4)%3;
 let options=[];
 for(let x=1;x<=6;x++)for(let y=1;y<=6;y++){let z=(x*a+y*b)/c;if(Number.isInteger(z)&&z<=6&&x+y+z>3)options.push(x+y+z)}
 return [a,b,-c,options[n%options.length]||6]
}
function charge(s){let t=trial(s);return sum(s.ions.map((n,i)=>n*t[i]))}
function board(s){return s.i*4+Math.min(stage(s),3)}
function solved(s){return s.solve.filter(n=>Math.floor(n/4)===s.i).length}
function width(s){return zone(s)>=3?4:3}
function pattern(s){
 let w=width(s),seed=(board(s)+7+s.run*401)*32971,mask=0,out=0;
 for(let k=0;k<2+zone(s)%5+Math.min(3,stage(s));k++){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;mask|=1<<((seed>>>8)%(w*w))
 }
 function apply(v){let n=0;for(let j=0;j<w*w;j++)if(v>>j&1){
 n^=1<<j;
 for(let h=0;h<w*w;h++){
 let dx=Math.abs(h%w-j%w),dy=Math.abs(Math.floor(h/w)-Math.floor(j/w));
 if(zone(s)>=7&&board(s)%2?dx===1&&dy===1:dx+dy===1)n^=1<<h
 }}return n}
 return (apply(mask)||apply(1))^apply(s.bits)
}
function fresh(run=0,best=0){return {v:1,i:0,time:0,stock:0,xp:0,levels:[0,0,0],feed:[0,0],mode:0,auto:0,policy:0,marks:[],solve:[],bits:0,trials:0,ions:[1,1,1],tuned:[],boost:0,bank:1,run,best,finish:0,stamp:Date.now(),music:false,fx:true,track:0,quiet:false}}
function feeds(s){return mineral(s).atoms.map((a,j)=>1+s.feed[j])}
function efficiency(s){let m=mineral(s),f=feeds(s);return Math.min(...f.map((x,j)=>x/m.atoms[j][1]))*m.total/sum(f)}
function price(s,j){return Math.ceil([12,28,54][j]*1.63**s.levels[j])}
function buy(s,j){let c=price(s,j);if(s.xp<c||s.levels[j]>=22)return false;s.xp-=c;s.levels[j]++;return true}
function goal(s){return [60,350,1400,4400,9000,17000,29000,45000][s.i]||Math.round(166000*(1+zone(s)*.25)*(1+s.i%8*.12)*(1+mineral(s).total/50))}
function stage(s){return [0.08,.25,.55,1].filter(x=>s.stock>=goal(s)*x).length}
const phases=['Nucleation','Growth','Annealing','Polishing'];
function fit(s){return (stage(s)+mineral(s).atoms.length+zone(s)+s.run)%3}
const modes=['Seed','Flux','Prism'];
function stats(s){
 let [a,b,c]=s.levels,e=efficiency(s),z=zone(s),m=mineral(s),mood=s.i<2?1:s.mode===fit(s)?1.38:1;
 let mix=.61+.39*e, badge=1+.006*s.marks.length,focus=s.boost>0?2:1;
 let rate=(1+a*.19)*(1+b*.11*(.45+.55*e))*(1+.08*z)*mix*mood*badge*focus*(1+.055*solved(s))*(1+stage(s)*.09)*(s.run?30:1);
 let insight=(.7+.3*e)*(1+c*.35)*(s.mode===1&&s.i>=2?1.6:1)*(1+z*.22)*(s.run?30:1);
 if(z>=2&&s.mode===0)rate*=1+.18*(1-e);
 if(z>=3&&s.mode===2)rate*=1+c*.018;
 if(z>=4&&s.tuned.includes(s.i))insight*=1.45;
 if(z>=5&&s.policy===1)rate*=1.12;
 if(z>=6&&s.policy===2)insight*=1.55;
 if(z>=7&&solved(s)>=2)rate*=1.18;
 if(z>=8&&s.mode===1)rate*=1+Math.min(.28,s.xp/100000);
 if(z>=9&&e>.999)rate*=1.22;
 if(z>=10&&Math.min(a,b,c)>=8)rate*=1.27;
 if(z===11&&s.mode===fit(s))rate*=1.25;
 if(s.auto===2&&z>=2)rate*=.81;
 if(hasUpgrade("echo",11))rate*=1.15
 if(hasUpgrade("echo",12))insight*=1.25
 if(hasUpgrade("echo",13))rate*=1+.04*z
 if(hasChallenge("echo",11))rate*=1.12
 if(hasChallenge("echo",12))insight*=1.2
 return {rate,insight}
}
function action(s,id){
 if(id==='claim'){s.marks=Array.from({length:s.i+Number(!!s.finish)},(_,k)=>k);return}
 if(s.finish)return;
 let [key,x]=id.split('-'),j=+x,m=mineral(s);
 if(key==='ion')s.ions[j]=s.ions[j]%6+1;
 if(key==='submit'&&charge(s)===0&&sum(s.ions)===trial(s)[3]){
 s.trials++;s.ions=[1,1,1];s.bank=Math.min(4,s.bank+1);s.xp+=60+180*zone(s)+s.levels[0]*100
 }
 if(key==='tile'&&!s.solve.includes(board(s))){s.bits^=1<<j;if(!pattern(s)){s.solve.push(board(s));s.bank=Math.min(4,s.bank+.5)}}
 if(key==='restart')s.bits=0;
 if(key==='buy')buy(s,j);
 if(key==='feed')s.feed[j]=(s.feed[j]+1)%20;
 if(key==='clear')s.feed=s.feed.map(()=>0);
 if(key==='mode'&&s.i>=2)s.mode=j;
 if(key==='auto'&&s.i>=1){s.auto=j;if(j===2&&zone(s)>=2)s.feed=m.atoms.map(a=>a[1]-1)}
 if(key==='policy'&&zone(s)>=1)s.policy=j;
 if(key==='pulse'&&s.bank>=1){s.bank--;s.boost+=120}
 if(key==='align'&&zone(s)>=2)s.feed=m.atoms.map(a=>a[1]-1);
 if(efficiency(s)>.999999&&!s.tuned.includes(s.i))s.tuned.push(s.i)
}
function advance(s){
 if(s.i===95){s.finish=s.time;if(s.run)s.best=Math.min(s.best||Infinity,s.time);return}
 s.bits=0;s.i++;s.stock=0;s.feed=mineral(s).atoms.map(()=>0);
 if(s.i%8===0){s.levels=[0,0,0];s.xp=0}
 if(s.i===1)s.auto=1;
 if(s.auto===2&&zone(s)>=2)action(s,'align');
 if(zone(s)>=5&&s.policy===0)s.mode=fit(s)
}
function tick(s,dt){
 while(dt>1e-7&&!s.finish){
  if(s.auto){
   let order=[[1,1,1],[.55,1,3],[1,1,.27]][s.policy];
   for(let k=0;k<66;k++){
    let costs=order.map((w,j)=>s.levels[j]>=22?Infinity:price(s,j)*w);
    if(!buy(s,costs.indexOf(Math.min(...costs))))break
   }
  }
  let {rate,insight}=stats(s),step=Math.min(dt,30,s.boost||Infinity,(goal(s)*[.08,.25,.55,1][stage(s)]-s.stock)/rate+1e-7);
  s.time+=step;dt-=step;s.xp+=step*insight;let prev=stage(s);s.stock+=step*rate;if(stage(s)!==prev){s.bits=0;if(zone(s)>=5&&s.policy===0)s.mode=fit(s)}s.boost=Math.max(0,s.boost-step);s.bank=Math.min(4,s.bank+step/1800);
  if(s.stock>=goal(s))advance(s)
 }
}
function valid(s){
 const num=x=>Number.isFinite(x)&&x>=0&&x<1e12,int=(x,n)=>num(x)&&Number.isInteger(x)&&x<=n;
 return s&&s.v===1&&int(s.trials,1e8)&&Array.isArray(s.ions)&&s.ions.length===3&&s.ions.every(n=>int(n,6)&&n>0)&&int(s.bits,65535)&&int(s.i,95)&&['xp','stock','time','boost','bank','run','finish','best'].every(k=>num(s[k]))&&Number.isSafeInteger(s.stamp)&&s.stamp>0&&['policy','mode','auto','track'].every(k=>int(s[k],2))&&['marks','solve','tuned','levels','feed'].every(k=>Array.isArray(s[k])&&s[k].length<=384&&s[k].every(x=>int(x,k==='solve'?383:k==='levels'?22:k==='feed'?19:95)))&&s.levels.length===3&&s.feed.length===mineral(s).atoms.length&&(s.stock<goal(s)||s.finish&&s.i===95)&&['music','fx','quiet'].every(k=>typeof s[k]==='boolean')
}

