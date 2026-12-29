(() => {
  if(location.protocol!=='https:' || location.hostname!=='ajelectricians.co.uk' || new URLSearchParams(location.search).get('consent')!=='1' || window.parent===window)return;
  let verified=false;
  try{verified=new URL(document.referrer).origin==='https://ajelectricians.co.uk';}catch{}
  // The preview iframe originally used a no-referrer policy; in that case
  // the release builder supplies a same-origin referrer policy only after consent.
  if(!verified)return;
  const script=document.createElement('script');script.src='https://static.elfsight.com/platform/platform.js';script.defer=true;document.head.append(script);
})();
