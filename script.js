/*
  ============================================================
  ONE THING TO CHANGE
  ============================================================
  After deploying your Google Apps Script as a Web App, paste
  its /exec URL between the quotes below.

  Example:
  const API_URL = "https://script.google.com/macros/s/ABC.../exec";
*/
const API_URL = "https://script.google.com/macros/s/AKfycbzuZQ5iBVUlwfPlj42JhPtL3RXTyxNljWFHDlhV8HfHesO4xjVZauLu4YetmFA8qkzb/exec";

const questions=[
 {key:"firstImpression",title:"What's your first impression of me?",subtitle:"The first thing that genuinely comes to mind.",type:"textarea",placeholder:"Don't overthink this one..."},
 {key:"threeWords",title:"Describe me in three words.",subtitle:"You get exactly three. Choose carefully.",type:"words"},
 {key:"likedAboutMe",title:"What's something you genuinely like about me?",subtitle:"Could be something small.",type:"textarea",placeholder:"I'm curious about this one."},
 {key:"improvement",title:"What's something I could improve?",subtitle:"You won't hurt my feelings. Honest answers are more useful.",type:"textarea",placeholder:"Tell me something I might not notice myself."},
 {key:"comfortLevel",title:"How comfortable are you talking to me?",subtitle:"Pick the answer that feels most accurate.",type:"rating"},
 {key:"somethingIDontRealize",title:"What's something you think I don't realize about myself?",subtitle:"This is where things get interesting.",type:"textarea",placeholder:"Something I might not see from my side..."},
 {key:"somethingYouWouldTellMe",title:"If you could tell me one thing without worrying about my reaction, what would it be?",subtitle:"Say it exactly how you'd say it.",type:"textarea",placeholder:"Be honest."},
 {key:"whatShouldIKnow",title:"And finally... what should I know?",subtitle:"Anything you didn't get a chance to say above.",type:"textarea",placeholder:"Your final words.",optional:true}
];

const form={
 firstImpression:"",word1:"",word2:"",word3:"",likedAboutMe:"",improvement:"",
 comfortLevel:"",somethingIDontRealize:"",somethingYouWouldTellMe:"",
 whatShouldIKnow:"",advice:""
};

let screen="landing",index=0,sending=false;

const app=document.getElementById("app");
const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));

function render(){
 if(screen==="landing") return landing();
 if(screen==="intro") return intro();
 if(screen==="questions") return question();
 if(screen==="advice") return advice();
 if(screen==="review") return review();
 if(screen==="success") return success();
}

function shell(content,cls=""){
 app.innerHTML=`<section class="page hero ${cls} fade">${content}</section>`;
 window.scrollTo({top:0,behavior:"smooth"});
}

