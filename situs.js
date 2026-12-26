{
/* Data bawaan. Isi yang disimpan Super Admin di menu Situs akan menggantikannya. */
let WA='6288741093704',CP={nama:'',wa:''};
let ALAMAT='';
let SKRIP=''; // alamat Apps Script pengganti dari menu Situs
const $=i=>document.getElementById(i);
const isi=(id,html)=>{const e=$(id);if(e)e.innerHTML=html()};
const stages=[
 ['Mengenal','Guru mencari tahu kebiasaan, minat, dan bagian yang sulit.','Guru mengobrol dengan anak dan melihat cara ia mengerjakan beberapa soal. Tujuannya memahami cara berpikirnya, bukan memberi nilai.','Ceritakan kebiasaan belajar anak di rumah.'],
 ['Merencanakan','Tujuan belajar disusun dari kebutuhan anak.','Guru memilih bagian yang perlu didahulukan dan membaginya menjadi langkah kecil yang bisa dicapai.','Sampaikan harapan Anda dan jadwal ujian sekolah.'],
 ['Mendampingi','Anak memahami konsep bersama guru.','Guru menjelaskan dengan contoh sehari-hari, lalu meminta anak menerangkan kembali dengan kata-katanya sendiri.','Minta anak menceritakan satu hal yang ia pelajari hari itu.'],
 ['Berlatih','Bantuan dikurangi sedikit demi sedikit.','Anak mencoba soal yang makin beragam. Guru memberi petunjuk seperlunya supaya anak terbiasa menemukan jawabannya sendiri.','Sediakan waktu tenang yang singkat tetapi rutin.'],
 ['Melihat kembali','Kemajuan dibahas, lalu langkah berikutnya dipilih.','Guru dan anak melihat apa yang sudah berubah dan apa yang masih perlu diulang. Hasilnya dibicarakan dengan orang tua.','Tanyakan perkembangan anak dan beri masukan kepada guru.']];
const progs=[
 ['Pendampingan PR','Untuk anak yang sering tertahan saat mengerjakan tugas sekolah.','Anak membawa tugas dari sekolah dan mengerjakannya sendiri. Guru membantu membaca soal, mengingat konsep, dan memeriksa langkahnya.','Tugas selesai karena anak paham caranya, serta kebiasaan mengerjakan tugas tepat waktu.','PR sering menumpuk atau berakhir dengan pertengkaran di rumah.'],
 ['Belajar kelompok','Untuk anak yang lebih semangat belajar bersama teman.','Anak membahas materi dalam kelompok, saling menjelaskan, dan menyelesaikan latihan bersama. Guru memastikan setiap anak ikut bicara.','Pemahaman materi, keberanian berpendapat, dan kemampuan bekerja sama.','Anak cepat bosan belajar sendirian atau malu bertanya di kelas.'],
 ['Persiapan ujian','Untuk anak yang akan menghadapi ulangan atau ujian sekolah.','Guru memetakan materi yang belum kuat, mengulang konsepnya, lalu melatih anak dengan soal dan pembagian waktu.','Rencana belajar yang jelas dan kesiapan menghadapi bentuk soal ujian.','Ujian sudah dekat dan anak bingung harus mulai dari mana.'],
 ['Privat','Untuk anak yang butuh perhatian penuh dari satu guru.','Satu guru mendampingi satu anak. Materi, urutan, dan kecepatannya mengikuti kebutuhan anak itu sendiri.','Bagian yang tertinggal bisa dikejar tanpa merasa dibandingkan dengan teman.','Anak sulit fokus dalam kelompok atau tertinggal di beberapa materi.'],
 ['Calistung','Untuk anak TK dan awal SD yang mulai belajar membaca, menulis, dan berhitung.','Anak mengenal huruf, bunyi, dan angka lewat permainan dan benda di sekitarnya, lalu berlatih membaca, menulis, dan berhitung sedikit demi sedikit.','Dasar membaca, menulis, dan berhitung, serta rasa senang belajar.','Anak belum lancar membaca, menulis, atau berhitung.']];
const vals=[['Nyaman lebih dulu','Anak yang tenang lebih mudah menerima pelajaran. Guru menjaga kelas bebas dari ejekan dan perbandingan.'],['Satu anak, satu perhatian','Cara menjelaskan disesuaikan dengan anaknya. Kalau satu cara belum berhasil, guru mencoba cara lain.'],['Usaha juga dihargai','Guru menunjukkan kemajuan kecil supaya anak tahu usahanya berarti.'],['Terbuka kepada orang tua','Perkembangan disampaikan apa adanya, termasuk bagian yang masih perlu dibantu.']];
const lf=(x,y,r,s=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C7-22 32-34 60-23C52 3 23 15 0 0Z" fill="#17686b"/><path d="M0 0C21-1 42-11 60-23C52 3 23 15 0 0Z" fill="#0b4b50"/></g>`;
const stem=h=>`<path d="M100 200C94 ${200-h*.4} 108 ${200-h*.6} 100 ${200-h}" stroke="#0b4b50" stroke-width="8" fill="none" stroke-linecap="round"/>`;
const petals=[0,60,120,180,240,300].map(a=>`<ellipse cx="100" cy="24" rx="12" ry="19" fill="#fff" transform="rotate(${a} 100 46)"/>`).join('');
const art=[
 `<ellipse cx="100" cy="196" rx="24" ry="17" fill="#ffb638"/><path d="M100 179C114 179 124 187 124 196S114 213 100 213C112 204 112 188 100 179Z" fill="#e89a18"/>`,
 stem(56)+lf(100,146,-8,.8)+lf(100,146,-140,.8),
 stem(100)+lf(101,160,0,.9)+lf(101,140,-150,.9)+lf(100,102,-20,.9)+lf(100,102,-125,.9),
 stem(130)+lf(101,166,5)+lf(101,146,-155)+lf(102,116,-10)+lf(101,104,-150,.9)+`<path d="M100 30C122 50 118 76 100 80C82 76 78 50 100 30Z" fill="#ffb638"/><path d="M100 30C122 50 118 76 100 80C108 64 108 46 100 30Z" fill="#e89a18"/>`,
 stem(142)+lf(101,170,8,1.1)+lf(101,150,-158,1.1)+lf(102,122,-8,1.1)+lf(101,108,-155)+petals+`<circle cx="100" cy="46" r="14" fill="#ffb638"/>`];
const plant=n=>`<svg viewBox="0 0 200 220" aria-hidden="true">${art[n]}<path d="M0 204Q50 192 100 200T200 200V220H0Z" fill="#02302d"/></svg>`;
isi('growHome',()=>stages.map((s,i)=>`<li>${plant(i)}<div><h3>${s[0]}</h3><p>${s[1]}</p></div></li>`).join(''));
isi('steps',()=>stages.map((s,i)=>`<li>${plant(i)}<div><h2>${s[0]}</h2><p>${s[2]}</p></div><aside><h3>Peran orang tua</h3><p>${s[3]}</p></aside></li>`).join(''));
document.querySelectorAll('[data-fig]').forEach(e=>{const k=e.dataset.fig;e.setAttribute('viewBox','0 0 240 240');e.setAttribute('aria-hidden','true');
 const tokoh=k==='duo'?'<use href="#rosalina" x="96" y="-6" width="140" height="214"/><use href="#vanisha" x="6" y="-6" width="140" height="214"/>':`<use href="#${k}" x="${k==='girl'?44:48}" y="-26" width="${k==='girl'?152:144}" height="232"/>`;
 e.innerHTML=`<use href="#flower" width="240" height="240" fill="${e.dataset.c}"/><g clip-path="url(#cut)">${tokoh}</g>`});
const deco=['<path d="M20 0A22 22 0 0 0 40 34A22 22 0 0 0 66 62A22 22 0 0 0 92 86A22 22 0 0 0 120 104V0Z" fill="#17686b"/>','<g stroke="#ff8468" stroke-width="15" stroke-linecap="round"><path d="M84 36V-20M84 36L132 10M84 36L128 70M84 36L88 92M84 36L48 78M84 36L26 46M84 36L44 4"/></g>','<g fill="none" stroke="#ffb638" stroke-width="13"><circle cx="100" cy="8" r="24"/><circle cx="100" cy="8" r="50"/><circle cx="100" cy="8" r="76"/></g>','<path d="M120 0V96C96 96 78 80 80 58C58 60 40 44 42 22C30 20 24 10 24 0Z" fill="#fff"/><circle cx="98" cy="26" r="17" fill="#ffb638"/>','<g transform="rotate(12 84 40)"><rect x="32" y="-8" width="42" height="42" rx="10" fill="#ff8468"/><rect x="80" y="-8" width="42" height="42" rx="10" fill="#17686b"/><rect x="80" y="40" width="42" height="42" rx="10" fill="#ffb638"/></g>'];
isi('cards',()=>[['Pendampingan<br>PR','Mengerjakan tugas sendiri, dengan guru di sampingnya.'],['Belajar<br>Kelompok','Berdiskusi dan berlatih bersama teman.'],['Persiapan<br>Ujian','Mengulang materi dan berlatih soal secara terarah.'],['Privat','Satu guru mendampingi satu anak.'],['Calistung','Membaca, menulis, dan berhitung untuk TK dan awal SD.']].map((c,i)=>`<a class="prog" href="/program" data-prog="${i}"><svg viewBox="0 0 120 120" aria-hidden="true">${deco[i]}</svg><h3>${c[0]}</h3><p>${c[1]}</p><span class="go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19L19 5M8 5H19V16"/></svg></span></a>`).join(''));
// Pengajar: nama, gelar, kepanjangan gelar, karakter, latar, warna teks, warna bunga
let tutors=[{nama:'Vanisha Amelia Riani',gelar:'S.Psi., M.Pd.',ket:'Sarjana Psikologi, Magister Pendidikan',tokoh:'vanisha'},{nama:'Rosalina Nur Rizqi',gelar:'S.Pd.',ket:'Sarjana Pendidikan',tokoh:'rosalina'}];
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const WARNA=[['#0b4b50','#fff','#c3e645'],['#ffb638','#332000','#fff1b8']];
const gambarPengajar=()=>isi('tutors',()=>tutors.map((t,i)=>{const w=WARNA[i%2],inisial=t.nama.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  const orang=['vanisha','rosalina'].includes(t.tokoh)?`<g clip-path="url(#cut)"><use href="#${t.tokoh}" x="42" y="-30" width="156" height="238"/></g>`:`<text x="120" y="146" text-anchor="middle" font-size="76" fill="#02302d" style="font-family:var(--display)">${esc(inisial)}</text>`;
  return `<article style="background:${w[0]};color:${w[1]}"><svg viewBox="0 0 240 240" aria-hidden="true"><use href="#flower" width="240" height="240" fill="${w[2]}"/>${orang}</svg><div><h3>${esc(t.nama)}${t.gelar?', '+esc(t.gelar):''}</h3><p>${esc(t.ket)}</p></div></article>`}).join(''));
gambarPengajar();
isi('vals',()=>vals.map(v=>`<div><h3>${v[0]}</h3><p>${v[1]}</p></div>`).join(''));
isi('pilih',()=>`<div role="tablist" aria-label="Keadaan anak" aria-orientation="vertical">${progs.map((p,i)=>`<button role="tab" id="tab${i}" aria-controls="isi${i}">${p[4]}<b>${p[0]}</b></button>`).join('')}</div>
<div class="panels">${progs.map((p,i)=>`<div class="panel" role="tabpanel" id="isi${i}" aria-labelledby="tab${i}"><div><h3>${p[0]}</h3><p>${p[1]}</p></div><dl><div><dt>Yang dilakukan di kelas</dt><dd>${p[2]}</dd></div><div><dt>Yang dituju</dt><dd>${p[3]}</dd></div></dl><button class="btn dark" data-ask="${p[0]}">Tanya program ini</button></div>`).join('')}</div>`);

const gambarKontak=()=>{const k=$('kontak');if(!k)return;k.replaceChildren();
  if(WA){const a=document.createElement('a');a.href='https://wa.me/'+WA;a.textContent='WhatsApp: +'+(WA.startsWith('62')?`62 ${WA.slice(2,5)}-${WA.slice(5,9)}-${WA.slice(9)}`:WA);k.append(a)}
  if(ALAMAT)k.append('Alamat: '+ALAMAT)};
gambarKontak();
/* Isi terbaru dari menu Situs. Salinan terakhir dipakai dulu supaya tampilan tidak berkedip. */
const pakai=d=>{if(/^[1-9][0-9]{8,14}$/.test(d?.wa))WA=d.wa;if(typeof d?.alamat==='string')ALAMAT=d.alamat;CP={nama:String(d?.cpNama??'').trim(),wa:/^[1-9][0-9]{8,14}$/.test(d?.cpWa)?d.cpWa:''};if(CP.nama)document.querySelectorAll('.cp').forEach(n=>n.textContent=CP.nama);if(/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(d?.skrip))SKRIP=d.skrip;else SKRIP='';if(Array.isArray(d?.pengajar)&&d.pengajar.length)tutors=d.pengajar.map(t=>({...t,nama:String(t.nama??'')}));gambarKontak();gambarPengajar()};
const buka=v=>v.mapValue?Object.fromEntries(Object.entries(v.mapValue.fields??{}).map(([k,x])=>[k,buka(x)])):v.arrayValue?(v.arrayValue.values??[]).map(buka):Object.values(v)[0];
try{const c=localStorage.getItem('situs');if(c)pakai(JSON.parse(c))}catch{}
fetch('https://firestore.googleapis.com/v1/projects/growedu-id/databases/(default)/documents/setelan/situs').then(r=>r.ok?r.json():null).then(j=>{if(!j?.fields)return;const d=buka({mapValue:{fields:j.fields}});pakai(d);try{localStorage.setItem('situs',JSON.stringify(d))}catch{}}).catch(()=>{});
// Tautan lama dengan tanda # diarahkan ke alamat baru
const lama={'#beranda':'/','#tentang':'/tentang','#program':'/program','#metode':'/metode'};
const rapikan=()=>{const h=location.hash;if(lama[h])location.replace(lama[h]);else if(h)history.replaceState(null,'',location.pathname)};
addEventListener('hashchange',rapikan);rapikan();

/* Penanda pilihan yang meluncur ke pilihan aktif */
const glide=(box,pick)=>{const g=document.createElement('span');g.className='glide';g.setAttribute('aria-hidden','true');box.prepend(g);
  const go=(snap,t=pick())=>{if(!t)return g.style.opacity=0;if(snap===true)g.style.transition='none';
    g.style.opacity='';g.style.width=t.offsetWidth+'px';g.style.height=t.offsetHeight+'px';g.style.transform=`translate(${t.offsetLeft}px,${t.offsetTop}px)`;
    if(snap===true){g.offsetWidth;g.style.transition=''}};
  new ResizeObserver(()=>go(true)).observe(box);go(true);return go};

/* Menu utama: lingkaran mengikuti tautan yang ditunjuk */
const nav=document.querySelector('.top nav'),navGo=glide(nav,()=>nav.querySelector('[aria-current]'));
nav.querySelectorAll('a').forEach(a=>{a.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&navGo(false,a));a.addEventListener('focus',()=>a.matches(':focus-visible')&&navGo(false,a));a.addEventListener('blur',()=>navGo())});
nav.addEventListener('pointerleave',()=>navGo());

/* Pemilih program */
const tabs=[...document.querySelectorAll('[role=tab]')];
if(tabs.length){let now=0;try{now=+sessionStorage.getItem('program')||0;sessionStorage.removeItem('program')}catch{}
  const tabGo=glide(tabs[0].parentNode,()=>tabs[now]);
  const pickTab=(n,focus)=>{now=(n+tabs.length)%tabs.length;tabs.forEach((t,i)=>{t.setAttribute('aria-selected',i===now);t.tabIndex=i===now?0:-1;$('isi'+i).inert=i!==now});tabGo();if(focus)tabs[now].focus()};
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>pickTab(i));t.addEventListener('keydown',e=>{const d={ArrowDown:now+1,ArrowRight:now+1,ArrowUp:now-1,ArrowLeft:now-1,Home:0,End:tabs.length-1}[e.key];if(d!==undefined){e.preventDefault();pickTab(d,true)}})});
  pickTab(now);tabGo(true)}

