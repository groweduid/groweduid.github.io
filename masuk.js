// Halaman masuk dan pembagian ruang menurut peran.
// Peran disimpan di Firestore, koleksi "akses", dengan ID dokumen = alamat email.
// Kode ini hanya mengatur tampilan. Yang menjaga data adalah aturan Firestore.
import {SDK,config} from '/firebase.js?v=25';
const $=i=>document.getElementById(i);
const el=(t,p={},...anak)=>{const n=Object.assign(document.createElement(t),p);n.append(...anak);return n};
const tampil=id=>['tunggu','pintu','tolak','ruang'].forEach(x=>$(x).hidden=x!==id);
const tgl=new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const PERAN={superadmin:'Super Admin',admin:'Admin',pengajar:'Pengajar',ortu:'Orang tua/Wali'};
/* Tombol hapus dua langkah */
const hapus=(label,yakin,kerja)=>{const a=el('button',{className:'tipis',type:'button',textContent:label}),b=el('button',{className:'tipis',type:'button',textContent:'Batal',hidden:true});
  a.onclick=()=>{if(b.hidden){b.hidden=false;a.textContent=yakin}else kerja()};b.onclick=()=>{b.hidden=true;a.textContent=label;a.focus()};return el('div',{},a,b)};
/* Pesan singkat di tempat */
const kabarkan=async(n,kerja,ok)=>{try{await kerja();n.textContent=ok;setTimeout(()=>{if(n.textContent===ok)n.textContent=''},3000);return true}
  catch(e){console.error(e);n.textContent=e.code==='permission-denied'?'Akun Anda tidak punya izin untuk ini.':'Belum tersimpan. Periksa koneksi, lalu coba lagi.';return false}};

try{
const [{initializeApp},A,F]=await Promise.all(['app','auth','firestore'].map(m=>import(`${SDK}firebase-${m}.js`)));
const app=initializeApp(config),auth=A.getAuth(app),db=F.getFirestore(app);
auth.languageCode='id';
const PESAN={'auth/invalid-credential':'Email atau kata sandi salah.','auth/invalid-email':'Tulis alamat email dengan benar.','auth/user-disabled':'Akun ini dinonaktifkan. Hubungi admin Grow Edu.','auth/too-many-requests':'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.','auth/popup-closed-by-user':'','auth/cancelled-popup-request':'','auth/popup-blocked':'Jendela Google diblokir browser. Izinkan pop-up untuk situs ini, lalu coba lagi.','auth/unauthorized-domain':'Domain situs ini belum diizinkan di Firebase (Authentication, Settings, Authorized domains).','auth/operation-not-allowed':'Cara masuk ini belum diaktifkan di Firebase (Authentication, Sign-in method).','auth/admin-restricted-operation':'Pembuatan akun sedang dimatikan di Firebase (Authentication, Settings, User actions).','auth/configuration-not-found':'Authentication belum diaktifkan di Firebase.'};
PESAN['auth/wrong-password']=PESAN['auth/user-not-found']=PESAN['auth/invalid-credential'];
const pesan=e=>PESAN[e.code]??'Belum berhasil. Periksa koneksi internet, lalu coba lagi.';
const bersih=()=>{$('galat').textContent=$('kabar').textContent=''};
const sah=()=>$('email').value.trim()&&$('email').checkValidity();

/* ---- Pintu masuk ---- */
$('google').onclick=async()=>{bersih();const p=new A.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});try{await A.signInWithPopup(auth,p)}catch(e){console.error(e.code);$('galat').textContent=pesan(e)}};
$('masuk').onsubmit=async e=>{e.preventDefault();bersih();
  if(!sah()){$('galat').textContent='Tulis alamat email dengan benar.';return $('email').focus()}
  if(!$('sandi').value){$('galat').textContent='Isi kata sandi.';return $('sandi').focus()}
  $('tombol').disabled=true;$('tombol').textContent='Memeriksa';
  try{await A.signInWithEmailAndPassword(auth,$('email').value.trim(),$('sandi').value);$('sandi').value=''}
  catch(x){console.error(x.code);$('galat').textContent=pesan(x)}
  $('tombol').disabled=false;$('tombol').textContent='Masuk'};