function landing(){
 shell(`
  <div class="eyebrow">A TINY EXPERIMENT.</div>
  <h1>I want your<br><span>honest opinion.</span></h1>
  <p class="lead">No rehearsed answers. No “nice” answers. Just what you actually think.</p>
  <button class="primary" onclick="go('intro')">Let's see <span>→</span></button>
  <div class="tiny">Takes about 2 minutes.</div>
 `);
}
function intro(){
 shell(`
  <div class="eyebrow">BEFORE WE START</div>
  <h2>There are no<br><span>right answers</span> here.</h2>
  <p class="lead">I made this because sometimes it's easier to ask a few honest questions than to guess what someone actually thinks.</p>
  <p class="statement">So... be honest. I can handle it.</p>
  <button class="primary" onclick="startQuestions()">Okay, let's go <span>→</span></button>
 `);
}
function question(){
 const q=questions[index], pct=((index+1)/questions.length)*100;
 let input="";
 if(q.type==="textarea") input=`<textarea id="answer" maxlength="2000" placeholder="${q.placeholder}">${escapeHTML(form[q.key])}</textarea>`;
 if(q.type==="words") input=`<div class="words">
   <input id="word1" maxlength="40" placeholder="Word 01" value="${escapeHTML(form.word1)}">
   <input id="word2" maxlength="40" placeholder="Word 02" value="${escapeHTML(form.word2)}">
   <input id="word3" maxlength="40" placeholder="Word 03" value="${escapeHTML(form.word3)}">
  </div>`;
 if(q.type==="rating") input=`<div class="ratings">
   ${[["1","Not really"],["2","A little"],["3","Depends"],["4","Quite comfortable"],["5","Very comfortable"]].map(x=>`<button class="rating ${form.comfortLevel===x[0]?"selected":""}" onclick="setRating('${x[0]}')"><b>${x[0]}</b><span>${x[1]}</span></button>`).join("")}
  </div>`;
 shell(`
  <div class="question-head"><span>${String(index+1).padStart(2,"0")} / ${String(questions.length).padStart(2,"0")}</span><span>${Math.round(pct)}%</span></div>
  <div class="progress"><div style="width:${pct}%"></div></div>
  <div class="fade">
   <div class="eyebrow">QUESTION ${String(index+1).padStart(2,"0")}</div>
   <h2>${q.title}</h2>
   <p class="subtitle">${q.subtitle}</p>
   ${input}
   <div id="error"></div>
   <div class="nav"><button class="back" onclick="back()">← Back</button><button class="primary" onclick="next()">${index===questions.length-1?"Continue":"Next"} <span>→</span></button></div>
  </div>
 `);
}
function advice(){
 shell(`
  <div class="eyebrow">ONE LAST THING</div>
  <h2>Actually...<br><span>one last thing.</span></h2>
  <p class="lead">If you could give me one piece of advice, what would it be?</p>
  <textarea id="advice" maxlength="2000" placeholder="Whatever comes to mind...">${escapeHTML(form.advice)}</textarea>
  <div class="nav"><button class="back" onclick="screen='questions';render()">← Back</button><button class="primary" onclick="goReview()">Okay, now I'm done <span>→</span></button></div>
 `);
}
function review(){
 const items=[
  ["First impression",form.firstImpression],
  ["Three words",`${form.word1}, ${form.word2}, ${form.word3}`],
  ["Something you like",form.likedAboutMe],
  ["Something I could improve",form.improvement],
  ["Comfort level",`${form.comfortLevel} / 5`],
  ["What I don't realize",form.somethingIDontRealize],
  ["One thing you'd tell me",form.somethingYouWouldTellMe],
  ["What I should know",form.whatShouldIKnow||"—"],
  ["Advice",form.advice||"—"]
 ];
 shell(`
  <div class="eyebrow">FINAL LOOK</div>
  <h2>Before you <span>send it.</span></h2>
  <p class="subtitle">Have a quick look. You can still change anything.</p>
  <div class="review">${items.map(x=>`<div class="review-item"><span>${x[0]}</span><p>${escapeHTML(x[1])}</p></div>`).join("")}</div>
  <div id="error"></div>
  <div class="nav"><button class="back" onclick="screen='advice';render()">← Change</button><button class="primary" id="sendBtn" onclick="submitFeedback()">Send it <span>→</span></button></div>
  <div class="send-note">Your answers are sent only to the feedback spreadsheet configured by the creator.</div>
 `);
}
function success(){
 shell(`
  <div class="success-mark">✓</div>
  <div class="eyebrow">RECEIVED</div>
  <h2>That's <span>it.</span></h2>
  <p class="lead">Thanks for being honest.</p>
  <p class="statement">I asked for your real thoughts. You gave them to me. I appreciate that.</p>
  <div class="tiny">You can close this now. :)</div>
 `);
}
function go(s){screen=s;render()}
function startQuestions(){screen="questions";index=0;render()}
function back(){
 if(index>0){index--;render()}
 else {screen="intro";render()}
}
function setRating(v){form.comfortLevel=v;render()}
function readCurrent(){
 const q=questions[index];
 if(q.type==="textarea") form[q.key]=document.getElementById("answer").value.trim();
 if(q.type==="words"){
  form.word1=document.getElementById("word1").value.trim();
  form.word2=document.getElementById("word2").value.trim();
  form.word3=document.getElementById("word3").value.trim();
 }
}
function next(){
 readCurrent();
 const q=questions[index];
 let valid=true;
 if(q.type==="words") valid=!!(form.word1&&form.word2&&form.word3);
 else if(q.type==="rating") valid=!!form.comfortLevel;
 else valid=q.optional||!!form[q.key];
 if(!valid){document.getElementById("error").innerHTML='<div class="error">Give this one an answer before moving on.</div>';return}
 if(index<questions.length-1){index++;render()}else{screen="advice";render()}
}
function goReview(){
 form.advice=document.getElementById("advice").value.trim();
 screen="review";render();
}
async function submitFeedback(){
 const btn=document.getElementById("sendBtn");
 const error=document.getElementById("error");
 if(API_URL.includes("PASTE_YOUR_")){error.innerHTML='<div class="error">The feedback link is not connected yet. Please contact the creator.</div>';return}
 sending=true;btn.disabled=true;btn.innerHTML="Sending...";
 error.innerHTML="";
 try{
  const response=await fetch(API_URL,{
   method:"POST",
   headers:{"Content-Type":"text/plain;charset=utf-8"},
   body:JSON.stringify(form)
  });
  const text=await response.text();
  let data={};try{data=JSON.parse(text)}catch{}
  if(!response.ok||data.success===false) throw new Error(data.message||"Could not save your feedback.");
  screen="success";render();
 }catch(e){
  error.innerHTML=`<div class="error">${escapeHTML(e.message)}</div>`;
  sending=false;btn.disabled=false;btn.innerHTML='Send it <span>→</span>';
 }
}
render();
