/* O YouTube só carrega quando a pessoa pede o vídeo */
document.querySelectorAll('.graf-video').forEach(function (b) {
  b.addEventListener('click', function () {
    var caixa = document.createElement('div');
    caixa.className = 'graf-video';
    caixa.style.aspectRatio = b.style.aspectRatio;
    var v = document.createElement('iframe');
    v.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0';
    v.title = b.dataset.t;
    v.allow = 'autoplay; fullscreen; picture-in-picture';
    v.referrerPolicy = 'strict-origin-when-cross-origin';
    v.allowFullscreen = true;
    caixa.appendChild(v);
    b.replaceWith(caixa);
    v.focus();
  });
});
