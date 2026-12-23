// Ruang pengajar: daftar pendaftar, data siswa, dan catatan perkembangan.
const STATUS=['Baru','Dihubungi','Diproses','Diterima','Ditolak'];

export function pendaftar({$,el,F,db,user,tgl,gagal}){
let pilih='Semua',data=[],kartu=new Map();
const simpan=(id,isi)=>F.updateDoc(F.doc(db,'pendaftar',id),{...isi,diubahOleh:user.email,diubahPada:F.serverTimestamp()});
const buat=d=>{
  const k={},judul=el('h2'),info=el('p',{className:'kecil'}),minat=el('p'),cat=el('p',{className:'kecil'}),kabar=el('p',{className:'info'});kabar.setAttribute('role','status');
  const wa=el('a',{className:'btn dark',target:'_blank',rel:'noopener',textContent:'Hubungi lewat WhatsApp'});
  const st=el('select');st.setAttribute('aria-label','Status');STATUS.forEach(s=>st.append(el('option',{textContent:s})));
  const ct=el('textarea',{className:'isian',rows:1,maxLength:2000,placeholder:'Catatan internal'});ct.setAttribute('aria-label','Catatan internal');
  const sv=el('button',{className:'btn dark',type:'button',textContent:'Simpan catatan',hidden:true});
  const hp=el('button',{className:'tipis',type:'button',textContent:'Hapus'}),bt=el('button',{className:'tipis',type:'button',textContent:'Batal',hidden:true});
  const coba=async(kerja,ok)=>{try{await kerja();kabar.textContent=ok;setTimeout(()=>kabar.textContent=kabar.textContent===ok?'':kabar.textContent,2500);return true}catch(e){console.error(e);kabar.textContent='Belum tersimpan. Coba lagi.';return false}};
  st.onchange=async()=>{if(!await coba(()=>simpan(d.id,{status:st.value,catatanInternal:k.d.catatanInternal??''}),'Status tersimpan'))st.value=k.d.status};
  ct.oninput=()=>sv.hidden=ct.value===(k.d.catatanInternal??'');
  sv.onclick=async()=>{sv.disabled=true;if(await coba(()=>simpan(d.id,{status:k.d.status,catatanInternal:ct.value}),'Catatan tersimpan'))sv.hidden=true;sv.disabled=false};
  hp.onclick=()=>{if(bt.hidden){bt.hidden=false;hp.textContent='Ya, hapus permanen'}else coba(()=>F.deleteDoc(F.doc(db,'pendaftar',d.id)),'')};
  bt.onclick=()=>{bt.hidden=true;hp.textContent='Hapus'};
  k.n=el('article',{className:'org'},el('div',{},judul,info,el('div',{className:'aksi'},wa)),el('div',{},minat,cat),el('div',{},st,kabar),el('div',{className:'catat'},ct,sv),el('div',{},hp,bt));
  k.isi=x=>{const lama=k.d?.catatanInternal??'';k.d=x;judul.textContent=x.ortu;info.textContent=`+${x.wa}, ${x.dibuat?.toDate?tgl.format(x.dibuat.toDate()):''}`;
    minat.textContent=`${x.jenjang}, ${x.program}`;cat.textContent=x.catatan;st.value=x.status;
    if(ct.value===lama)ct.value=x.catatanInternal??'';sv.hidden=ct.value===(x.catatanInternal??'');
    wa.href=`https://wa.me/${String(x.wa).replace(/[^0-9]/g,'')}?text=${encodeURIComponent(`Halo ${x.ortu}, kami dari Grow Edu. Terima kasih sudah mendaftar untuk jenjang ${x.jenjang}.`)}`};
  return k};
const gambar=()=>{
  const q=$('cari').value.trim().toLowerCase(),angka=q.replace(/[^0-9]/g,'').replace(/^0/,'');
  $('saring').replaceChildren(...['Semua',...STATUS].map(s=>{const b=el('button',{type:'button',textContent:`${s} ${s==='Semua'?data.length:data.filter(d=>d.status===s).length}`,onclick:()=>{pilih=s;gambar();$('saring').querySelector('[aria-pressed=true]').focus()}});b.setAttribute('aria-pressed',s===pilih);return b}));
  const lihat=data.filter(d=>(pilih==='Semua'||d.status===pilih)&&(!q||d.ortu.toLowerCase().includes(q)||(angka&&d.wa.includes(angka))));
  const ada=new Set(data.map(d=>d.id));for(const [id,k] of kartu)if(!ada.has(id)){k.n.remove();kartu.delete(id)}
  data.forEach(d=>{if(!kartu.has(d.id))kartu.set(d.id,buat(d));kartu.get(d.id).isi(d)});
  // Urutan diperbarui hanya kalau berubah, supaya catatan yang sedang diketik tidak hilang fokus
  const mau=lihat.map(d=>kartu.get(d.id).n),kini=[...$('daftar').children];
  if(mau.length!==kini.length||mau.some((n,i)=>n!==kini[i])){const f=document.activeElement;$('daftar').replaceChildren(...mau);if(f?.isConnected&&f!==document.activeElement)f.focus()}
  $('jumlah').textContent=data.length?`${lihat.length} dari ${data.length} pendaftar`:'';
  $('kosong').hidden=lihat.length>0;
  $('kosong').replaceChildren(el('h2',{textContent:data.length?'Tidak ada yang cocok':'Belum ada pendaftar'}),el('p',{textContent:data.length?'Ubah kata pencarian atau pilih status lain.':'Pendaftaran dari situs akan muncul di sini secara otomatis.'}))};
$('cari').oninput=gambar;
F.onSnapshot(F.query(F.collection(db,'pendaftar'),F.orderBy('dibuat','desc'),F.limit(500)),s=>{data=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));gambar()},gagal);
}

