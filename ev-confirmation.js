(() => {
  const key = 'aj.ev.accepted';
  const maxAge = 15 * 60 * 1000;
  function prepare(details, now = Date.now()) {
    const token = globalThis.crypto.randomUUID();
    const clean = {};
    for (const k of ['charger_preference','run','parking_spot','meter_location']) {
      clean[k] = typeof details[k] === 'string' ? details[k].slice(0,120) : '';
    }
    sessionStorage.setItem(key, JSON.stringify({token, created:now, details:clean, shown:false}));
    return token;
  }
  function read(token, now=Date.now()) {
    if (!token) return null;
    try {
      const record = JSON.parse(sessionStorage.getItem(key));
      if (!record || record.token !== token || now - record.created > maxAge || now<record.created) return null;
      return record;
    } catch { return null; }
  }
  function confirm(token, now=Date.now()) {
    const record=read(token, now);
    if (!record) return {details:null, success:false};
    if (record.shown) return {details:record.details,success:false};
    record.shown=true;
    try { sessionStorage.setItem(key,JSON.stringify(record)); } catch {}
    return {details:record.details,success:true};
  }
  async function submit(send, details, onSend) {
    const response=await send();
    if (!response.ok) return {response, token:null};
    let token=null;
    try { token=prepare(details); } catch {}
    await onSend(token);
    return {response,token};
  }
  window.AJEVConfirmation={confirm,submit};
})();
