// Menu Akun dan Situs. Super Admin mengatur semua akun, Admin mengatur akun Pengajar dan orang tua, Pengajar hanya akun orang tua.
import {buatSiswa} from '/alat.js?v=25';
const TENTANG={ortu:'Hanya bisa melihat jadwal, PR, hasil latihan, dan laporan anak yang dipilih di sini.',pengajar:'Mengajar, mengelola data siswa, dan mengisi jadwal mengajarnya sendiri. Hanya bisa menambah akun orang tua.',admin:'Mengatur siswa, pendaftar, jadwal semua pengajar, guru privat, serta akun Pengajar dan orang tua. Tidak bisa mengatur akun Admin dan Super Admin, atau membuka data psikologis.',superadmin:'Bisa melakukan semua hal, termasuk mengubah isi situs serta menambah dan mencabut akun Super Admin lain.'};
const URUT=['superadmin','admin','pengajar','ortu'],KELOLA={superadmin:URUT,admin:['pengajar','ortu'],pengajar:['ortu']};
const SALAH={'auth/email-already-in-use':'Email ini sudah punya akun lama. Hapus dulu di Firebase (Authentication, Users), lalu coba lagi.','auth/weak-password':'Kata sandi terlalu lemah. Pakai minimal 8 karakter.','auth/password-does-not-meet-requirements':'Kata sandi belum memenuhi syarat di Firebase.','auth/invalid-email':'Tulis alamat email dengan benar.','auth/operation-not-allowed':'Login Email/Password belum diaktifkan di Firebase.','auth/admin-restricted-operation':'Pembuatan akun sedang dimatikan di Firebase (Authentication, Settings, User actions).'};
export function akun(ctx){
  const {A,initializeApp,config,$,el,F,db,user,PERAN,hapus,kabarkan,gagal}=ctx;
  const utama=user.role==='superadmin',kelola=KELOLA[user.role],lihat=user.role!=='pengajar';let semua=[];$('aRole').replaceChildren(...[...kelola].reverse().map(r=>el('option',{value:r,textContent:PERAN[r]})));
  let data=[];const jelas=()=>{$('aTentang').textContent=TENTANG[$('aRole').value];const o=$('aRole').value==='ortu',b=!$('aSiswa').value;document.querySelectorAll('.untukOrtu').forEach(n=>n.hidden=!o||(n.classList.contains('anakBaru')&&!b))};$('aSiswa').onchange=()=>jelas();
  // Pilihan anak mengikuti daftar siswa yang ada
  ctx.siswaBerubah=()=>{const p=$('aSiswa').value;$('aSiswa').replaceChildren(el('option',{value:'',textContent:'Anak baru, nomor dibuat otomatis'}),...(ctx.siswa??[]).filter(s=>s.nomor).map(s=>el('option',{value:s.id,textContent:`${s.nama} (${s.nomor})`})));$('aSiswa').value=(ctx.siswa??[]).some(s=>s.id===p)?p:'';jelas()};ctx.siswaBerubah();
  const lepas=async e=>{const s=await F.getDocs(F.query(F.collection(db,'siswa'),F.where('wali','array-contains',e)));await Promise.all(s.docs.map(d=>F.updateDoc(d.ref,{wali:F.arrayRemove(e)})))};$('aRole').onchange=jelas;jelas();
  const dok=e=>F.doc(db,'akses',e);
  // Akun dibuat lewat koneksi kedua supaya Super Admin tidak ikut keluar.
  // UID-nya dicatat, jadi hanya akun buatan Super Admin yang diakui tanpa verifikasi email.
  let kedua;const buatAkun=async(email,sandi)=>{kedua||=A.getAuth(initializeApp(config,'buat-akun'));const c=await A.createUserWithEmailAndPassword(kedua,email,sandi);await A.signOut(kedua);return c.user.uid};
  const cara=()=>{const s=$('aCara').value==='sandi';$('aSandiKotak').hidden=!s;$('aCaraInfo').textContent=s?'Beri tahu kata sandi ini langsung ke orangnya. Lupa kata sandi hanya berfungsi kalau kotak emailnya aktif.':'Pilih ini kalau emailnya Gmail atau akun Google.'};$('aCara').onchange=cara;cara();
  $('formAkun').onsubmit=async e=>{e.preventDefault();const nama=$('aNama').value.trim(),email=$('aEmail').value.trim().toLowerCase(),role=$('aRole').value,k=$('aKabar');
    if(!nama){k.textContent='Isi nama pemilik akun.';return $('aNama').focus()}
    if(!/^[^@\s\/]+@[^@\s\/]+\.[^@\s\/]+$/.test(email)){k.textContent='Tulis alamat email dengan benar.';return $('aEmail').focus()}
    if(semua.some(d=>d.email===email)){k.textContent='Email ini sudah terdaftar. Ubah perannya di daftar bawah.';return}
    const ortu=role==='ortu',lama=ortu&&$('aSiswa').value?ctx.siswa.find(s=>s.id===$('aSiswa').value):null,anak={nama:$('aAnak').value.trim(),jenjang:$('aJenjang').value,program:$('aProgram').value};
    if(ortu&&!lama&&!anak.nama){k.textContent='Isi nama lengkap anak.';return $('aAnak').focus()}
    if(lama?.wali.length>=4){k.textContent='Anak ini sudah punya 4 orang tua atau wali.';return}
    const pakaiSandi=$('aCara').value==='sandi',sandi=$('aSandi').value;let uid;
    if(pakaiSandi&&sandi.length<8){k.textContent='Buat kata sandi awal minimal 8 karakter.';return $('aSandi').focus()}
    const t=$('formAkun').querySelector('[type=submit]');if(t.disabled)return;t.disabled=true;k.textContent='Menyimpan';
    try{if(pakaiSandi)uid=await buatAkun(email,sandi)}catch(x){console.error(x.code);k.textContent=SALAH[x.code]??'Akun belum dibuat. Periksa koneksi, lalu coba lagi.';t.disabled=false;return}
    let nomor='';const ok=await kabarkan(k,async()=>{await F.setDoc(dok(email),{nama,role,...(uid?{uid}:{}),ditambahOleh:user.email,ditambahPada:F.serverTimestamp()});if(lama){await F.updateDoc(F.doc(db,'siswa',lama.id),{wali:F.arrayUnion(email)});nomor=lama.nomor}else if(ortu)nomor=await buatSiswa(ctx,anak,[email])},'');t.disabled=false;
    if(ok){$('aSandi').value=$('aAnak').value=$('aSiswa').value='';k.textContent=`${nama} sudah didaftarkan${nomor?` dan terhubung ke ${lama?lama.nama:anak.nama}, nomor siswa ${nomor}`:''}. Minta ia membuka ${location.host}/masuk ${pakaiSandi?'dengan email dan kata sandi awal tadi':'lalu pilih Lanjutkan dengan Google'}.`;$('aNama').value=$('aEmail').value='';$('aRole').value='ortu';jelas();$('aNama').focus()}};
  const jumlahLain=el('p',{className:'kecil'}),kb=el('p',{className:'info'});kb.setAttribute('role','status');
  F.onSnapshot(lihat?F.collection(db,'akses'):F.query(F.collection(db,'akses'),F.where('role','==','ortu')),s=>{
    semua=s.docs.map(d=>({email:d.id,...d.data()}));data=semua.filter(d=>kelola.includes(d.role)||d.email===user.email).sort((a,b)=>URUT.indexOf(a.role)-URUT.indexOf(b.role)||(a.nama??'').localeCompare(b.nama??''));
    $('jumlahAkun').textContent=`${data.length} akun${lihat?'':' orang tua'}`;
    $('listAkun').replaceChildren(...data.map(d=>{
      const aku=d.email===user.email,kabar=el('p',{className:'info'});kabar.setAttribute('role','status');
      const kiri=el('div',{},el('h2',{textContent:d.nama||d.email}),el('p',{className:'kecil',textContent:`${d.email}, ${d.uid?'kata sandi':'Google'}`}));
      const cap=()=>({ditambahOleh:user.email,ditambahPada:F.serverTimestamp()});
      const nm=el('input',{className:'isian',value:d.nama??'',maxLength:80,hidden:true});nm.setAttribute('aria-label',`Nama ${d.email}`);
      const bn=el('button',{className:'tipis biasa',type:'button',textContent:'Ubah nama'});
      bn.onclick=()=>{if(nm.hidden){nm.hidden=false;bn.textContent='Simpan nama';return nm.focus()}const n=nm.value.trim();if(!n)return nm.focus();if(n===d.nama){nm.hidden=true;bn.textContent='Ubah nama';return}kabarkan(kabar,()=>F.updateDoc(dok(d.email),{nama:n,...cap()}),'Nama tersimpan')};
      kiri.append(nm,bn);
      if(aku&&!utama)bn.hidden=true;
      if(aku)return el('article',{className:'org akun'},kiri,el('div',{},el('p',{textContent:PERAN[d.role]}),kabar),el('p',{className:'kecil',textContent:`Akun Anda. Peran dan aksesnya hanya bisa diubah Super Admin${utama?' lain':''}.`}));
      // Akun pemantau psikologis hanya diatur Super Admin
      if(!utama&&d.psikologis===true){bn.hidden=true;return el('article',{className:'org akun'},kiri,el('div',{},el('p',{textContent:PERAN[d.role]})),el('p',{className:'kecil',textContent:'Pemantau psikologis. Akunnya hanya bisa diubah Super Admin.'}))}
      const st=el('select',{hidden:kelola.length<2});st.setAttribute('aria-label',`Peran ${d.nama}`);kelola.forEach(r=>st.append(el('option',{value:r,textContent:PERAN[r],selected:r===d.role})));
      const ya=el('button',{className:'btn dark',type:'button',textContent:'Simpan peran',hidden:true});
      st.onchange=()=>{ya.hidden=st.value===d.role;kabar.textContent=ya.hidden?'':TENTANG[st.value]};
      ya.onclick=()=>kabarkan(kabar,()=>F.updateDoc(dok(d.email),{role:st.value,ditambahOleh:user.email,ditambahPada:F.serverTimestamp()}),'Peran tersimpan');
      // Untuk akun yang didaftarkan tanpa kata sandi
      const ps=el('input',{className:'isian',maxLength:100,autocomplete:'off',placeholder:'Minimal 8 karakter',hidden:true});ps.setAttribute('aria-label',`Kata sandi awal ${d.nama}`);
      const bs=el('button',{className:'tipis biasa',type:'button',textContent:'Buat kata sandi',hidden:!!d.uid});
      bs.onclick=async()=>{if(ps.hidden){ps.hidden=false;bs.textContent='Simpan kata sandi';return ps.focus()}
        if(ps.value.length<8){kabar.textContent='Buat kata sandi minimal 8 karakter.';return ps.focus()}
        bs.disabled=true;let uid;try{uid=await buatAkun(d.email,ps.value)}catch(x){console.error(x.code);kabar.textContent=SALAH[x.code]??'Belum berhasil. Periksa koneksi, lalu coba lagi.';bs.disabled=false;return}
        await kabarkan(kabar,()=>F.updateDoc(dok(d.email),{uid,ditambahOleh:user.email,ditambahPada:F.serverTimestamp()}),'');bs.disabled=false};
      // Hanya pengajar yang ditunjuk bisa membuka pemantauan psikologis
      const psi=d.psikologis===true,bp=el('button',{className:'tipis biasa',type:'button',textContent:psi?'Cabut akses psikologis':'Jadikan pemantau psikologis',hidden:!utama||d.role!=='pengajar'});
      bp.onclick=()=>kabarkan(kabar,()=>F.updateDoc(dok(d.email),{psikologis:!psi,...cap()}),'');
      if(psi&&d.role==='pengajar')kiri.append(el('p',{className:'kecil',textContent:'Pemantau psikologis'}));
      return el('article',{className:'org akun'},kiri,el('div',{},st,kabar,ya,ps,bs,bp),hapus('Cabut akses','Ya, cabut akses',()=>kabarkan(kabar,async()=>{await lepas(d.email);await F.deleteDoc(dok(d.email))},'')))}));
    const lain=data.filter(d=>d.email!==user.email);$('bersihkan').hidden=!utama||!lain.length;jumlahLain.textContent=`Kosongkan ${lain.length} akun lain sekaligus. Akun Anda tetap ada. Data siswa dan pendaftar tidak ikut terhapus.`},gagal);
  $('bersihkan').append(jumlahLain,hapus('Kosongkan semua akun lain','Ya, kosongkan',()=>kabarkan(kb,async()=>{const s=data.filter(d=>d.email!==user.email);for(const d of s)if(d.role==='ortu')await lepas(d.email);for(let i=0;i<s.length;i+=15){const b=F.writeBatch(db);s.slice(i,i+15).forEach(d=>b.delete(dok(d.email)));await b.commit()}},'')),kb);
}

