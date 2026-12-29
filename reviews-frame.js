const frame = document.querySelector('#reviews-frame');
window.addEventListener('message', event => {
  if (!frame || event.source !== frame.contentWindow || event.origin !== 'null') return;
  if (event.data?.type !== 'aj-reviews-size' || !Number.isFinite(event.data.height)) return;
  frame.height = Math.min(1200, Math.max(65, Math.ceil(event.data.height)));
});