export function siswa({$,el,F,db,user,tgl,hapus,kabarkan,gagal}){
  let ortu=[],data=[];const kartu=new Map();
  // Daftar centang orang tua, diambil dari akun berperan Orang tua/Wali
  const isiWali=(kotak,dipilih)=>{const ada=new Set(ortu.map(o=>o.email)),semua=[...ortu,...dipilih.filter(e=>!ada.has(e)).map(e=>({email:e,nama:'Akun sudah dicabut'}))];
    kotak.replaceChildren(...semua.map(o=>{const c=el('input',{type:'checkbox',value:o.email,checked:dipilih.includes(o.email)});return el('label',{className:'setuju'},c,el('span',{textContent:`${o.nama}, ${o.email}`}))}));
    if(!semua.length)kotak.append(el('p',{className:'kecil',textContent:user.role==='superadmin'?'Belum ada akun orang tua. Tambahkan dulu di menu Akun.':'Belum ada akun orang tua. Minta Super Admin menambahkannya.'}))};
  const dicentang=k=>[...k.querySelectorAll(':checked')].map(c=>c.value);
  $('bukaSiswa').onclick=()=>{const b=$('formSiswa').hidden;$('formSiswa').hidden=!b;$('bukaSiswa').setAttribute('aria-expanded',b);$('bukaSiswa').textContent=b?'Tutup formulir':'Tambah siswa';if(b)$('sNama').focus()};
  $('formSiswa').onsubmit=async e=>{e.preventDefault();const nama=$('sNama').value.trim(),wali=dicentang($('sWali'));
    if(!nama){$('sKabar').textContent='Isi nama panggilan anak.';return $('sNama').focus()}
    if(wali.length>4){$('sKabar').textContent='Pilih paling banyak 4 orang tua atau wali.';return}
    if(await kabarkan($('sKabar'),()=>F.addDoc(F.collection(db,'siswa'),{nama,jenjang:$('sJenjang').value,program:$('sProgram').value,wali,dibuat:F.serverTimestamp()}),`${nama} sudah ditambahkan`)){$('sNama').value='';isiWali($('sWali'),[])}};
  const buat=id=>{
    const k={},judul=el('h2'),info=el('p',{className:'kecil'}),kabar=el('p',{className:'info'}),kabarW=el('p',{className:'info'}),ct=el('textarea',{className:'isian',rows:3,maxLength:2000}),daftar=el('div',{className:'jurnal'}),pilihW=el('div'),koleksi=F.collection(db,'siswa',id,'catatan');
    kabar.setAttribute('role','status');kabarW.setAttribute('role','status');ct.id='c-'+id;
    const kirim=el('button',{className:'btn dark',type:'button',textContent:'Kirim catatan'});
    kirim.onclick=async()=>{const isi=ct.value.trim();if(!isi){kabar.textContent='Tulis catatannya dulu.';return ct.focus()}kirim.disabled=true;
      if(await kabarkan(kabar,()=>F.addDoc(koleksi,{isi,oleh:user.nama,dibuat:F.serverTimestamp()}),'Catatan tersimpan'))ct.value='';kirim.disabled=false};
    const simpanW=el('button',{className:'btn line',type:'button',textContent:'Simpan orang tua'});
    simpanW.onclick=()=>{const w=dicentang(pilihW);if(w.length>4){kabarW.textContent='Pilih paling banyak 4 orang tua atau wali.';return}kabarkan(kabarW,()=>F.updateDoc(F.doc(db,'siswa',id),{wali:w}),'Orang tua tersimpan')};
    const buang=hapus('Hapus siswa','Ya, hapus siswa dan semua catatannya',()=>kabarkan(kabarW,async()=>{for(;;){const s=await F.getDocs(F.query(koleksi,F.limit(200)));if(!s.docs.length)break;const b=F.writeBatch(db);s.docs.forEach(x=>b.delete(x.ref));await b.commit()}await F.deleteDoc(F.doc(db,'siswa',id))},''));
    const un=el('input',{className:'isian',maxLength:40}),pil=o=>el('select',{className:'isian'},...o.map(x=>el('option',{textContent:x}))),uj=pil(['SD','SMP','SMA']),up=pil(['Pendampingan PR','Belajar kelompok','Persiapan ujian']);
    [[un,'Nama panggilan'],[uj,'Jenjang'],[up,'Program']].forEach(([n,t])=>n.setAttribute('aria-label',t));
    const simpanD=el('button',{className:'btn line',type:'button',textContent:'Simpan data'});simpanD.onclick=()=>{const nama=un.value.trim();if(!nama){kabarW.textContent='Isi nama panggilan anak.';return un.focus()}kabarkan(kabarW,()=>F.updateDoc(F.doc(db,'siswa',id),{nama,jenjang:uj.value,program:up.value}),'Data siswa tersimpan')};
    const det=el('details',{},el('summary',{textContent:'Buka catatan dan data'}),el('div',{className:'rinci'},el('div',{},el('label',{className:'t',htmlFor:'c-'+id,textContent:'Catatan perkembangan baru'}),ct,el('div',{className:'aksi'},kirim),kabar,daftar),el('div',{},el('p',{className:'t',textContent:'Data siswa'}),el('div',{className:'susun'},un,uj,up),el('div',{className:'aksi'},simpanD),el('p',{className:'t',textContent:'Orang tua atau wali yang bisa membaca'}),pilihW,el('div',{className:'aksi'},simpanW),kabarW,buang)));
    det.ontoggle=()=>{if(!det.open||k.henti)return;k.henti=F.onSnapshot(F.query(koleksi,F.orderBy('dibuat','desc'),F.limit(50)),s=>daftar.replaceChildren(...s.docs.map(x=>{const c=x.data({serverTimestamps:'estimate'});return el('article',{},el('p',{textContent:c.isi}),el('p',{className:'kecil',textContent:`${c.oleh}, ${c.dibuat?.toDate?tgl.format(c.dibuat.toDate()):''}`}),hapus('Hapus','Ya, hapus catatan',()=>kabarkan(kabar,()=>F.deleteDoc(x.ref),'')))})),e=>{console.error(e);kabar.textContent='Catatan belum bisa dimuat.'})};
    k.n=el('article',{className:'siswa'},judul,info,det);
    k.isi=d=>{const l=k.d;k.d=d;[[un,'nama'],[uj,'jenjang'],[up,'program']].forEach(([n,f])=>{if(!l||n.value===l[f])n.value=d[f]});judul.textContent=d.nama;info.textContent=`${d.jenjang}, ${d.program}. ${d.wali.length?d.wali.length+' orang tua terhubung':'Belum terhubung ke orang tua'}`;k.wali()};
    k.wali=()=>isiWali(pilihW,k.d.wali);return k};
  F.onSnapshot(F.query(F.collection(db,'akses'),F.where('role','==','ortu')),s=>{ortu=s.docs.map(d=>({email:d.id,...d.data()})).sort((a,b)=>a.nama.localeCompare(b.nama));isiWali($('sWali'),dicentang($('sWali')));kartu.forEach(k=>k.wali())},gagal);
  F.onSnapshot(F.collection(db,'siswa'),s=>{data=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.nama.localeCompare(b.nama));
    const ada=new Set(data.map(d=>d.id));for(const[id,k]of kartu)if(!ada.has(id)){k.henti?.();k.n.remove();kartu.delete(id)}
    data.forEach(d=>{const lama=kartu.get(d.id);if(!lama)kartu.set(d.id,buat(d.id));kartu.get(d.id).isi(d)});
    data.forEach((d,i)=>{const n=kartu.get(d.id).n;if($('listSiswa').children[i]!==n)$('listSiswa').insertBefore(n,$('listSiswa').children[i]??null)});
    $('kosongSiswa').hidden=data.length>0;$('kosongSiswa').replaceChildren(el('h2',{textContent:'Belum ada siswa'}),el('p',{textContent:'Tambahkan siswa, lalu hubungkan ke akun orang tuanya supaya catatan perkembangan bisa mereka baca.'}))},gagal);
}
