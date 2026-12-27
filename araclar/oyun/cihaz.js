/** Oyun açılırken bir kez bakılır. mobil: telefon ya da tablet; dok: ekranı dokunmatik */
const mq=q=>{ try{ return matchMedia(q).matches; }catch{ return false; } };
export const CIHAZ=(()=>{ const n=navigator,ua=n.userAgent||'',d=n.maxTouchPoints||0,ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&d>1,andr=/Android/i.test(ua); let mobil=ios||andr||!!n.userAgentData?.mobile||/Mobile|Silk/i.test(ua)||d>0&&mq('(pointer:coarse)')&&!mq('(any-hover:hover)'); if(window.KH_MOBIL!==undefined)mobil=!!window.KH_MOBIL; return {mobil,ios,andr,dok:mobil||d>0||'ontouchstart' in window}; })();
