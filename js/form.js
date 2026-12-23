/* 株式会社Re.come フォームの送信（お問い合わせ）
   みかげ HP の form.js を元にしています。 */
(function(){
  // 送り先：Google Apps Script のウェブアプリURL。
  // 空のあいだは「メールの作成画面を開く」方式で受け付ける。URLを入れると、その場で送信する方式に切り替わる
  var ENDPOINT='https://script.google.com/macros/s/AKfycbyYc-EduRTJL-gqDAdZ8da8ab7vq__bTmZc6mvozr0QCsdRcKHHyY8liRezkbWJMisDhw/exec';
  // 受付のメールアドレス（Google Workspace の info@ ＝ kuwahara@ の別名）。ENDPOINT も MAIL も空のあいだは、送らずに「準備中」と出す
  var MAIL='info@re-come.info';

  var form=document.querySelector('form[data-form]');
  if(!form)return;
  var kind=form.getAttribute('data-form');            // contact（お問い合わせ）／ request（資料請求）
  var btn=form.querySelector('button[type=submit]');
  var alertBox=form.querySelector('.form-alert');
  var note=form.querySelector('.form-foot small');
  var done=document.querySelector('.form-done');
  var label=btn.textContent;

  if(!ENDPOINT&&MAIL){
    label='メールで送る';btn.textContent=label;
    if(note)note.textContent='ボタンを押すと、入力内容が入ったメールの作成画面が開きます。そのまま送信してください。';
  }

  // ほかのページのボタンから来たとき、相談の種類を選んでおく（例：/contact/?topic=sns）
  try{
    var t=(new URLSearchParams(location.search).get('topic')||'').replace(/[^a-z-]/g,'');
    var pre=t&&form.querySelector('[data-topic="'+t+'"]');
    if(pre)pre.checked=true;
  }catch(e){}

  // 書きかけを、このタブを閉じるまで覚えておく（読み込み直しても消えない。送信できたら消す）
  var KEY='recome-form-'+kind,store=null;
  try{store=window.sessionStorage;store.getItem(KEY)}catch(e){store=null}
  function saveDraft(){
    if(!store)return;
    var d={};
    form.querySelectorAll('input[name],textarea[name]').forEach(function(i){
      if(i.name==='website'||i.name==='agree')return;
      if(i.type==='checkbox'){if(i.checked)(d[i.name]=d[i.name]||[]).push(i.value)}
      else if(i.value)d[i.name]=i.value;
    });
    try{store.setItem(KEY,JSON.stringify(d))}catch(e){}
  }
  function clearDraft(){if(store)try{store.removeItem(KEY)}catch(e){}}
  try{
    var draft=store&&JSON.parse(store.getItem(KEY)||'null');
    if(draft)form.querySelectorAll('input[name],textarea[name]').forEach(function(i){
      var v=draft[i.name];if(v==null)return;
      if(i.type==='checkbox'){if(v.indexOf(i.value)!==-1)i.checked=true}
      else if(typeof v==='string')i.value=v;
    });
  }catch(e){}
  form.addEventListener('input',saveDraft);
  form.addEventListener('change',saveDraft);

  // 1項目ぶんの入力もれを調べる
  function check(f){
    var bad=false,group=f.getAttribute('data-need-one');
    if(group&&!form.querySelector('input[name="'+group+'"]:checked'))bad=true;
    f.querySelectorAll('[required]').forEach(function(i){
      var v=(i.value||'').trim();
      if(i.type==='checkbox'){if(!i.checked)bad=true}
      else if(!v)bad=true;
      else if(i.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))bad=true;
    });
    f.classList.toggle('is-invalid',bad);
    f.querySelectorAll('input,textarea').forEach(function(i){i.setAttribute('aria-invalid',bad?'true':'false')});
    return bad;
  }
  function checkAll(){
    var first=null;
    form.querySelectorAll('.field').forEach(function(f){if(check(f)&&!first)first=f});
    return first;
  }
  // 直したら、その場で赤い表示を消す
  function recheck(e){var f=e.target.closest&&e.target.closest('.field');if(f&&f.classList.contains('is-invalid'))check(f)}
  form.addEventListener('input',recheck);
  form.addEventListener('change',recheck);

  function showAlert(text,withMail){
    alertBox.textContent='';
    if(!text){alertBox.classList.remove('is-on');return}
    alertBox.appendChild(document.createTextNode(text));
    if(withMail&&MAIL){
      var a=document.createElement('a');a.href='mailto:'+MAIL;a.textContent=MAIL;
      alertBox.appendChild(a);alertBox.appendChild(document.createTextNode(' まで直接ご連絡ください。'));
    }
    alertBox.classList.add('is-on');
  }

  // 送る内容をまとめる
  function collect(){
    var d={form:kind};
    new FormData(form).forEach(function(v,k){
      if(k==='agree')return;
      v=String(v).trim();if(!v)return;
      d[k]=d[k]?d[k]+'、'+v:v;
    });
    return d;
  }
  // メール本文（送り先が未設定のあいだに使う）
  function mailBody(){
    var out=[];
    form.querySelectorAll('.field[data-label]').forEach(function(f){
      var vals=[];
      f.querySelectorAll('input,textarea').forEach(function(i){
        if(i.type==='checkbox'||i.type==='radio'){if(i.checked)vals.push(i.value)}
        else if(i.value.trim())vals.push(i.value.trim());
      });
      out.push('【'+f.getAttribute('data-label')+'】'+(f.querySelector('textarea')?'\n':'')+(vals.join('、')||'（未記入）'));
    });
    return out.join('\n')+'\n\n――\n株式会社Re.come ホームページのフォームより';
  }

  function finish(mode){
    if(mode==='sent'){clearDraft();form.reset()}
    form.hidden=true;
    done.hidden=false;
    done.querySelectorAll('[data-'+mode+']').forEach(function(el){el.textContent=el.getAttribute('data-'+mode)});
    var back=done.querySelector('.js-back');
    if(back)back.hidden=mode!=='mail';
    done.setAttribute('tabindex','-1');done.focus({preventScroll:true});
    var y=done.getBoundingClientRect().top+window.pageYOffset-110;
    window.scrollTo(0,y<0?0:y);
  }
  var back=done&&done.querySelector('.js-back');
  if(back)back.addEventListener('click',function(){done.hidden=true;form.hidden=false});

  form.addEventListener('submit',function(e){
    e.preventDefault();
    showAlert('');
    var bad=checkAll();
    if(bad){
      showAlert('入力もれがあります。赤く表示された項目をご確認ください。');
      var i=bad.querySelector('input,textarea');if(i)i.focus();
      return;
    }
    var d=collect();
    if(d.website){finish('sent');return}              // 迷惑送信よけ：人には見えない欄が埋まっていたら、送らずに終える

    if(!ENDPOINT&&!MAIL){
      showAlert('ただいまフォームの受付を準備しています。もうしばらくお待ちください。');
      return;
    }
    if(!ENDPOINT){
      var subject='【お問い合わせ】ホームページより';
      location.href='mailto:'+MAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(mailBody());
      finish('mail');
      return;
    }

    btn.disabled=true;btn.textContent='送信中…';
    // 30秒待っても返事がなければ、あきらめて知らせる
    var ctl=window.AbortController?new AbortController():null;
    var timer=ctl&&setTimeout(function(){ctl.abort()},30000);
    fetch(ENDPOINT,{method:'POST',body:new URLSearchParams(d),signal:ctl?ctl.signal:undefined})
      .then(function(r){return r.json()})
      .then(function(j){clearTimeout(timer);if(!j||!j.ok)throw new Error('ng');btn.disabled=false;btn.textContent=label;finish('sent')})
      .catch(function(){
        clearTimeout(timer);
        btn.disabled=false;btn.textContent=label;
        showAlert('送信できませんでした。時間をおいてもう一度お試しいただくか、',true);
      });
  });
})();
