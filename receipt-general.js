(() => {
  document.addEventListener('DOMContentLoaded',()=>{
    if(!window.AJReleaseRuntime?.isLive()) return;
    const name=new URLSearchParams(location.search).get('form_name');
    let accepted=false;
    try{
      const r=JSON.parse(sessionStorage.getItem('aj.general.accepted'));
      accepted=!!r && r.name===name && Date.now()>=r.created && Date.now()-r.created<900000;
    }catch{}
    document.querySelector('#general-receipt-title').textContent=accepted?'Thank you for your enquiry':'Enquiry confirmation';
    document.querySelector('#general-receipt-note').textContent=accepted?'Your request has been received. We will be in touch about your quote.':'If you have just submitted a request, we will review the details. If you are unsure whether it was received, please contact us.';
  });
})();
