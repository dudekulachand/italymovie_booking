const MOVIES=[['The Last Lighthouse','Drama',112,'#1f6f8b'],['Orbit Nine','Sci-fi',128,'#4b3f9e'],['Paper Tigers','Comedy',98,'#b4531f'],['Midnight Ferry','Thriller',105,'#7a1f3d'],['Little Comet','Family',89,'#1f7a4d']];
const TIMES=['14:00','17:30','21:00'];
const $=id=>document.getElementById(id);
let movie=null,time=TIMES[0],picked=[];
const load=()=>{try{return JSON.parse(localStorage.getItem('tickets'))||[]}catch{return[]}};
const save=t=>localStorage.setItem('tickets',JSON.stringify(t));
const n=new Date(),today=new Date(n-n.getTimezoneOffset()*60000).toISOString().slice(0,10);
$('date').value=$('date').min=today;
function btn(text,on,click){const b=document.createElement('button');b.type='button';b.textContent=text;b.className=on?'on':'';b.onclick=click;return b}
const past=t=>new Date(`${$('date').value}T${t}`)<new Date();
const total=()=>picked.reduce((s,id)=>s+('EF'.includes(id[0])?13:9)+($('snack').checked?7:0),0);
function movies(){
  const q=$('q').value.toLowerCase(),g=$('genre').value;
  $('movies').replaceChildren(...MOVIES.filter(m=>m[0].toLowerCase().includes(q)&&(g==='All genres'||m[1]===g)).map(m=>{
    const b=btn(`${m[0]} (${m[1]}, ${m[2]} min)`,m===movie,()=>{movie=m;picked=[];movies();seats()});
    b.style.background=m[3];return b;
  }));
  if(!$('movies').children.length)$('movies').textContent='No movies match. Try another search.';
}
function seats(){
  $('booking').hidden=!movie;
  if(!movie)return;
  if(past(time))time=TIMES.find(t=>!past(t))||time;
  $('name').textContent=movie[0];
  $('times').replaceChildren(...TIMES.map(t=>{const b=btn(t,t===time,()=>{time=t;picked=[];seats()});b.disabled=past(t);return b}));
  const taken=load().filter(x=>x.movie===movie[0]&&x.date===$('date').value&&x.time===time).flatMap(x=>x.seats);
  const all=[...'ABCDEF'].flatMap(r=>[1,2,3,4,5,6,7,8].map(i=>r+i));
  $('seats').replaceChildren(...all.map(id=>{
    const b=btn(id,picked.includes(id),()=>{picked=picked.includes(id)?picked.filter(x=>x!==id):[...picked,id];seats()});
    b.disabled=past(time)||taken.includes(id);b.setAttribute('aria-pressed',picked.includes(id));return b;
  }));
  $('total').textContent=`${picked.length} seats, €${total()}`;
}
function tickets(){
  $('list').replaceChildren(...load().map(t=>{
    const li=document.createElement('li');
    li.textContent=`${t.ref}: ${t.movie}, ${t.date} ${t.time}, seats ${t.seats.join(', ')}, €${t.total} `;
    li.append(btn('Cancel booking',false,()=>{save(load().filter(x=>x.ref!==t.ref));tickets();seats()}));
    return li;
  }));
  if(!$('list').children.length)$('list').textContent='No tickets yet. Pick a movie to book.';
}
$('genre').append(...['All genres',...new Set(MOVIES.map(m=>m[1]))].map(g=>new Option(g)));
$('q').oninput=$('genre').onchange=movies;
$('date').onchange=()=>{if(!$('date').value||$('date').value<today)$('date').value=today;picked=[];seats()};
$('snack').onchange=seats;
$('pay').onclick=()=>{
  if(!picked.length||!$('email').value||!$('email').checkValidity()){$('msg').textContent='Choose at least one seat and enter a valid email.';return}
  if(past(time)){$('msg').textContent='That show has started. Choose a later one.';seats();return}
  const ref='CS'+Date.now().toString(36).toUpperCase();
  save([{ref,movie:movie[0],date:$('date').value,time,seats:picked,total:total(),email:$('email').value},...load()]);
  picked=[];$('msg').textContent=`Booked. Your reference is ${ref}`;seats();tickets();
};
movies();tickets();
