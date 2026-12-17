// Run with Node.js from the repository root. No hardware or dependencies.
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
async function runTests(){
const nodes={},element=()=>({append(){},replaceChildren(){},scrollIntoView(){},setAttribute(){},value:'',selectedIndex:0}),doc={getElementById:id=>nodes[id]??=element(),createElement:element};
let test=new Function("document","navigator","window","confirm","setTimeout","clearTimeout",source+`
return async function(){
 let n=0;function ok(x){if(!x)throw Error('check '+n);n++}
 for(let m=1;m<=127;m++)ok(hex(mixPacket(m))==='05 01 02 03 '+m.toString(16).padStart(2,'0').toUpperCase());
 for(let m of [0,-1,128,255,1.5]){let rejected=false;try{mixPacket(m)}catch{rejected=true}ok(rejected)}
 ok($('mixApply').disabled&&$('mixHex').value==='0501020340');
 for(let p of packets)ok(hex(parse(hex(p)))===hex(p))
 for(let i=0;i<256;i++){let valid=true;try{parse(hex([3,1,1,i]))}catch{valid=false}ok(valid===(i>=10&&i<=99))}
 for(let i=0;i<4;i++)ok((powerPacket(i)[3]&2)===(i&2))
 for(let bad of ['ff','07010702631200173b01','0501020300','01010100','0501020380','00GG00']){let fail=false;try{parse(bad)}catch{fail=true}ok(fail)}
 ok(!decode(new Uint8Array(20)));ok(!decode([2,0,15]));ok(decode([0,0,2,3,0]).power===3);
 let txs=[],notify;
 const c={uuid:uuid('fff4'),properties:{notify:true},addEventListener(k,f){notify=f},removeEventListener(){},startNotifications(){}};
 const t={uuid:uuid('fff1'),properties:{write:true,read:true},readValue(){return new DataView(new ArrayBuffer(20))},writeValueWithResponse(a){txs.push(hex(a));if(a[0]===2)notify({target:{value:new DataView(Uint8Array.from([2,0,15,99,16,0,23,0,6,15,7,59,0,0,0,0,3,64]).buffer)}})}};
 const server={connected:false,async connect(){this.connected=true;return this},disconnect(){this.connected=false},getPrimaryService(id){if(id!==svc)throw Error();return {getCharacteristics:()=>[c,t]}}};
 navigator.bluetooth.requestDevice=()=>({name:expected,gatt:server,addEventListener(){},removeEventListener(){}});
 async function idle(){while(busy)await sleep(5)}
 connect();await idle();ok(!txs.length&&!$('probe').disabled&&$('effect').disabled);
 probe();await idle();ok(settings?.mask===64&&txs[0]==='02 00 00'&&!$('effect').disabled);
 mask=2;drawMix();ok(!$("mixApply").disabled);$("mixApply").onclick();await idle();ok(txs[1]==='05 01 02 03 02'&&!settings);drop();ok($('probe').disabled);
 for(let id of ['FFF1','0xfff1',65521,'0000FFF1',uuid('fff1').toUpperCase(),uuid('fff1').replace(/-/g,'')])ok(matches({uuid:id},'fff1'));
 ok(!matches({uuid:'FFF3'},'fff1'));
 c.uuid='FFF4';t.uuid='FFF1';delete c.properties;delete t.properties;
 t.writeValue=t.writeValueWithResponse;delete t.writeValueWithResponse;
 connect();await idle();ok(!$('probe').disabled&&$('effect').disabled&&txs.length===2);
 probe();await idle();ok(settings?.mask===64&&txs.length===3);drop();
 server.getPrimaryService=id=>{if(id!==svc)throw Error();return {getCharacteristics:()=>[c],getCharacteristic:x=>x===65521?t:null}};
 connect();await idle();ok(!$('probe').disabled);drop();
 ok(diff([[1],[1]])==='unchanged');ok(diff([[1,2],[1,3]]).endsWith('1'));
 let count=0;
 const r={uuid:'FFF2',properties:{read:true},readValue(){return Uint8Array.of(count++%2)}};
 server.getPrimaryService=id=>{if(id!==svc)throw Error();return {getCharacteristics:()=>[c,t,r]}};
 connect();await idle();ok(!$('discover').disabled);autoScan();autoScan();await idle();
 ok(txs.length===9&&txs.slice(3).every(h=>h==='02 00 00'));
 ok($('findings').textContent.includes('Complete · 6/6'));ok($('findings').textContent.includes('FFF2 × 6 · changed byte offsets 0'));
 ok($('findings').textContent.includes('FFF4 settings × 6 · unchanged'));ok(!scan&&!pending);
 nextScan=0;autoScan();$('scanStop').onclick();await sleep(250);ok(!scan&&!pending&&!connected()&&txs.length===9);
 t.uuid='fff3';connect();await idle();ok($('probe').disabled&&txs.length===9);drop();
 return n
}`)(doc,{bluetooth:{}},{isSecureContext:true},()=>true,setTimeout,clearTimeout);console.log(await test(),'checks passed')}
await runTests();
