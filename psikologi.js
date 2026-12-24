// Pemantauan psikologis. Catatan hanya untuk pemantau yang ditunjuk; orang tua hanya menerima rangkuman yang diterbitkan.
import {el,tanggalLokal,bacaTanggal,daftarSemester,info,kabar,isian,pantau} from '/alat.js?v=21';
export const ASPEK=[['emosi','Mengelola emosi'],['percaya','Percaya diri'],['motivasi','Motivasi belajar'],['fokus','Fokus saat belajar'],['mandiri','Kemandirian'],['sosial','Bergaul dengan teman']];
export const TINGKAT=['Belum diamati','Perlu didukung','Mulai berkembang','Berkembang baik'];
const LANJUT=['Tidak perlu tindak lanjut','Pantau lagi','Bicarakan dengan orang tua','Sarankan ke psikolog atau dokter'];
export const BATASAN='Rangkuman ini berdasarkan pengamatan selama belajar, bukan diagnosis atau hasil tes psikologi.';
const daftar=a=>a.length>1?`${a.slice(0,-1).join(', ')} dan ${a.at(-1)}`:a[0]??'';

/* Rangkuman yang sudah terbit, dibaca orang tua dan semua pengajar */
export const terbit=({F,db},id)=>F.query(F.collection(db,'siswa',id,'rangkuman'),F.where('status','==','Terbit'));
export const rangkumanTerbit=async(ctx,id,semester)=>{try{return (await ctx.F.getDocs(terbit(ctx,id))).docs.map(d=>d.data()).find(d=>d.semester===semester)??null}catch(e){if(e.code!=='permission-denied')throw e;console.error(e);return null}};
export const tampilRangkuman=d=>[el('h3',{textContent:'Sisi psikologis'}),
  el('ul',{className:'aspek'},...ASPEK.filter(([k])=>d.aspek?.[k]).map(([k,t])=>{const n=d.aspek[k],b=el('span',{className:'titik'},...[1,2,3].map(i=>el('i',{className:i<=n?'isi':''})));b.setAttribute('aria-hidden','true');return el('li',{},el('b',{textContent:t}),b,el('span',{textContent:TINGKAT[n]}))})),
  el('p',{className:'alinea',textContent:d.isi}),...(d.saran?[el('p',{},el('b',{textContent:'Saran pendampingan'})),el('p',{className:'alinea',textContent:d.saran})]:[]),info(`${BATASAN} Diamati oleh ${d.oleh}.`)];