$('lihat').onclick=()=>{const b=$('sandi').type==='password';$('sandi').type=b?'text':'password';$('lihat').textContent=b?'Tutup':'Lihat';$('lihat').setAttribute('aria-pressed',b)};
$('lupa').onclick=async()=>{bersih();if(!sah()){$('galat').textContent='Isi email Anda dulu, lalu tekan Lupa kata sandi.';return $('email').focus()}
  const ok='Kalau email itu terdaftar, tautan untuk membuat kata sandi baru sudah dikirim. Cek juga folder spam.';
  $('lupa').disabled=true;try{await A.sendPasswordResetEmail(auth,$('email').value.trim());$('kabar').textContent=ok}catch(x){if(x.code==='auth/user-not-found')$('kabar').textContent=ok;else $('galat').textContent=pesan(x)}$('lupa').disabled=false};
const keluar=async()=>{await A.signOut(auth);location.reload()}; // muat ulang supaya data hilang dari layar dan memori
$('keluar').onclick=$('lain').onclick=keluar;
$('ulang').onclick=()=>buka(auth.currentUser);

/* ---- Ruang menurut peran ---- */
const gagal=e=>{console.error(e);tampil('pintu');$('galat').textContent=e.code==='permission-denied'?'Aturan Firestore belum sesuai. Pasang aturan versi terbaru di Firebase.':'Data belum bisa dimuat. Periksa koneksi, lalu muat ulang halaman.'};
let terbuka='';
async function buka(u){
  $('akun').textContent=u?.email??'';$('keluar').hidden=!u;
  if(!u)return tampil('pintu');
  document.querySelectorAll('.surel').forEach(n=>n.textContent=u.email);
  if(terbuka===u.uid)return;
  tampil('tunggu');
  const email=u.email.toLowerCase();
  let d;try{d=await F.getDoc(F.doc(db,'akses',email))}catch(e){
    // Akun kata sandi yang tidak dibuat Super Admin ditolak oleh aturan Firestore
    return e.code==='permission-denied'&&!u.emailVerified?tampil('tolak'):gagal(e)}
  if(auth.currentUser?.uid!==u.uid)return;
  const role=d.exists()?d.data().role:'';
  if(!PERAN[role])return tampil('tolak');
  terbuka=u.uid;
  const user={email,role,nama:d.data().nama||u.displayName||email};
  $('akun').textContent=`${user.nama}, ${PERAN[role]}`;
  const ctx={A,initializeApp,config,$,el,F,db,user,tgl,PERAN,hapus,kabarkan,gagal,token:()=>auth.currentUser.getIdToken(),wa:'6288741093704'};
  try{
    try{const s=await F.getDoc(F.doc(db,'setelan','situs'));if(s.exists()&&s.data().wa)ctx.wa=s.data().wa}catch(e){console.error(e)}
    const staf=[['siswa','Siswa'],['presensi','Presensi'],['pr','PR'],['materi','Materi'],['jadwal','Jadwal materi'],['mengajar','Jadwal mengajar'],['soal','Bank soal'],['pendaftar','Pendaftar']];
    const ruang=role==='ortu'?[]:[...staf,['masukan','Masukan'],['akun','Akun'],['situs','Situs']];
    const pilih=r=>{ruang.forEach(([k])=>$('r-'+k).hidden=k!==r);[...$('menu').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===r))};
    ctx.bukaRuang=pilih;$('menu').hidden=!ruang.length;
    $('menu').replaceChildren(...ruang.map(([k,t])=>{const b=el('button',{type:'button',textContent:t,onclick:()=>pilih(k)});b.dataset.r=k;return b}));
    if(role==='ortu'){(await import('/wali.js?v=25')).wali(ctx,$('r-wali'));$('r-wali').hidden=false}
    else{const kelas=await import('/kelas.js?v=25');['siswa','pr','materi','soal'].forEach(k=>kelas[k](ctx,$('r-'+k)));(await import('/pengajar.js?v=25')).pendaftar(ctx);
      const a=await import('/admin.js?v=25');a.akun(ctx);a.situs(ctx);(await import('/masukan.js?v=25')).masukanAdmin(ctx,$('r-masukan'));(await import('/presensi.js?v=25')).presensi(ctx,$('r-presensi'));(await import('/jadwal.js?v=25')).jadwalMateri(ctx,$('r-jadwal'));(await import('/mengajar.js?v=25')).jadwalMengajar(ctx,$('r-mengajar'));pilih('siswa')}
    tampil('ruang');
  }catch(e){terbuka='';gagal(e)}
}
A.onAuthStateChanged(auth,buka);
}catch(e){console.error(e);tampil('pintu');$('masuk').hidden=$('google').hidden=true;document.querySelector('.atau').hidden=true;$('ajak').textContent='Halaman ini belum bisa dimuat. Periksa koneksi internet, lalu muat ulang.'}
