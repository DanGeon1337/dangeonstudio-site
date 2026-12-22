(() => {
  if (location.origin !== 'https://dangeonstudio.com') return;
  const key = 'orrery.stats.v1';
  function choice() {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved?.until > Date.now() ? saved.value : null;
  }
  function count(action_name) {
    try {
      if (choice() !== 'yes') return;
      const day = new Date().toISOString().slice(0,10);
      const seen = JSON.parse(sessionStorage.getItem('orrery.counted') || '{}');
      if (seen[action_name] === day) return;
      const ua = navigator.userAgent;
      const kind = /iPhone|iPod/.test(ua) ? 'iPhone' :
        /iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'iPad' :
        /Android/.test(ua) ? 'Android' : /Windows|Macintosh|Linux|CrOS/.test(ua) ? 'Desktop' : 'Other';
      seen[action_name] = day;
      sessionStorage.setItem('orrery.counted',JSON.stringify(seen));
      fetch('https://pbmirdtzacejdgnllvak.supabase.co/rest/v1/rpc/orrery_count_web',{
        method:'POST', credentials:'omit', referrerPolicy:'no-referrer', keepalive:true,
        headers:{apikey:'sb_publishable_6Jv22mvWsAsJSH5X7t899g_LK899hqi','Content-Type':'application/json'},
        body:JSON.stringify({kind,action_name})
      }).catch(()=>{});
    } catch { /* Analytics must never prevent use of the app. */ }
  }
  addEventListener('orrery-premium-info',()=>{ count('visit'); count('premium'); });
  addEventListener('flutter-first-frame',()=>{
    try {
      if (choice()) return count('visit');
      const box = document.createElement('dialog');
      box.id='usage-choice';
      box.setAttribute('aria-labelledby','usage-title');
      box.innerHTML='<style>#usage-choice{background:#352441;color:#f7eced;border:1px solid #ad846b;border-radius:18px;padding:22px;width:min(330px,78vw);font:15px/1.5 system-ui}#usage-choice::backdrop{background:#21152c88}#usage-choice strong{font:23px Georgia;color:#f1c397}#usage-choice a{color:#f1c397}#usage-choice form{display:flex;gap:12px}#usage-choice button{flex:1;color:#f1c397;background:transparent;border:1px solid #ad846b;border-radius:25px;font:inherit;padding:10px;cursor:pointer}</style><strong id="usage-title">Help improve Orrery?</strong><p>May we count visits and Premium views by device type using Supabase? Your birth details and charts stay on this device. Both choices give you the same access.</p><p><a href="/orrery/privacy.html?v=60122b6#analytics" target="_blank" rel="noopener">Privacy and change your choice</a></p><form method="dialog"><button value="no">Decline</button><button value="yes">Allow</button></form>';
      document.body.append(box);
      box.onclose=()=>{
        box.remove();
        try {
          if (!box.returnValue) return;
          localStorage.setItem(key,JSON.stringify({value:box.returnValue,until:Date.now()+180*86400000}));
          count('visit');
        } catch {}
      };
      box.showModal();
    } catch {}
  },{once:true});
})();