export const psikologis=(ctx,s)=>{
  const {F,db,user,hapus,kabarkan}=ctx,n=el('div',{},info('Memuat')),akar=(...p)=>F.collection(db,'siswa',s.id,...p),waktu=()=>F.serverTimestamp(),izin=F.doc(db,'siswa',s.id,'persetujuan','psikologis');
  const tutup=t=>n.replaceChildren(info(t));

  const catatan=()=>{const f=isian([
      {k:'tanggal',label:'Tanggal pengamatan',jenis:'tanggal',awal:tanggalLokal(),wajib:true},
      {k:'lanjut',label:'Tindak lanjut (tidak masuk laporan)',jenis:'pilih',opsi:LANJUT},
      ...ASPEK.map(([k,t])=>({k,label:t,jenis:'pilih',opsi:TINGKAT.map((x,i)=>[String(i),x])})),
      {k:'amatan',label:'Perilaku yang terlihat',jenis:'panjang',wajib:true,bantu:'Tulis yang terlihat atau terdengar. Contoh: berani bertanya dua kali, menangis saat salah menjawab.'},
      {k:'dukungan',label:'Dukungan yang diberikan (bisa masuk laporan)',jenis:'panjang',baris:2},
      {k:'saran',label:'Saran untuk orang tua (bisa masuk laporan)',jenis:'panjang',baris:2},
      {k:'internal',label:'Catatan khusus pemantau (tidak pernah masuk laporan)',jenis:'panjang',baris:2}],'Simpan pengamatan',
      async v=>{const a=Object.fromEntries(ASPEK.map(([k])=>[k,Number(v[k])]));if(!Object.values(a).some(Boolean)){const p='Pilih perkembangan minimal satu aspek.';throw Object.assign(new Error(p),{pesan:p})}
        await F.addDoc(akar('psikologis'),{...v,...a,oleh:user.nama,dibuat:waktu()});return 'Pengamatan tersimpan'}).f;
    const l=pantau(F,akar('psikologis'),(a,b)=>String(b.tanggal).localeCompare(String(a.tanggal)),d=>{const k=kabar(),bag=(t,x)=>x?el('p',{},el('b',{textContent:t+': '}),x):null;
      return el('article',{className:'butir'},el('h3',{textContent:bacaTanggal(d.tanggal)}),d.lanjut&&d.lanjut!==LANJUT[0]?el('span',{className:'cap awas',textContent:d.lanjut}):null,info(ASPEK.filter(([x])=>d[x]).map(([x,t])=>`${t}: ${TINGKAT[d[x]].toLowerCase()}`).join(', ')),el('p',{textContent:d.amatan}),bag('Dukungan',d.dukungan),bag('Saran untuk orang tua',d.saran),bag('Khusus pemantau',d.internal),info(`Ditulis ${d.oleh}`),hapus('Hapus','Ya, hapus',()=>kabarkan(k,()=>F.deleteDoc(d.ref),'')),k)},'Belum ada pengamatan.');
    return [f,l]};

  const rangkuman=()=>{const sem=daftarSemester(),k=kabar(),stat=el('p',{className:'rekap'}),kotak=el('div',{className:'kotak'}),pil=el('select',{className:'isian',id:`psem-${s.id}`},...sem.map((x,i)=>el('option',{value:i,textContent:x.nama}))),t={};let aspek={},status='',kotor=false,lama='0',ke=0;
    [['isi','Rangkuman untuk orang tua',7],['saran','Saran pendampingan',4]].forEach(([b,l,r])=>{t[b]=el('textarea',{className:'isian',rows:r,maxLength:4000,id:`psi-${b}-${s.id}`});t[b].oninput=()=>kotor=true;kotak.append(el('div',{className:'penuh'},el('label',{className:'t',htmlFor:t[b].id,textContent:l}),t[b]))});
    const kini=()=>sem[+pil.value],ref=()=>F.doc(akar('rangkuman'),kini().id),tulis=()=>{const a=ASPEK.filter(([x])=>aspek[x]).map(([x,l])=>`${l}: ${TINGKAT[aspek[x]].toLowerCase()}`).join(', ');stat.textContent=`${status==='Terbit'?'Sudah terbit. Orang tua melihatnya di laporan semester ini setelah laporannya juga terbit.':status?'Masih draf, belum terlihat orang tua.':'Belum ada rangkuman untuk semester ini.'}${a?` ${a}.`:''}`};
    const tombol=(x,c,f)=>{const b=el('button',{className:c,type:'button',textContent:x});b.onclick=async()=>{b.disabled=true;try{await f()}catch(e){console.error(e);k.textContent='Belum berhasil. Periksa koneksi, lalu coba lagi.'}b.disabled=false};return b};
    const muat=async()=>{const ini=++ke,d=await F.getDoc(ref());if(ini!==ke)return;const v=d.exists()?d.data():{};t.isi.value=v.isi??'';t.saran.value=v.saran??'';aspek=v.aspek??{};status=v.status??'';kotor=false;tarik.hidden=status!=='Terbit';tulis()};
    const susun=async()=>{if(kotor&&!confirm('Isi yang sudah ditulis akan diganti dengan susunan dari pengamatan. Lanjutkan?'))return;const p=kini(),c=(await F.getDocs(akar('psikologis'))).docs.map(x=>x.data()).filter(x=>x.tanggal>=p.dari&&x.tanggal<=p.sampai).sort((a,b)=>a.tanggal.localeCompare(b.tanggal));
      if(!c.length){k.textContent='Belum ada pengamatan di semester ini.';return}
      aspek={};const ubah=[],kelompok={1:[],2:[],3:[]};ASPEK.forEach(([x,l])=>{const a=c.map(y=>y[x]).filter(Boolean);if(!a.length)return;aspek[x]=a.at(-1);kelompok[a.at(-1)].push(l.toLowerCase());if(a.at(-1)>a[0])ubah.push(`${l.toLowerCase()} (dari ${TINGKAT[a[0]].toLowerCase()} menjadi ${TINGKAT[a.at(-1)].toLowerCase()})`)});
      const unik=f=>[...new Set(c.map(x=>(x[f]??'').trim()).filter(Boolean))].map(x=>/[.!?]$/.test(x)?x:x+'.').join('\n');
      t.isi.value=[`${s.nama} diamati dalam ${c.length} sesi pada ${p.nama.toLowerCase()}.`,[kelompok[3].length?`Yang sudah berkembang baik: ${daftar(kelompok[3])}.`:'',kelompok[2].length?`Yang mulai berkembang: ${daftar(kelompok[2])}.`:'',kelompok[1].length?`Yang masih perlu didukung: ${daftar(kelompok[1])}.`:''].filter(Boolean).join(' '),ubah.length?`Kemajuan terlihat pada ${daftar(ubah)}.`:'',unik('dukungan')?`Dukungan yang sudah diberikan:\n${unik('dukungan')}`:''].filter(Boolean).join('\n\n').slice(0,4000);
      t.saran.value=unik('saran').slice(0,4000);kotor=true;tulis();k.textContent='Tersusun dari pengamatan. Baca ulang dan rapikan sebelum diterbitkan.'};
    const simpan=async st=>{if(!t.isi.value.trim()){k.textContent='Isi rangkumannya dulu.';return t.isi.focus()}
      if(await kabarkan(k,()=>F.setDoc(ref(),{semester:kini().nama,isi:t.isi.value.trim(),saran:t.saran.value.trim(),aspek,status:st,oleh:user.nama,diubah:waktu()}),st==='Terbit'?'Rangkuman terbit.':'Draf tersimpan')){status=st;kotor=false;tarik.hidden=st!=='Terbit';tulis()}};
    const tarik=tombol('Tarik kembali jadi draf','btn line',()=>simpan('Draf'));tarik.hidden=true;
    pil.onchange=()=>{if(kotor&&!confirm('Perubahan belum disimpan. Pindah semester?')){pil.value=lama;return}lama=pil.value;k.textContent='';muat().catch(e=>{console.error(e);k.textContent='Rangkuman belum bisa dimuat.'})};
    kotak.append(el('div',{className:'penuh aksi'},tombol('Simpan draf','btn line',()=>simpan('Draf')),tombol('Terbitkan ke laporan','btn dark',()=>simpan('Terbit')),tarik),k);
    muat().catch(e=>{console.error(e);k.textContent='Rangkuman belum bisa dimuat.'});
    return [el('h3',{textContent:'Rangkuman untuk laporan',style:'margin-top:32px'}),info('Hanya bagian ini yang dibaca orang tua. Pakai bahasa sehari-hari, tanpa istilah diagnosis.'),el('div',{className:'aturSem'},el('div',{},el('label',{className:'t',htmlFor:pil.id,textContent:'Semester'}),pil),tombol('Susun dari pengamatan','btn dark',susun)),stat,kotak]};

  /* Persetujuan orang tua dicatat dulu sebelum pengamatan pertama */
  const mulai=()=>{const gerbang=el('div'),k=kabar();let ada=null;const isi=el('div');n.replaceChildren(gerbang,k,isi);
    const minta=isian([{k:'pemberi',label:'Nama orang tua atau wali yang menyetujui',maks:80,wajib:true},{k:'tanggal',label:'Tanggal persetujuan',jenis:'tanggal',awal:tanggalLokal(),wajib:true}],'Catat persetujuan',async v=>{await F.setDoc(izin,{...v,oleh:user.nama,dibuat:waktu()});return ''}).f;
    n.henti=F.onSnapshot(izin,d=>{const v=d.exists()&&d.data().aktif!==false?d.data():null;gerbang.replaceChildren(...(v?[info(`Disetujui ${v.pemberi}, ${bacaTanggal(v.tanggal)}. Dicatat oleh ${v.oleh}. Catatan di sini hanya bisa dibuka pemantau psikologis dan Super Admin.`),hapus('Persetujuan ditarik','Ya, hentikan pemantauan',()=>kabarkan(k,()=>F.updateDoc(izin,{aktif:false,oleh:user.nama,dibuat:waktu()}),''))]:[el('h3',{textContent:'Persetujuan orang tua'}),info('Data psikologis anak bersifat pribadi. Jelaskan dulu tujuannya ke orang tua, lalu catat persetujuannya di sini sebelum mulai mengamati.'),minta]));
      if(ada===!!v)return;ada=!!v;isi.querySelectorAll('*').forEach(x=>x.henti?.());isi.replaceChildren(...(ada?[...catatan(),...rangkuman()]:[]))},e=>{console.error(e);tutup(e.code==='permission-denied'?'Bagian ini belum bisa dibuka. Pasang aturan Firestore terbaru.':'Data belum bisa dimuat. Periksa koneksi, lalu muat ulang.')})};
  if(user.role==='superadmin')mulai();else F.getDoc(F.doc(db,'akses',user.email)).then(d=>d.data()?.psikologis===true?mulai():tutup('Bagian ini khusus pemantau psikologis. Super Admin bisa memberi akses lewat menu Akun.')).catch(e=>{console.error(e);tutup('Data belum bisa dimuat. Periksa koneksi, lalu muat ulang.')});
  return n};
