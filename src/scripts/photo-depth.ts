export function enablePhotoDepth() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reliefs = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
  // These outlines follow details in the supplied photographs, not inferred objects.
  const outlines: Record<string, number[][]> = {
    'coffee-box-bottles-01': [[.077,.49],[.087,.47],[.18,.45],[.19,.40],[.27,.40],[.28,.45],[.35,.48],[.36,.85],[.34,.89],[.09,.89],[.075,.86]],
    'coffee-box-bottles-03': [[.34,.46],[.43,.43],[.45,.37],[.54,.36],[.56,.42],[.70,.42],[.75,.43],[.74,.46],[.68,.47],[.68,.73],[.66,.76],[.37,.77],[.34,.74]],
    'coffee-box-bottles-04': [[.41,.44],[.51,.42],[.52,.38],[.60,.38],[.61,.43],[.79,.44],[.77,.47],[.71,.48],[.71,.82],[.69,.85],[.43,.85],[.41,.82]],
    'coffee-cart-03': [[.764,.368],[.874,.366],[.868,.505],[.753,.52]],
    'coffee-cart-02': [[.63,.519],[.784,.541],[.782,.747],[.626,.718]],
    'coffee-cart-01': [[.638,.503],[.721,.506],[.717,.620],[.635,.615]],
    'coffee-cart-04': [[.357,.55],[.375,.528],[.42,.515],[.47,.511],[.52,.516],[.56,.532],[.585,.55],[.582,.57],[.56,.713],[.55,.734],[.52,.745],[.46,.746],[.43,.735],[.40,.715],[.37,.59]],
    'mirror-detail': Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2; return [.543 + .201 * Math.cos(a), .409 + .164 * Math.sin(a)]; }),
    'coffee-counter': [[.40,.47],[.66,.475],[.66,.68],[.40,.68]],
    'shelves-and-books': Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2; return [.62 + .14 * Math.cos(a), .31 + .094 * Math.sin(a)]; }),
    'events-15': [[.805,.565],[.85,.566],[.877,.585],[.87,.638],[.86,.65],[.81,.646],[.798,.63]],
    'events-05': [[.758,.659],[.791,.641],[.824,.645],[.865,.681],[.875,.726],[.85,.812],[.831,.839],[.764,.827],[.72,.78]],
  };
  const makeRelief = (photo: HTMLImageElement) => {
    const cached = reliefs.get(photo);
    if (cached) return cached;
    const sign = photo.src.includes('after-coffee-space');
    const outline = Object.entries(outlines).find(([name]) => photo.src.includes(name))?.[1];
    if ((!sign && !outline) || !photo.naturalWidth) return;
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 960 / photo.naturalWidth);
    canvas.width = Math.round(photo.naturalWidth * scale);
    canvas.height = Math.round(photo.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (outline) {
      ctx.beginPath();
      outline.forEach(([x, y], i) => i ? ctx.lineTo(x * canvas.width, y * canvas.height) : ctx.moveTo(x * canvas.width, y * canvas.height));
      ctx.closePath(); ctx.clip();
    }
    ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
    if (sign) {
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
      for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
        const p = (y * canvas.width + x) * 4;
        const inside = (x > canvas.width * .035 && x < canvas.width * .585 && y > canvas.height * .23 && y < canvas.height * .52) || (x > canvas.width * .16 && x < canvas.width * .505 && y > canvas.height * .58 && y < canvas.height * .725);
        pixels.data[p + 3] = inside ? Math.max(0, Math.min(255, (Math.min(pixels.data[p], pixels.data[p + 1], pixels.data[p + 2]) - 108) * 6)) : 0;
      }
      ctx.putImageData(pixels, 0, 0);
    }
    reliefs.set(photo, canvas);
    return canvas;
  };
  let resetActive: (() => void) | undefined;
  document.querySelectorAll<HTMLElement>('[data-photo-depth]').forEach(surface => {
    const pointerArea = surface.closest<HTMLElement>('.hero-image') ?? surface;
    const plane = surface.querySelector<HTMLElement>('.photo-depth-plane')!;
    const glint = surface.querySelector<HTMLElement>('.photo-depth-glint')!;
    const subject = document.createElement('canvas');
    subject.className = 'photo-depth-subject'; subject.setAttribute('aria-hidden', 'true');
    subject.hidden = true; plane.insertBefore(subject, glint);
    let currentPhoto: HTMLImageElement | undefined;
    const prepare = () => {
      const photo = [...plane.querySelectorAll<HTMLImageElement>('img:not(.photo-depth-subject)')].find(img => !img.hidden);
      if (!photo || !photo.complete || !photo.naturalWidth || currentPhoto === photo) return;
      currentPhoto = photo;
      const relief = makeRelief(photo);
      subject.hidden = !relief;
      if (relief) {
        subject.width = relief.width; subject.height = relief.height;
        subject.getContext('2d')?.drawImage(relief, 0, 0);
        subject.style.objectPosition = getComputedStyle(photo).objectPosition;
      }
    };
    let bounds: DOMRect | undefined;
    let frame = 0;
    let x = 0, y = 0;
    let press: Animation | undefined;
    const reset = () => {
      cancelAnimationFrame(frame); frame = 0;
      press?.cancel();
      plane.style.removeProperty('transform');
      plane.style.removeProperty('will-change');
      glint.style.removeProperty('transform');
      glint.style.removeProperty('opacity');
      subject.style.removeProperty('transform');
      subject.style.removeProperty('opacity');
      subject.style.removeProperty('will-change');
      bounds = undefined;
      if (resetActive === reset) resetActive = undefined;
    };
    const move = (event: PointerEvent) => {
      if (reduced.matches || !fine.matches || event.pointerType === 'touch') return;
      if (resetActive !== reset) { resetActive?.(); resetActive = reset; }
      prepare();
      bounds ??= surface.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) { reset(); return; }
      x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
      y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        plane.style.willChange = 'transform';
        plane.style.transform = `perspective(850px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg) scale(1.085)`;
        glint.style.transform = `translate3d(${x * 18}%,${y * 18}%,0) rotate(${x * 8}deg)`;
        glint.style.opacity = '.8';
        if (!subject.hidden) {
          subject.style.willChange = 'transform, opacity';
          subject.style.opacity = '1';
          subject.style.transform = `translate3d(${x * 5}px,${y * 3 - 4}px,0) rotate(${x * .45}deg) scale(1.018)`;
        }
      });
    };
    pointerArea.addEventListener('pointerenter', move);
    pointerArea.addEventListener('pointermove', move);
    pointerArea.addEventListener('pointerleave', reset);
    pointerArea.addEventListener('pointercancel', reset);
    surface.addEventListener('blur', reset);
    surface.addEventListener('photochange', () => { reset(); currentPhoto = undefined; subject.hidden = true; });
    surface.addEventListener('click', event => {
      if (reduced.matches || event.detail === 0) { reset(); return; }
      if (!fine.matches) {
        resetActive?.(); resetActive = reset;
        press?.cancel();
        press = plane.animate([{ transform: 'perspective(850px) rotateX(2deg) scale(1.025)' }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.23,1,.32,1)' });
      }
    });
  });
  reduced.addEventListener('change', () => resetActive?.());
  fine.addEventListener('change', () => resetActive?.());
  window.addEventListener('blur', () => resetActive?.());
  window.addEventListener('scroll', () => resetActive?.(), { passive: true, capture: true });
  window.addEventListener('resize', () => resetActive?.());
}
