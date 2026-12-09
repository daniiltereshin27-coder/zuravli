import {createRoot} from 'react-dom/client';
import {useRef,useState} from 'react';
import {useFilm,mediaDirectory} from './useFilm';
import {pagePath, service, services, servicePath} from './services';
import {ContactIcons} from './ContactIcons';
import {MusicControl} from './MusicControl';
import {DetailingIntro, address, mapsUrl} from './DetailingIntro';
import './style.css';
import {ProcessArc} from './ProcessArc';
import {WashPage} from './WashPage';
import './demo-fonts.css';
import './readability.css';
const url = new URL(location.href);
if (pagePath === '/hero-demo-v1' || pagePath === '/hero-demo-3') url.pathname = '/hero-demo';
url.searchParams.delete('design');
if (url.href !== location.href) history.replaceState(history.state, '', url);
if (service) document.title = service.name + ' ' + service.subject + ' в Красногорске — Журавли';
document.documentElement.classList.add('arc-page');
if (!service) document.documentElement.classList.add('home-page');

type Panel='book'|'services'|'contacts';
function App(){
 const {video,scene,state,time,still}=useFilm(),[panel,setPanel]=useState<Panel>('book'),[sent,setSent]=useState(false), dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLElement|null>(null);
 function open(p:Panel){if(!dialog.current?.open)trigger.current=document.activeElement as HTMLElement;setPanel(p);setSent(false);dialog.current?.showModal()}
 const showVideo=state==='playing'||state==='paused';
 const final=still||state==='error';
 return <><header className="working-header">
   <a className="wordmark crane-brand" href="/hero-demo" aria-label="Журавли — на главную">
     <img src="/icons/zhuravli-crane.svg" width="46" height="45" alt="" />
     <span>ЖУРАВЛИ</span>
   </a>
<nav aria-label="Основная навигация"><div className="header-links">
   {services.map(item => (
     <a key={item.slug} className="page-link" href={servicePath(item.slug)}
       aria-current={item === service ? 'page' : undefined}>
       {item.navLabel ?? item.name}
     </a>
   ))}
   <button onClick={()=>open('contacts')}>Контакты</button>
 </div><ContactIcons /><button className="outlined" onClick={()=>open('book')}>Записаться</button></nav></header>
 <main><div className="scene" data-service={service?.slug} ref={scene}><picture>{final&&<source media="(max-width:760px)" srcSet={mediaDirectory+'/mobile.webp'}/>}<img alt="" src={mediaDirectory+'/'+(final?'finish':'entry')+'.webp'}/></picture><video className={showVideo?'on':''} ref={video} loop muted playsInline preload="none" aria-hidden="true"/></div>
 <DetailingIntro onEstimate={() => open('book')} onServices={() => service ? open('services') : document.getElementById('prices')?.scrollIntoView({behavior: 'smooth'})} />
 <div className="transport"><div className="playback-controls"><MusicControl /></div></div></main>
 <ProcessArc time={time} started={showVideo} onBook={() => open('book')} />
 {!service && <WashPage onBook={()=>open('book')} />}
 <dialog ref={dialog} aria-labelledby="dialog-title" onClose={()=>{dialog.current?.querySelector('form')?.reset();dialog.current?.querySelectorAll('input').forEach(i=>i.setCustomValidity(''));trigger.current?.focus()}} onClick={e=>{if(e.target===dialog.current){const r=dialog.current!.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.current!.close()}}}><button className="close" aria-label="Закрыть" onClick={()=>dialog.current?.close()}>×</button><div className="eyebrow">{(service?.name.toUpperCase() ?? 'АВТОМОЙКА') + ' / ДЕМО'}</div><h2 id="dialog-title">{panel==='services'?(service?.detailsTitle ?? 'Услуги и цены'):panel==='contacts'?'Контакты':sent?'Форма проверена' : (service?.estimateTitle ?? 'Уточнить стоимость и время')}</h2>
 {panel==='book'?(sent?<><p role="status">Спасибо, заявка принята. Перезвоним и подтвердим время.</p><button className="gold" onClick={()=>dialog.current?.close()}>Готово</button></>:<form onSubmit={e=>{e.preventDefault();setSent(true)}}><p>Оставьте имя и телефон, мы перезвоним и подберём удобное время.</p><label>Ваше имя<input name="name" required maxLength={60} pattern={'.*\\S.*'} autoComplete="given-name"/></label><label>Телефон<input type="tel" name="tel" autoComplete="tel" required placeholder="+7 (___) ___-__-__" onChange={e=>{const n=e.target.value;e.target.setCustomValidity(/^[+\d\s()-]+$/.test(n)&&[10,11].includes(n.replace(/\D/g,'').length)?'':'Введите номер из 10 или 11 цифр')}}/></label><button className="gold">Проверить запись</button></form>):panel==='services' && service ? <><ul className="menu">{service.steps.map(step => <li key={step}>{step}</li>)}</ul><p>{service.estimateNote}</p><button className="gold" onClick={()=>open('book')}>{service.estimateTitle}</button></> : panel==='services'?<><p>Этапы ухода</p><ul className="menu"><li>Нанесение пены</li><li>Смыв водой</li><li>Сушка микрофиброй</li></ul>{services.map(item => <p key={item.slug}><a href={servicePath(item.slug)}>{item.name} {item.subject}</a></p>)}<p>Прайс автомойки пока не предоставлен.</p><button className="gold" onClick={()=>open('book')}>Записаться на мойку</button></>:<p>Красногорск, КП Никольский парк, {address}. <a href={mapsUrl} target="_blank" rel="noopener noreferrer">На карте</a></p>}</dialog></>
}
createRoot(document.getElementById('root')!).render(<App/>);
