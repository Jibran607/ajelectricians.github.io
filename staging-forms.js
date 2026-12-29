(() => {
  const notice = document.querySelector('#call-notice');
  for (const link of document.querySelectorAll('[data-preview-call]')) {
    link.addEventListener('click', e => { e.preventDefault(); notice?.showModal(); });
  }
  notice?.querySelector('button')?.addEventListener('click', () => notice.close());
  document.addEventListener('submit', e => {
    const form = e.target;
    if (!form.matches('[data-staging-form]')) return;
    e.preventDefault();
    if (form.reportValidity()) window.AJPreviewSubmit.submit(form, form.dataset.stagingForm);
  });
})();