/* Penyusun pesan WhatsApp */
const form=$('askForm'),val=n=>form.elements[n].value;
let show=()=>{};
if(form){
const glides=[...form.querySelectorAll('.seg,.kartu')].map(b=>glide(b,()=>b.querySelector(':checked').parentNode));
const text=()=>{const m=$('more').value.trim();return `Halo Grow Edu, anak saya sekarang di jenjang ${val('level')}. Saya ingin tahu tentang ${val('prog')}.${m?' '+m:''}`};
show=()=>{$('msg').textContent=text();$('hit').textContent=$('more').value.length+' dari 300';$('stat').textContent='';glides.forEach(g=>g())};
form.addEventListener('input',show);show();
form.addEventListener('submit',e=>{e.preventDefault();
  if(!WA){$('stat').textContent='Nomor WhatsApp belum diisi. Salin pesannya untuk sementara.';return}
  const a=document.createElement('a');a.href=`https://wa.me/${WA}?text=${encodeURIComponent(text())}`;a.target='_blank';a.rel='noopener';a.click()});
let okT;$('copy').addEventListener('click',async()=>{const b=$('copy');try{await navigator.clipboard.writeText(text());b.classList.add('ok');$('salin').textContent='Pesan tersalin';clearTimeout(okT);okT=setTimeout(()=>{b.classList.remove('ok');$('salin').textContent=''},1800)}catch{$('stat').textContent='Pesan tidak bisa disalin otomatis. Pilih teks di atas, lalu salin.'}});
}

