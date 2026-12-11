import {createRoot} from 'react-dom/client';
import {Fragment,useEffect,useRef,useState} from 'react';
import {useFilm,mediaDirectory} from './useFilm';
import {pagePath, service, isContactsPage} from './services';
import {ContactsPage} from './ContactsPage';
import {startNavigation} from './navigation';
import {applySeo} from './seo';
import {Header} from './Header';
import {lookupPage} from './content';
import {MusicControl} from './MusicControl';
import {DetailingIntro, address, hours, mapsUrl} from './DetailingIntro';
import './style.css';
import {ProcessArc} from './ProcessArc';
import {WashPage} from './WashPage';
import './demo-fonts.css';
import './readability.css';
import './header.css';
const url = new URL(location.href);
if (pagePath === '/hero-demo-v1' || pagePath === '/hero-demo-3') url.pathname = '/hero-demo';
url.searchParams.delete('design');
if (url.href !== location.href) history.replaceState(history.state, '', url);
function applyPage() {
  applySeo(service);
  document.documentElement.classList.toggle('home-page', !service && !isContactsPage());
}
applyPage();
document.documentElement.classList.add('arc-page');
history.scrollRestoration = 'manual';

type Panel='book'|'contacts';
const book=()=>dispatchEvent(new Event('zhuravli:book'));
function App(){
 const [path,setPath]=useState(pagePath);
 useEffect(()=>startNavigation(next=>{applyPage();setPath(next)}),[]);
 return <><Header onBook={book} onContacts={()=>dispatchEvent(new Event('zhuravli:contacts'))}/><Fragment key={path}>{isContactsPage()?<ContactsPage onBook={book}/>:<Page/>}</Fragment><BookingDialog/></>;
}
function Page(){
 const {video,scene,state,time,still}=useFilm();
 const showVideo=state==='playing'||state==='paused';
 const final=still||state==='error';
 return <>
 <main><div className="scene" data-service={service?.slug} ref={scene}><picture>{final&&<source media="(max-width:760px)" srcSet={mediaDirectory()+'/mobile.webp'}/>}<img alt="" fetchPriority="high" src={mediaDirectory()+'/'+(final?'finish':'entry')+'.webp'}/></picture><video className={showVideo?'on':''} ref={video} loop muted playsInline preload="none" aria-hidden="true"/></div>
 <DetailingIntro onEstimate={book} onServices={() => document.getElementById('prices')?.scrollIntoView({behavior: 'smooth'})} />
 <div className="transport"><div className="playback-controls"><MusicControl /></div></div></main>
 <ProcessArc time={time} started={showVideo} onBook={book} />
 <WashPage onBook={book} page={lookupPage(service?.slug)} /></>;
}
/** Окно записи и контактов: одно на всё приложение, открывается событиями zhuravli:book / zhuravli:contacts. */
function BookingDialog(){
 const [panel,setPanel]=useState<Panel>('book'),[sent,setSent]=useState(false), dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLElement|null>(null);
 function open(p:Panel){if(!dialog.current?.open)trigger.current=document.activeElement as HTMLElement;setPanel(p);setSent(false);dialog.current?.showModal()}
 useEffect(()=>{const b=()=>open('book'),c=()=>open('contacts');addEventListener('zhuravli:book',b);addEventListener('zhuravli:contacts',c);return()=>{removeEventListener('zhuravli:book',b);removeEventListener('zhuravli:contacts',c)}},[]);
 return <dialog ref={dialog} aria-labelledby="dialog-title" onClose={()=>{dialog.current?.querySelector('form')?.reset();dialog.current?.querySelectorAll('input').forEach(i=>i.setCustomValidity(''));trigger.current?.focus()}} onClick={e=>{if(e.target===dialog.current){const r=dialog.current!.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.current!.close()}}}><button className="close" aria-label="Закрыть" onClick={()=>dialog.current?.close()}>×</button><div className="eyebrow">{service ? (service.navLabel ?? service.name).toUpperCase() : 'АВТОМОЙКА'}</div><h2 id="dialog-title">{panel==='contacts'?'Контакты':sent?'Заявка отправлена' : (service?.estimateTitle ?? 'Уточнить стоимость и время')}</h2>
 {panel==='book'?(sent?<><p role="status">Спасибо, заявка принята. Перезвоним и подтвердим время.</p><button className="gold" onClick={()=>dialog.current?.close()}>Готово</button></>:<form onSubmit={e=>{e.preventDefault();setSent(true)}}><p>Оставьте имя и телефон, мы перезвоним и подберём удобное время.</p><label>Ваше имя<input name="name" required maxLength={60} pattern={'.*\\S.*'} autoComplete="given-name"/></label><label>Телефон<input type="tel" name="tel" autoComplete="tel" required placeholder="+7 (___) ___-__-__" onChange={e=>{const n=e.target.value;e.target.setCustomValidity(/^[+\d\s()-]+$/.test(n)&&[10,11].includes(n.replace(/\D/g,'').length)?'':'Введите номер из 10 или 11 цифр')}}/></label><button className="gold">Отправить заявку</button></form>):<p>Красногорск, КП Никольский парк, {address}.<br/>{hours}. <a href={mapsUrl} target="_blank" rel="noopener noreferrer">На карте</a></p>}</dialog>;
}
createRoot(document.getElementById('root')!).render(<App/>);
