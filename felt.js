// Feltappen: samme side som i Claude, men lagring, bilder og filer går til telefonen selv.
{
// iPhone kan bryte forbindelsen til lageret mens appen ligger i bakgrunnen. Da åpnes lageret på nytt, og jobben prøves én gang til.
let base=null;const glem=p=>{if(base!==p)return;base=null;p.then(d=>d.close()).catch(()=>{})};
const aapne=()=>{if(base)return base;const p=base=new Promise((ok,nei)=>{const r=indexedDB.open("buldrefinner",1);r.onupgradeneeded=()=>{r.result.createObjectStore("steiner");r.result.createObjectStore("bilder")};r.onsuccess=()=>{r.result.onclose=r.result.onversionchange=()=>glem(p);ok(r.result)};r.onerror=()=>nei(r.error)});return p};
const forsok=async(p,lager,modus,f)=>{const d=await p;return new Promise((ok,nei)=>{const t=d.transaction(lager,modus),r=f(t.objectStore(lager));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>nei(t.error)})};
// Skriving som henger, regnes som brutt etter 8 sekunder. To forsøk går da innenfor de 20 sekundene siden venter.
const frist=(l,modus)=>{if(modus!=="readwrite")return l;let t;return Promise.race([l,new Promise((_,nei)=>t=setTimeout(()=>nei(new Error("frist")),8000))]).finally(()=>clearTimeout(t))};
const gjor=async(...a)=>{for(let n=0;;n++){const p=aapne();try{return await frist(forsok(p,...a),a[1])}catch(e){glem(p);if(n)throw e}}};
const alt=async lager=>{const [k,v]=await Promise.all([gjor(lager,"readonly",s=>s.getAllKeys()),gjor(lager,"readonly",s=>s.getAll())]);return k.map((x,i)=>[x,v[i]])};
const adresser=new Map(),lagt=(id,b)=>{adresser.set(id,URL.createObjectURL(b))};
const bilderKlare=alt("bilder").then(l=>{for(const [id,b] of l)lagt(id,new Blob([b.data],{type:b.type}))}).catch(()=>{});
// Bildene lagres som rå bytes, som er tryggest i Safari.
const legg=async(id,b)=>{const data=await b.arrayBuffer();await gjor("bilder","readwrite",s=>s.put({data,type:b.type},id));lagt(id,b)};
let lytter=null,omigjen;const fyr=async()=>{if(!lytter)return;try{const l=await alt("steiner");lytter[0]({metadata:{fromCache:false},docs:l.map(([id,d])=>({id,data:()=>d}))})}catch(e){lytter[1]?.(e);clearTimeout(omigjen);omigjen=setTimeout(fyr,10000)}};
const db={doc:p=>({set:async d=>{await gjor("steiner","readwrite",s=>s.put(d,p.split("/")[1]));fyr()}}),collection:()=>({onSnapshot:(f,g)=>{lytter=[f,g];bilderKlare.then(fyr)}})};
const assets={upload:async b=>{const id="f"+(crypto.randomUUID?.()||Date.now()+"-"+Math.random()).replace(/\W/g,"");await legg(id,b);return{id}},delete:async id=>{await gjor("bilder","readwrite",s=>s.delete(id));URL.revokeObjectURL(adresser.get(id));adresser.delete(id)}};
const downloads={save:async({filename,data})=>{const type=filename.endsWith(".json")?"application/json":"application/gpx+xml",fil=new File([data],filename,{type});
  if(navigator.canShare?.({files:[fil]}))try{return await navigator.share({files:[fil]}),{status:"saved"}}catch(e){if(e.name==="AbortError")throw{code:"declined"};if(e.name==="NotAllowedError")throw{code:"trykk"}}
  const a=document.createElement("a");a.href=URL.createObjectURL(fil);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return{status:"saved"}}};
window.claude={use:async n=>({db,assets,downloads})[n]||null};

const KART=["topo","bakke"].flatMap(l=>["o","v",...[0,1,2,3].flatMap(i=>[0,1,2,3,4,5,6].map(j=>i+"_"+j))].map(s=>`${l}_${s}.jpg`)).concat(["o","0_0","1_0","2_0","3_0","0_1","1_1","2_1","3_1","0_2","1_2","2_2","3_2","4_2","0_3","1_3","2_3","3_3","4_3","1_4","2_4","3_4","4_4","1_5","2_5","3_5","4_5","1_6","2_6","3_6","4_6","1_7","2_7","3_7","4_7","5_7","1_8","2_8","3_8","4_8","5_8"].map(k=>`foto_${k}.webp`),["o","0_0","1_0","2_0","3_0","0_1","1_1","2_1","3_1","0_2","1_2","2_2","3_2","4_2","0_3","1_3","2_3","3_3","4_3","0_4","1_4","2_4","3_4","4_4","0_5","1_5","2_5","3_5","4_5","1_6","2_6","3_6","4_6","5_6","1_7","2_7","3_7","4_7","5_7","2_8","3_8","4_8","5_8","3_9","4_9","5_9","6_9","3_10","4_10","5_10","6_10","7_10","8_10","9_10","10_10","4_11","5_11","6_11","7_11","8_11","9_11","10_11","4_12","5_12","6_12","7_12","8_12","9_12","10_12","4_13","5_13","6_13","7_13","8_13","9_13","10_13","4_14","5_14","6_14","7_14","8_14","9_14","10_14","4_15","5_15","6_15","7_15","8_15","9_15","10_15","4_16","5_16","6_16","7_16","8_16","9_16","10_16","4_17","5_17","6_17","7_17","8_17","9_17","10_17","4_18","5_18","6_18","7_18","8_18","9_18","10_18","4_19","5_19","6_19","7_19","8_19","9_19","10_19"].map(k=>`farge_${k}.webp`),[0,1,2,3,4,5,6,7].map(k=>`stein_${k}.webp`)).map(f=>new URL("kart/"+f,location.href).href);
const kart=()=>window.caches?caches.open("kart-1"):Promise.reject();
window.FELTAPP={url:id=>adresser.get(id)||"",har:id=>adresser.has(id),legg,
  hent:async id=>{const b=await gjor("bilder","readonly",s=>s.get(id));if(!b)throw 0;return new Blob([b.data],{type:b.type})},
  kartAntall:async()=>{try{const har=new Set((await (await kart()).keys()).map(r=>r.url));return KART.filter(u=>har.has(u)).length}catch{return null}},
  lastKart:async si=>{const c=await kart(),har=new Set((await c.keys()).map(r=>r.url));let n=KART.filter(u=>har.has(u)).length,feil=0;const ko=KART.filter(u=>!har.has(u));si(n);
    await Promise.all([0,1,2].map(async()=>{for(let u;u=ko.shift();)try{const s=await fetch(u);if(!s.ok)throw 0;await c.put(u,s);si(++n)}catch{feil++}}));return feil},
  start:$=>{navigator.storage?.persist?.().catch(()=>{});
    // På iPhone har appen på Hjem-skjermen eget lager, så den må legges dit før noe hentes.
    const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),app=navigator.standalone||matchMedia("(display-mode: standalone)").matches;if(!ios||app)return;
    const d=document.createElement("div");d.id="start";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Legg appen på Hjem-skjermen");
    d.innerHTML='<h1>Legg appen på Hjem-skjermen</h1><p>Da virker den uten nett, og det du registrerer, blir tatt vare på.</p><ol><li>Trykk på Del-knappen i Safari. Ser du den ikke, ligger den bak de tre prikkene.</li><li>Velg «Legg til på Hjem-skjerm».</li><li>Åpne Buldrefinner fra Hjem-skjermen, og last ned kartet under «Mer».</li></ol><p>Appen på Hjem-skjermen har sitt eget lager. Det du registrerer her i Safari, blir ikke med dit.</p><button>Bare se på kartet</button>';
    document.body.append(d);d.querySelector("button").onclick=()=>d.remove()}};
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
}
