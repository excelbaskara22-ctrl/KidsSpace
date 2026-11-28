import {chromium} from "/opt/npm-tools/node_modules/playwright/index.mjs";
const url="file:///tmp/rt/test.html";const R=[];const ok=(n,c,x="")=>{R.push((c?"PASS ":"FAIL ")+n+(c?"":" "+x));};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1200,height:900}});const p=await ctx.newPage();
const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push("console:"+m.text())});
const T=async t=>(await p.locator("body").innerText()).includes(t);
const nav=n=>p.getByRole("navigation",{name:"Main"}).getByRole("button",{name:n}).first().click();
await p.goto(url);
ok("fresh load shows login",await T("Enter Parent Mode"));
await p.getByText("Enter Parent Mode").click();ok("parent dashboard",await T("Welcome back, Parent")&&await T("Daily limit progress")&&await T("App usage breakdown")&&await T("Weekly insights"));
for(const n of ["Child Profile","Screen Time","App Limits","AI Smart Access Guardian","Bed & Nap","Reports","Notifications","Dashboard"]){await nav(n);await p.waitForTimeout(80);}
ok("parent nav no errors",errs.length===0,errs.join("|"));
// dashboard interactions
await p.getByRole("button",{name:"Decrease daily limit by 15 minutes"}).click();ok("limit -15",await T("2h 45m"));
await p.getByRole("button",{name:"Weekly"}).first().click();ok("weekly toggle",await T("dashed line"));
await p.locator('input[type=time]').first().fill("21:00");ok("bedtime edit",await p.locator('input[type=time]').first().inputValue()==="21:00");
// profile
await nav("Child Profile");await p.locator('input').first().fill("Mia (Demo)");await p.getByRole("button",{name:"Save profile"}).click();ok("profile save",await T("Saved")&&await T("Mia (Demo)"));
// limits
await nav("App Limits");await p.getByRole("button",{name:"Add 10 minutes of usage for Educational apps"}).click();
await p.getByRole("button",{name:"Test limit alert for TikTok"}).click();
await p.getByPlaceholder("e.g. Chat app").fill("Chatty");await p.getByRole("button",{name:"Add & restrict"}).click();ok("add restricted app",await T("Chatty"));
await nav("Notifications");ok("notifications present",await T("Screen time limit reached"));await p.getByRole("button",{name:"Mark all read"}).click();
// sched
await nav("Bed & Nap");await p.getByRole("button",{name:"Send test reminder"}).click();await p.getByRole("button",{name:"30 min"}).first().click();ok("schedule next reminder",await T("Next reminder"));
await p.getByPlaceholder("Homework").fill("Reading");await p.getByRole("button",{name:"Add",exact:true}).click();ok("screen-free add",await T("Reading"));
await nav("Reports");ok("reports",await T("Sleep routine consistency")&&await T("Recommendations"));
// guardian full flow
await nav("AI Smart Access Guardian");
await p.getByRole("tab",{name:/Age Assurance/}).click();await p.locator("select").first().selectOption("hi");await p.getByRole("tab",{name:/Live demo/}).click();
await p.getByRole("button",{name:/Simulate Application Access/}).click();await p.getByRole("button",{name:/Instagram/}).click();
ok("instagram -> verification",await T("ADDITIONAL VERIFICATION"));
await p.getByRole("button",{name:"Start age check"}).click();await p.getByRole("checkbox").check();await p.getByRole("button",{name:"Run simulated demo"}).click();await p.getByRole("button",{name:/Capture/}).click();
await p.waitForSelector("text=Estimated age range",{timeout:6000});ok("age estimate result",await T("Simulated estimate"));
await p.getByRole("button",{name:"Continue"}).click();ok("then parent approval",await T("PARENT APPROVAL REQUIRED"));
await p.getByRole("button",{name:"Request Parent Approval"}).click();ok("request sent",await T("Request sent!"));
await p.getByRole("tab",{name:/Requests/}).click();ok("pending request shown",await T("Your child is attempting to access")&&await T("PENDING"));
await p.getByRole("button",{name:"Review Application"}).click();ok("review app",await T("Simulated review summary"));
await p.getByRole("button",{name:"Approve Access"}).click();await p.getByRole("tab",{name:/Requests/}).click();ok("approved",await T("APPROVED"));
// low confidence + restricted
await p.getByRole("tab",{name:/Age Assurance/}).click();await p.getByRole("button",{name:"Clear"}).click();await p.locator("select").first().selectOption("low");
await p.getByRole("tab",{name:/Live demo/}).click();await p.getByRole("button",{name:/Simulate Application Access/}).click();await p.getByRole("button",{name:/Instagram/}).click();
await p.getByRole("button",{name:"Start age check"}).click();await p.getByRole("button",{name:"Run simulated demo"}).click();await p.getByRole("button",{name:/Capture/}).click();
await p.waitForSelector("text=Unable to determine age reliably",{timeout:6000});await p.getByRole("button",{name:"Request parent verification"}).click();ok("low confidence escalates",await T("LOW CONFIDENCE"));
await p.getByRole("button",{name:"Back",exact:true}).click();
await p.getByRole("button",{name:/Simulate Application Access/}).click();await p.getByRole("button",{name:/TikTok/}).click();ok("tiktok restricted",await T("RESTRICTED")&&await T("resting for now"));await p.getByRole("button",{name:"Go Back"}).click();
await p.getByRole("tab",{name:/Permissions/}).click();await p.getByLabel("Policy for YouTube").selectOption("restricted");await p.getByRole("button",{name:"Confirm change"}).click();ok("policy change w/ confirm",await T("Restricted"));
await p.getByRole("tab",{name:/History/}).click();ok("history",await T("Parent approved")&&await T("Access attempt evaluated"));
await p.getByRole("tab",{name:/Privacy/}).click();ok("privacy center",await T("Never stored")&&await T("Delete all Guardian demo data"));
await p.getByRole("button",{name:"Delete access history"}).click();await p.getByRole("button",{name:"Tap again to confirm"}).click();
ok("guardian no errors",errs.length===0,errs.join("|"));
console.log(R.join("\n"));console.log("ERRORS:",errs);await b.close();