/* Formulir pendaftaran online */
const reg=$('daftarForm');
if(reg){
  const R=n=>reg.elements[n],gl=[...reg.querySelectorAll('.seg,.kartu')].map(b=>glide(b,()=>b.querySelector(':checked').parentNode));
  // 0812..., 812..., +62 812... menjadi 62812...; nomor negara lain dibiarkan
  const rapikanWA=v=>{const n=v.replace(/[^0-9]/g,'').replace(/^00/,'');return n.startsWith('0')?'62'+n.slice(1):n.startsWith('8')&&!v.trim().startsWith('+')?'62'+n:n};
  const salah=(n,t)=>{$('e-'+n).textContent=t;R(n).setAttribute('aria-invalid',t?'true':'false');return !t};
  // Program Privat: minta hari dan jam, lalu arahkan ke contact person
  const privat=()=>R('prog').value==='Privat',hariP=()=>[...reg.querySelectorAll('[name=hari]:checked')].map(n=>n.value);
  const cek={
    ortu:()=>salah('ortu',R('ortu').value.trim().length>=2?'':'Isi nama orang tua atau wali.'),
    wa:()=>salah('wa',/^[1-9][0-9]{8,14}$/.test(rapikanWA(R('wa').value))?'':'Isi nomor WhatsApp aktif, misalnya 0812 3456 7890.'),
    hari:()=>{const t=privat()&&!hariP().length?'Pilih minimal satu hari.':'';$('e-hari').textContent=t;return !t},
    jam:()=>salah('jam',privat()&&!R('jam').value?'Isi jam mulai yang diinginkan.':''),
    setuju:()=>salah('setuju',R('setuju').checked?'':'Centang persetujuan supaya kami boleh menghubungi Anda.')};
  reg.addEventListener('input',e=>{gl.forEach(g=>g());$('privat').hidden=!privat();const n=e.target.name;if(n==='hari')return $('e-hari').textContent&&cek.hari();if(cek[n]&&R(n).getAttribute('aria-invalid')==='true')cek[n]();$('hit').textContent=R('catatan').value.length+' dari 500'});
  $('privat').hidden=!privat();addEventListener('pageshow',()=>$('privat').hidden=!privat());
  reg.addEventListener('submit',async e=>{e.preventDefault();
    const gagal=Object.keys(cek).filter(n=>!cek[n]());if(gagal.length)return (gagal[0]==='hari'?reg.querySelector('[name=hari]'):R(gagal[0])).focus();
    if(R('situsweb').value)return;
    const b=$('kirim');b.disabled=true;b.textContent='Mengirim';$('stat').textContent='';
    try{
      const {SDK,config,SKRIP:bawaan}=await import('/firebase.js?v=25');
      const [{initializeApp},F]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-firestore-lite.js')]);
      reg.db||=F.getFirestore(initializeApp(config));
      const kirim=F.addDoc(F.collection(reg.db,'pendaftar'),{ortu:R('ortu').value.trim(),wa:rapikanWA(R('wa').value),jenjang:R('level').value,program:R('prog').value,catatan:R('catatan').value.trim(),...(privat()?{hari:hariP().join(', '),jam:R('jam').value}:{}),setuju:true,status:'Baru',dibuat:F.serverTimestamp()});
      await Promise.race([kirim,new Promise((_,x)=>setTimeout(()=>x(new Error('lama')),20000))]);
      // Beri tahu lewat email. Kalau gagal, datanya tetap aman di daftar Pendaftar.
      fetch(SKRIP||bawaan,{method:'POST',keepalive:true,body:JSON.stringify({aksi:'daftar',ortu:R('ortu').value.trim(),wa:rapikanWA(R('wa').value),jenjang:R('level').value,program:R('prog').value,catatan:[privat()?`Ingin privat ${hariP().join(', ')} jam ${R('jam').value}.`:'',R('catatan').value.trim()].filter(Boolean).join(' ').slice(0,500)})}).catch(console.error);
      $('halo').textContent=R('ortu').value.trim();
      $('lanjut').href=`https://wa.me/${WA}?text=${encodeURIComponent(`Halo Grow Edu, saya ${R('ortu').value.trim()}. Saya baru mengisi formulir pendaftaran untuk jenjang ${R('level').value}, ${R('prog').value}.`)}`;
      if(privat()){const cp=CP.nama||'contact person kami';$('sukses').querySelector('h2').textContent='Pendaftaran terkirim, sekarang atur jadwalnya';
        $('pesanS').textContent=`Terima kasih, ${R('ortu').value.trim()}. Anda sedang diarahkan ke WhatsApp ${cp} untuk membuat janji jadwal privat. Kalau tidak terbuka sendiri, tekan tombol di bawah.`;
        $('lanjut').textContent='Buat janji lewat WhatsApp';$('lanjut').href=`https://wa.me/${CP.wa||WA}?text=${encodeURIComponent(`Halo${CP.nama?' '+CP.nama:' Grow Edu'}, saya ${R('ortu').value.trim()}. Saya baru mendaftar program Privat untuk jenjang ${R('level').value}. Saya ingin membuat janji untuk mengatur jadwalnya. Pilihan saya hari ${hariP().join(', ')}, mulai jam ${R('jam').value}. Kapan kita bisa membicarakannya?`)}`;
        setTimeout(()=>location.assign($('lanjut').href),3000)}
      reg.hidden=true;$('sukses').hidden=false;$('sukses').focus();
    }catch(x){console.error(x);b.disabled=false;b.textContent='Kirim pendaftaran';
      $('stat').textContent='Pendaftaran belum terkirim. Periksa koneksi internet lalu coba lagi, atau hubungi kami lewat WhatsApp.'}
  });
}

