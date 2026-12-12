/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Copy, Check } from 'lucide-react';

export default function App() {
  const [copied, setCopied] = useState(false);
  const [dragHint, setDragHint] = useState(false);
  const dragLinkRef = useRef<HTMLAnchorElement>(null);

  // 100% self-contained pure-DOM bookmarklet (zero external scripts, CSP & Trusted Types safe)
  const bookmarkletCode = `javascript:(function(){var d=document;var id='blueprint-calc-overlay';var ex=d.getElementById(id);if(ex){ex.remove();return;}var c=d.createElement('div');c.id=id;c.style.cssText='position:fixed;bottom:24px;right:24px;z-index:2147483647;font-family:system-ui,-apple-system,sans-serif;width:260px;box-shadow:0 14px 40px rgba(0,0,0,0.45);border-radius:6px;overflow:hidden;line-height:1;user-select:none;background:#fff;border:1px solid #cbd5e1;color:#0f172a;box-sizing:border-box;font-size:10px;';var hdr=d.createElement('header');hdr.id='bp-drag';hdr.style.cssText='display:flex;align-items:center;justify-content:space-between;padding:4px 6px;background:#0f172a;color:#fff;border-bottom:1px solid #334155;cursor:move;';var hL=d.createElement('div');hL.style.cssText='display:flex;align-items:center;gap:4px;';var ic=d.createElement('span');ic.style.cssText='background:#2563eb;color:#fff;padding:1px 3px;border-radius:3px;font-weight:bold;font-size:8px;';ic.textContent='📐';var ti=d.createElement('span');ti.style.cssText='font-weight:bold;font-size:9px;';ti.textContent='Blueprint Scale';hL.appendChild(ic);hL.appendChild(ti);var hR=d.createElement('div');hR.style.cssText='display:flex;align-items:center;gap:3px;';var uG=d.createElement('div');uG.style.cssText='display:inline-flex;background:#1e293b;border-radius:4px;padding:1px;border:1px solid #334155;';['in','cm','mm'].forEach(function(u){var b=d.createElement('button');b.className='bp-u';b.dataset.u=u;b.textContent=u;b.style.cssText='padding:1px 4px;font-size:8px;font-family:monospace;font-weight:bold;border-radius:3px;border:none;cursor:pointer;background:'+(u==='in'?'#2563eb':'transparent')+';color:'+(u==='in'?'#fff':'#cbd5e1')+';';uG.appendChild(b);});var wB=d.createElement('button');wB.id='bp-wall-btn';wB.textContent='Wall';wB.title='Find scale from wall';wB.style.cssText='padding:1px 4px;font-size:8px;font-weight:bold;border-radius:3px;border:1px solid #334155;background:#1e293b;color:#93c5fd;cursor:pointer;';var cB=d.createElement('button');cB.id='bp-close';cB.textContent='×';cB.title='Close';cB.style.cssText='padding:1px 5px;font-size:10px;font-weight:bold;border-radius:3px;border:none;background:#e11d48;color:#fff;cursor:pointer;';hR.appendChild(uG);hR.appendChild(wB);hR.appendChild(cB);hdr.appendChild(hL);hdr.appendChild(hR);c.appendChild(hdr);var bd=d.createElement('div');bd.id='bp-body';bd.style.cssText='padding:5px;display:flex;flex-direction:column;gap:4px;background:#f8fafc;';var r1=d.createElement('div');r1.style.cssText='display:flex;align-items:center;gap:3px;';var pS=d.createElement('select');pS.id='bp-preset';pS.style.cssText='width:42px;border:1px solid #cbd5e1;border-radius:4px;padding:2px 1px;font-family:monospace;font-size:9px;font-weight:bold;background:#fff;color:#0f172a;';[['ARCH_A','A'],['ARCH_B','B'],['ARCH_C','C'],['ARCH_D','D',true],['ARCH_E','E']].forEach(function(o){var op=d.createElement('option');op.value=o[0];op.textContent=o[1];if(o[2])op.selected=true;pS.appendChild(op);});var iW=d.createElement('input');iW.id='bp-w';iW.type='number';iW.step='any';iW.value='24';iW.style.cssText='width:38px;border:1px solid #cbd5e1;border-radius:4px;padding:2px 2px;font-family:monospace;font-size:9px;font-weight:bold;text-align:center;background:#fff;color:#0f172a;';var flipB=d.createElement('button');flipB.textContent='⇄';flipB.title='Flip Landscape/Portrait';flipB.style.cssText='padding:1px 2px;font-size:8px;border:1px solid #cbd5e1;background:#f1f5f9;border-radius:3px;cursor:pointer;color:#475569;';var iH=d.createElement('input');iH.id='bp-h';iH.type='number';iH.step='any';iH.value='36';iH.style.cssText='width:38px;border:1px solid #cbd5e1;border-radius:4px;padding:2px 2px;font-family:monospace;font-size:9px;font-weight:bold;text-align:center;background:#fff;color:#0f172a;';var uL1=d.createElement('span');uL1.className='bp-lbl';uL1.style.cssText='color:#94a3b8;font-family:monospace;font-size:8px;';uL1.textContent='in';var oI=d.createElement('input');oI.id='bp-old';oI.type='text';oI.value='1/4\\" = 1\\'-0\\"';oI.style.cssText='flex:1;min-width:0;border:1px solid #cbd5e1;border-radius:4px;padding:2px 4px;font-family:monospace;font-size:9px;font-weight:bold;background:#fff;color:#0f172a;';r1.appendChild(pS);r1.appendChild(iW);r1.appendChild(flipB);r1.appendChild(iH);r1.appendChild(uL1);r1.appendChild(oI);bd.appendChild(r1);var wR=d.createElement('div');wR.id='bp-wall-row';wR.style.cssText='display:none;align-items:center;gap:3px;background:#f1f5f9;padding:3px;border-radius:4px;border:1px solid #e2e8f0;';var wRe=d.createElement('input');wRe.id='bp-w-real';wRe.type='number';wRe.step='any';wRe.value='10';wRe.style.cssText='width:44px;border:1px solid #cbd5e1;border-radius:3px;padding:1px 2px;font-family:monospace;font-size:8px;font-weight:bold;background:#fff;color:#0f172a;';var wFS=d.createElement('span');wFS.style.cssText='font-size:8px;font-family:monospace;color:#64748b;';wFS.textContent='ft=';var wPa=d.createElement('input');wPa.id='bp-w-paper';wPa.type='number';wPa.step='any';wPa.value='2.5';wPa.style.cssText='width:44px;border:1px solid #cbd5e1;border-radius:3px;padding:1px 2px;font-family:monospace;font-size:8px;font-weight:bold;background:#fff;color:#0f172a;';var uL2=d.createElement('span');uL2.className='bp-lbl';uL2.style.cssText='color:#64748b;font-family:monospace;font-size:8px;';uL2.textContent='in';var wAB=d.createElement('button');wAB.id='bp-w-apply';wAB.style.cssText='margin-left:auto;padding:2px 5px;border-radius:3px;border:none;background:#0f172a;color:#fff;font-size:8px;font-family:monospace;font-weight:bold;cursor:pointer;';var setTxt=d.createElement('span');setTxt.textContent='Set ';var prevSp=d.createElement('span');prevSp.id='bp-w-prev';prevSp.textContent='1:48';wAB.appendChild(setTxt);wAB.appendChild(prevSp);wR.appendChild(wRe);wR.appendChild(wFS);wR.appendChild(wPa);wR.appendChild(uL2);wR.appendChild(wAB);bd.appendChild(wR);var r2=d.createElement('div');r2.style.cssText='display:flex;align-items:center;gap:3px;';var gG=d.createElement('div');gG.style.cssText='display:inline-flex;background:#e2e8f0;border-radius:4px;padding:1px;';var gS=d.createElement('button');gS.className='bp-g';gS.dataset.g='scale';gS.textContent='Scl';gS.style.cssText='padding:1px 4px;border-radius:3px;font-size:8px;font-weight:bold;border:none;cursor:pointer;background:#fff;color:#1d4ed8;';var gW=d.createElement('button');gW.className='bp-g';gW.dataset.g='width';gW.textContent='W';gW.style.cssText='padding:1px 4px;border-radius:3px;font-size:8px;font-weight:bold;border:none;cursor:pointer;background:transparent;color:#475569;';gG.appendChild(gS);gG.appendChild(gW);var gSB=d.createElement('div');gSB.id='bp-g-scl';gSB.style.cssText='flex:1;min-width:0;';var nSI=d.createElement('input');nSI.id='bp-new';nSI.type='text';nSI.value='1/2\\" = 1\\'-0\\"';nSI.style.cssText='width:100%;border:1px solid #cbd5e1;border-radius:4px;padding:2px 4px;font-family:monospace;font-size:9px;font-weight:bold;background:#fff;color:#0f172a;box-sizing:border-box;';gSB.appendChild(nSI);var gWB=d.createElement('div');gWB.id='bp-g-w';gWB.style.cssText='display:none;flex:1;min-width:0;';var tWI=d.createElement('input');tWI.id='bp-target-w';tWI.type='number';tWI.step='any';tWI.value='28';tWI.style.cssText='width:100%;border:1px solid #cbd5e1;border-radius:4px;padding:2px 4px;font-family:monospace;font-size:9px;font-weight:bold;background:#fff;color:#0f172a;box-sizing:border-box;';gWB.appendChild(tWI);var pSel=d.createElement('select');pSel.id='bp-paper';pSel.style.cssText='width:74px;flex-shrink:0;border:1px solid #cbd5e1;border-radius:4px;padding:2px 1px;font-family:monospace;font-size:9px;font-weight:600;background:#fff;color:#0f172a;cursor:pointer;';[['ARCH_A','ARCH A'],['ARCH_B','ARCH B'],['ARCH_C','ARCH C'],['ARCH_D','ARCH D'],['ARCH_E','ARCH E',true],['ROLL_24','24\\" Roll'],['ROLL_36','36\\" Roll'],['ROLL_42','42\\" Roll']].forEach(function(o){var op=d.createElement('option');op.value=o[0];op.textContent=o[1];if(o[2])op.selected=true;pSel.appendChild(op);});r2.appendChild(gG);r2.appendChild(gSB);r2.appendChild(gWB);r2.appendChild(pSel);bd.appendChild(r2);var rB=d.createElement('div');rB.style.cssText='border-radius:5px;background:#f1f5f9;border:1px solid #cbd5e1;padding:4px;display:flex;flex-direction:column;gap:3px;';var rT=d.createElement('div');rT.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:4px;';var pB=d.createElement('div');pB.style.cssText='display:flex;align-items:center;gap:3px;background:#1d4ed8;color:#fff;border-radius:4px;padding:2px 5px;';var pSp=d.createElement('span');pSp.id='bp-pct';pSp.style.cssText='font-family:monospace;font-size:11px;font-weight:bold;';pSp.textContent='200.0%';var mSp=d.createElement('span');mSp.id='bp-mult';mSp.style.cssText='font-family:monospace;font-size:8px;color:#bfdbfe;';mSp.textContent='(2x)';var cPB=d.createElement('button');cPB.id='bp-copy-pct';cPB.textContent='Copy';cPB.title='Copy percentage';cPB.style.cssText='padding:1px 3px;border-radius:3px;border:none;background:#172554;color:#fff;font-size:8px;font-family:monospace;font-weight:bold;cursor:pointer;';pB.appendChild(pSp);pB.appendChild(mSp);pB.appendChild(cPB);var rR=d.createElement('div');rR.style.cssText='text-align:right;cursor:pointer;';rR.title='Click to copy new size';var oSz=d.createElement('div');oSz.id='bp-out-size';oSz.style.cssText='font-family:monospace;font-size:10px;font-weight:bold;color:#0f172a;';oSz.textContent='48 × 72 in';var oSR=d.createElement('div');oSR.style.cssText='font-family:monospace;font-size:8px;color:#64748b;';var oSc=d.createElement('span');oSc.id='bp-out-scale';oSc.style.cssText='font-weight:600;color:#334155;';oSc.textContent='1:24';var oSb=d.createElement('span');oSb.id='bp-out-sub';oSb.style.cssText='color:#2563eb;margin-left:2px;';oSb.textContent='1/2\\"=1\\\'';oSR.appendChild(oSc);oSR.appendChild(oSb);rR.appendChild(oSz);rR.appendChild(oSR);rT.appendChild(pB);rT.appendChild(rR);rB.appendChild(rT);var fB=d.createElement('div');fB.id='bp-fit-box';fB.style.cssText='border-radius:4px;padding:3px 4px;border:1px solid #86efac;font-size:8px;line-height:1.2;background:#f0fdf4;color:#14532d;';var fH=d.createElement('div');fH.id='bp-fit-head';fH.style.cssText='font-weight:bold;';fH.textContent='Fits ARCH E';var fM=d.createElement('div');fM.id='bp-fit-math';fM.style.cssText='font-family:monospace;font-size:8px;opacity:0.9;';fM.textContent='Drawing 48 × 72 in fits within 36 × 48 in.';fB.appendChild(fH);fB.appendChild(fM);rB.appendChild(fB);bd.appendChild(rB);c.appendChild(bd);d.body.appendChild(c);var isD=false,sX,sY,iX,iY;function onMM(e){if(!isD)return;c.style.left=(iX+e.clientX-sX)+'px';c.style.top=(iY+e.clientY-sY)+'px';}function onMU(){isD=false;}d.addEventListener('mousemove',onMM);d.addEventListener('mouseup',onMU);cB.onclick=function(){d.removeEventListener('mousemove',onMM);d.removeEventListener('mouseup',onMU);c.remove();};flipB.onclick=function(){var tw=iW.value;iW.value=iH.value;iH.value=tw;calc();};function cpTxt(t,cb){try{navigator.clipboard.writeText(t).then(cb).catch(function(){fbCp(t,cb);});}catch(e){fbCp(t,cb);}}function fbCp(t,cb){var ta=d.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;left:-9999px;';d.body.appendChild(ta);ta.select();try{d.execCommand('copy');cb();}catch(e){}ta.remove();}rR.onclick=function(){var orig=oSz.textContent;cpTxt(orig,function(){oSz.textContent='Copied!';setTimeout(function(){oSz.textContent=orig;},1000);});};hdr.onmousedown=function(e){if(e.target.closest('button'))return;isD=true;sX=e.clientX;sY=e.clientY;var r=c.getBoundingClientRect();iX=r.left;iY=r.top;c.style.right='auto';c.style.bottom='auto';c.style.left=iX+'px';c.style.top=iY+'px';e.preventDefault();};var TO_IN={in:1,cm:1/2.54,mm:1/25.4};var FROM_IN={in:1,cm:2.54,mm:25.4};var PRESETS={ARCH_A:{w:9,h:12},ARCH_B:{w:12,h:18},ARCH_C:{w:18,h:24},ARCH_D:{w:24,h:36},ARCH_E:{w:36,h:48},ROLL_24:{w:24,roll:true},ROLL_36:{w:36,roll:true},ROLL_42:{w:42,roll:true}};var IMP=[{l:'3"=1\\'',d:4},{l:'1-1/2"=1\\'',d:8},{l:'1"=1\\'',d:12},{l:'3/4"=1\\'',d:16},{l:'1/2"=1\\'',d:24},{l:'3/8"=1\\'',d:32},{l:'1/4"=1\\'',d:48},{l:'3/16"=1\\'',d:64},{l:'1/8"=1\\'',d:96},{l:'3/32"=1\\'',d:128},{l:'1/16"=1\\'',d:192}];var unit='in';var goal='scale';function nearImp(dm){if(!isFinite(dm)||dm<=0)return'';var best=IMP[0],bd=Math.abs(dm-best.d)/best.d;for(var i=1;i<IMP.length;i++){var df=Math.abs(dm-IMP[i].d)/IMP[i].d;if(df<bd){best=IMP[i];bd=df;}}if(bd<0.002)return best.l;if(bd<0.05)return'≈ '+best.l;return'';}function fmtD(n){return n.toFixed(1).replace(/\\.0$/,'');}function parseF(s){s=s.trim();var m=s.match(/^(\\d+)\\s*-\\s*(\\d+)\\s*\\/\\s*(\\d+)$/);if(m)return parseFloat(m[1])+parseFloat(m[2])/parseFloat(m[3]);var f=s.match(/^(\\d+(?:\\.\\d+)?)\\s*\\/\\s*(\\d+(?:\\.\\d+)?)$/);if(f)return parseFloat(f[1])/parseFloat(f[2]);var n=parseFloat(s);return n>0?n:NaN;}function parseS(r){var c=(r||'').replace(/['’′]/g,"'").replace(/["”″]/g,'"').trim();if(!c)return NaN;if(c.includes('=')){var p=c.split('=');var lIn=parseF(p[0].replace(/"/g,''));var rt=p[1].replace(/"/g,'').trim();var rM=rt.match(/^(\\d+(?:\\.\\d+)?)\\s*'\\s*(?:-\\s*)?(.*)$/);var rIn=NaN;if(rM){var ft=parseFloat(rM[1]);var rem=rM[2]?parseF(rM[2]):0;rIn=ft*12+rem;}else{rIn=parseF(rt);}return rIn/lIn;}if(c.includes(':')){var cp=c.split(':');return parseFloat(cp[1])/parseFloat(cp[0]);}var n=parseFloat(c);return n>0?n:NaN;}function updWallPrev(){var rv=parseFloat(wRe.value)||0;var pv=parseFloat(wPa.value)||0;if(rv>0&&pv>0){var dm=(rv*12)/(pv*TO_IN[unit]);prevSp.textContent='1:'+Math.round(dm);}else{prevSp.textContent='?';}}wRe.oninput=updWallPrev;wPa.oninput=updWallPrev;function calc(){var w=parseFloat(iW.value)||24;var h=parseFloat(iH.value)||36;var oD=parseS(oI.value)||48;var nD=oD;var mult=1;if(goal==='scale'){nD=parseS(nSI.value)||24;mult=oD/nD;}else{var tw=parseFloat(tWI.value)||28;mult=tw/w;nD=oD/mult;}var nw=w*mult;var nh=h*mult;var pct=(mult*100).toFixed(1)+'%';pSp.textContent=pct;mSp.textContent='('+mult.toFixed(2)+'x)';oSz.textContent=nw.toFixed(1)+' × '+nh.toFixed(1)+' '+unit;oSc.textContent='1:'+Math.round(nD);oSb.textContent=nearImp(nD);var pk=pSel.value;var pr=PRESETS[pk]||PRESETS.ARCH_E;if(pr.roll){var rw=pr.w*FROM_IN[unit];var minS=Math.min(nw,nh);var maxS=Math.max(nw,nh);if(minS<=rw+0.01){fB.style.cssText='border-radius:4px;padding:3px 4px;border:1px solid #86efac;font-size:8px;line-height:1.2;background:#f0fdf4;color:#14532d;';fH.textContent='Fits '+pk;fM.textContent='Feeds '+minS.toFixed(1)+' '+unit+', cuts '+maxS.toFixed(1)+' '+unit;}else{fB.style.cssText='border-radius:4px;padding:3px 4px;border:1px solid #fca5a5;font-size:8px;line-height:1.2;background:#fef2f2;color:#991b1b;';fH.textContent='Too wide for roll';fM.textContent='Min side '+minS.toFixed(1)+' > '+fmtD(rw)+' '+unit;}}else{var sw=pr.w*FROM_IN[unit];var sh=pr.h*FROM_IN[unit];var norm=nw<=sw+0.01&&nh<=sh+0.01;var rot=nh<=sw+0.01&&nw<=sh+0.01;if(norm||rot){fB.style.cssText='border-radius:4px;padding:3px 4px;border:1px solid #86efac;font-size:8px;line-height:1.2;background:#f0fdf4;color:#14532d;';fH.textContent='Fits '+pk+(rot&&!norm?' (rotated 90°)':'');fM.textContent=nw.toFixed(1)+' × '+nh.toFixed(1)+' fits '+fmtD(sw)+' × '+fmtD(sh);}else{fB.style.cssText='border-radius:4px;padding:3px 4px;border:1px solid #fca5a5;font-size:8px;line-height:1.2;background:#fef2f2;color:#991b1b;';fH.textContent='Too large for '+pk;fM.textContent='Exceeds '+fmtD(sw)+' × '+fmtD(sh)+' '+unit;}}}c.querySelectorAll('input, select').forEach(function(el){if(el!==wRe&&el!==wPa){el.oninput=calc;el.onchange=calc;}});d.querySelectorAll('.bp-u').forEach(function(b){b.onclick=function(){var nu=b.dataset.u;var f=FROM_IN[nu]/FROM_IN[unit];[iW,iH,wPa,tWI].forEach(function(el){el.value=(parseFloat(el.value)*f).toFixed(1);});unit=nu;d.querySelectorAll('.bp-u').forEach(function(x){x.style.background=x===b?'#2563eb':'transparent';x.style.color=x===b?'#fff':'#cbd5e1';});d.querySelectorAll('.bp-lbl').forEach(function(l){l.textContent=unit;});updWallPrev();calc();};});d.querySelectorAll('.bp-g').forEach(function(b){b.onclick=function(){goal=b.dataset.g;d.querySelectorAll('.bp-g').forEach(function(x){x.style.background=x===b?'#fff':'transparent';x.style.color=x===b?'#1d4ed8':'#475569';});gSB.style.display=goal==='scale'?'block':'none';gWB.style.display=goal==='width'?'block':'none';calc();};});pS.onchange=function(e){var pr=PRESETS[e.target.value];if(pr){iW.value=(pr.w*FROM_IN[unit]).toFixed(1);iH.value=(pr.h*FROM_IN[unit]).toFixed(1);calc();}};wB.onclick=function(){wR.style.display=wR.style.display==='none'?'flex':'none';};wAB.onclick=function(){var rv=parseFloat(wRe.value)||10;var pv=parseFloat(wPa.value)||2.5;var dnom=(rv*12)/(pv*TO_IN[unit]);oI.value='1:'+Math.round(dnom);calc();};cPB.onclick=function(){cpTxt(pSp.textContent,function(){cPB.textContent='✓';setTimeout(function(){cPB.textContent='Copy';},1000);});};updWallPrev();calc();})();`;

  // Bind href directly via DOM Ref to avoid React's javascript: URL sanitization
  useEffect(() => {
    if (dragLinkRef.current) {
      dragLinkRef.current.setAttribute('href', bookmarkletCode);
      dragLinkRef.current.setAttribute('draggable', 'true');
    }
  }, [bookmarkletCode]);

  const fallbackCopy = (text: string) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch {
      // Ignore if copy is blocked
    }
    ta.remove();
  };

  const handleCopy = () => {
    const finish = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(bookmarkletCode).then(finish).catch(() => {
        fallbackCopy(bookmarkletCode);
        finish();
      });
    } else {
      fallbackCopy(bookmarkletCode);
      finish();
    }
  };

  return (
    <div className="min-h-screen bg-[#dbe3ee] dark:bg-[#070d19] text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-600 selection:text-white flex flex-col items-center justify-center p-4 relative overflow-x-hidden">
      {/* Background drafting grid */}
      <div
        className="fixed inset-0 pointer-events-none opacity-40 dark:opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(15, 23, 42, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.1) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}
      />

      {/* Drag & Install Card */}
      <main className="relative z-10 w-full max-w-[340px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-5 rounded-xl border border-slate-300 dark:border-slate-700 shadow-lg text-center space-y-3.5">
        <div className="flex items-center justify-center gap-2">
          <span className="px-1.5 py-1 bg-blue-600 text-white rounded text-xs leading-none">📐</span>
          <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
            Blueprint Resize Bookmarklet
          </h1>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Drag the button below directly into your browser&apos;s bookmarks bar to install the floating scale calculator:
        </p>

        {/* Draggable Bookmarklet Button */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <a
            ref={dragLinkRef}
            onDragStart={(e) => {
              e.dataTransfer.setData('text/uri-list', bookmarkletCode);
              e.dataTransfer.setData('text/plain', bookmarkletCode);
            }}
            onClick={(e) => {
              e.preventDefault();
              setDragHint(true);
              setTimeout(() => setDragHint(false), 3000);
            }}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-lg text-xs shadow-md cursor-grab active:cursor-grabbing flex items-center gap-2 transition-colors whitespace-nowrap"
            title="Drag to your Bookmarks Bar"
          >
            <span className="text-sm leading-none">📐</span>
            <span>Blueprint Scale</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            title="Copy bookmarklet code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {dragHint && (
          <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
            Drag the button up to your bookmarks bar instead of clicking it, or use Copy to paste into a new bookmark.
          </p>
        )}

        <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
          Show Bookmarks Bar: <kbd className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] border border-slate-200 dark:border-slate-700">Ctrl+Shift+B</kbd> or <kbd className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] border border-slate-200 dark:border-slate-700">Cmd+Shift+B</kbd>
        </div>
      </main>
    </div>
  );
}
