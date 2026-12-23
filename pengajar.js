import {SDK,config} from '/firebase.js';
const $=i=>document.getElementById(i);
const STATUS=['Baru','Dihubungi','Diproses','Diterima','Ditolak'];
const tampil=id=>['tunggu','pintu','dasbor'].forEach(x=>$(x).hidden=x!==id);
const el=(t,p={},...anak)=>{const n=Object.assign(document.createElement(t),p);n.append(...anak);return n};
const tgl=new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});

try{
const [{initializeApp},A,F]=await Promise.all(['app','auth','firestore'].map(m=>import(`${SDK}firebase-${m}.js`)));
const app=initializeApp(config),auth=A.getAuth(app),db=F.getFirestore(app);
auth.languageCode='id';
let henti,pilih='Semua',data=[],kartu=new Map();

/* ---- Masuk dan keluar ---- */
$('google').onclick=async()=>{$('galat').textContent='';const p=new A.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  try{await A.signInWithPopup(auth,p)}catch(e){
    $('galat').textContent={'auth/popup-closed-by-user':'','auth/cancelled-popup-request':'','auth/popup-blocked':'Jendela masuk diblokir browser. Izinkan pop-up untuk situs ini, lalu coba lagi.','auth/unauthorized-domain':'Domain situs ini belum diizinkan di Firebase (Authentication, Settings, Authorized domains).','auth/operation-not-allowed':'Login Google belum diaktifkan di Firebase.','auth/configuration-not-found':'Authentication belum diaktifkan di Firebase.'}[e.code]??'Belum berhasil masuk. Periksa koneksi lalu coba lagi.'}};
$('keluar').onclick=()=>A.signOut(auth);
A.onAuthStateChanged(auth,u=>{
  henti?.();henti=null;data=[];kartu.clear();$('daftar').replaceChildren();
  $('akun').textContent=u?.email??'';$('keluar').hidden=!u;
  if(!u){$('pesan').textContent='Masuk dengan akun Google yang sudah didaftarkan Grow Edu.';$('google').lastChild.data='Masuk dengan Google';return tampil('pintu')}
  tampil('tunggu');
  henti=F.onSnapshot(F.query(F.collection(db,'pendaftar'),F.orderBy('dibuat','desc'),F.limit(500)),s=>{
    data=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));tampil('dasbor');gambar()},
  e=>{console.error(e);tampil('pintu');
    if(e.code==='permission-denied'){$('pesan').textContent=`Akun ${u.email} belum terdaftar sebagai pengajar. Minta admin menambahkannya, atau pakai akun lain.`;$('google').lastChild.data='Pakai akun lain'}
    else $('galat').textContent='Data belum bisa dimuat. Periksa koneksi, lalu muat ulang halaman.'});
});

/* ---- Daftar pendaftar ---- */
const simpan=(id,isi)=>F.updateDoc(F.doc(db,'pendaftar',id),{...isi,diubahOleh:auth.currentUser.email,diubahPada:F.serverTimestamp()});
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
}catch(e){console.error(e);tampil('pintu');$('google').hidden=true;$('pesan').textContent='Halaman ini belum bisa dimuat. Periksa koneksi internet, lalu muat ulang.'}
