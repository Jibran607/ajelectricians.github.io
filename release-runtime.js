(() => {
  const config=window.AJReleaseConfig || {};
  const live=config.liveForms===true && location.protocol==='https:' && location.hostname==='ajelectricians.co.uk';
  const key='aj.optional-tracking-consent';
  let choice='';
  let loaded=false;
  try { choice=localStorage.getItem(key)||''; } catch {}
  const trackingAllowed=()=>live && config.trackingApproved===true && choice==='accept';
  window.AJReleaseRuntime={isLive:()=>live, trackingAllowed};
  function gtag(){(window.dataLayer=window.dataLayer||[]).push(arguments);}
  function loadReviewWidget(){
    if(!trackingAllowed())return;
    const frame=document.querySelector('iframe[data-optional-review-src]');
    if(frame && !frame.getAttribute('src')){
      frame.src=frame.dataset.optionalReviewSrc+'?consent=1';
      frame.hidden=false;
    }
  }
  function loadTags(){
    if (loaded || !trackingAllowed()) return;
    loaded=true;
    loadReviewWidget();
    gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('consent','update',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const script=document.createElement('script');
    script.async=true;
    script.src='https://www.googletagmanager.com/gtm.js?id=GTM-T84QRD6J';
    document.head.append(script);
  }
  function store(value){
    choice=value;
    try {localStorage.setItem(key,value);}catch{}
    if(value==='accept')loadTags();
    if(value==='reject'&&loaded){
      gtag('consent','update',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      location.reload();
    }
  }
  function showChoices(){
    let panel=document.querySelector('#aj-cookie-choice');
    if(panel){panel.hidden=false;return;}
    panel=document.createElement('section');panel.id='aj-cookie-choice';panel.className='aj-cookie-choice';
    panel.setAttribute('aria-label','Optional cookies');
    const heading=document.createElement('h2');heading.textContent='Optional analytics and advertising cookies';
    const text=document.createElement('p');text.textContent='We use essential site functions to handle enquiries. Optional Google analytics and advertising cookies help us understand visits and advertising enquiries; the optional review widget is provided by Elfsight. You can accept or reject them and change your choice later. Your quote request works either way.';
    const accept=document.createElement('button');accept.type='button';accept.textContent='Accept optional cookies';
    const reject=document.createElement('button');reject.type='button';reject.textContent='Reject optional cookies';
    for(const [button,value] of [[accept,'accept'],[reject,'reject']])button.addEventListener('click',()=>{store(value);panel.hidden=true;});
    panel.append(heading,text,accept,reject);document.body.append(panel);
  }
  if(!live){
    document.addEventListener('click',event=>{
      const a=event.target.closest?.('a[href]');
      if(!a||! /^(?:tel:|mailto:|whatsapp:|https?:\/\/(?:wa\.me|api\.whatsapp\.com)\/)/i.test(a.getAttribute('href')))return;
      event.preventDefault();event.stopImmediatePropagation();
      alert('Private release QA — no call or message was sent.');
    },true);
  }
  document.addEventListener('DOMContentLoaded',()=>{
    if(!live){
      const b=document.createElement('div');b.className='site-top';b.textContent='Private release QA · Enquiries and calls are simulated';document.body.prepend(b);
      return;
    }
    if(config.trackingApproved!==true)return;
    // Optional tracking is never loaded until visitors make a positive choice.
    const settings=document.createElement('button');settings.type='button';settings.className='aj-cookie-settings';settings.textContent='Cookie settings';settings.addEventListener('click',showChoices);
    (document.querySelector('footer')||document.body).append(settings);
    if(choice==='accept')loadTags();else if(choice!=='reject')showChoices();
  });
})();
