import {SDK,config} from '/firebase.js';
const $=i=>document.getElementById(i);
const STATUS=['Baru','Dihubungi','Diproses','Diterima','Ditolak'];
const tampil=id=>['tunggu','pintu','tolak','dasbor'].forEach(x=>$(x).hidden=x!==id);
const el=(t,p={},...anak)=>{const n=Object.assign(document.createElement(t),p);n.append(...anak);return n};
const tgl=new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});

try{
const [{initializeApp},A,F]=await Promise.all(['app','auth','firestore'].map(m=>import(`${SDK}firebase-${m}.js`)));
const app=initializeApp(config),auth=A.getAuth(app),db=F.getFirestore(app);
auth.languageCode='id';
let henti,pilih='Semua',data=[],kartu=new Map();

/* ---- Masuk dan keluar ---- */
// Akun dibuat admin di Firebase Authentication. Yang boleh melihat data hanya
// akun yang UID-nya tercatat di koleksi "pengajar" (dijaga aturan Firestore).
const PESAN={'auth/invalid-credential':'Email atau kata sandi salah.','auth/wrong-password':'Email atau kata sandi salah.','auth/user-not-found':'Email atau kata sandi salah.','auth/invalid-email':'Tulis alamat email dengan benar.','auth/user-disabled':'Akun ini dinonaktifkan. Hubungi admin Grow Edu.','auth/too-many-requests':'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.','auth/operation-not-allowed':'Login email belum diaktifkan di Firebase.','auth/configuration-not-found':'Authentication belum diaktifkan di Firebase.'};
const pesan=e=>PESAN[e.code]??'Belum berhasil. Periksa koneksi internet, lalu coba lagi.';
const sah=()=>$('email').value.trim()&&$('email').checkValidity();
$('masuk').onsubmit=async e=>{e.preventDefault();$('galat').textContent=$('kabar').textContent='';
  if(!sah()){$('galat').textContent='Tulis alamat email dengan benar.';return $('email').focus()}
  if(!$('sandi').value){$('galat').textContent='Isi kata sandi.';return $('sandi').focus()}
  $('tombol').disabled=true;$('tombol').textContent='Memeriksa';
  try{await A.signInWithEmailAndPassword(auth,$('email').value.trim(),$('sandi').value);$('sandi').value=''}
  catch(x){console.error(x.code);$('galat').textContent=pesan(x);$('sandi').select()}
  $('tombol').disabled=false;$('tombol').textContent='Masuk'};
$('lihat').onclick=()=>{const buka=$('sandi').type==='password';$('sandi').type=buka?'text':'password';$('lihat').textContent=buka?'Tutup':'Lihat';$('lihat').setAttribute('aria-pressed',buka)};
$('lupa').onclick=async()=>{$('galat').textContent=$('kabar').textContent='';
  if(!sah()){$('galat').textContent='Isi email Anda dulu, lalu tekan Lupa kata sandi.';return $('email').focus()}
  $('lupa').disabled=true;
  try{await A.sendPasswordResetEmail(auth,$('email').value.trim());$('kabar').textContent='Kalau email itu terdaftar, tautan untuk membuat kata sandi baru sudah dikirim. Cek juga folder spam.'}
  catch(x){if(x.code==='auth/user-not-found')$('kabar').textContent='Kalau email itu terdaftar, tautan untuk membuat kata sandi baru sudah dikirim. Cek juga folder spam.';else $('galat').textContent=pesan(x)}
  $('lupa').disabled=false};
$('keluar').onclick=()=>A.signOut(auth);
$('ulang').onclick=()=>buka(auth.currentUser);
const gagalMuat=e=>{console.error(e);tampil('pintu');$('galat').textContent=e.code==='permission-denied'?'Aturan Firestore belum mengizinkan akun ini. Periksa tab Rules di Firebase.':'Data belum bisa dimuat. Periksa koneksi, lalu muat ulang halaman.'};
const buka=async u=>{
  henti?.();henti=null;data=[];kartu.clear();$('daftar').replaceChildren();
  $('akun').textContent=u?.email??'';$('keluar').hidden=!u;
  if(!u)return tampil('pintu');
  tampil('tunggu');
  let profil;try{profil=await F.getDoc(F.doc(db,'pengajar',u.uid))}catch(e){return gagalMuat(e)}
  if(auth.currentUser?.uid!==u.uid)return;
  if(!profil?.exists()){$('siapa').textContent=u.email;$('uid').textContent=u.uid;return tampil('tolak')}
  $('akun').textContent=profil.data().nama||u.email;
  henti=F.onSnapshot(F.query(F.collection(db,'pendaftar'),F.orderBy('dibuat','desc'),F.limit(500)),s=>{
    data=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));tampil('dasbor');gambar()},
  gagalMuat);
};
A.onAuthStateChanged(auth,buka);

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
}catch(e){console.error(e);tampil('pintu');$('masuk').hidden=true;$('pintu').querySelector('p').textContent='Halaman ini belum bisa dimuat. Periksa koneksi internet, lalu muat ulang.'}
