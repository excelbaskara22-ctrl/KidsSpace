import {chromium} from "/opt/npm-tools/node_modules/playwright/index.mjs";
const R=[];const ok=(n,c,x="")=>R.push((c?"PASS ":"FAIL ")+n+(c?"":" "+x));
const b=await chromium.launch();
const bad={
 "invalid JSON":"{{{not json","null":"null","array":"[]","string":"\"hi\"","number":"123",
 "old v1 (no gd, 3 game keys)":JSON.stringify({mode:"kid",page:"games",pts:200,games:{eco:2,math:1,sci:0},child:{name:"Old Kid",age:10,av:"🐼",limit:150,bed:"20:00",wake:"07:00",nap:"13:00"}}),
 "garbage fields":JSON.stringify({mode:"kid",page:"zzz",game:"nope",pts:"abc",games:{eco:"x",mem:null,puz:-5},gd:{apps:"no",reqs:[{pol:"bogus"},null,5],hist:{}},child:{age:"x",bed:"25:99",limit:"?"},apps:[null,{n:5}],notifs:"x",routine:"x",nap:"x",rem:7,free:[{s:"bad"}]}),
 "parent + corrupt gd":JSON.stringify({mode:"parent",page:"guard",gd:{apps:[{n:"X",pol:"weird"}],reqs:[{id:1,app:"X",status:"?",pol:"nope"}],vs:{kind:"zzz"},cur:"Missing"}}),
};
const pagesParent=["Dashboard","Child Profile","Screen Time","App Limits","AI Smart Access Guardian","Bed & Nap","Reports","Notifications"],pagesKid=["Home","My Time","Bedtime","Nap","Games","My Apps","Achievements"];
for(const [name,val] of Object.entries(bad)){
 const p=await (await b.newContext()).newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push(m.text())});
 await p.goto("file:///tmp/rt/test.html");await p.evaluate(v=>localStorage.setItem("ks",v),val);await p.reload();
 let body=await p.locator("body").innerText();let alive=body.includes("KidSpace")&&!body.includes("Loading KidSpace");
 const mode=body.includes("Enter Parent Mode")?null:(await p.getByRole("navigation",{name:"Sidebar"}).count())>0?"parent":"kid";
 if(!mode){await p.getByText("Enter Parent Mode").click()}
 const kid=mode==="kid";for(const n of (kid?pagesKid:pagesParent)){await p.getByRole("navigation",{name:"Main"}).getByRole("button",{name:n}).first().click();await p.waitForTimeout(40)}
 body=await p.locator("body").innerText();const boundary=body.includes("this screen hit a problem");
 ok(`corrupt storage: ${name}`,alive&&!boundary&&errs.length===0,errs.join("|")+(boundary?" BOUNDARY":""));await p.context().close()}
// valid data preserved
{const p=await (await b.newContext()).newPage();await p.goto("file:///tmp/rt/test.html");await p.evaluate(()=>localStorage.setItem("ks",JSON.stringify({mode:"kid",page:"ach",pts:777,games:{eco:5,math:1,sci:0,mem:2,puz:0,cre:0},child:{name:"Keep Me",age:11,av:"🦁",limit:200,bed:"21:15",wake:"07:00",nap:"13:30"}})));await p.reload();
 const t=await p.locator("body").innerText();ok("valid saved data preserved",t.includes("777")&&t.includes("Games completed: 8"),t.slice(0,300));}
// error boundary (test build with injected crash)
{const c=await b.newContext();await c.addInitScript(()=>{window.__crash=true});const p=await c.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file:///tmp/rt/crash.html");await p.getByText("Enter Kids Mode").click();await p.getByRole("navigation",{name:"Main"}).getByRole("button",{name:"Games"}).first().click();await p.getByText("Memory Match").first().click();
 const T=async t=>(await p.locator("body").innerText()).includes(t);
 await p.locator("summary").click();ok("boundary shows friendly error, header still works",await T("Oops, this screen hit a problem")&&await T("Technical details")&&await T("Test crash")&&await T("Switch to Parent mode"));
 await p.getByRole("button",{name:"Retry"}).click();ok("retry still shows error while fault persists",await T("Oops, this screen hit a problem"));
 await p.evaluate(()=>{window.__crash=false});await p.getByRole("button",{name:"Retry"}).click();ok("retry recovers after fault cleared",await T("Memory Match")&&!await T("Oops"));
 await p.evaluate(()=>{window.__crash=true});await p.getByRole("button",{name:"← All games"}).click();await p.getByText("Memory Match").first().click();
 await p.getByRole("button",{name:"Go to home"}).click();ok("go to home recovers",await T("Hello, Explorer!"));
 await p.getByRole("navigation",{name:"Main"}).getByRole("button",{name:"Games"}).first().click();await p.getByText("Memory Match").first().click();await p.getByRole("button",{name:"Reset demo data…"}).click();ok("reset explains what is erased",await T("erases KidSpace’s saved demo data in this browser only"));await p.getByRole("button",{name:"Yes, reset"}).click();ok("reset recovers",await T("Hello, Explorer!")||await T("Games"));
}
// CDN failure message
{const p=await (await b.newContext()).newPage();await p.goto("file:///tmp/rt/test.html");await p.setContent("<div id=root><p id=boot>Loading</p></div>");const h=(await import("node:fs")).readFileSync("/home/claude/kidspace/index.html","utf8");
 const p2=await (await b.newContext()).newPage();await p2.route("**/*",r=>r.request().url().startsWith("file:")?r.fulfill({contentType:"text/html",body:h.replace(/<script src="https:[^>]*><\/script>/g,"")}):r.abort());await p2.goto("file:///x.html").catch(()=>{});await p2.waitForTimeout(500);
 ok("missing React shows helpful message, not blank",(await p2.locator("body").innerText()).includes("couldn’t load React"));}
console.log(R.join("\n"));await b.close();
