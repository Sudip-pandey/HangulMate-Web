function SijanExam(cfg){
 var QS=cfg.questions,root=document.getElementById('exam-root'),audioWrap=document.createElement('div');
 audioWrap.className='audiobar';audioWrap.style.display='none';
 audioWrap.innerHTML=cfg.audio?'🎧 Listening Audio<br><audio controls preload="metadata" src="'+cfg.audio+'"></audio>':'🎧 Listening audio link form मा थिएन — sir सँग माग्नुहोस्।';
 root.parentNode.insertBefore(audioWrap,root); var state={name:'',i:0,ans:{},left:cfg.minutes*60,started:false,done:false};
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function fmt(s){var m=Math.floor(s/60),x=s%60;return m+':'+(x<10?'0':'')+x}
 function startScreen(){audioWrap.style.display='none';root.innerHTML='<div class="card"><h1>'+esc(cfg.title)+'</h1><p>Reading 20 + Listening 20 · 50 minutes</p><p>Listening audio एउटै full file छ — Listening प्रश्नमा पुगेपछि player देखिन्छ, audio बजाउँदै प्रश्नहरू सार्न सकिन्छ।</p><label>Student Name<br><input id="nm" placeholder="आफ्नो नाम लेख्नुहोस्"></label><br><button class="btn" id="go">Exam Start गर्नुहोस्</button></div>';
  document.getElementById('go').onclick=function(){state.name=document.getElementById('nm').value.trim()||'Student';state.started=true;render();setInterval(tick,1000)}}
 function tick(){if(state.done)return;state.left--;var t=document.getElementById('timer');if(t)t.textContent=fmt(Math.max(0,state.left));if(state.left<=0)submit(true)}
 function grid(){var h='<div class="grid">';QS.forEach(function(q,j){h+='<button class="gbtn'+(j===state.i?' cur':'')+(state.ans[j]!=null?' done':'')+'" data-j="'+j+'">'+q.n+'</button>'});return h+'</div>'}
 function render(){var q=QS[state.i],isL=q.n>20;
  var h='<div class="top"><b>'+esc(cfg.title)+'</b><span>'+esc(state.name)+'</span><span id="timer">'+fmt(state.left)+'</span><button class="btn small" id="submit">Submit</button></div>';
  h+=grid();
  audioWrap.style.display=isL?'':'none';
  h+='<div class="card"><div class="sec">'+(isL?'Listening':'Reading')+' · Q'+q.n+' / 40</div>';
  if(q.heading)h+='<div class="heading">'+esc(q.heading)+'</div>';
  h+='<div class="qtext">'+q.rich+'</div>';
  if(q.img)h+='<img class="qimg" src="'+esc(q.img)+'" alt="Q'+q.n+'">';
  h+='<div class="opts">';
  q.options.forEach(function(o,k){h+='<button class="opt'+(state.ans[state.i]===k?' sel':'')+'" data-k="'+k+'">'+'①②③④'[k]+' '+esc(o)+'</button>'});
  h+='</div><div class="navrow"><button class="btn" id="prev" '+(state.i===0?'disabled':'')+'>← Previous</button><button class="btn" id="next" '+(state.i===QS.length-1?'disabled':'')+'>Next →</button></div></div>';
  root.innerHTML=h;
  root.querySelectorAll('.gbtn').forEach(function(b){b.onclick=function(){state.i=+b.dataset.j;render()}});
  root.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){state.ans[state.i]=+b.dataset.k;root.querySelectorAll('.opt').forEach(function(x){x.classList.toggle('sel',+x.dataset.k===state.ans[state.i])});var g=root.querySelector('.gbtn[data-j="'+state.i+'"]');if(g)g.classList.add('done')}});
  var p=document.getElementById('prev'),nx=document.getElementById('next');
  if(p)p.onclick=function(){if(state.i>0){state.i--;render()}};
  if(nx)nx.onclick=function(){if(state.i<QS.length-1){state.i++;render()}};
  document.getElementById('submit').onclick=function(){submit(false)}}
 function submit(auto){if(state.done)return;var answered=Object.keys(state.ans).length;
  if(!auto&&!confirm('Answered: '+answered+' / 40\nUnanswered: '+(40-answered)+'\nSubmit गर्ने हो?'))return;
  state.done=true;audioWrap.style.display='none';var _au=audioWrap.querySelector('audio');if(_au)_au.pause();var score=0,rows='';
  QS.forEach(function(q,j){var a=state.ans[j],ok=a===q.answer-1;if(ok)score++;
   rows+='<div class="card rev '+(ok?'ok':(a==null?'un':'bad'))+'"><b>Q'+q.n+'</b> '+(ok?'✅ Correct':(a==null?'⚪ Unanswered':'❌ Wrong'))+'<div class="heading">'+esc(q.heading)+'</div><div class="qtext">'+q.rich+'</div>'+(q.img?'<img class="qimg" src="'+esc(q.img)+'">':'')+'<p>Your answer: <b>'+(a==null?'—':'①②③④'[a]+' '+esc(q.options[a]))+'</b><br>Correct answer: <b>'+'①②③④'[q.answer-1]+' '+esc(q.options[q.answer-1])+'</b></p><p class="exp">'+esc(q.exp)+'</p></div>'});
  root.innerHTML='<div class="card"><h1>'+esc(state.name)+' — Score: '+score+' / 40</h1><p>Reading + Listening · '+esc(cfg.title)+'</p><button class="btn" onclick="location.reload()">Retake</button></div>'+rows;
  window.scrollTo(0,0)}
 startScreen();
}
