const $=q=>document.querySelector(q), main=$('main')
const [tracks,chapters,symbols,routes]=await Promise.all(['tracks','chapters','symbols','routes'].map(f=>fetch(f+'.json').then(r=>r.json())))
let l=localStorage.getItem('kon-language')==='pt'?'pt':'en'
const tr=(a,b)=>l==='pt'?a:b
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=s=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+s+'</svg>'
const disc=icon('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><path d="M5 12q0-6 7-7m0 14q7-1 7-7"/>'),book=icon('<path d="M2 4q6-2 10 1 4-3 10-1v16q-5-2-10 0-5-2-10 0zM12 5v15"/>'),play=icon('<path fill="currentColor" d="M6 4v16l13-8Z"/>')
const labels=()=>({home:tr('Inicio','Home'),albums:tr('Discographia','Discography'),routes:tr('Percursos','Listening routes'),symbols:tr('Symbolos','Symbols'),archive:tr('Archivo','Archive')})
const escText=s=>'<div class="prose">'+esc(s)+'</div>'
const head=(s,m='')=>'<div class="between"><h2>'+esc(s)+'</h2><small>'+esc(m)+'</small></div>'
const link=(href,text,solid=false)=>'<a class="btn '+(solid?'solid':'')+'" href="'+esc(href)+'">'+text+'</a>'
const pdf=()=>link('Compendium.pdf',book+tr('Ler o PDF','Read PDF'))
const wrap=(body,cl='')=>'<div class="wrap page '+cl+'">'+body+'</div>'
const back=(where,name)=>'<a class="back" href="#'+where+'">/ '+esc(name)+'</a>'
const title=s=>'<h1>'+esc(s)+'</h1>'
const sub=s=>'<h2 class="subtitle">'+esc(s)+'</h2>'
const grid=s=>'<div class="grid">'+s+'</div>'
const card=(url,label,name,extra='')=>'<a class="card" href="#'+url+'"><span class="micro">'+esc(label)+'</span><h3>'+esc(name)+'</h3><p>'+esc(extra)+'</p></a>'
const names=['Past, Present and Future','Holy Prophecy']
const year=i=>i?tr('Previsto para 2027','Planned for 2027'):'2025'
const count=n=>n+tr(' faixas',' tracks')
function covers(){return '<div class="albums">'+names.map((n,i)=>'<a class="album" href="#album/'+i+'"><img alt="" src="assets/'+(i?28:0)+'.png"><div><span class="micro">'+year(i)+'</span><h3>'+n+'</h3><small>'+count(i?9:18)+'</small></div></a>').join('')+'</div>'}
function routeCards(){return grid(routes.map((r,i)=>card('route/'+i,count(r.tracks.length),r[l],r.tracks.map(n=>tracks[n-1].title.split(' – ').pop()).join(' · '))).join(''))}
function home(){return '<section class="hero"><div class="wrap"><div class="label">The Compendium</div><h1>Knights<br>of Nicko</h1><p>'+tr('Musica, fé, memoria e a condição humana.','Music, faith, memory and the human condition.')+'</p><div class="actions">'+link('#albums',disc+tr('Explorar albuns','Explore albums'),true)+pdf()+'</div></div></section><div class="wrap"><section class="block">'+head(labels().albums,'02 '+tr('albuns','albums')+' / '+count(tracks.length))+covers()+'</section><section class="block">'+head(tr('Percursos de audição','Listening routes'))+routeCards()+'</section></div>'}
const thumb=i=>tracks[i].thumbnail_in_pdf?'<img alt="" src="assets/'+(i+1)+'.png">':'<img class="placeholder" alt="" src="assets/knights-of-nicko.png">'
function row(t,num){let i=tracks.indexOf(t);return '<a class="row" href="#track/'+t.id+'"><span class="num">'+String(num??t.track).padStart(2,'0')+'</span>'+thumb(i)+'<b>'+esc(t.title)+'</b><small>'+esc(t.video_duration||'—')+'</small></a>'}
const albumTracks=i=>(i?[null]:[1,2]).map(d=>sub(d?tr('Disco ','Disc ')+['','I','II'][d]:tr('Ordem prevista','Planned sequence'))+tracks.filter(t=>t.disc===d).map(t=>(t.bonus&&t.track===9?sub(tr('Supplementos','Bonus tracks')):'')+row(t)).join('')).join('')
function track(t){
 const i=tracks.indexOf(t),a=+t.planned_album,u=t.individual_url||t.cue_url
 let times=t.section_times_pt?.map(([tm,s],j)=>'<div class="row"><small>'+tm+'</small>'+tr(s,['Intro','Drums and guitars','Verse 1 · I','Verse 1 · II','Transition','Chorus · I','Chorus · II','Instrumental','Verse 2 · I','Verse 2 · II','Land in sight','Chorus · I','Chorus · II','Ending'][j])+'</div>').join('')
 const lyrics=t['excerpt_'+l]
 return wrap(back('album/'+a,names[a])+'<div class="detail">'+thumb(i)+'<div><div class="micro">'+year(a)+' / '+t.id+'</div>'+title(t.title)+'<p>'+esc(t.youtube_title_without_artist&&t.youtube_title_without_artist!==t.title?t.youtube_title_without_artist:'')+'</p><small>'+[t.video_duration?'Video '+t.video_duration:'',t.guide_duration?tr('Guia ','Guide ')+t.guide_duration:''].filter(Boolean).join(' · ')+'</small><div class="actions">'+(u?'<button class="btn solid" data-play="'+i+'">'+play+tr('Ouvir','Listen')+'</button>'+link(u,'YouTube'):link(t.channel,tr('Canal no YouTube','YouTube channel')) )+'</div></div></div><article class="read">'+sub(tr('Notas de audição','Listening notes'))+escText(t['notes_'+l])+(lyrics?sub(t.lyrics_status.includes('draft')?tr('Excerto provisorio','Draft excerpt'):tr('Excerto','Excerpt'))+'<blockquote>'+esc(t.excerpt_en)+'</blockquote>'+(l==='pt'?'<small>Traducção litteraria</small><blockquote>'+esc(lyrics)+'</blockquote>':''):'')+(times?sub(tr('Chronologia','Timeline'))+times:'')+sub(tr('Ver tambem','Related tracks'))+t.related.map(id=>row(tracks.find(v=>v.id===id))).join('')+'</article>')
}
function archive(){return wrap(title(labels().archive)+'<div class="actions">'+pdf()+link('https://www.youtube.com/@knightsofnicko','YouTube')+'</div>'+sub(tr('Capitulos','Chapters'))+Object.entries(chapters).map(([k,v])=>'<details><summary>'+esc(v[l][0])+'</summary>'+escText(v[l][1])+'</details>').join('')+sub(tr('Leitura integral','Full edition'))+'<div class="actions">'+[ [39,'Songbook'],[41,'The Warriors Revenge'],[46,tr('Themas','Themes')],[51,tr('Catalogo','Catalogue')],[53,tr('Fontes','Sources')] ].map(([p,n])=>link('Compendium.pdf#page='+p,n)).join('')+'</div>','read')}
function show(){
 const [page,id]=location.hash.slice(1).split('/'),active=({track:'albums',album:'albums',route:'routes'})[page]||page||'home'
 document.documentElement.lang=tr('pt-PT','en')
 $('nav').classList.remove('open')
 $('nav').innerHTML=Object.entries(labels()).map(([k,n])=>'<a href="#'+k+'" class="'+(active===k?'on':'')+'">'+n+'</a>').join('')
 $('#lang').innerHTML=tr('<em>PT</em> / EN','PT / <em>EN</em>')
 $('#find').ariaLabel=tr('Pesquisar','Search')
 const t=tracks.find(t=>t.id===id),r=routes[+id]
 let html
 if(page==='albums')html=wrap(title(labels().albums)+covers()+albumTracks(0)+sub(names[1])+albumTracks(1))
 else if(page==='album'&&names[+id])html=wrap(back('albums',labels().albums)+title(names[id])+'<div class="micro">'+year(+id)+'</div>'+albumTracks(+id))
 else if(page==='track'&&t)html=track(t)
 else if(page==='routes')html=wrap(title(tr('Percursos de audição','Listening routes'))+routeCards())
 else if(page==='route'&&r)html=wrap(back('routes',labels().routes)+title(r[l])+r.tracks.map((n,i)=>row(tracks[n-1],i+1)).join(''))
 else if(page==='symbols')html=wrap(title(tr('Diccionario symbolico','Symbolic dictionary'))+grid(symbols.map(s=>card(s.song?'track/'+tracks[s.song-1].id:'archive',s.song?tracks[s.song-1].title:labels().archive,...s[l])).join('')))
 else if(page==='archive')html=archive()
 else html=home()
 main.innerHTML=html
 $('footer').innerHTML=`<div class="wrap credits">
 <a href="assets/knights-of-nicko.png" target="_blank" rel="noopener"><img loading="lazy" src="assets/knights-of-nicko.png" alt=""><div><small>${tr('Projecto musical','Music project')}</small><h3>Knights of Nicko</h3></div></a>
 <a href="assets/timbabo-records.png" target="_blank" rel="noopener"><img loading="lazy" src="assets/timbabo-records.png" alt=""><div><small>${tr('Gravadora','Record label')} · Est. 2005</small><h3>Timbabo Records</h3></div></a>
 </div><div class="wrap between"><a href="https://www.knightsofnicko.com">www.knightsofnicko.com</a><a href="https://www.youtube.com/@knightsofnicko">YouTube / @knightsofnicko</a><a href="Compendium.pdf" download>Compendium · PDF</a></div>`
 document.title=main.querySelector('h1').innerText.replaceAll('\n',' ')+' | The Knights of Nicko Compendium'
}
const dialog=$('#searchbox'),q=$('#query'),player=$('#player')
const flat=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
q.oninput=()=>{const v=flat(q.value.trim());$('#results').innerHTML=tracks.filter(t=>flat([t.title,t.album,t.notes_pt,t.notes_en,t.excerpt_pt,t.excerpt_en,t.youtube_title_without_artist].join(' ')).includes(v)).map(t=>row(t)).join('')||tr('Nenhuma faixa encontrada.','No tracks found.')}
$('#find').onclick=()=>{q.placeholder=tr('Pesquisar faixas, versos ou notas','Search tracks, verses or notes');q.value='';q.oninput();dialog.showModal();q.focus()}
$('#menu').onclick=()=>$('nav').classList.toggle('open')
$('#lang').onclick=()=>{l=tr('en','pt');localStorage.setItem('kon-language',l);show()}
document.onclick=e=>{
 const btn=e.target.closest('[data-play]')
 if(btn){const t=tracks[btn.dataset.play],id=t.individual_url?new URL(t.individual_url).searchParams.get('v'):t.album_video_id
 $('#video').innerHTML='<h3>'+esc(t.title)+'</h3><iframe title="YouTube" src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&start='+(t.individual_url?0:t.cue_seconds)+'" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>'+link(t.individual_url||t.cue_url,tr('Abrir no YouTube','Open on YouTube'));player.showModal()}
 if(e.target.closest('.close,dialog a')||e.target.matches('dialog')){dialog.close();player.close()}
 if(e.target.closest('nav a'))$('nav').classList.remove('open')
}
player.onclose=()=>$('#video').replaceChildren()
window.onhashchange=()=>{show();scrollTo(0,0)}
show()
