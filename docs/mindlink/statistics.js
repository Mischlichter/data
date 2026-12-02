(function(root){
  'use strict';
  const sizes={color:5,symbol:5,number:10};
  function match(a,b,dims){return dims.every(d=>a[d]===b[d]);}
  function binomialTail(n,k,p){
    if(k<=0)return 1;if(k>n)return 0;
    let x=(1-p)**n,sum=0;
    for(let i=0;i<=n;i++){if(i>=k)sum+=x;x*=((n-i)/(i+1))*p/(1-p);}
    return Math.min(1,sum);
  }
  function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
  function seedOf(s){let h=2166136261;for(const c of s){h=Math.imul(h^c.charCodeAt(0),16777619);}return h;}
  function evaluate(rows,dims,mode,id='',trials=20000){
    const n=rows.length;if(!n)return null;
    const hits=rows.filter(r=>match(r.target,r.guess,dims)).length;
    const groups=Object.values(rows.reduce((a,r)=>{(a[r.sender]??=[]).push(r);return a;},{}));
    const expectedFor=(group,ds)=>group.reduce((sum,r)=>sum+group.filter(q=>match(r.target,q.guess,ds)).length/group.length,0);
    const randomP=1/dims.reduce((v,d)=>v*sizes[d],1);
    let expected=n*randomP,p=binomialTail(n,hits,randomP),method='Exact binomial',permutations=0;
    if(mode==='free'){
      expected=groups.reduce((sum,g)=>sum+expectedFor(g,dims),0);
      // Preserve whole-card correlations and each player's directional selection bias.
      // Deterministic Monte Carlo, conditioned on the observed target/guess marginals.
      const rand=rng(seedOf(id+JSON.stringify(rows))),indices=groups.map(g=>g.map((_,i)=>i));let extreme=0;
      for(let j=0;j<trials;j++){
        let count=0;
        groups.forEach((g,gi)=>{const a=indices[gi];for(let i=a.length-1;i>0;i--){const k=Math.floor(rand()*(i+1));[a[i],a[k]]=[a[k],a[i]];}for(let i=0;i<g.length;i++)if(match(g[i].target,g[a[i]].guess,dims))count++;});
        if(count>=hits)extreme++;
      }
      p=(extreme+1)/(trials+1);method='Directional permutation (Monte Carlo)';permutations=trials;
    }
    const dimensions=dims.map(d=>({name:d,hits:rows.filter(r=>r.target[d]===r.guess[d]).length,expected:mode==='random'?n/sizes[d]:groups.reduce((s,g)=>s+expectedFor(g,[d]),0)}));
    const directions=groups.map(g=>({sender:g[0].sender,n:g.length,hits:g.filter(r=>match(r.target,r.guess,dims)).length}));
    return {n,hits,expected,p,method,permutations,dimensions,directions};
  }
  const api={evaluate,binomialTail,match};if(typeof module!=='undefined')module.exports=api;else root.MindlinkStats=api;
})(typeof window==='undefined'?globalThis:window);