/* Isi situs yang bisa diubah tanpa menyentuh kode */
const AWAL={wa:'6288741093704',alamat:'',pengajar:[{nama:'Vanisha Amelia Riani',gelar:'S.Psi., M.Pd.',ket:'Sarjana Psikologi, Magister Pendidikan',tokoh:'vanisha'},{nama:'Rosalina Nur Rizqi',gelar:'S.Pd.',ket:'Sarjana Pendidikan',tokoh:'rosalina'}]};
const TOKOH=[['vanisha','Berjilbab, kacamata'],['rosalina','Berjilbab, tanpa kacamata'],['inisial','Inisial nama']];
export function situs({$,el,F,db,user,hapus,kabarkan,gagal}){
  let kotor=false;const ref=F.doc(db,'setelan','situs');
  const baris=t=>{const bidang=(k,label,n)=>{n.dataset.k=k;return el('label',{},el('span',{className:'t',textContent:label}),n)},teks=(k,label,m)=>bidang(k,label,el('input',{className:'isian',value:t[k]??'',maxLength:m,autocomplete:'off'}));
    const p=el('select',{className:'isian'},...TOKOH.map(([v,n])=>el('option',{value:v,textContent:n})));p.value=TOKOH.some(x=>x[0]===t.tokoh)?t.tokoh:'inisial';
    const n=el('div',{className:'guru'},teks('nama','Nama',80),teks('gelar','Gelar',40),teks('ket','Keterangan',120),bidang('tokoh','Gambar',p));
    n.append(hapus('Hapus dari situs','Ya, hapus',()=>{n.remove();kotor=true;$('tKabar').textContent='Ada perubahan yang belum disimpan'}));return n};
  F.getDoc(F.doc(db,'setelan','drive')).then(s=>{if(s.exists()&&!kotor)$('tDrive').value=s.data().url??''}).catch(console.error);
  const isi=d=>{$('tWa').value='+'+(d.wa??AWAL.wa);$('tAlamat').value=d.alamat??'';$('tCp').value=d.cpNama??'';$('tCpWa').value=d.cpWa?'+'+d.cpWa:'';$('tPengajar').replaceChildren(...(d.pengajar?.length?d.pengajar:AWAL.pengajar).map(baris))};
  isi(AWAL);F.getDoc(ref).then(s=>{if(s.exists()&&!kotor)isi(s.data())}).catch(e=>{console.error(e);$('tKabar').textContent='Isi situs belum bisa dimuat. Pasang aturan Firestore terbaru.'});
  $('formSitus').addEventListener('input',()=>{kotor=true;$('tKabar').textContent='Ada perubahan yang belum disimpan'});
  $('tTambah').onclick=()=>{const n=baris({tokoh:'inisial'});$('tPengajar').append(n);n.querySelector('input').focus()};
  $('formSitus').onsubmit=async e=>{e.preventDefault();const k=$('tKabar'),nomor=v=>{const n=v.replace(/[^0-9]/g,'');return n.startsWith('0')?'62'+n.slice(1):n.startsWith('8')&&!v.trim().startsWith('+')?'62'+n:n},wa=nomor($('tWa').value),cpWa=nomor($('tCpWa').value);
    if(cpWa&&!/^[1-9][0-9]{8,14}$/.test(cpWa)){k.textContent='Tulis nomor contact person dengan benar.';return $('tCpWa').focus()}
    if(!/^[1-9][0-9]{8,14}$/.test(wa)){k.textContent='Tulis nomor WhatsApp dengan benar.';return $('tWa').focus()}
    const pengajar=[...$('tPengajar').children].map(n=>Object.fromEntries([...n.querySelectorAll('[data-k]')].map(x=>[x.dataset.k,x.value.trim()]))).filter(t=>t.nama);
    if(!pengajar.length){k.textContent='Isi minimal satu pengajar.';return}
    const drive=$('tDrive').value.trim();if(drive&&!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(drive)){k.textContent='Alamat Apps Script harus diawali https://script.google.com/macros/s/ dan diakhiri /exec.';return $('tDrive').focus()}
    if(await kabarkan(k,()=>Promise.all([F.setDoc(F.doc(db,'setelan','drive'),{url:drive}),F.setDoc(ref,{wa,skrip:drive,cpNama:$('tCp').value.trim(),cpWa,alamat:$('tAlamat').value.trim(),pengajar,diubahOleh:user.email,diubahPada:F.serverTimestamp()})]),'Tersimpan. Perubahan langsung tampil di situs.')){kotor=false;$('tWa').value='+'+wa;$('tCpWa').value=cpWa?'+'+cpWa:''}};
}
