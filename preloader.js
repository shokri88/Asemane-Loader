/* AsmaneLoader — vanilla JS, no global CSS resets, no scroll locking. */
(function (window, document) {
  'use strict';
  const engineering = ['site-survey','structural-frame','section-cut','cantilever','contours','modular-facade'];
  const cinematic = ['converge','crosswind','cascade','spiral','letters','blueprint','fold','blinds','mosaic','iris','pendulum','ribbon', ...engineering];
  const sideEntries = ['draw-sides', 'assemble-sides', 'weave-sides'];
  const variants = ['breath', 'line', 'reveal', 'orbit', 'frame', 'rise', 'draw', 'assemble', 'weave', 'pulse', 'type', 'signature', ...cinematic, ...sideEntries];
  const script = document.currentScript;
  const defaultLogo = new URL('assets/logo.png', script ? script.src : document.baseURI).href;
  function create(options = {}) {
    const isScene = cinematic.includes(options.variant);
    const isSideEntry = sideEntries.includes(options.variant);
    const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
    const tempo = Number(options.speed) > 0 ? Number(options.speed) : (isScene ? 3.6 : 2.4);
    const entrance = (isScene || isSideEntry) && !reduced ? tempo * 1250 : 0;
    const exitDuration = isSideEntry ? (reduced ? 0 : 480) : tempo * 650;
    const lifecycle = {entrance, exit:exitDuration};
    const host = options.target || document.body;
    if (!host) throw new Error('Create the loader after <body> exists.');
    const el = document.createElement('div');
    el.className = 'asm-loader' + (options.inline ? ' asm-inline' : '');
    el.dataset.variant = variants.includes(options.variant) ? options.variant : 'line';
    if (isScene) el.classList.add('asm-scene');
    if (engineering.includes(options.variant)) el.classList.add('asm-engineering');
    if (isSideEntry) el.classList.add('asm-side-entry');
    el.dataset.theme = options.theme === 'dark' ? 'dark' : 'light';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    if (options.size) el.style.setProperty('--asm-size', Number(options.size) + 'px');
    if (options.accent) el.style.setProperty('--asm-accent', options.accent);
    if (options.background) el.style.setProperty('--asm-bg', options.background);
    el.style.setProperty('--asm-speed', tempo + 's');
    el.style.setProperty('--scene-in', tempo + 's');
    el.style.setProperty('--scene-out', tempo * .5 + 's');
    el.style.setProperty('--scene-fade', tempo * .64 + 's');
    const stage = document.createElement('div'); stage.className = 'asm-stage'; stage.setAttribute('aria-hidden','true');
    const mark = document.createElement('div'); mark.className = 'asm-mark';
    const logo = new Image(); logo.className = 'asm-logo'; logo.alt = ''; logo.src = options.logo || defaultLogo;
    mark.append(logo);
    if (isScene || isSideEntry || ['draw','assemble','weave','pulse','type','signature'].includes(el.dataset.variant)) {
      mark.classList.add('asm-segmented');
      logo.remove();
      const layout = options.logoLayout;
      if (layout) {
        el.classList.add('asm-custom-layout');
        mark.style.aspectRatio = layout.aspectRatio;
        if (layout.darkFilter) el.style.setProperty('--asm-dark-logo-filter', layout.darkFilter);
      }
      // Copy the regions because some variants replace the original cuts.
      const regions = layout ? [...layout.regions] : [
        [0,0,100,21.1], [0,14,100,37.1],
        [0,40,94.1,83.5], [97.1,40,100,74.2],
        [0,91.8,26.5,100], [28.8,91.8,75.8,100], [77.5,91.8,100,100]
      ];
      if (isScene && options.variant === 'letters') {
        // Reveal the wordmark in 20 narrow strips.
        regions.splice(4);
        const [left,top,right,bottom] = layout?.wordmark || [0,91.8,100,100];
        const width = (right - left) / 20;
        for (let n = 0; n < 20; n++) regions.push([left + n * width,top,left + (n + 1) * width,bottom]);
      }
      const tiled = ['blinds','mosaic','iris','ribbon','modular-facade'].includes(options.variant);
      if (tiled) {
        regions.splice(0);
        if (options.variant === 'mosaic') {
          for(let y=0;y<3;y++) for(let x=0;x<4;x++) regions.push([x*25,y*100/3,(x+1)*25,(y+1)*100/3]);
        } else {
          for(let n=0;n<10;n++) regions.push(options.variant === 'ribbon' ? [0,n*10,100,(n+1)*10] : [n*10,0,(n+1)*10,100]);
        }
      }
      regions.forEach(([left,top,right,bottom], index) => {
        const layer = document.createElement('span');
        layer.className = 'asm-piece asm-piece-' + index;
        layer.style.setProperty('--piece-index', index);
        if (isScene) {
          const angle = index * 2.399963;
          let x = Math.cos(angle), y = Math.sin(angle), rotation = 0;
          switch (options.variant) {
            case 'converge': x = index % 2 ? 1 : -1; y = index % 3 - 1; break;
            case 'crosswind': x = index % 2 ? -1 : 1; y = index < 4 ? -.45 : .55; break;
            case 'cascade': x = (index % 3 - 1)*.65; y = index < 4 ? -1 : 1; break;
            case 'spiral': rotation = index % 2 ? 65 : -65; break;
            case 'letters': x = index < 4 ? (index % 2 ? 1 : -1) : (index-13.5)/10; y = index < 4 ? -.8 : 1; break;
            case 'blueprint': x = index % 2 ? 0 : (index % 4 ? 1 : -1); y = index % 2 ? (index % 3 ? -1 : 1) : 0; break;
          }
          layer.style.setProperty('--fly-x', x.toFixed(3));
          layer.style.setProperty('--fly-y', y.toFixed(3));
          layer.style.setProperty('--fly-rotation', rotation + 'deg');
          layer.style.setProperty('--arrival-delay', Math.min(index * 70, 240) * tempo + 'ms');
          layer.style.setProperty('--depart-delay', Math.min(index * 30, 120) * tempo + 'ms');
        }
        const crop = document.createElement('span'); crop.className = 'asm-crop';
        crop.style.clipPath = `inset(${top}% ${100-right}% ${100-bottom}% ${left}%)`;
        if (layout) {
          // Overlap adjacent cuts slightly to avoid antialiasing seams when assembled.
          const insets = [top, 100-right, 100-bottom, left].map(value => `calc(${value}% - .5px)`);
          crop.style.clipPath = `inset(${insets.join(' ')})`;
        }
        if (!layout && !tiled && index === 0) crop.style.clipPath = 'polygon(0 0,100% 0,100% 21.1%,97% 21.1%,97% 12%,0 12%)';
        if (!layout && !tiled && index === 1) crop.style.clipPath = 'polygon(0 14%,97% 14%,97% 21.2%,100% 21.2%,100% 37.1%,0 37.1%)';
        const image = logo.cloneNode(); image.className = 'asm-logo asm-fragment';
        crop.append(image); layer.append(crop);
        if (isSideEntry) {
          // Keep the side entrance separate from each piece's original motion.
          const entry = document.createElement('span');
          entry.className = 'asm-side-piece';
          entry.append(layer);
          mark.append(entry);
        } else {
          mark.append(layer);
        }
      });
    }
    if (el.dataset.variant === 'reveal') { const copy = logo.cloneNode(); copy.classList.add('asm-logo-copy'); mark.append(copy); }
    const detail = document.createElement('span'); detail.className = 'asm-detail';
    const label = document.createElement('span'); label.className = 'asm-sr'; label.textContent = options.label || 'در حال بارگذاری';
    stage.append(mark, detail); el.append(stage, label); host.append(el);
    const started = performance.now();
    // Include staggered pieces and pseudo-elements, but count only the first iteration.
    if (!options.inline) {
      let minimum = reduced ? 600 : tempo * 1000;
      if (!reduced && el.getAnimations) {
        for (const animation of el.getAnimations({subtree:true})) {
          const {delay, duration} = animation.effect.getComputedTiming();
          minimum = Math.max(minimum, delay + duration);
        }
      }
      lifecycle.entrance = Math.max(entrance, minimum);
    }
    let timer, removal, departure, disposed = false;
    function onLoad() { hide(); }
    function cleanup() { clearTimeout(timer); window.removeEventListener('load', onLoad); }
    function hide() {
      if (disposed) return;
      disposed = true; cleanup();
      const scatter = isScene && !reduced;
      departure = setTimeout(() => {
        el.classList.add(scatter ? 'asm-scattering' : 'asm-leaving');
        removal = setTimeout(() => el.remove(), reduced ? 0 : scatter ? exitDuration : 480);
      }, Math.max(0, lifecycle.entrance - (performance.now() - started)));
    }
    function destroy() { disposed = true; cleanup(); clearTimeout(departure); clearTimeout(removal); el.remove(); }
    // Safety timeout prevents the overlay from blocking a site indefinitely.
    if (!options.inline) timer = setTimeout(hide, Number(options.maxWait) > 0 ? Number(options.maxWait) : 10000);
    if (options.autoHide !== false && !options.inline) {
      if (document.readyState === 'complete') queueMicrotask(hide);
      else window.addEventListener('load', onLoad, {once:true});
    }
    return {element:el, hide, destroy, timings:lifecycle};
  }
  window.AsmaneLoader = Object.freeze({create, variants:Object.freeze(variants)});
})(window, document);
