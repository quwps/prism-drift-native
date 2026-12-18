// Run from the repository root with Node 20 or later.
const boot=require('./verify.cjs')
const run=boot()
run(`
for(const gaps of [[5,5,5,9],[7,8,9],[12,12]])for(const policy of [0,1,2]){
 replaceRun(fresh())
 let visits=0,half=0,first=0
 while(!s.finish){
  dispatchDrift('policy-'+policy)
  if(zone(s)>=2)dispatchDrift('auto-2')
  dispatchDrift('claim');dispatchDrift('mode-'+fit(s));dispatchDrift('pulse')
  const delta=gaps[visits++%gaps.length]*3600
  const before=s.i
  if((before<8&&!first)||(before<48&&!half)){
   const copy=JSON.parse(JSON.stringify(s))
   for(let t=0;t<delta&&copy.i<48;t+=30){
    tick(copy,30)
    if(copy.i>=8&&!first)first=copy.time
    if(copy.i>=48&&!half)half=copy.time
   }
  }
  player.time+=delta*1000
  gameLoop(delta)
  assert(valid(s)&&s.time<3600000)
  assert.equal(player.medals.achievements.length,s.i+Number(!!s.finish))
 }
 console.log(gaps.join('/'),['Balanced','Output','Study'][policy],visits,...[first,half,s.finish].map(x=>(x/3600).toFixed(2)))
}
`)
