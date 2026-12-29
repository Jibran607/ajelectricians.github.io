const content = document.querySelector('#review-content');
const widget = content.firstElementChild;
function reportSize(){
  const visibleWidget = widget.getBoundingClientRect().height >= 56;
  content.classList.toggle('has-reviews', visibleWidget);
  parent.postMessage({type:'aj-reviews-size',height:Math.ceil(content.getBoundingClientRect().height)},'*');
}
new ResizeObserver(reportSize).observe(content);
reportSize();
