export interface ScaleInput {
  width: number;
  height: number;
  oldScale: string;
  newScale: string;
  targetWidth: number;
  goal: 'scale' | 'width';
  unit: 'in' | 'cm' | 'mm';
  paper: string;
}

export interface ScaleOutput {
  multiplier: number;
  percentageText: string;
  multiplierText: string;
  newWidth: number;
  newHeight: number;
  newSizeText: string;
  outScaleText: string;
  outSubText: string;
  fits: boolean;
  fitHeadline: string;
  fitMath: string;
}

const TO_IN: Record<'in' | 'cm' | 'mm', number> = {
  in: 1,
  cm: 1 / 2.54,
  mm: 1 / 25.4,
};

const FROM_IN: Record<'in' | 'cm' | 'mm', number> = {
  in: 1,
  cm: 2.54,
  mm: 25.4,
};

const PRESETS: Record<string, { w: number; h?: number; roll?: boolean }> = {
  ARCH_A: { w: 9, h: 12 },
  ARCH_B: { w: 12, h: 18 },
  ARCH_C: { w: 18, h: 24 },
  ARCH_D: { w: 24, h: 36 },
  ARCH_E: { w: 36, h: 48 },
  ROLL_24: { w: 24, roll: true },
  ROLL_36: { w: 36, roll: true },
  ROLL_42: { w: 42, roll: true },
};

const IMPERIAL_SCALES = [
  { l: '3"=1\'', d: 4 },
  { l: '1-1/2"=1\'', d: 8 },
  { l: '1"=1\'', d: 12 },
  { l: '3/4"=1\'', d: 16 },
  { l: '1/2"=1\'', d: 24 },
  { l: '3/8"=1\'', d: 32 },
  { l: '1/4"=1\'', d: 48 },
  { l: '3/16"=1\'', d: 64 },
  { l: '1/8"=1\'', d: 96 },
  { l: '3/32"=1\'', d: 128 },
  { l: '1/16"=1\'', d: 192 },
];

