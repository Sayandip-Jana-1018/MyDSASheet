import { DEFAULT_PALETTE } from './glass/palette';

export const LOOK_KEY = 'sj-look';
/** Runs before the first paint, so the chosen look never flashes, and sends people with progress from the front page to their Home. Keep it in step with applyLook. */
export const LOOK_BOOT = `(function(){try{if(location.pathname==='/'&&!location.search&&localStorage.getItem('sj-progress-1'))location.replace('/home');var d=document.documentElement,l=JSON.parse(localStorage.getItem('${LOOK_KEY}')||'{}'),m=matchMedia,k=l.mode==='light'||l.mode==='dark'?l.mode:m('(prefers-color-scheme: dark)').matches?'dark':'light';d.setAttribute('data-theme',k);d.setAttribute('data-palette',l.palette||'${DEFAULT_PALETTE}');d.setAttribute('data-glass-style',l.glass||'liquid');d.setAttribute('data-engine',l.engine||(m('(prefers-reduced-motion: reduce)').matches?'static':'liquid'));d.style.colorScheme=k}catch(e){}})();`;
