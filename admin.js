// Ruang Super Admin: mengatur siapa yang boleh masuk dan sebagai apa.
const TENTANG={ortu:'Hanya bisa membaca catatan perkembangan anaknya sendiri.',pengajar:'Bisa mengelola pendaftar, data siswa, dan catatan perkembangan.',superadmin:'Bisa melakukan semua hal, termasuk menambah dan mencabut akun Super Admin lain.'};
const URUT=['superadmin','pengajar','ortu'];
export function akun({$,el,F,db,user,PERAN,hapus,kabarkan,gagal}){
  let data=[];const jelas=()=>$('aTentang').textContent=TENTANG[$('aRole').value];$('aRole').onchange=jelas;jelas();
  const dok=e=>F.doc(db,'akses',e);
  $('formAkun').onsubmit=async e=>{e.preventDefault();const nama=$('aNama').value.trim(),email=$('aEmail').value.trim().toLowerCase(),role=$('aRole').value,k=$('aKabar');
    if(!nama){k.textContent='Isi nama pemilik akun.';return $('aNama').focus()}
    if(!/^[^@\s\/]+@[^@\s\/]+\.[^@\s\/]+$/.test(email)){k.textContent='Tulis alamat email dengan benar.';return $('aEmail').focus()}
    if(data.some(d=>d.email===email)){k.textContent='Email ini sudah terdaftar. Ubah perannya di daftar bawah.';return}
    if(await kabarkan(k,()=>F.setDoc(dok(email),{nama,role,ditambahOleh:user.email,ditambahPada:F.serverTimestamp()}),'')){k.textContent=`${nama} sudah didaftarkan. Minta ia membuka ${location.host}/masuk dengan email itu.`;$('aNama').value=$('aEmail').value='';$('aRole').value='ortu';jelas();$('aNama').focus()}};
  F.onSnapshot(F.collection(db,'akses'),s=>{
    data=s.docs.map(d=>({email:d.id,...d.data()})).sort((a,b)=>URUT.indexOf(a.role)-URUT.indexOf(b.role)||(a.nama??'').localeCompare(b.nama??''));
    $('jumlahAkun').textContent=`${data.length} akun`;
    $('listAkun').replaceChildren(...data.map(d=>{
      const aku=d.email===user.email,kabar=el('p',{className:'info'});kabar.setAttribute('role','status');
      const kiri=el('div',{},el('h2',{textContent:d.nama||d.email}),el('p',{className:'kecil',textContent:d.email}));
      if(aku)return el('article',{className:'org akun'},kiri,el('p',{textContent:PERAN[d.role]}),el('p',{className:'kecil',textContent:'Akun Anda. Hanya Super Admin lain yang bisa mengubahnya.'}));
      const st=el('select');st.setAttribute('aria-label',`Peran ${d.nama}`);URUT.forEach(r=>st.append(el('option',{value:r,textContent:PERAN[r],selected:r===d.role})));
      const ya=el('button',{className:'btn dark',type:'button',textContent:'Simpan peran',hidden:true});
      st.onchange=()=>{ya.hidden=st.value===d.role;kabar.textContent=ya.hidden?'':TENTANG[st.value]};
      ya.onclick=()=>kabarkan(kabar,()=>F.updateDoc(dok(d.email),{role:st.value,ditambahOleh:user.email,ditambahPada:F.serverTimestamp()}),'Peran tersimpan');
      return el('article',{className:'org akun'},kiri,el('div',{},st,kabar,ya),hapus('Cabut akses','Ya, cabut akses',()=>kabarkan(kabar,()=>F.deleteDoc(dok(d.email)),'')))}))},gagal);
}
