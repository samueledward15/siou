// الطبقة اللي بين سيو والموبايل: إشعارات، مشاركة، صوت، تخزين احتياطي، زرار الرجوع، ومحتوى الشهور.
// app.js بيشوفها في window.SiouNative، ولو مش موجودة يبقى شغال على الويب.
import { Capacitor, CapacitorHttp, SystemBars } from '@capacitor/core';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { SplashScreen } from '@capacitor/splash-screen';
import { Preferences } from '@capacitor/preferences';
import { Haptics, NotificationType } from '@capacitor/haptics';
import { SpeechRecognition } from '@capgo/capacitor-speech-recognition';
import { plan } from './reminders.js';
import { newer, valid } from './content.js';

const SITE = 'https://siou.samueledward.com/';
const KEY = 'siou.v1', KEY_CONTENT = 'siou.content';
const BUNDLED = window.SIOU_CONTENT_VERSION || 0;
const quiet = (p) => Promise.resolve(p).catch(() => {});

// ---------- الإشعارات ----------
let queue = Promise.resolve(), wanted = null;
async function reschedule(items) {
  const { notifications: old } = await LocalNotifications.getPending();
  if (old.length) await LocalNotifications.cancel({ notifications: old.map((n) => ({ id: n.id })) });
  const next = plan(items, new Date(), await reminders.exact().catch(() => false));
  if (next.length) await LocalNotifications.schedule({ notifications: next });
}
const reminders = {
  async ask() {
    let { display } = await LocalNotifications.checkPermissions();
    if (display !== 'granted') ({ display } = await LocalNotifications.requestPermissions());
    if (display !== 'granted') return false;
    if (Capacitor.getPlatform() === 'android') {
      await LocalNotifications.createChannel({ id: 'verse', name: 'آية النهارده', importance: 4 });
      await LocalNotifications.createChannel({ id: 'prayers', name: 'مواعيد الصلوات', importance: 4 });
    }
    return true;
  },
  async allowed() { return (await LocalNotifications.checkPermissions()).display === 'granted'; },
  // أندرويد ١٤+: الميعاد بالظبط محتاج إذن لوحده من الإعدادات، ومن غيره النظام ممكن يأخّر التذكير لحد ساعة
  async exact() { return Capacitor.getPlatform() !== 'android' || (await LocalNotifications.checkExactNotificationSetting()).exact_alarm === 'granted'; },
  askExact: () => LocalNotifications.changeExactNotificationSetting(),
  // آخر طلب هو اللي بيتنفذ، وواحد ورا التاني عشان مايتلخبطوش
  set(items) {
    wanted = items;
    const run = queue.then(() => { if (wanted !== items) return; return reschedule(items); });
    queue = run.catch(() => {});
    return run;
  },
};

// ---------- الصوت ----------
let voice = null;
const speech = {
  async start(on) {
    if (!(await SpeechRecognition.available()).available) throw new Error('unavailable');
    let p = (await SpeechRecognition.checkPermissions()).speechRecognition;
    if (p !== 'granted') p = (await SpeechRecognition.requestPermissions()).speechRecognition;
    if (p !== 'granted') throw new Error('denied');
    await speech.stop();
    const me = { subs: [], ended: false };
    const end = (code) => { if (me.ended) return; me.ended = true; me.subs.forEach((s) => quiet(s.remove())); if (voice === me) voice = null; on.end(code); };
    voice = me; me.end = end;
    me.subs.push(await SpeechRecognition.addListener('partialResults', (e) => { if (voice === me && e.matches && e.matches[0]) on.text(e.matches[0]); }));
    me.subs.push(await SpeechRecognition.addListener('error', (e) => end(e.code || 'error')));
    me.subs.push(await SpeechRecognition.addListener('listeningState', (e) => { if (e.state === 'stopped' || e.status === 'stopped') end(e.reason === 'error' ? e.errorCode || 'error' : ''); }));
    if (voice !== me) return;
    try { await SpeechRecognition.start({ language: 'ar-EG', maxResults: 1, partialResults: true, popup: false }); } catch (e) { end('error'); }
  },
  async stop() { const me = voice; if (!me) return; await quiet(SpeechRecognition.stop()); me.end(''); },
};

// ---------- المشاركة ----------
const cancelled = (e) => /cancel/i.test((e && e.message) || '');
const share = {
  link: (text) => Share.share({ title: 'سيو', text, url: SITE }).catch((e) => { if (!cancelled(e)) throw e; }),
  async image(dataUrl) {
    const f = await Filesystem.writeFile({ path: 'siou-verse.png', data: dataUrl.split(',')[1], directory: Directory.Cache });
    try { await Share.share({ files: [f.uri] }); } catch (e) { if (!cancelled(e)) throw e; }
  },
};

