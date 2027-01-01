/* TR Hub shared script, version 1.
   Used by index.html (the landing page) and admin.html. Sign-in, the hub's access list, the top bar and the module list.
   When this file needs a breaking change, save it as hub-v2.js and move pages over one at a time. */
(function(){
  const HUB = window.HUB = {};
  HUB.SUPABASE_URL = 'https://egwnivpwlemvwfywgnca.supabase.co';
  HUB.SUPABASE_KEY = 'sb_publishable_7apSMiQvOnhMNReuSoCh7Q_TbvzBSss';
  // The schedule app keeps running at its current address (on the old TR HUB project) until it moves here.
  HUB.SCHEDULE_APP = 'https://toddster991.github.io/tr-hub/';

  const I = {
    design:'M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 12h3M8 16h6',
    cfo:'M4 20h16M7 16v-5M12 16V7M17 16v-8',
    pm:'M4 13a8 8 0 1 1 16 0M12 13l4-4M8 20h8',
    est:'M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9 7h6M9 11h6M9 15h3',
    acc:'M3 7h18v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7zM3 7l2-3h14l2 3M7 12h5',
    prod:'M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5',
    sel:'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
    sub:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 7M18 15c2.5.5 4 2.5 4 6',
    cli:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-6 8-6s8 2 8 6'
  };
  // live: opens something today. The schedule app (HUB.SCHEDULE_APP) covers schedule, billing, materials and hours for now.
  HUB.MODULES = [
    {k:'design', name:'Design Schedule', col:'Design', tag:'Design', bg:'#dde8c6', fg:'#5f7f2e', desc:'The schedule board, design steps and to-dos for every job.', href:HUB.SCHEDULE_APP, live:true, how:'Opens the schedule app'},
    {k:'cfo', name:'CFO Dashboard', col:'CFO', tag:'Finance', bg:'#f3dfa0', fg:'#9a6d00', desc:'WIP and working capital across every signed job, live from Estimating, Production and QuickBooks.', href:'cfo.html', live:true, how:'Opens the CFO Dashboard (WIP) in TR Hub'},
    {k:'pm', name:'PM Dashboard', col:'PM', tag:'Production', bg:'#f6dcc0', fg:'#a8561c', desc:'Every active job: budget used, projected cost and next phase.', live:false},
    {k:'est', name:'Estimating', col:'Estimating', tag:'Sales', bg:'#c3e5dc', fg:'#2b7d6b', desc:'Estimates, allowances, change orders and job costs.', href:'estimating.html', live:true, how:'Opens Estimating'},
    {k:'acc', name:'Accounting', col:'Accounting', tag:'Office', bg:'#d3dae1', fg:'#3d5368', desc:'Time cards and hours today. Billing and weekly cost reports next.', href:HUB.SCHEDULE_APP, live:true, how:'Opens the Hours tab of the schedule app'},
    {k:'prod', name:'Production', col:'Production', tag:'Field', bg:'#cbdcf1', fg:'#3a6aa8', desc:'Enter receipts and sub invoices, estimated vs actual, and change orders. Daily log, photos and schedule next.', href:'production.html', live:true, how:'Opens Production in TR Hub'},
    {k:'sel', name:'Selections', col:'Selections', tag:'Design', bg:'#ece6b3', fg:'#7f7313', desc:'Client picks against allowances, feeding the estimate.', live:false},
    {k:'sub', name:'Subcontractors', col:'Subs', tag:'Shared', bg:'#e2d6f0', fg:'#6b4a99', desc:'Sub directory, licenses and insurance for every trade.', live:false},
    {k:'cli', name:'Client Portal', col:'Clients', tag:'Clients', bg:'#f4d2e1', fg:'#a8346b', desc:'Preview what a client sees: financials, change orders to approve, and more coming.', href:'client.html', live:true, how:'Opens the client portal preview'}
  ];
  HUB.icon = (k, color, size=22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[k]||''}"></path></svg>`;
  HUB.LEVELS = ['none','view','edit','admin'];
  HUB.LEVEL_NAME = {none:'None', view:'View', edit:'Edit', admin:'Admin'};
  HUB.levelOf = (me, k) => (me && me.grp==='internal' && me.modules && HUB.LEVELS.includes(me.modules[k])) ? me.modules[k] : 'none';

  // fixed access for subcontractors and clients (shown on the Admin page; enforced in their portals as they're built)
  HUB.SUB_CAN = ['See the schedule for their jobs','See their scope of work and contract amount','Send invoices, up to what’s left on their contract. Extra work needs an approved change order first','Ask for a change order','Upload insurance and license','See photos and plans for their jobs'];
  HUB.CLIENT_CAN = ['Schedule milestones','Make selections','View and sign change orders','Invoices and payments','Photos from the job','Contract and plans','Messages to Heather','Access ends 90 days after the job closes'];
  HUB.NEVER = {
    sub:['The client’s contract price or contact details','Budgets, markups or estimates','Other subcontractors’ prices','Jobs they aren’t on','Internal change orders'],
    client:['Costs, budgets or markups','Subcontractor names or prices','Internal change orders','Other clients’ jobs','Notes your team marks internal']
  };

  HUB.esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  HUB.validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e||'').trim());
  HUB.when = iso => { if(!iso) return ''; const d = new Date(iso), now = new Date(); const days = Math.floor((now - d)/864e5);
    if(days < 1 && d.getDate()===now.getDate()) return 'Today'; if(days < 2) return 'Yesterday'; if(days < 7) return days+' days ago';
    return d.toLocaleDateString('en-US',{month:'short', day:'numeric', year: d.getFullYear()===now.getFullYear() ? undefined : 'numeric'}); };

  // ---------- shared look ----------
  const css = `
  :root{--bg:#eeefed;--card:#ffffff;--ink:#1f2a33;--muted:#5b6670;--rule:#eceeec;--line:#d5dbd8;--fill:#e7f2fd;--fillb:#a9cdf0;--err:#b4141f}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.45 Barlow,system-ui,-apple-system,"Segoe UI",sans-serif}
  a{color:var(--ink)} button,input,select{font:inherit;color:inherit}
  :focus-visible{outline:2px solid #3a6aa8;outline-offset:2px}
  .cond{font-family:'Barlow Semi Condensed',Barlow,sans-serif}
  .hb-top{background:#1f2a33;color:#fff}
  .hb-top .in{max-width:1280px;margin:0 auto;padding:14px 32px;display:flex;align-items:center;gap:16px;flex-wrap:wrap}
  .hb-brand{display:flex;align-items:baseline;gap:10px;color:#fff;text-decoration:none}
  .hb-brand b{font:700 24px/1 'Barlow Semi Condensed',sans-serif;letter-spacing:.5px}
  .hb-brand span{font-size:14px;color:#b9c2c9}
  .hb-right{margin-left:auto;display:flex;align-items:center;gap:14px;font-size:14px;color:#d6dce0;flex-wrap:wrap}
  .hb-right a,.hb-right button.lk{color:#fff}
  .hb-btn-admin{display:inline-flex;align-items:center;gap:6px;color:#fff;text-decoration:none;border:1px solid rgba(255,255,255,.35);border-radius:8px;padding:6px 12px;font-weight:600}
  .hb-pill{background:#fff;color:#1f2a33;font-weight:600;border-radius:999px;padding:4px 12px}
  button.lk{background:none;border:0;padding:0;text-decoration:underline;cursor:pointer}
  main.hb{max-width:1280px;margin:0 auto;padding:32px 32px 56px}
  .muted{color:var(--muted)}
  .card{background:var(--card);border-radius:14px;padding:20px 22px}
  .btn{font-weight:600;border-radius:8px;padding:0 16px;min-height:42px;cursor:pointer;border:1px solid var(--line);background:#fff}
  .btn.dark{background:#1f2a33;color:#fff;border-color:#1f2a33}
  .btn.danger{color:var(--err);border-color:#e5c3c6}
  .btn:disabled{opacity:.5;cursor:default}
  .field label{display:block;font-size:12px;color:var(--muted);margin-bottom:4px}
  .field input,.field select,input.fill,select.fill{width:100%;min-height:42px;padding:0 12px;border:1px solid var(--fillb);background:var(--fill);border-radius:6px;font-size:16px}
  .err{color:var(--err);font-size:14px;margin:8px 0 0}
  .ok{color:#1d6b3a;font-size:14px;margin:8px 0 0}
  #hbAuth{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:24px}
  #hbAuth[hidden]{display:none}
  .authcard{width:min(400px,100%);background:#fff;border-radius:14px;padding:28px}
  .authcard h1{font:700 34px/1.1 'Barlow Semi Condensed',sans-serif;margin:4px 0 14px}
  .authcard .field{margin-bottom:14px}
  .authcard .btn{width:100%}
  [hidden]{display:none!important}
  @media (max-width:700px){ .hb-top .in{padding:12px 18px} main.hb{padding:22px 16px 40px} }
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  if(!document.querySelector('link[href*="Barlow"]')){
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Semi+Condensed:wght@500;600;700&display=swap';
    document.head.appendChild(l);
  }

  // ---------- top bar ----------
  HUB.header = (ctx, here) => {
    const me = ctx.me, el = document.getElementById('hbTop');
    const adminBtn = me.is_admin && here!=='admin' ? `<a class="hb-btn-admin" href="admin.html">${HUB.icon('sub','#fff',16)}Admin</a>` : '';
    const home = here==='admin' ? `<a href="./">← Home</a><span class="hb-pill">Admin</span>` : '';
    el.innerHTML = `<div class="in"><a class="hb-brand" href="./"><b>TR Hub</b><span>TR Design Build</span></a>
      <div class="hb-right">${home}${adminBtn}<span>${HUB.esc(me.name || ctx.email)}${me.role?' · '+HUB.esc(me.role.replace(/ \(from forecast app\)/,'')):''}</span><button type="button" class="lk" id="hbOut">Sign out</button></div></div>`;
    document.getElementById('hbOut').onclick = async () => { await ctx.sb.auth.signOut(); location.reload(); };
  };

  // ---------- sign-in ----------
  // Same sign-in as the schedule app: email + password, or an emailed 6-digit code.
  // onReady({sb, email, me}) runs once the person is signed in and on the hub list.
  HUB.start = (onReady) => {
    const box = document.createElement('div'); box.id = 'hbAuth'; box.hidden = true;
    box.innerHTML = `<div class="authcard">
      <p class="muted" style="margin:0;font-weight:600;font-size:14px">TR Design Build</p><h1>Sign in to TR Hub</h1>
      <form id="aPw" autocomplete="on"><div class="field"><label for="aEmail">Work email</label><input id="aEmail" type="email" autocomplete="username"></div>
        <div class="field"><label for="aPass">Password</label><input id="aPass" type="password" autocomplete="current-password"></div>
        <button class="btn dark" type="submit" id="aGo">Sign in</button>
        <p style="margin:14px 0 0"><button type="button" class="lk" id="aUseCode">First time, or forgot your password? Email me a code</button></p></form>
      <div id="aCode1" hidden><p class="muted" style="margin:0 0 12px">We'll email you a 6-digit sign-in code.</p>
        <div class="field"><label for="aEmail2">Work email</label><input id="aEmail2" type="email" autocomplete="email"></div>
        <button class="btn dark" type="button" id="aSend">Email me a code</button>
        <p style="margin:14px 0 0"><button type="button" class="lk" id="aToPw">Sign in with a password instead</button></p></div>
      <div id="aCode2" hidden><p class="muted" style="margin:0 0 12px">Check your email and type the code here.</p>
        <div class="field"><label for="aCode">Code</label><input id="aCode" inputmode="numeric" autocomplete="one-time-code"></div>
        <button class="btn dark" type="button" id="aVerify">Sign in</button>
        <p style="margin:14px 0 0"><button type="button" class="lk" id="aBack">Use a different email</button></p></div>
      <form id="aSetPw" hidden autocomplete="on"><p style="margin:0 0 6px"><b>Set a password</b></p>
        <p class="muted" style="margin:0 0 12px;font-size:14px">Next time you can sign in with your email and this password instead of waiting for a code.</p>
        <input id="aSetUser" type="email" autocomplete="username" hidden>
        <div class="field"><label for="aNewPass">New password (at least 8 characters)</label><input id="aNewPass" type="password" autocomplete="new-password"></div>
        <button class="btn dark" type="submit" id="aSavePw">Save password</button>
        <p style="margin:12px 0 0"><button type="button" class="lk" id="aSkip">Skip for now</button></p></form>
      <div id="aDenied" hidden><p>You're signed in as <b id="aDeniedEmail"></b>, but that email isn't on the TR Hub list yet. Ask Todd to add it, then sign in again.</p><button type="button" class="btn" id="aDeniedOut">Sign out</button></div>
      <p class="err" id="aErr" hidden></p></div>`;
    document.body.appendChild(box);
    const $ = id => document.getElementById(id);
    const STEPS = ['aPw','aCode1','aCode2','aSetPw','aDenied'];
    const show = s => { box.hidden = false; STEPS.forEach(id => $(id).hidden = id!==s); $('aErr').hidden = true; };
    const err = m => { $('aErr').textContent = m; $('aErr').hidden = false; };
    let remembered = ''; try{ remembered = localStorage.getItem('fc_email') || ''; }catch(e){}
    $('aEmail').value = remembered; $('aEmail2').value = remembered;
    if(!window.supabase){ show('aPw'); err('Couldn’t load the sign-in. Check your internet connection and refresh.'); return; }
    const sb = window.supabase.createClient(HUB.SUPABASE_URL, HUB.SUPABASE_KEY, {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true}});
    let started = false, checking = false, viaCode = /access_token|type=magiclink/.test(location.hash), pending = null;
    async function onSession(session){
      if(!session){ show('aPw'); return; }
      if(started || checking) return; checking = true;
      const email = (session.user.email || '').toLowerCase();
      try{ localStorage.setItem('fc_email', email); }catch(e){}
      const r = await sb.from('hub_access').select('*').eq('email', email).maybeSingle();
      checking = false;
      if(r.error && /relation|does not exist|schema cache/i.test(r.error.message||'')){ show('aDenied'); $('aDenied').querySelector('p').textContent = 'TR Hub isn’t set up in the database yet. Run hub-setup.sql in Supabase, then refresh.'; return; }
      if(r.error){ show('aDenied'); $('aDenied').querySelector('p').textContent = 'Signed in as ' + email + ', but the hub couldn’t read its user list. The database said: ' + (r.error.message || 'unknown error') + '. Send this message to Todd.'; return; }
      if(!r.data || r.data.active===false){ $('aDeniedEmail').textContent = email; show('aDenied'); return; }
      if(viaCode && !(session.user.user_metadata||{}).has_password){ viaCode = false; pending = {email, me:r.data}; $('aSetUser').value = email; show('aSetPw'); $('aNewPass').focus(); return; }
      go(email, r.data);
    }
    function go(email, me){ started = true; box.hidden = true; sb.rpc('hub_touch').then(()=>{}, ()=>{}); onReady({sb, email, me}); }
    $('aPw').addEventListener('submit', async e => { e.preventDefault();
      const email = $('aEmail').value.trim(), password = $('aPass').value;
      if(!HUB.validEmail(email)) return err('Enter your work email.');
      if(!password) return err('Enter your password, or use “Email me a code”.');
      $('aGo').disabled = true; const r = await sb.auth.signInWithPassword({email, password}); $('aGo').disabled = false;
      if(r.error) err(/invalid/i.test(r.error.message) ? 'That email and password don’t match. If you haven’t set a password yet, use “Email me a code”.' : 'Couldn’t sign in. Try again.'); });
    $('aUseCode').onclick = () => { $('aEmail2').value = $('aEmail').value; show('aCode1'); $('aEmail2').focus(); };
    $('aToPw').onclick = () => { $('aEmail').value = $('aEmail2').value; show('aPw'); };
    $('aSend').onclick = async () => { const email = $('aEmail2').value.trim();
      if(!HUB.validEmail(email)) return err('Enter a valid email address.');
      $('aSend').disabled = true;
      const r = await sb.auth.signInWithOtp({email, options:{shouldCreateUser:true, emailRedirectTo: location.href.split('#')[0]}});
      $('aSend').disabled = false;
      if(r.error) return err(/rate|seconds/i.test(r.error.message) ? 'Too many tries. Wait a minute and try again.' : 'Couldn’t send the code. Check the email address and try again.');
      show('aCode2'); $('aCode').focus(); };
    $('aEmail2').addEventListener('keydown', e => { if(e.key==='Enter') $('aSend').click(); });
    $('aVerify').onclick = async () => { const email = $('aEmail2').value.trim(), token = $('aCode').value.replace(/\s/g,'');
      if(!token) return err('Enter the code from the email.');
      $('aVerify').disabled = true; viaCode = true;
      const r = await sb.auth.verifyOtp({email, token, type:'email'}); $('aVerify').disabled = false;
      if(r.error){ viaCode = false; err('That code didn’t work. Check it, or send a new one.'); } };
    $('aCode').addEventListener('keydown', e => { if(e.key==='Enter') $('aVerify').click(); });
    $('aBack').onclick = () => show('aCode1');
    $('aSetPw').addEventListener('submit', async e => { e.preventDefault();
      const pw = $('aNewPass').value; if(pw.length < 8) return err('Use at least 8 characters.');
      $('aSavePw').disabled = true; const r = await sb.auth.updateUser({password:pw, data:{has_password:true}}); $('aSavePw').disabled = false;
      if(r.error) return err('Couldn’t save the password. You can skip and set one next time.');
      const p = pending; pending = null; if(p) go(p.email, p.me); });
    $('aSkip').onclick = () => { const p = pending; pending = null; if(p) go(p.email, p.me); };
    const out = async () => { await sb.auth.signOut(); location.reload(); };
    $('aDeniedOut').onclick = out;
    sb.auth.onAuthStateChange((evt, session) => { setTimeout(() => onSession(session), 0); });
  };
})();
