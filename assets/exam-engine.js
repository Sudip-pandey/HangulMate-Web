(function(){
'use strict';
var LET=['①','②','③','④'];
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function isImg(s){return typeof s==='string'&&/\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(s);}
window.HangulMateExam=function(opts){
  var QS=opts.questions, title=opts.title||'UBT Exam';
  var total=QS.length, minutes=opts.minutes||Math.round(total*1.25);
  var perQ=100/total;
  var state={started:false,submitted:false,cur:0,last:-1,sel:{},name:'',phone:'',batch:'',
    timeLeft:minutes*60,timer:null,listened:{},playing:false,playingIdx:-1,currentAudio:null,review:false};
  var root=document.getElementById('exam-root');
  function fmt(t){return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');}
  function answered(){return Object.keys(state.sel).length;}
  function readingCount(){var n=0;QS.forEach(function(q){if(!q.audio)n++;});return n;}
  function header(){
    return '<div class="ee-top"><b>'+esc(title)+'</b><span>'+total+' प्रश्न · 100 अङ्क</span>'
      +'<span class="ee-timer'+(state.timeLeft<=300&&state.started&&!state.submitted?' low':'')+'" id="ee-timer">'+fmt(state.timeLeft)+'</span></div>';
  }
  function tiles(mode){
    var rc=readingCount(),html='';
    function group(label,from,to){
      html+='<h3>'+label+'</h3><div class="ee-grid">';
      for(var i=from;i<to;i++){
        var cls='ee-tile';
        if(mode==='review'){cls+= state.sel[i]==null?' unanswered':(state.sel[i]===answerIdx(i)?' correct':' wrong');}
        else if(state.sel[i]!=null)cls+=' answered';
        if(i===state.last)cls+=' last';
        var dis=(!state.started||state.playing)?' disabled':'';
        html+='<button class="'+cls+'" data-tile="'+i+'"'+dis+'>'+(i+1)+'</button>';
      }
      html+='</div>';
    }
    if(rc>0&&rc<total){group('Reading (1–'+rc+')',0,rc);group('Listening ('+(rc+1)+'–'+total+')',rc,total);}
    else group('प्रश्नहरू (1–'+total+')',0,total);
    return html;
  }
  function answerIdx(i){return QS[i].options.indexOf(QS[i].answer);}
  function renderLanding(){
    root.innerHTML=header()+'<div class="ee-wrap"><div class="ee-card">'
      +'<h1>'+esc(title)+'</h1><div class="ee-inst">'
      +'⏱ समय: '+minutes+' मिनेट · प्रश्न: '+total+' · पूर्णाङ्क: 100<br>'
      +'📖 Reading: प्रश्न 1–'+readingCount()+' &nbsp; 🎧 Listening: प्रश्न '+(readingCount()+1)+'–'+total+'<br>'
      +'🎧 Listening को audio <b>दुई पटक</b> बज्छ — बीचमा 다시 들으십시오 भनेर फेरि बज्छ, त्यसपछि फेरि सुन्न मिल्दैन।<br>'
      +'🎧 Audio बजिरहेको बेला Next / Previous / प्रश्न सूची चल्दैन — जवाफ छान्न भने मिल्छ।<br>'
      +'⏰ समय सकिएपछि परीक्षा आफैँ submit हुन्छ। चाहेमा सबै प्रश्न नसक्दै पनि जुनसुकै बेला submit गर्न मिल्छ।</div>'
      +'<div class="ee-field"><label>नाम *</label><input id="ee-name" placeholder="आफ्नो नाम लेख्नुहोस्"></div>'
      +'<div class="ee-field"><label>फोन (ऐच्छिक)</label><input id="ee-phone" placeholder="फोन नम्बर"></div>'
      +'<div class="ee-field"><label>Batch (ऐच्छिक)</label><input id="ee-batch" placeholder="Batch"></div>'
      +'<button class="ee-btn" id="ee-start" disabled>Start Exam · परीक्षा सुरु गर्नुहोस्</button></div>'
      +'<div class="ee-card"><h2>प्रश्न सूची</h2>'+tiles('landing')+'</div></div>';
    var name=document.getElementById('ee-name');
    name.addEventListener('input',function(){
      document.getElementById('ee-start').disabled=!name.value.trim();});
    document.getElementById('ee-start').addEventListener('click',function(){
      state.name=name.value.trim();
      state.phone=document.getElementById('ee-phone').value.trim();
      state.batch=document.getElementById('ee-batch').value.trim();
      state.started=true;startTimer();renderList();
    });
  }
  function startTimer(){
    state.timer=setInterval(function(){
      if(state.submitted)return;
      state.timeLeft=Math.max(0,state.timeLeft-1);
      var el=document.getElementById('ee-timer');
      if(el){el.textContent=fmt(state.timeLeft);if(state.timeLeft<=300)el.classList.add('low');}
      if(state.timeLeft===0)submit(true);
    },1000);
  }
  function counts(){
    var c=0,w=0,u=0;
    QS.forEach(function(q,i){if(state.sel[i]==null)u++;else if(state.sel[i]===answerIdx(i))c++;else w++;});
    return {correct:c,wrong:w,unanswered:u,answered:c+w};
  }
  function renderList(){
    var ct=counts();
    root.innerHTML=header()+'<div class="ee-wrap"><div class="ee-card">'
      +'<div class="ee-progress">जवाफ दिएको: '+ct.answered+' / '+total+' · जवाफ नदिएको: '+ct.unanswered+'</div>'
      +(state.review?'<div class="ee-progress">✅ सही: '+ct.correct+' &nbsp; ❌ गलत: '+ct.wrong+' &nbsp; ⚪ जवाफ नदिएको: '+ct.unanswered+'</div>'
        +'<div class="ee-legend"><span class="lg correct"></span> सही <span class="lg wrong"></span> गलत <span class="lg unanswered"></span> जवाफ नदिएको</div>':'')
      +tiles(state.review?'review':'exam')
      +(state.review?'<button class="ee-ghost" id="ee-retry2">फेरि गर्नुहोस्</button>':'<button class="ee-btn" id="ee-result">Submit गर्नुहोस् · नतिजा हेर्नुहोस्</button>')
      +'</div></div>';
    bindTiles();
    var r=document.getElementById('ee-result');
    if(r)r.addEventListener('click',function(){
      var ct=counts();
      var msg='Submit गर्ने हो?\nजवाफ दिएको: '+ct.answered+' / '+total+'\nजवाफ नदिएको: '+ct.unanswered+(ct.unanswered?'\nजवाफ नदिएका प्रश्नमा 0 अङ्क आउँछ।':'');
      if(confirm(msg))submit(false);
    });
    var rt=document.getElementById('ee-retry2');
    if(rt)rt.addEventListener('click',function(){location.reload();});
  }
  function bindTiles(){
    root.querySelectorAll('[data-tile]').forEach(function(b){
      b.addEventListener('click',function(){
        if(state.playing||!state.started)return;
        state.cur=parseInt(b.getAttribute('data-tile'),10);state.last=state.cur;
        renderQuestion();
      });
    });
  }
  function listenBtn(i){
    var q=QS[i];if(!q.audio)return '';
    if(state.playing&&state.playingIdx===i)return '<button class="ee-listen playing" disabled>🔊 बज्दै छ…</button>';
    if(state.review){
      return '<button class="ee-listen" id="ee-listen"'+(state.listened['r'+i]?' disabled':'')+'>'
        +(state.listened['r'+i]?'✓ सुनिसक्यो':'▶ सुन्नुहोस् (दुई पटक)')+'</button>';
    }
    if(state.listened[i])return '<button class="ee-listen" disabled>✓ सुनिसक्यो</button>';
    return '<button class="ee-listen" id="ee-listen">▶ सुन्नुहोस् (दुई पटक)</button>';
  }
  function renderQuestion(){
    var i=state.cur,q=QS[i],ai=answerIdx(i);
    var opts=q.options.map(function(o,j){
      var cls='ee-opt';
      if(state.review){if(j===ai)cls+=' correct';else if(state.sel[i]===j)cls+=' wrong';}
      else if(state.sel[i]===j)cls+=' sel';
      var content=isImg(o)?'<img src="'+esc(o)+'">':esc(o);
      return '<button class="'+cls+'" data-opt="'+j+'"'+(state.review?' disabled':'')+'>'+LET[j]+' '+content+'</button>';
    }).join('');
    var panel='';
    if(state.review){
      var ok=state.sel[i]===ai, un=state.sel[i]==null;
      function optText(j){return isImg(q.options[j])?LET[j]+' (तस्वीर)':LET[j]+' '+esc(q.options[j]);}
      panel='<div class="ee-panel '+(ok?'ok':un?'warn':'bad')+'">'
        +(ok?'✅ सही ✓ +'+perQ+' अङ्क':un?'⚪ जवाफ दिएको छैन ✗ 0 अङ्क':'❌ गलत ✗ 0 अङ्क')
        +'<div style="margin-top:8px"><b>Your answer (तपाईंको जवाफ):</b> '+(un?'जवाफ दिएको छैन':optText(state.sel[i]))+'</div>'
        +'<div><b>Correct answer (सही उत्तर):</b> '+optText(ai)+'</div>'
        +'<div style="margin-top:10px">'+String(q.exp||'').replace(/\.\.\/assets\/[A-Za-z0-9._-]+\s*—\s*तस्वीर/g,'तस्वीर').replace(/\.\.\/assets\/[A-Za-z0-9._-]+/g,'तस्वीर')+'</div>'
        +(q.audioText?'<div style="margin-top:8px">🎧 सुनेको: '+esc(q.audioText)+'</div>':'')
        +'</div>';
    }
    root.innerHTML=header()+'<div class="ee-wrap"><div class="ee-card">'
      +'<button class="ee-ghost" id="ee-list"'+(state.playing?' disabled':'')+'>← प्रश्न सूची</button>'
      +'<div class="ee-progress">प्रश्न '+(i+1)+' / '+total+' · जवाफ दिएको: '+answered()+' / '+total+'</div>'
      +'<div class="ee-q"><div><h2>'+esc(q.q)+'</h2>'
      +(q.qne?'<div style="color:#b45309;font-weight:700">'+esc(q.qne)+'</div>':'')
      +(q.passage?'<div class="ee-passage">'+esc(q.passage)+'</div>':'')
      +(q.img?'<img class="main" src="'+esc(q.img)+'">':'')
      +listenBtn(i)
      +(state.playing?'<div class="ee-lock-note">🔊 Audio बजिरहेको छ — सकिएपछि मात्र Next / Previous चल्छ, जवाफ छान्न मिल्छ।</div>':'')
      +'</div><div>'+opts+'</div></div>'+panel
      +'<div class="ee-nav"><button class="ee-ghost" id="ee-prev"'+((i===0||state.playing)?' disabled':'')+'>← Previous</button>'
      +'<button class="ee-btn" id="ee-next"'+((i===total-1||state.playing)?' disabled':'')+'>Next →</button>'
      +(state.review?'':'<button class="ee-btn ee-submit" id="ee-submit"'+(state.playing?' disabled':'')+'>Submit गर्नुहोस्</button>')+'</div>'
      +'</div></div>';
    document.getElementById('ee-list').addEventListener('click',function(){if(!state.playing)renderList();});
    var pv=document.getElementById('ee-prev'),nx=document.getElementById('ee-next');
    pv.addEventListener('click',function(){if(state.playing||state.cur===0)return;state.cur--;state.last=state.cur;renderQuestion();});
    nx.addEventListener('click',function(){if(state.playing||state.cur===total-1)return;state.cur++;state.last=state.cur;renderQuestion();});
    root.querySelectorAll('[data-opt]').forEach(function(b){
      b.addEventListener('click',function(){
        if(state.review)return;
        state.sel[i]=parseInt(b.getAttribute('data-opt'),10);
        renderQuestion();
      });
    });
    var sb=document.getElementById('ee-submit');
    if(sb)sb.addEventListener('click',function(){
      if(state.playing)return;
      var ct=counts();
      var msg='Submit गर्ने हो?\nजवाफ दिएको: '+ct.answered+' / '+total+'\nजवाफ नदिएको: '+ct.unanswered+(ct.unanswered?'\nजवाफ नदिएका प्रश्नमा 0 अङ्क आउँछ।':'');
      if(confirm(msg))submit(false);
    });
    var lb=document.getElementById('ee-listen');
    if(lb)lb.addEventListener('click',function(){playAudio(i,lb);});
  }
  function playAudio(i,btn){
    var key=state.review?'r'+i:i;
    if(state.listened[key]||state.playing)return;
    state.listened[key]=true;state.playing=true;state.playingIdx=i;
    btn.disabled=true;btn.classList.add('playing');btn.textContent='🔊 बज्दै छ…';
    // lock navigation immediately, keep options enabled
    ['ee-prev','ee-next','ee-list','ee-submit'].forEach(function(id){
      var el=document.getElementById(id);if(el)el.disabled=true;});
    var note=document.createElement('div');note.className='ee-lock-note';
    note.textContent='🔊 Audio बजिरहेको छ — सकिएपछि मात्र Next / Previous चल्छ, जवाफ छान्न मिल्छ।';
    btn.parentNode.appendChild(note);
    var failures=0;
    function done(){
      state.playing=false;state.playingIdx=-1;state.currentAudio=null;
      if(failures>=2)delete state.listened[key];
      if(!state.submitted)renderQuestion();
    }
    function playOnce(cb){
      var audio=new Audio(QS[i].audio);
      state.currentAudio=audio;
      var finished=false;
      function fin(failed){if(finished)return;finished=true;if(failed)failures++;cb();}
      audio.addEventListener('ended',function(){fin(false);});
      audio.addEventListener('error',function(){fin(true);});
      var p=audio.play();
      if(p&&p.catch)p.catch(function(){fin(true);});
    }
    // EPS style: play twice, with 다시 들으십시오 announcement between
    playOnce(function(){
      btn.textContent='🔊 다시 들으십시오…';
      var announced=false;
      function second(){if(announced)return;announced=true;
        btn.textContent='🔊 बज्दै छ… (दोस्रो पटक)';
        playOnce(done);}
      try{
        var u=new SpeechSynthesisUtterance('다시 들으십시오');
        u.lang='ko-KR';u.rate=0.9;
        u.onend=second;u.onerror=second;
        speechSynthesis.speak(u);
        setTimeout(second,2500);
      }catch(e){setTimeout(second,600);}
    });
  }
  function submit(auto){
    if(state.submitted)return;
    state.submitted=true;state.playing=false;state.playingIdx=-1;if(state.currentAudio){try{state.currentAudio.pause();}catch(e){}state.currentAudio=null;}try{speechSynthesis.cancel();}catch(e){}
    if(state.timer)clearInterval(state.timer);
    var ct=counts(),correct=ct.correct;
    var score=Math.round(correct*perQ*10)/10;
    root.innerHTML=header()+'<div class="ee-wrap"><div class="ee-card" style="text-align:center">'
      +'<h1>'+esc(title)+'</h1>'
      +'<div class="ee-progress">'+esc(state.name)+(state.batch?' · '+esc(state.batch):'')+'</div>'
      +(auto?'<div class="ee-lock-note">⏰ समय सकियो — परीक्षा आफैँ submit भयो।</div>':'')
      +'<div class="ee-score">तपाईंको स्कोर: '+score+' / 100</div>'
       +'<div class="ee-progress">✅ सही: '+ct.correct+' &nbsp; ❌ गलत: '+ct.wrong+' &nbsp; ⚪ जवाफ नदिएको: '+ct.unanswered+'</div>'
      +'<div class="ee-progress">जवाफ दिएको: '+ct.answered+' / '+total+' · जवाफ नदिएको: '+ct.unanswered+'</div>'
      +'<button class="ee-btn" id="ee-review">समीक्षा हेर्नुहोस्</button> '
      +'<button class="ee-ghost" id="ee-retry">फेरि गर्नुहोस्</button>'
      +'</div></div>';
    document.getElementById('ee-review').addEventListener('click',function(){
      state.review=true;renderList();});
    document.getElementById('ee-retry').addEventListener('click',function(){location.reload();});
  }
  renderLanding();
  return state;
};
})();
