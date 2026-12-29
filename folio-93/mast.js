// Keep legible controls once an illustration has scrolled under the masthead.
(() => {
  const mast = document.querySelector('header');
  const update = () => mast.classList.toggle('scrolled', scrollY > 36);
  update();
  addEventListener('scroll', update, {passive:true});
  addEventListener('pageshow', update);
})();