export function parseFraction(str: string): number {
  const s = str.trim();
  if (!s) return NaN;
  const mixed = s.match(/^(\d+)\s*-\s*(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const den = parseFloat(mixed[3]);
    return den > 0 ? parseFloat(mixed[1]) + parseFloat(mixed[2]) / den : NaN;
  }
  const frac = s.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if (frac) {
    const den = parseFloat(frac[2]);
    return den > 0 ? parseFloat(frac[1]) / den : NaN;
  }
  const n = parseFloat(s);
  return isFinite(n) && n >= 0 ? n : NaN;
}

export function parseScaleInput(raw: string): number {
  const c = (raw || '')
    .replace(/['’′]/g, "'")
    .replace(/["”″]/g, '"')
    .trim();
  if (!c) return NaN;
  if (c.includes('=')) {
    const parts = c.split('=');
    const leftIn = parseFraction(parts[0].replace(/"/g, ''));
    const rightTxt = parts[1].replace(/"/g, '').trim();
    const rightMatch = rightTxt.match(/^(\d+(?:\.\d+)?)\s*'\s*(?:-\s*)?(.*)$/);
    let rightIn = NaN;
    if (rightMatch) {
      const ft = parseFloat(rightMatch[1]);
      const rem = rightMatch[2] ? parseFraction(rightMatch[2]) : 0;
      rightIn = ft * 12 + rem;
    } else {
      rightIn = parseFraction(rightTxt);
    }
    const ratio = rightIn / leftIn;
    return isFinite(ratio) && ratio > 0 ? ratio : NaN;
  }
  if (c.includes(':')) {
    const cp = c.split(':');
    const ratio = parseFloat(cp[1]) / parseFloat(cp[0]);
    return isFinite(ratio) && ratio > 0 ? ratio : NaN;
  }
  const n = parseFloat(c);
  return isFinite(n) && n > 0 ? n : NaN;
}

export function nearestImperial(dm: number): string {
  if (!isFinite(dm) || dm <= 0) return '';
  let best = IMPERIAL_SCALES[0];
  let bestDiff = Math.abs(dm - best.d) / best.d;
  for (let i = 1; i < IMPERIAL_SCALES.length; i++) {
    const diff = Math.abs(dm - IMPERIAL_SCALES[i].d) / IMPERIAL_SCALES[i].d;
    if (diff < bestDiff) {
      best = IMPERIAL_SCALES[i];
      bestDiff = diff;
    }
  }
  if (bestDiff < 0.002) return best.l;
  if (bestDiff < 0.05) return `≈ ${best.l}`;
  return '';
}

function fmtDim(n: number): string {
  return n.toFixed(1).replace(/\.0$/, '');
}

export function calculateBlueprintScale(input: ScaleInput): ScaleOutput {
  const w = input.width || 24;
  const h = input.height || 36;
  const oD = parseScaleInput(input.oldScale) || 48;
  let nD = oD;
  let mult = 1;
  if (input.goal === 'scale') {
    nD = parseScaleInput(input.newScale) || 24;
    mult = oD / nD;
  } else {
    const tw = input.targetWidth || 28;
    mult = tw / w;
    nD = oD / mult;
  }
  const nw = w * mult;
  const nh = h * mult;
  const pr = PRESETS[input.paper] || PRESETS.ARCH_E;
  const unitFactor = FROM_IN[input.unit];

  if (pr.roll) {
    const rw = pr.w * unitFactor;
    const minS = Math.min(nw, nh);
    const maxS = Math.max(nw, nh);
    const fits = minS <= rw + 0.01;
    return {
      multiplier: mult,
      percentageText: `${(mult * 100).toFixed(1)}%`,
      multiplierText: `(${mult.toFixed(2)}x)`,
      newWidth: nw,
      newHeight: nh,
      newSizeText: `${nw.toFixed(1)} × ${nh.toFixed(1)} ${input.unit}`,
      outScaleText: `1:${Math.round(nD)}`,
      outSubText: nearestImperial(nD),
      fits,
      fitHeadline: fits ? `Fits ${input.paper}` : 'Too wide for roll',
      fitMath: fits
        ? `Feeds ${minS.toFixed(1)} ${input.unit}, cuts ${maxS.toFixed(1)} ${input.unit}`
        : `Min side ${minS.toFixed(1)} > ${fmtDim(rw)} ${input.unit}`,
    };
  }

  const sw = pr.w * unitFactor;
  const sh = (pr.h || 48) * unitFactor;
  const norm = nw <= sw + 0.01 && nh <= sh + 0.01;
  const rot = nh <= sw + 0.01 && nw <= sh + 0.01;
  const fits = norm || rot;

  return {
    multiplier: mult,
    percentageText: `${(mult * 100).toFixed(1)}%`,
    multiplierText: `(${mult.toFixed(2)}x)`,
    newWidth: nw,
    newHeight: nh,
    newSizeText: `${nw.toFixed(1)} × ${nh.toFixed(1)} ${input.unit}`,
    outScaleText: `1:${Math.round(nD)}`,
    outSubText: nearestImperial(nD),
    fits,
    fitHeadline: fits
      ? `Fits ${input.paper}${rot && !norm ? ' (rotated 90°)' : ''}`
      : `Too large for ${input.paper}`,
    fitMath: fits
      ? `${nw.toFixed(1)} × ${nh.toFixed(1)} fits ${fmtDim(sw)} × ${fmtDim(sh)}`
      : `Exceeds ${fmtDim(sw)} × ${fmtDim(sh)} ${input.unit}`,
  };
}

export function buildBookmarkletCode(): string {
  // 100% self-contained pure-DOM Shadow DOM bookmarklet:
  // - Zero external scripts, zero innerHTML, zero <style> tags (CSP & Trusted Types safe)
  // - Shadow DOM + all:initial host reset ensures identical pixel-accurate appearance on every website
  // - Smooth window-bound pointer dragging with left/top clamping (no bottom anchoring conflicts)
  return `javascript:(function(){try{var d=document,w=window,id='blueprint-calc-overlay';var ex=d.getElementById(id);if(ex){ex.remove();return;}var host=d.createElement('div');host.id=id;host.style.cssText='all:initial!important;position:fixed!important;top:24px!important;left:24px!important;right:auto!important;bottom:auto!important;z-index:2147483647!important;display:block!important;width:300px!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;box-sizing:border-box!important;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif!important;font-size:12px!important;line-height:1.3!important;color:#0f172a!important;';var sr=host.attachShadow?host.attachShadow({mode:'open'}):host;var box=d.createElement('div');box.style.cssText='box-sizing:border-box;width:300px;background:#ffffff;border:1px solid #cbd5e1;border-radius:8px;box-shadow:0 18px 40px rgba(15,23,42,0.32);overflow:hidden;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:12px;line-height:1.3;color:#0f172a;user-select:none;';var hdr=d.createElement('div');hdr.id='bp-drag';hdr.style.cssText='box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;padding:7px 9px;background:#0f172a;color:#ffffff;border-bottom:1px solid #334155;cursor:move;touch-action:none;';var ti=d.createElement('span');ti.style.cssText='font-weight:700;font-size:12px;color:#ffffff;pointer-events:none;white-space:nowrap;';ti.textContent="Angela's Calculator";var hR=d.createElement('div');hR.style.cssText='display:flex;align-items:center;gap:4px;';var uG=d.createElement('div');uG.style.cssText='display:inline-flex;background:#1e293b;border-radius:4px;padding:1px;border:1px solid #334155;';['in','cm','mm'].forEach(function(u){var b=d.createElement('button');b.type='button';b.className='bp-u';b.dataset.u=u;b.textContent=u;b.style.cssText='box-sizing:border-box;margin:0;padding:2px 6px;font-size:10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:700;border-radius:3px;border:0;cursor:pointer;line-height:1.2;background:'+(u==='in'?'#2563eb':'transparent')+';color:'+(u==='in'?'#ffffff':'#cbd5e1')+';';uG.appendChild(b);});var wB=d.createElement('button');wB.type='button';wB.id='bp-wall-btn';wB.textContent='Wall';wB.title='Find scale from wall';wB.style.cssText='box-sizing:border-box;margin:0;padding:2px 6px;font-size:10px;font-weight:700;border-radius:3px;border:1px solid #334155;background:#1e293b;color:#93c5fd;cursor:pointer;line-height:1.2;';var cB=d.createElement('button');cB.type='button';cB.id='bp-close';cB.textContent='×';cB.title='Close';cB.setAttribute('aria-label','Close');cB.style.cssText='box-sizing:border-box;margin:0;padding:2px 7px;font-size:12px;font-weight:700;border-radius:3px;border:0;background:#e11d48;color:#ffffff;cursor:pointer;line-height:1.1;';hR.appendChild(uG);hR.appendChild(wB);hR.appendChild(cB);hdr.appendChild(ti);hdr.appendChild(hR);box.appendChild(hdr);var bd=d.createElement('div');bd.style.cssText='box-sizing:border-box;padding:8px;display:flex;flex-direction:column;gap:6px;background:#f8fafc;';var r1=d.createElement('div');r1.style.cssText='display:flex;align-items:center;gap:4px;';var pS=d.createElement('select');pS.id='bp-preset';pS.title='Sheet preset';pS.style.cssText='box-sizing:border-box;margin:0;width:48px;height:26px;border:1px solid #cbd5e1;border-radius:4px;padding:0 2px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;background:#ffffff;color:#0f172a;cursor:pointer;';[['ARCH_A','A'],['ARCH_B','B'],['ARCH_C','C'],['ARCH_D','D',true],['ARCH_E','E']].forEach(function(o){var op=d.createElement('option');op.value=o[0];op.textContent=o[1];if(o[2])op.selected=true;pS.appendChild(op);});var iW=d.createElement('input');iW.id='bp-w';iW.type='number';iW.step='any';iW.value='24';iW.title='Original width';iW.style.cssText='box-sizing:border-box;margin:0;width:44px;height:26px;border:1px solid #cbd5e1;border-radius:4px;padding:0 3px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;text-align:center;background:#ffffff;color:#0f172a;';var flipB=d.createElement('button');flipB.type='button';flipB.textContent='⇄';flipB.title='Flip Landscape/Portrait';flipB.style.cssText='box-sizing:border-box;margin:0;height:26px;padding:0 5px;font-size:11px;border:1px solid #cbd5e1;background:#f1f5f9;border-radius:4px;cursor:pointer;color:#475569;line-height:1;';var iH=d.createElement('input');iH.id='bp-h';iH.type='number';iH.step='any';iH.value='36';iH.title='Original height';iH.style.cssText='box-sizing:border-box;margin:0;width:44px;height:26px;border:1px solid #cbd5e1;border-radius:4px;padding:0 3px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;text-align:center;background:#ffffff;color:#0f172a;';var uL1=d.createElement('span');uL1.className='bp-lbl';uL1.style.cssText='color:#64748b;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;';uL1.textContent='in';var oI=d.createElement('input');oI.id='bp-old';oI.type='text';oI.value='1/4\\" = 1\\'-0\\"';oI.title='Original scale';oI.style.cssText='box-sizing:border-box;margin:0;flex:1;min-width:0;height:26px;border:1px solid #cbd5e1;border-radius:4px;padding:0 6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;background:#ffffff;color:#0f172a;';r1.appendChild(pS);r1.appendChild(iW);r1.appendChild(flipB);r1.appendChild(iH);r1.appendChild(uL1);r1.appendChild(oI);bd.appendChild(r1);var wR=d.createElement('div');wR.id='bp-wall-row';wR.style.cssText='box-sizing:border-box;display:none;align-items:center;gap:4px;background:#f1f5f9;padding:5px;border-radius:4px;border:1px solid #e2e8f0;';var wRe=d.createElement('input');wRe.id='bp-w-real';wRe.type='number';wRe.step='any';wRe.value='10';wRe.style.cssText='box-sizing:border-box;margin:0;width:48px;height:24px;border:1px solid #cbd5e1;border-radius:3px;padding:0 4px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;font-weight:700;background:#ffffff;color:#0f172a;';var wFS=d.createElement('span');wFS.style.cssText='font-size:10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#64748b;';wFS.textContent='ft=';var wPa=d.createElement('input');wPa.id='bp-w-paper';wPa.type='number';wPa.step='any';wPa.value='2.5';wPa.style.cssText='box-sizing:border-box;margin:0;width:48px;height:24px;border:1px solid #cbd5e1;border-radius:3px;padding:0 4px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;font-weight:700;background:#ffffff;color:#0f172a;';var uL2=d.createElement('span');uL2.className='bp-lbl';uL2.style.cssText='color:#64748b;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;';uL2.textContent='in';var wAB=d.createElement('button');wAB.type='button';wAB.id='bp-w-apply';wAB.style.cssText='box-sizing:border-box;margin:0 0 0 auto;height:24px;padding:0 7px;border-radius:3px;border:0;background:#0f172a;color:#ffffff;font-size:10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:700;cursor:pointer;';var setTxt=d.createElement('span');setTxt.textContent='Set ';var prevSp=d.createElement('span');prevSp.id='bp-w-prev';prevSp.textContent='1:48';wAB.appendChild(setTxt);wAB.appendChild(prevSp);wR.appendChild(wRe);wR.appendChild(wFS);wR.appendChild(wPa);wR.appendChild(uL2);wR.appendChild(wAB);bd.appendChild(wR);var r2=d.createElement('div');r2.style.cssText='display:flex;align-items:center;gap:4px;';var gG=d.createElement('div');gG.style.cssText='display:inline-flex;background:#e2e8f0;border-radius:4px;padding:2px;';var gS=d.createElement('button');gS.type='button';gS.className='bp-g';gS.dataset.g='scale';gS.textContent='Scl';gS.style.cssText='box-sizing:border-box;margin:0;padding:3px 6px;border-radius:3px;font-size:10px;font-weight:700;border:0;cursor:pointer;background:#ffffff;color:#1d4ed8;line-height:1.1;';var gW=d.createElement('button');gW.type='button';gW.className='bp-g';gW.dataset.g='width';gW.textContent='W';gW.style.cssText='box-sizing:border-box;margin:0;padding:3px 6px;border-radius:3px;font-size:10px;font-weight:700;border:0;cursor:pointer;background:transparent;color:#475569;line-height:1.1;';gG.appendChild(gS);gG.appendChild(gW);var gSB=d.createElement('div');gSB.id='bp-g-scl';gSB.style.cssText='flex:1;min-width:0;';var nSI=d.createElement('input');nSI.id='bp-new';nSI.type='text';nSI.value='1/2\\" = 1\\'-0\\"';nSI.title='Target scale';nSI.style.cssText='box-sizing:border-box;margin:0;width:100%;height:26px;border:1px solid #cbd5e1;border-radius:4px;padding:0 6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;background:#ffffff;color:#0f172a;';gSB.appendChild(nSI);var gWB=d.createElement('div');gWB.id='bp-g-w';gWB.style.cssText='display:none;flex:1;min-width:0;';var tWI=d.createElement('input');tWI.id='bp-target-w';tWI.type='number';tWI.step='any';tWI.value='28';tWI.title='Target width';tWI.style.cssText='box-sizing:border-box;margin:0;width:100%;height:26px;border:1px solid #cbd5e1;border-radius:4px;padding:0 6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;background:#ffffff;color:#0f172a;';gWB.appendChild(tWI);var pSel=d.createElement('select');pSel.id='bp-paper';pSel.title='Target paper size';pSel.style.cssText='box-sizing:border-box;margin:0;width:86px;height:26px;flex-shrink:0;border:1px solid #cbd5e1;border-radius:4px;padding:0 3px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:600;background:#ffffff;color:#0f172a;cursor:pointer;';[['ARCH_A','ARCH A'],['ARCH_B','ARCH B'],['ARCH_C','ARCH C'],['ARCH_D','ARCH D'],['ARCH_E','ARCH E',true],['ROLL_24','24\\" Roll'],['ROLL_36','36\\" Roll'],['ROLL_42','42\\" Roll']].forEach(function(o){var op=d.createElement('option');op.value=o[0];op.textContent=o[1];if(o[2])op.selected=true;pSel.appendChild(op);});r2.appendChild(gG);r2.appendChild(gSB);r2.appendChild(gWB);r2.appendChild(pSel);bd.appendChild(r2);var rB=d.createElement('div');rB.style.cssText='box-sizing:border-box;border-radius:6px;background:#f1f5f9;border:1px solid #cbd5e1;padding:7px;display:flex;flex-direction:column;gap:5px;';var rT=d.createElement('div');rT.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:6px;';var pB=d.createElement('div');pB.style.cssText='display:flex;align-items:center;gap:5px;background:#1d4ed8;color:#ffffff;border-radius:4px;padding:4px 7px;';var pSp=d.createElement('span');pSp.id='bp-pct';pSp.style.cssText='font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;font-weight:700;';pSp.textContent='200.0%';var mSp=d.createElement('span');mSp.id='bp-mult';mSp.style.cssText='font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;color:#bfdbfe;';mSp.textContent='(2.00x)';var cPB=d.createElement('button');cPB.type='button';cPB.id='bp-copy-pct';cPB.textContent='Copy';cPB.title='Copy percentage';cPB.style.cssText='box-sizing:border-box;margin:0;padding:2px 5px;border-radius:3px;border:0;background:#172554;color:#ffffff;font-size:10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:700;cursor:pointer;';pB.appendChild(pSp);pB.appendChild(mSp);pB.appendChild(cPB);var rR=d.createElement('div');rR.style.cssText='text-align:right;cursor:pointer;';rR.title='Click to copy new size';var oSz=d.createElement('div');oSz.id='bp-out-size';oSz.style.cssText='font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;font-weight:700;color:#0f172a;';oSz.textContent='48.0 × 72.0 in';var oSR=d.createElement('div');oSR.style.cssText='font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;color:#64748b;';var oSc=d.createElement('span');oSc.id='bp-out-scale';oSc.style.cssText='font-weight:600;color:#334155;';oSc.textContent='1:24';var oSb=d.createElement('span');oSb.id='bp-out-sub';oSb.style.cssText='color:#2563eb;margin-left:4px;';oSb.textContent='1/2\\"=1\\\'';oSR.appendChild(oSc);oSR.appendChild(oSb);rR.appendChild(oSz);rR.appendChild(oSR);rT.appendChild(pB);rT.appendChild(rR);rB.appendChild(rT);var fB=d.createElement('div');fB.id='bp-fit-box';fB.style.cssText='box-sizing:border-box;border-radius:4px;padding:5px 7px;border:1px solid #86efac;font-size:10px;line-height:1.35;background:#f0fdf4;color:#14532d;';var fH=d.createElement('div');fH.id='bp-fit-head';fH.style.cssText='font-weight:700;';fH.textContent='Fits ARCH E';var fM=d.createElement('div');fM.id='bp-fit-math';fM.style.cssText='font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;opacity:0.9;';fM.textContent='48.0 × 72.0 fits 36 × 48';fB.appendChild(fH);fB.appendChild(fM);rB.appendChild(fB);bd.appendChild(rB);box.appendChild(bd);sr.appendChild(box);(d.documentElement||d.body).appendChild(host);var initR=host.getBoundingClientRect();var vW=w.innerWidth||d.documentElement.clientWidth||800;var vH=w.innerHeight||d.documentElement.clientHeight||600;host.style.setProperty('left',Math.max(12,vW-initR.width-24)+'px','important');host.style.setProperty('top',Math.max(12,vH-initR.height-24)+'px','important');var isD=false,sX=0,sY=0,iX=0,iY=0,dW=300,dH=220;function onMove(e){if(!isD)return;var vw=w.innerWidth||d.documentElement.clientWidth||800;var vh=w.innerHeight||d.documentElement.clientHeight||600;var nx=Math.max(0,Math.min(vw-dW,iX+e.clientX-sX));var ny=Math.max(0,Math.min(vh-dH,iY+e.clientY-sY));host.style.setProperty('left',nx+'px','important');host.style.setProperty('top',ny+'px','important');}function onUp(){if(!isD)return;isD=false;w.removeEventListener('pointermove',onMove);w.removeEventListener('pointerup',onUp);w.removeEventListener('pointercancel',onUp);w.removeEventListener('mousemove',onMove);w.removeEventListener('mouseup',onUp);}hdr.addEventListener('pointerdown',function(e){var el=e.target&&e.target.nodeType===1?e.target:e.target&&e.target.parentElement;if(el&&el.closest&&el.closest('button,select,input'))return;isD=true;sX=e.clientX;sY=e.clientY;var r=host.getBoundingClientRect();iX=r.left;iY=r.top;dW=r.width||300;dH=r.height||220;host.style.setProperty('right','auto','important');host.style.setProperty('bottom','auto','important');host.style.setProperty('left',iX+'px','important');host.style.setProperty('top',iY+'px','important');w.addEventListener('pointermove',onMove);w.addEventListener('pointerup',onUp);w.addEventListener('pointercancel',onUp);w.addEventListener('mousemove',onMove);w.addEventListener('mouseup',onUp);e.preventDefault();});cB.onclick=function(){onUp();host.remove();};flipB.onclick=function(){var tw=iW.value;iW.value=iH.value;iH.value=tw;calc();};function cpTxt(t,cb){try{navigator.clipboard.writeText(t).then(cb).catch(function(){fbCp(t,cb);});}catch(e){fbCp(t,cb);}}function fbCp(t,cb){var ta=d.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;left:-9999px;';(d.body||d.documentElement).appendChild(ta);ta.select();try{d.execCommand('copy');cb();}catch(e){}ta.remove();}rR.onclick=function(){var orig=oSz.textContent;cpTxt(orig,function(){oSz.textContent='Copied!';setTimeout(function(){oSz.textContent=orig;},1000);});};var TO_IN={in:1,cm:1/2.54,mm:1/25.4};var FROM_IN={in:1,cm:2.54,mm:25.4};var PRESETS={ARCH_A:{w:9,h:12},ARCH_B:{w:12,h:18},ARCH_C:{w:18,h:24},ARCH_D:{w:24,h:36},ARCH_E:{w:36,h:48},ROLL_24:{w:24,roll:true},ROLL_36:{w:36,roll:true},ROLL_42:{w:42,roll:true}};var IMP=[{l:'3"=1\\'',d:4},{l:'1-1/2"=1\\'',d:8},{l:'1"=1\\'',d:12},{l:'3/4"=1\\'',d:16},{l:'1/2"=1\\'',d:24},{l:'3/8"=1\\'',d:32},{l:'1/4"=1\\'',d:48},{l:'3/16"=1\\'',d:64},{l:'1/8"=1\\'',d:96},{l:'3/32"=1\\'',d:128},{l:'1/16"=1\\'',d:192}];var unit='in';var goal='scale';function nearImp(dm){if(!isFinite(dm)||dm<=0)return'';var best=IMP[0],bd=Math.abs(dm-best.d)/best.d;for(var i=1;i<IMP.length;i++){var df=Math.abs(dm-IMP[i].d)/IMP[i].d;if(df<bd){best=IMP[i];bd=df;}}if(bd<0.002)return best.l;if(bd<0.05)return'≈ '+best.l;return'';}function fmtD(n){return n.toFixed(1).replace(/\\.0$/,'');}function parseF(s){s=s.trim();if(!s)return NaN;var m=s.match(/^(\\d+)\\s*-\\s*(\\d+)\\s*\\/\\s*(\\d+)$/);if(m){var d1=parseFloat(m[3]);return d1>0?parseFloat(m[1])+parseFloat(m[2])/d1:NaN;}var f=s.match(/^(\\d+(?:\\.\\d+)?)\\s*\\/\\s*(\\d+(?:\\.\\d+)?)$/);if(f){var d2=parseFloat(f[2]);return d2>0?parseFloat(f[1])/d2:NaN;}var n=parseFloat(s);return isFinite(n)&&n>=0?n:NaN;}function parseS(r){var c=(r||'').replace(/['’′]/g,"'").replace(/["”″]/g,'"').trim();if(!c)return NaN;if(c.includes('=')){var p=c.split('=');var lIn=parseF(p[0].replace(/"/g,''));var rt=p[1].replace(/"/g,'').trim();var rM=rt.match(/^(\\d+(?:\\.\\d+)?)\\s*'\\s*(?:-\\s*)?(.*)$/);var rIn=NaN;if(rM){var ft=parseFloat(rM[1]);var rem=rM[2]?parseF(rM[2]):0;rIn=ft*12+rem;}else{rIn=parseF(rt);}var ratio=rIn/lIn;return isFinite(ratio)&&ratio>0?ratio:NaN;}if(c.includes(':')){var cp=c.split(':');var cr=parseFloat(cp[1])/parseFloat(cp[0]);return isFinite(cr)&&cr>0?cr:NaN;}var n=parseFloat(c);return isFinite(n)&&n>0?n:NaN;}function updWallPrev(){var rv=parseFloat(wRe.value)||0;var pv=parseFloat(wPa.value)||0;if(rv>0&&pv>0){var dm=(rv*12)/(pv*TO_IN[unit]);prevSp.textContent='1:'+Math.round(dm);}else{prevSp.textContent='?';}}wRe.oninput=updWallPrev;wPa.oninput=updWallPrev;function calc(){var wv=parseFloat(iW.value)||24;var hv=parseFloat(iH.value)||36;var oD=parseS(oI.value)||48;var nD=oD;var mult=1;if(goal==='scale'){nD=parseS(nSI.value)||24;mult=oD/nD;}else{var tw=parseFloat(tWI.value)||28;mult=tw/wv;nD=oD/mult;}var nw=wv*mult;var nh=hv*mult;var pct=(mult*100).toFixed(1)+'%';pSp.textContent=pct;mSp.textContent='('+mult.toFixed(2)+'x)';oSz.textContent=nw.toFixed(1)+' × '+nh.toFixed(1)+' '+unit;oSc.textContent='1:'+Math.round(nD);oSb.textContent=nearImp(nD);var pk=pSel.value;var pr=PRESETS[pk]||PRESETS.ARCH_E;if(pr.roll){var rw=pr.w*FROM_IN[unit];var minS=Math.min(nw,nh);var maxS=Math.max(nw,nh);if(minS<=rw+0.01){fB.style.cssText='box-sizing:border-box;border-radius:4px;padding:5px 7px;border:1px solid #86efac;font-size:10px;line-height:1.35;background:#f0fdf4;color:#14532d;';fH.textContent='Fits '+pk;fM.textContent='Feeds '+minS.toFixed(1)+' '+unit+', cuts '+maxS.toFixed(1)+' '+unit;}else{fB.style.cssText='box-sizing:border-box;border-radius:4px;padding:5px 7px;border:1px solid #fca5a5;font-size:10px;line-height:1.35;background:#fef2f2;color:#991b1b;';fH.textContent='Too wide for roll';fM.textContent='Min side '+minS.toFixed(1)+' > '+fmtD(rw)+' '+unit;}}else{var sw=pr.w*FROM_IN[unit];var sh=pr.h*FROM_IN[unit];var norm=nw<=sw+0.01&&nh<=sh+0.01;var rot=nh<=sw+0.01&&nw<=sh+0.01;if(norm||rot){fB.style.cssText='box-sizing:border-box;border-radius:4px;padding:5px 7px;border:1px solid #86efac;font-size:10px;line-height:1.35;background:#f0fdf4;color:#14532d;';fH.textContent='Fits '+pk+(rot&&!norm?' (rotated 90°)':'');fM.textContent=nw.toFixed(1)+' × '+nh.toFixed(1)+' fits '+fmtD(sw)+' × '+fmtD(sh);}else{fB.style.cssText='box-sizing:border-box;border-radius:4px;padding:5px 7px;border:1px solid #fca5a5;font-size:10px;line-height:1.35;background:#fef2f2;color:#991b1b;';fH.textContent='Too large for '+pk;fM.textContent='Exceeds '+fmtD(sw)+' × '+fmtD(sh)+' '+unit;}}}box.querySelectorAll('input,select').forEach(function(el){if(el!==wRe&&el!==wPa){el.oninput=calc;el.onchange=calc;}});box.querySelectorAll('.bp-u').forEach(function(b){b.onclick=function(){var nu=b.dataset.u;var f=FROM_IN[nu]/FROM_IN[unit];[iW,iH,wPa,tWI].forEach(function(el){el.value=(parseFloat(el.value)*f).toFixed(1);});unit=nu;box.querySelectorAll('.bp-u').forEach(function(x){x.style.background=x===b?'#2563eb':'transparent';x.style.color=x===b?'#ffffff':'#cbd5e1';});box.querySelectorAll('.bp-lbl').forEach(function(l){l.textContent=unit;});updWallPrev();calc();};});box.querySelectorAll('.bp-g').forEach(function(b){b.onclick=function(){goal=b.dataset.g;box.querySelectorAll('.bp-g').forEach(function(x){x.style.background=x===b?'#ffffff':'transparent';x.style.color=x===b?'#1d4ed8':'#475569';});gSB.style.display=goal==='scale'?'block':'none';gWB.style.display=goal==='width'?'block':'none';calc();};});pS.onchange=function(e){var pr=PRESETS[e.target.value];if(pr){iW.value=(pr.w*FROM_IN[unit]).toFixed(1);iH.value=(pr.h*FROM_IN[unit]).toFixed(1);calc();}};wB.onclick=function(){wR.style.display=wR.style.display==='none'?'flex':'none';};wAB.onclick=function(){var rv=parseFloat(wRe.value)||10;var pv=parseFloat(wPa.value)||2.5;var dnom=(rv*12)/(pv*TO_IN[unit]);oI.value='1:'+Math.round(dnom);calc();};cPB.onclick=function(){cpTxt(pSp.textContent,function(){cPB.textContent='✓';setTimeout(function(){cPB.textContent='Copy';},1000);});};updWallPrev();calc();}catch(err){console.error("Angela's Calculator error:",err);}})();`;
}