document.addEventListener('click',e=>{
  const q=e.target.closest('[data-ask]'),s=e.target.closest('a[href="#tanya"]'),c=e.target.closest('[data-prog]');
  if(c)try{sessionStorage.setItem('program',c.dataset.prog)}catch{}
  if(q&&form){[...form.elements.prog].find(r=>r.value===q.dataset.ask).checked=true;show();$('tanya').scrollIntoView()}
  if(s&&form){e.preventDefault();$('tanya').scrollIntoView();form.querySelector('[name=level]:checked').focus({preventScroll:true})}
});

/* ---- Tanaman yang tumbuh mengikuti scroll ---- */
const leafAt='<path d="M0 0C12-40 60-62 112-42C96 6 42 28 0 0Z" fill="#17686b"/><path d="M0 0C40-2 78-20 112-42C96 6 42 28 0 0Z" fill="#0b4b50"/>';
const LEAVES=[[.2,8,.75],[.27,-172,.75],[.42,-8,.95],[.5,-166,.95],[.66,2,.9],[.74,-170,.85],[.86,-14,.6],[.9,-160,.55]];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=(p,a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)};
const scenes=[...document.querySelectorAll('[data-scrolly]')].map(el=>{
  const home=el.dataset.scrolly==='home';
  el.innerHTML=`<div class="stage"><div class="say">${home?'<h2>Kemampuan anak tumbuh setahap demi setahap</h2>':''}<div class="says">${stages.map(s=>`<div><h3>${s[0]}</h3><p>${home?s[1]:s[2]}</p>${home?'':`<aside><b>Peran orang tua</b><p>${s[3]}</p></aside>`}</div>`).join('')}</div>${home?'<div><a class="btn dark" href="/metode">Pelajari metode belajar</a></div>':''}</div>
  <div class="scene"><svg viewBox="0 0 400 560" aria-hidden="true">
    <circle class="sun" r="46" fill="#ffb638"/>
    <g class="stake"><rect x="246" y="150" width="14" height="330" rx="5" fill="#e89a18"/><path d="M204 262Q232 246 254 262M204 342Q232 326 254 342" stroke="#ff8468" stroke-width="6" fill="none" stroke-linecap="round"/></g>
    <path class="stem" d="M200 470C182 380 224 310 202 232C188 180 210 140 200 104" pathLength="1" stroke="#0b4b50" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="1 2"/>
    ${LEAVES.map(()=>`<g class="leaf">${leafAt}</g>`).join('')}
    <g class="tip"><g class="pair"><g transform="rotate(-12) scale(.62)">${leafAt}</g><g transform="rotate(-128) scale(.62)">${leafAt}</g></g>
      <g class="petals">${[0,45,90,135,180,225,270,315].map(a=>`<ellipse cy="-44" rx="19" ry="32" fill="#fff" transform="rotate(${a})"/>`).join('')}<circle r="25" fill="#ffb638"/><circle cx="6" cy="6" r="15" fill="#e89a18"/></g>
      <g class="bud"><path d="M0 12C-32-6-28-46 0-70C28-46 32-6 0 12Z" fill="#ff8468"/><path d="M0 12C32-6 28-46 0-70C12-42 12-14 0 12Z" fill="#df6549"/></g></g>
    </svg><svg class="under" viewBox="0 0 400 560" aria-hidden="true" style="z-index:2">
    <path class="hill" d="M96 442Q200 416 304 442V640H96Z" fill="#02302d"/>
    <g class="roots" fill="none" stroke="#c3e645" stroke-width="5" stroke-linecap="round">${['M200 484C196 510 206 524 200 552','M198 488C180 500 160 500 140 520','M202 488C222 500 238 498 262 522','M196 492C182 516 176 524 166 546','M204 492C218 514 224 526 236 544'].map(d=>`<path d="${d}" pathLength="1" stroke-dasharray="1 2"/>`).join('')}</g>
    <g class="seed"><ellipse rx="26" ry="19" fill="#ffb638"/><path d="M0-19C16-19 26-10 26 0S16 19 0 19C13 9 13-9 0-19Z" fill="#e89a18"/></g>
  </svg></div>
  <div class="dots">${stages.map((s,i)=>`<button type="button" data-step="${i}" aria-label="Tahap ${i+1}: ${s[0]}">${s[0]}</button>`).join('')}<i></i></div></div>`;
  const q=c=>el.querySelector(c),all=c=>[...el.querySelectorAll(c)];
  const stem=q('.stem'),L=stem.getTotalLength(),at=t=>stem.getPointAtLength(t*L);
  const o={el,stage:q('.stage'),cur:-1,to:0,now:-1,says:all('.says>div'),dots:all('.dots button')};
  const lv=all('.leaf').map((n,i)=>({n,t:LEAVES[i][0],r:LEAVES[i][1],s:LEAVES[i][2],p:at(LEAVES[i][0])}));
  const g={sun:q('.sun'),stake:q('.stake'),tip:q('.tip'),pair:q('.pair'),bud:q('.bud'),petals:q('.petals'),seed:q('.seed'),roots:all('.roots path')};
  const sc=(n,k,x='')=>{n.setAttribute('transform',`${x} scale(${Math.max(k,.001)})`);n.style.visibility=k>.004?'':'hidden'};
  o.draw=p=>{
    o.stage.style.setProperty('--p',p.toFixed(3));
    const fall=ease(p,.05,.6),grow=.3*ease(p,.95,1.65)+.32*ease(p,2,2.7)+.23*ease(p,3,3.7)+.15*ease(p,4,4.5);
    g.seed.setAttribute('transform',`translate(200 ${250+232*fall}) rotate(${-200*(1-fall)})`);
    g.roots.forEach((n,i)=>{const k=ease(p,.6+i*.1,1.5+i*.35);n.style.strokeDashoffset=1-k;n.style.visibility=k>.01?'':'hidden'});
    stem.style.strokeDashoffset=1-grow;stem.style.visibility=grow>.01?'':'hidden';
    lv.forEach(l=>sc(l.n,l.s*ease(grow,l.t+.02,l.t+.16),`translate(${l.p.x} ${l.p.y}) rotate(${l.r})`));
    const e=at(grow);g.tip.setAttribute('transform',`translate(${e.x} ${e.y})`);
    const bud=ease(p,3.1,3.75),open=ease(p,4.1,4.75);
    sc(g.pair,ease(grow,.1,.25)*(1-bud*.35));sc(g.bud,bud*(1-ease(p,4.05,4.4)));sc(g.petals,open*1.15,`rotate(${-90*(1-open)})`);
    // Ajir penyangga: masuk saat Mendampingi, dilepas saat Berlatih
    const st=ease(p,2,2.45)-ease(p,3.1,3.8);g.stake.setAttribute('transform',`translate(0 ${340*(1-st)})`);g.stake.style.visibility=st>.01?'':'hidden';
    const a=Math.PI*(.12+.66*p/5);g.sun.setAttribute('cx',210-250*Math.cos(a)*-1);g.sun.setAttribute('cy',330-255*Math.sin(a));
    const n=clamp(Math.floor(p),0,4);
    if(n!==o.now){o.now=n;o.says.forEach((d,i)=>d.className=i===n?'on':i<n?'past':'');o.dots.forEach((d,i)=>{d.className=i===n?'on':'';i===n?d.setAttribute('aria-current','step'):d.removeAttribute('aria-current')})}
  };
  o.span=()=>o.el.offsetHeight-o.stage.offsetHeight;
  el.addEventListener('click',ev=>{const b=ev.target.closest('[data-step]');if(b)scrollTo({top:scrollY+el.getBoundingClientRect().top-topbar.offsetHeight+o.span()*(+b.dataset.step+.85)/5})});
  return o});
const topbar=document.querySelector('.top');
let raf=0;
const tick=()=>{raf=0;let more=false;
  for(const o of scenes){if(!o.el.offsetHeight)continue;
    o.to=clamp((topbar.offsetHeight-o.el.getBoundingClientRect().top)/o.span())*5;
    const d=o.to-o.cur;if(o.cur<0||Math.abs(d)<.002)o.cur=o.to;else{o.cur+=d*.16;more=true}
    if(o.cur!==o.last)o.draw(o.last=o.cur)}
  if(more)raf=requestAnimationFrame(tick)};
const wake=()=>{raf||=requestAnimationFrame(tick)};
const fit=()=>{document.documentElement.style.setProperty('--hh',topbar.offsetHeight+'px');wake()};
addEventListener('scroll',wake,{passive:true});addEventListener('resize',fit);document.fonts?.ready.then(fit);fit();
}
