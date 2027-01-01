(() => {
  // Default private transport; real Formspree requires an approved release on the exact HTTPS host.
  const fail = () => 'There was a problem sending your request. Please try again or call us.';
  const isLive = () => window.AJReleaseConfig?.liveForms === true && location.protocol === 'https:' && location.hostname === 'ajelectricians.co.uk';
  function showStatus(form, message, error=true) {
    if (!form || typeof document === 'undefined') return;
    let status=form.querySelector('.aj-form-status');
    if (!status) {
      status=document.createElement('p');
      status.className='aj-form-status';
      status.setAttribute('role','status');
      const button=form.querySelector('button[type="submit"], input[type="submit"]');
      if (button) button.insertAdjacentElement('afterend',status); else form.append(status);
    }
    status.dataset.error=String(error);
    status.textContent=message;
    if(error) status.scrollIntoView({block:'nearest'});
  }
  function run(event, handler) {
    event.preventDefault();
    try {
      return Promise.resolve(handler(event)).catch(() => {
        showStatus(event.target, 'We could not process your request. Please try again or call us.');
        return false;
      });
    } catch {
      showStatus(event.target, 'We could not process your request. Please try again or call us.');
      return false;
    }
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('invalid', event => {
      const field=event.target;
      if (!field.form || field.form.dataset.accepted==='yes') return;
      const label=field.labels?.[0]?.textContent?.trim() || field.getAttribute('aria-label') || field.name || 'the highlighted field';
      showStatus(field.form, 'Please check '+label+': '+field.validationMessage);
    }, true);
    document.addEventListener('input', event => {
      const status=event.target.form?.querySelector('.aj-form-status');
      if(status?.dataset.error==='true') status.textContent='';
    }, true);
  }
  async function acceptedEvent(event, formName) {
    // Only an accepted provider response may call this method.
    const service = formName==='ev-quote' ? 'ev-charging' :
      formName==='fire-alarms' ? 'fire-alarms' :
      /^(eicr-|landlord-eicr)/.test(formName) || (formName==='contact' && /\/eicr\.html$/.test(location.pathname||'')) ? 'eicr' : 'general-electrical';
    const data = {event, form_name:formName, service};
    if (isLive() && (!window.AJReleaseConfig?.trackingApproved || !window.AJReleaseRuntime?.trackingAllowed())) return;
    window.dataLayer = window.dataLayer || [];
    if (!isLive()) { window.dataLayer.push(data); return; }
    // GTM can finish firing an accepted conversion before the receipt navigation.
    // Timeout also guarantees the customer's receipt if GTM is blocked or unavailable.
    await new Promise(resolve => {
      let settled=false;
      let timer=setTimeout(finish,1500);
      function finish(){ if (settled) return; settled=true; clearTimeout(timer); resolve(); }
      try { window.dataLayer.push({...data,eventCallback:finish,eventTimeout:1400}); }
      catch { finish(); }
    });
  }
  function recordGeneralReceipt(name) {
    try { sessionStorage.setItem('aj.general.accepted',JSON.stringify({name, created:Date.now()})); } catch {}
  }
  const requests = new WeakSet();
  const done = new WeakSet();
  async function transport(fd, name) {
    if (isLive()) {
      if (!(fd instanceof FormData)) throw Error('Missing form data');
      if (name) fd.set('form_name', name);
      const config=window.AJReleaseConfig || {};
      if (config.formProvider !== 'formspark') {
        // Verified production transport. Explicit release-config rollback; never
        // retry via another provider after an ambiguous network outcome.
        return fetch('https://formspree.io/f/xqaldnbl', { method:'POST', body:fd, headers:{Accept:'application/json'} });
      }
      const endpoint=new URL(config.formsparkEndpoint || '');
      if (endpoint.protocol !== 'https:' || endpoint.hostname !== 'submit-form.com' ||
          endpoint.port || endpoint.username || endpoint.password || endpoint.search || endpoint.hash ||
          !/^\/[A-Za-z0-9_-]+$/.test(endpoint.pathname) || endpoint.pathname==='/echo') {
        throw Error('Formspark endpoint is not configured');
      }
      const data=Object.create(null);
      for (const [field,value] of fd.entries()) {
        if (typeof value !== 'string') throw Error('Unexpected file input');
        if (Object.hasOwn(data,field)) data[field]=[].concat(data[field],value);
        else data[field]=value;
      }
      // All current forms use an email field, which Formspark uses for Reply-To.
      // Preserve all existing form fields and do not send personal data to GTM.
      const response=await fetch(endpoint.href,{method:'POST',redirect:'error',
        headers:{Accept:'application/json','Content-Type':'application/json'},
        body:JSON.stringify(data)});
      if(!response.ok) return response;
      // Provider documentation: accepted submissions return HTTP 200 and the
      // submitted JSON. Guard against HTML or a generic success-looking page.
      const received=await response.clone().json().catch(()=>null);
      if(response.status!==200 || !received || typeof received!=='object' ||
         received.form_name!==name) {
        return new Response(JSON.stringify({error:'Unable to confirm your request. Please call 07837 184 672 before trying again.'}),
          {status:502,headers:{'Content-Type':'application/json'}});
      }
      return response;
    }
    // For private QA only; never forward a request to any external provider.
    const scenario = new URLSearchParams(location.search).get('preview-result');
    if (scenario === 'network') throw Error('Simulated network failure');
    return new Response(scenario === '422' ? '{"error":"Simulated rejection; no enquiry sent."}' : '{"ok":true}', {
      status: scenario === '422' ? 422 : 200, headers: {'Content-Type':'application/json'}
    });
  }
  function validPhone(value, required=false) {
    const phone = String(value || '').trim();
    return phone ? /^\+?\d{10,15}$/.test(phone.replace(/[\s().-]/g,'')) : !required;
  }
  async function submit(form, name) {
    if (requests.has(form) || done.has(form)) return false;
    if (!form.reportValidity()) return false;
    const fd = new FormData(form);
    const phone = String(fd.get('phone') || fd.get('tel') || '').trim();
    if (!validPhone(phone)) {
      showStatus(form,'Please enter a valid phone number'); return false;
    }
    requests.add(form);
    showStatus(form,'Processing your request…',false);
    const buttons = [...form.querySelectorAll('[type=submit]')];
    buttons.forEach(b => b.disabled = true);
    try {
      const response = await transport(fd, name);
      if (!response.ok) { const data = await response.json().catch(()=>({})); showStatus(form,data.error || fail()); return false; }
      done.add(form);
      showStatus(form, isLive() ? 'Request accepted. Opening confirmation…' : 'Test request accepted. Opening preview confirmation…', false);
      recordGeneralReceipt(name);
      await acceptedEvent('form_submit_success',name);
      location.assign((isLive()?'/thank-you':'/thank-you.html')+'?form_name='+encodeURIComponent(name));
    } catch { showStatus(form,'Network error — please try again.'); }
    finally { requests.delete(form); if (!done.has(form)) buttons.forEach(b=>b.disabled=false); }
    return false;
  }
  window.AJPreviewSubmit = {submit, transport, showStatus, run, acceptedEvent, validPhone};
})();