// ---------- تخزين احتياطي ----------
// النجوم متخزّنة في localStorage، وآيفون ممكن يمسحه لو المساحة قلّت. فبنحط نسخة في تخزين التطبيق نفسه.
let backupTimer = null, backupJson = null;
function flush() { clearTimeout(backupTimer); backupTimer = null; if (backupJson === null) return Promise.resolve(); const v = backupJson; backupJson = null; return quiet(Preferences.set({ key: KEY, value: v })); }
function backup(json) { backupJson = json; if (!backupTimer) backupTimer = setTimeout(flush, 500); }
async function restore() {
  if (localStorage.getItem(KEY)) return;
  const { value } = await Preferences.get({ key: KEY });
  if (value) { JSON.parse(value); localStorage.setItem(KEY, value); }
}

// ---------- محتوى الشهور ----------
async function savedContent() {
  const { value } = await Preferences.get({ key: KEY_CONTENT });
  return value ? newer(JSON.parse(value), BUNDLED) : null;
}
// بنحمّل الجديد في الخلفية، وبيظهر من الفتحة الجاية
async function refreshContent() {
  const r = await CapacitorHttp.get({ url: SITE + 'content/v1.json', responseType: 'json', connectTimeout: 8000, readTimeout: 20000 });
  const c = typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
  if (r.status !== 200 || !valid(c)) return;
  if (c.version > Math.max(BUNDLED, api.content ? api.content.version : 0)) await Preferences.set({ key: KEY_CONTENT, value: JSON.stringify(c) });
}

// ---------- شريط الموبايل اللي فوق ----------
let introOver = false, dark = true;
// أندرويد بـ WebView أقدم من ١٤٠: الصفحة مابتوصلش ورا الساعة، والشريط بيبقى لازوردي ثابت من الثيم، فالأيقونات لازم تفضل فاتحة
const boxed = () => Capacitor.getPlatform() === 'android' && !(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-top')) > 0);
const setBars = () => quiet(SystemBars.setStyle({ style: dark || boxed() ? 'DARK' : 'LIGHT' }));
// لو الشاشة ليها هيدر، لونه بيكمّل ورا الساعة والبطارية، ويفضل ثابت مع السكرول
function bars(isDark) {
  const h = document.querySelector('#app .hdr'), root = document.documentElement;
  root.classList.toggle('strip', !!h);
  if (h) { const c = getComputedStyle(h).backgroundColor; root.style.setProperty('--strip', c); const [r, g, b] = c.match(/[\d.]+/g).map(Number); isDark = r * 0.299 + g * 0.587 + b * 0.114 < 140; }
  if (introOver && dark === isDark) return; dark = isDark; if (introOver) setBars();
}

const api = window.SiouNative = {
  platform: Capacitor.getPlatform(), site: SITE, content: null, reminders, speech, share, backup, bars,
  buzz: () => quiet(Haptics.notification({ type: NotificationType.Success })),
  onResume: null,
  introDone() { introOver = true; setBars(); },
};

// زرار الرجوع في أندرويد: يقفل النافذة المفتوحة، وبعدين يرجع شاشة، وبعدين يخرج
App.addListener('backButton', ({ canGoBack }) => {
  if (document.querySelector('.viewer')) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return; }
  const sheet = [...document.querySelectorAll('.sheet-wrap[data-act]')].pop();
  if (sheet) { sheet.click(); return; }
  if ((location.hash || '#home') === '#home') { flush().then(() => App.exitApp()); return; }
  if (canGoBack && history.length > 1) history.back(); else location.hash = 'home';
});
App.addListener('appStateChange', ({ isActive }) => {
  if (!isActive) { quiet(speech.stop()); flush(); } else if (api.onResume) api.onResume();
});
// الدوسة على الإشعار بتفتح الشاشة بتاعته
LocalNotifications.addListener('localNotificationActionPerformed', (e) => {
  const r = e.notification && e.notification.extra && e.notification.extra.route;
  if (r && /^[a-z-]+$/.test(r)) location.hash = r;
});

// التطبيق بيستنى دول قبل ما يفتح (ثانية ونص بالكتير)
const boot = Promise.all([quiet(restore()), quiet(savedContent()).then((c) => { api.content = c || null; })]);
api.ready = Promise.race([boot, new Promise((r) => setTimeout(r, 1500))]);
requestAnimationFrame(() => requestAnimationFrame(() => quiet(SplashScreen.hide())));
setTimeout(() => quiet(refreshContent()), 4000);
