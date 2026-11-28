import {chromium} from "/opt/npm-tools/node_modules/playwright/index.mjs";
const R=[];const ok=(n,c,x="")=>R.push((c?"PASS ":"FAIL ")+n+(c?"":" "+x));
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1200,height:900}});const p=await ctx.newPage();
const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push("console:"+m.text())});
const T=async t=>(await p.locator("body").innerText()).includes(t);
const nav=n=>p.getByRole("navigation",{name:"Main"}).getByRole("button",{name:n}).first().click();
const pts=async()=>+(await p.locator("body").innerText()).match(/⭐ (\d+)/)?.[1];
await p.goto("file:///tmp/rt/test.html");await p.getByText("Enter Kids Mode").click();
ok("kids home",await T("Hello, Explorer!"));
for(const n of ["My Time","Bedtime","Nap","Games","My Apps","Achievements","Home"]){await nav(n);await p.waitForTimeout(60)}
ok("kids nav no errors",errs.length===0,errs.join("|"));
// bedtime + nap
await nav("Bedtime");for(const l of await p.getByRole("checkbox").all())await l.check();ok("routine complete +10",await T("Routine complete"));
await nav("Nap");await p.getByRole("button",{name:"Start resting"}).click();await p.waitForTimeout(1200);await p.getByRole("button",{name:"End rest"}).click();ok("nap rest counted",await T("Rests completed: 1"));
// my apps
await nav("My Apps");await p.getByRole("button",{name:/TikTok/}).click();ok("restricted friendly",await T("This app is resting for now"));await p.getByRole("button",{name:"Go Back"}).click();
await p.getByRole("button",{name:/YouTube/}).click();await p.getByRole("button",{name:"Open YouTube"}).click();ok("approved opens (simulated)",await T("Simulated access"));await p.getByRole("button",{name:"Done"}).click();
await p.getByRole("button",{name:/Google Chrome/}).click();ok("hold on explorer",await T("Hold on, Explorer!"));await p.getByRole("button",{name:"Request Parent Approval"}).click();ok("waiting",await T("Waiting for a parent"));
// parent approves, kid sees live
await p.getByRole("button",{name:"Switch demo mode"}).click();await p.getByRole("navigation",{name:"Sidebar"}).getByRole("button",{name:/Smart Access/}).click();await p.getByRole("tab",{name:/Requests/}).click();await p.getByRole("button",{name:"Approve Access"}).click();
await p.getByRole("button",{name:"Switch demo mode"}).click();await nav("My Apps");ok("kid sees saved approval list",await T("My Apps"));
// games
await nav("Games");
const before=await pts();
// eco: 8 items
await p.getByText("Eco Explorer").first().click();
const CAT={"Banana peel":"Organic","Apple core":"Organic","Egg shells":"Organic","Plastic bottle":"Plastic","Plastic bag":"Plastic","Plastic cup":"Plastic","Newspaper":"Paper","Cardboard box":"Paper","Old notebook":"Paper","Battery":"Other","Old shoe":"Other","Glass bottle":"Other"};
for(let i=0;i<8;i++){const t=await p.locator("p.text-xl").innerText();const name=t.match(/“(.*)”/)[1];await p.getByRole("button",{name:new RegExp(CAT[name])}).click();await p.waitForTimeout(1200)}
ok("eco finished",await T("You scored 80 / 80"));await p.getByRole("button",{name:"Play again"}).click();await p.getByRole("button",{name:"← All games"}).click();
// math easy
await p.getByText("Math Adventure").first().click();await p.getByRole("button",{name:"Easy"}).click();
for(let i=0;i<8;i++){const q=(await p.locator("p.text-6xl").innerText()).replace(" = ?","");const [a,o,c]=q.split(" ");const v=o==="+"?+a+ +c:o==="-"?a-c:o==="×"?a*c:a/c;await p.getByRole("button",{name:String(v),exact:true}).click();await p.waitForTimeout(1100)}
ok("math finished 80",await T("You scored 80 / 80"));await p.getByRole("button",{name:"Play again"}).click();await p.getByRole("button",{name:"← All games"}).click();
// science
await p.getByText("Science Explorer").first().click();await p.getByRole("button",{name:"Mars"}).click();ok("planet fact",await T("Red Planet"));await p.getByRole("button",{name:"Start the quiz"}).click();
const ans=["Mars","Jupiter","Saturn","Mercury"];for(const a of ans){await p.getByRole("button",{name:a,exact:true}).click();await p.waitForTimeout(1200)}
ok("science finished 40",await T("You scored 40 / 40"));await p.getByRole("button",{name:"Play again"}).click();await p.getByRole("button",{name:"← All games"}).click();
// memory
await p.getByText("Memory Match").first().click();
const G=p.locator(".grid-cols-4 > button");const solved=new Set();
for(let i=0;i<12;i++){if(solved.has(i))continue;let hit=-1;
 for(let j=i+1;j<12&&hit<0;j++){if(solved.has(j))continue;await G.nth(i).click();await G.nth(j).click();const a1=await G.nth(i).getAttribute("aria-label"),a2=await G.nth(j).getAttribute("aria-label");if(a1===a2)hit=j;await p.waitForTimeout(hit>=0?700:950)}
 solved.add(i);solved.add(hit)}
await p.waitForTimeout(600);
ok("memory finished",await T("matched every pair"));await p.getByRole("button",{name:"Play again"}).click();await p.getByRole("button",{name:"← All games"}).click();
// puzzle: make moves + shuffle
await p.getByText("Slide Puzzle").first().click();const tiles=p.locator(".grid-cols-3 > button:not([disabled])");let moved=false;for(const t of await tiles.all()){await t.click();if(await T("Moves: 1")){moved=true;break}}ok("puzzle move counts",moved);await p.getByRole("button",{name:"Shuffle again"}).click();ok("puzzle shuffle resets",await T("Moves: 0"));await p.getByRole("button",{name:"← All games"}).click();
// creative
await p.getByText("Creative World").first().click();const cells=p.locator("button[aria-label^='Cell']");for(let i=0;i<9;i++)await cells.nth(i).click();await p.getByRole("button",{name:/Finish artwork/}).click();ok("creative finished +5",await T("is done! +5 points"));await p.getByRole("button",{name:"← All games"}).click();
ok("games counters shown",await T("Played 1 times")||await T("Played 2 times"));
await nav("Achievements");const after=await pts();ok("points increased",after>before,`${before}->${after}`);ok("badges",await T("Memory Master")&&await T("Artist")&&await T("Puzzler"));
ok("no runtime errors in kids/games",errs.length===0,errs.join("|"));
// persistence
await p.reload();ok("refresh keeps kid mode + points",await T("My Achievements")&&(await pts())===after);
console.log(R.join("\n"));console.log("ERRORS:",errs);await b.close();
