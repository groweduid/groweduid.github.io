// Data siswa. Panel yang sama dipakai pengajar (bisa mengubah) dan orang tua (membaca, menambah PR dan jadwal di rumah).
import {el,HARI,JENJANG,PROGRAM,tanggalLokal,bacaTanggal,rapi,daftarSemester,tautan,info,kabar,isian,pantau,bagian} from '/alat.js?v=23';
import {unduhLaporan,kutipan} from '/laporan.js?v=23';
import {hapusPresensi} from '/presensi.js?v=23';
import {masukanOrtu} from '/masukan.js?v=23';
import {psikologis,terbit,rangkumanTerbit,tampilRangkuman} from '/psikologi.js?v=23';
const CAPAIAN=['Perlu didampingi','Mulai paham','Sudah mandiri'],STATUS=['Belum dikerjakan','Sedang dikerjakan','Selesai'];
const terbaru=k=>(a,b)=>String(b[k]??'').localeCompare(String(a[k]??''));

export const panel=(ctx,s,staf)=>{
  const {F,db,user,hapus,kabarkan}=ctx,akar=(...p)=>F.collection(db,'siswa',s.id,...p),waktu=()=>F.serverTimestamp();
  const buang=(d,k,t='Hapus')=>hapus(t,'Ya, hapus',()=>kabarkan(k,()=>F.deleteDoc(d.ref),''));

  /* Catatan tiap pertemuan */
  const catatan=()=>{const n=el('div');
    if(staf)n.append(isian([
      {k:'tanggal',label:'Tanggal pertemuan',jenis:'tanggal',awal:tanggalLokal(),wajib:true},
      {k:'mapel',label:'Mata pelajaran',maks:60},
      {k:'capaian',label:'Perkembangan',jenis:'pilih',opsi:CAPAIAN},
      {k:'isi',label:'Yang dipelajari hari ini',jenis:'panjang',wajib:true,baris:2},
      {k:'kesulitan',label:'Bagian yang masih sulit (boleh kosong)',jenis:'panjang',baris:2},
      {k:'metode',label:'Cara mendampingi yang dicoba (boleh kosong)',jenis:'panjang',baris:2}],'Simpan catatan',
      async v=>{await F.addDoc(akar('catatan'),{...v,oleh:user.nama,dibuat:waktu()});return 'Catatan tersimpan'}).f);
    else n.append(info('Kesulitan adalah bagian dari proses belajar. Catatan ini menunjukkan apa yang sedang dibantu pengajar.'));
    n.append(pantau(F,akar('catatan'),terbaru('tanggal'),d=>{const k=kabar();return el('article',{className:'butir'},el('h3',{textContent:[bacaTanggal(d.tanggal),d.mapel].filter(Boolean).join(', ')||'Catatan'}),d.capaian?el('span',{className:'cap',textContent:d.capaian}):null,el('p',{textContent:d.isi}),
      d.kesulitan?el('p',{},el('b',{textContent:'Masih sulit: '}),d.kesulitan):null,d.metode?el('p',{},el('b',{textContent:'Cara mendampingi: '}),d.metode):null,info(`Ditulis ${d.oleh}`),staf?buang(d,k):null,staf?k:null)},'Belum ada catatan pertemuan.'));return n};

  /* PR dan tugas */
  const tugas=()=>{const n=el('div'),ringkas=info('');
    if(!staf)n.append(info('Tanyakan sepulang sekolah apakah ada PR. Kalau ada, tulis di sini supaya pengajar tahu sebelum anak masuk les.'));
    n.append(isian([{k:'judul',label:'PR atau tugas',maks:150,wajib:true},{k:'mapel',label:'Mata pelajaran',maks:60},{k:'tenggat',label:'Dikumpulkan tanggal',jenis:'tanggal'},{k:'catatan',label:'Keterangan (boleh kosong)',jenis:'panjang',baris:2,maks:500}],'Tambah PR',
      async v=>{await F.addDoc(akar('tugas'),{...v,status:STATUS[0],dari:staf?'pengajar':'ortu',oleh:user.nama,siswa:s.id,namaSiswa:s.nama,dibuat:waktu()});return staf?'PR ditambahkan':'PR sudah dikirim ke pengajar'}).f,ringkas);
    const d=pantau(F,akar('tugas'),(a,b)=>(a.status===STATUS[2])-(b.status===STATUS[2])||String(a.tenggat||'9').localeCompare(String(b.tenggat||'9')),d=>barisTugas(ctx,d,staf),'Belum ada PR yang dicatat.');
    d.onubah=x=>ringkas.textContent=x.length?`${x.filter(t=>t.status===STATUS[2]).length} dari ${x.length} PR sudah selesai.`:'';n.append(d);return n};

  /* Hasil latihan ujian */
  const nilai=()=>{const n=el('div'),ringkas=info('');
    if(staf)n.append(isian([{k:'judul',label:'Nama latihan',maks:120,wajib:true},{k:'mapel',label:'Mata pelajaran',maks:60,wajib:true},{k:'tanggal',label:'Tanggal',jenis:'tanggal',awal:tanggalLokal(),wajib:true},{k:'nilai',label:'Nilai (0 sampai 100)',jenis:'angka',wajib:true},{k:'catatan',label:'Yang perlu diulang (boleh kosong)',jenis:'panjang',baris:2,maks:500}],'Simpan nilai',
      async v=>{await F.addDoc(akar('nilai'),{...v,oleh:user.nama,dibuat:waktu()});return 'Nilai tersimpan'}).f);
    const d=pantau(F,akar('nilai'),terbaru('tanggal'),d=>{const k=kabar(),b=el('div',{className:'batang'},el('i'));b.firstChild.style.width=`${Math.max(0,Math.min(100,d.nilai))}%`;return el('article',{className:'butir nilai'},el('div',{},el('h3',{textContent:d.judul}),info(`${d.mapel}, ${bacaTanggal(d.tanggal)}`),d.catatan?el('p',{textContent:d.catatan}):null,staf?buang(d,k):null,staf?k:null),el('div',{},el('strong',{textContent:Number(d.nilai).toLocaleString('id-ID')}),b))},'Belum ada hasil latihan.');
    d.onubah=x=>ringkas.textContent=x.length>1?`Rata-rata ${x.length} latihan: ${(x.reduce((a,t)=>a+t.nilai,0)/x.length).toLocaleString('id-ID',{maximumFractionDigits:1})}.`:'';n.append(ringkas,d);return n};

  /* Jadwal les, jadwal di rumah, dan tanda belajar harian */
  const jadwal=()=>{const n=el('div');
    const hariIni=tanggalLokal(),k=kabar(),strip=el('div',{className:'pekan'}),ket=info('');
    const tanda=pantau(F,akar('aktivitas'),terbaru('id'),()=>el('i'),'');tanda.hidden=true;
    tanda.onubah=x=>{const ada=new Set(x.map(a=>a.id)),hari=[];const t=new Date();for(let i=6;i>=0;i--)hari.push(new Date(t.getFullYear(),t.getMonth(),t.getDate()-i));
      strip.replaceChildren(...hari.map(h=>{const id=tanggalLokal(h),sudah=ada.has(id),nama=h.toLocaleDateString('id-ID',{weekday:'long'}),b=el('button',{type:'button',disabled:staf,textContent:h.toLocaleDateString('id-ID',{weekday:'short'}),title:bacaTanggal(id)},el('span',{textContent:sudah?'Belajar':id===hariIni?'Tandai':'Belum'}));b.setAttribute('aria-pressed',sudah);b.setAttribute('aria-label',`${nama}: ${sudah?'sudah belajar di rumah':'belum ditandai'}`);
        b.onclick=()=>kabarkan(k,()=>sudah?F.deleteDoc(F.doc(akar('aktivitas'),id)):F.setDoc(F.doc(akar('aktivitas'),id),{oleh:user.nama,dibuat:waktu()}),'');return b}));
      ket.textContent=`${hari.filter(h=>ada.has(tanggalLokal(h))).length} dari 7 hari terakhir ditandai belajar di rumah.`};
    n.append(el('h3',{textContent:'Belajar di rumah'}),info(staf?'Ditandai oleh orang tua.':'Tekan harinya kalau anak sudah belajar di rumah. Sedikit tetapi rutin lebih membantu daripada lama sekali-sekali.'),strip,ket,k,tanda,el('h3',{textContent:'Jadwal mingguan',style:'margin-top:28px'}));
    const tempat=staf?['Les','Di rumah']:['Di rumah'];
    n.append(pantau(F,akar('jadwal'),(a,b)=>a.hari-b.hari||a.mulai.localeCompare(b.mulai),d=>{const kk=kabar();return el('article',{className:'butir jad'},el('b',{textContent:HARI[d.hari]}),el('span',{textContent:`${d.mulai}${d.selesai?' sampai '+d.selesai:''}`}),el('span',{textContent:[d.tempat,d.kegiatan].filter(Boolean).join(', ')}),staf||d.tempat==='Di rumah'?buang(d,kk):null,kk)},'Belum ada jadwal.'),
      isian([{k:'hari',label:'Hari',jenis:'pilih',opsi:HARI.map((h,i)=>[String(i),h])},{k:'mulai',label:'Mulai',jenis:'jam',wajib:true},{k:'selesai',label:'Selesai',jenis:'jam'},{k:'tempat',label:'Tempat',jenis:'pilih',opsi:tempat},{k:'kegiatan',label:'Kegiatan (boleh kosong)',maks:80}],staf?'Tambah jadwal':'Tambah jadwal di rumah',
        async v=>{await F.addDoc(akar('jadwal'),{...v,hari:Number(v.hari),oleh:user.nama,dibuat:waktu()});return 'Jadwal ditambahkan'}).f);return n};

  /* Laporan semester */
  const BAGIAN=[['ringkasan','Kegiatan belajar'],['perkembangan','Perkembangan anak'],['kesulitan','Yang masih perlu didampingi'],['saran','Saran untuk di rumah']];
  const lembar=(d,psi)=>[el('h2',{textContent:'Laporan perkembangan'}),info(`${s.nama}, nomor siswa ${s.nomor??'-'}. ${s.jenjang}, ${s.program}. ${d.semester}.`),el('p',{className:'rekap',textContent:`${d.rekap?.pertemuan??0} pertemuan, ${d.rekap?.prSelesai??0} dari ${d.rekap?.pr??0} PR selesai${d.rekap?.latihan?`, rata-rata ${d.rekap.latihan} latihan: ${Number(d.rekap.rata).toLocaleString('id-ID')}`:''}.`}),...BAGIAN.flatMap(([k,t])=>[...(d[k]?[el('h3',{textContent:t}),el('p',{className:'alinea',textContent:d[k]})]:[]),...(k==='perkembangan'?[psi]:[])]),info(`Disusun oleh ${d.oleh}.`),(([t,n,a])=>el('blockquote',{className:'kutipan'},el('p',{textContent:`“${t}”`}),el('div',{},el('b',{textContent:n}),`, ${a}`)))(kutipan(s.nomor,d.semester))];
  const unduh=(d,k,t,c)=>{const b=el('button',{className:c,type:'button',textContent:t});b.onclick=async()=>{b.disabled=true;k.textContent='Menyiapkan PDF';try{const lap=typeof d==='function'?await d():d;await unduhLaporan({siswa:s,laporan:lap,psikologi:await rangkumanTerbit(ctx,s.id,lap.semester),bagian:BAGIAN,wa:ctx.wa,tanggal:bacaTanggal(tanggalLokal((typeof d!=='function'&&d.diubah?.toDate?.())||new Date()))});k.textContent='PDF sudah diunduh. Cek folder unduhan.'}catch(e){console.error(e);k.textContent='PDF belum bisa dibuat. Periksa koneksi, lalu coba lagi.'}b.disabled=false};return b};
  const laporan=()=>{if(staf)return susun();
    // Rangkuman psikologis disisipkan ke laporan semester yang sama
    const tempat=new Map();let psi=[];const gambar=()=>tempat.forEach((n,sem)=>{const d=psi.find(x=>x.semester===sem);n.replaceChildren(...(d?tampilRangkuman(d):[]))}),sumber=pantau(F,terbit(ctx,s.id),terbaru('id'),()=>el('i'),'');sumber.hidden=true;sumber.onubah=x=>{psi=x;gambar()};
    return el('div',{},sumber,info('Laporan ini bisa menjadi acuan untuk menindaklanjuti kebutuhan anak di rumah.'),pantau(F,F.query(akar('laporan'),F.where('status','==','Terbit')),terbaru('id'),d=>{const k=kabar(),slot=el('div');tempat.set(d.semester,slot);queueMicrotask(gambar);return el('article',{className:'lembar'},...lembar(d,slot),el('div',{className:'aksi'},unduh(d,k,'Unduh laporan PDF','btn dark'),wa(`Saya sudah membaca laporan ${d.semester} dan ingin membicarakannya.`,'Bicarakan dengan pengajar')),k)},'Belum ada laporan yang diterbitkan.'))};
  const susun=()=>{const sem=daftarSemester(),pil=el('select',{className:'isian',id:`sem-${s.id}`},...sem.map((x,i)=>el('option',{value:i,textContent:x.nama}))),kotak={},k=kabar(),stat=el('p',{className:'rekap'}),wadah=el('div',{className:'kotak'});let rekap={},status='',kotor=false,muatKe=0;
    BAGIAN.forEach(([b,t])=>{kotak[b]=el('textarea',{className:'isian',rows:5,maxLength:5000,id:`${b}-${s.id}`});kotak[b].oninput=()=>kotor=true;wadah.append(el('div',{className:'penuh'},el('label',{className:'t',htmlFor:kotak[b].id,textContent:t}),kotak[b]))});
    const kini=()=>sem[+pil.value],ref=()=>F.doc(akar('laporan'),kini().id),tulis=()=>stat.textContent=`${status==='Terbit'?'Sudah terbit, orang tua bisa membacanya.':status?'Masih draf, belum terlihat orang tua.':'Belum ada laporan untuk semester ini.'}${rekap.pertemuan!==undefined?` ${rekap.pertemuan} pertemuan, ${rekap.prSelesai} dari ${rekap.pr} PR selesai, ${rekap.latihan} latihan.`:''}`;
    const tombol=(t,c,f)=>{const b=el('button',{className:c,type:'button',textContent:t});b.onclick=async()=>{b.disabled=true;try{await f()}catch(e){console.error(e);k.textContent='Belum berhasil. Periksa koneksi, lalu coba lagi.'}b.disabled=false};return b};
    const muat=async()=>{const ini=++muatKe,d=await F.getDoc(ref());if(ini!==muatKe)return;const v=d.exists()?d.data():{};BAGIAN.forEach(([b])=>kotak[b].value=v[b]??'');rekap=v.rekap??{};status=v.status??'';kotor=false;tarik.hidden=status!=='Terbit';tulis()};
    const hitung=async()=>{const p=kini(),dalam=(d,f)=>{const t=d[f]||(d.dibuat?.toDate?tanggalLokal(d.dibuat.toDate()):'');return t>=p.dari&&t<=p.sampai},ambil=async(c,f)=>(await F.getDocs(akar(c))).docs.map(x=>x.data()).filter(x=>dalam(x,f)).sort((a,b)=>String(a[f]).localeCompare(String(b[f])));
      const [c,t,n]=await Promise.all([ambil('catatan','tanggal'),ambil('tugas','_'),ambil('nilai','tanggal')]);rekap={pertemuan:c.length,pr:t.length,prSelesai:t.filter(x=>x.status===STATUS[2]).length,latihan:n.length,rata:n.length?Math.round(n.reduce((a,x)=>a+x.nilai,0)/n.length*10)/10:0};return {c,n}};
    const dariCatatan=async()=>{if(kotor&&!confirm('Isi yang sudah ditulis akan diganti dengan susunan dari catatan. Lanjutkan?'))return;const {c,n}=await hitung(),p=kini();if(!c.length&&!n.length){k.textContent='Belum ada catatan atau nilai di semester ini.';return tulis()}
      const brs=(a,f)=>a.map(f).filter(Boolean).join('\n'),cp=c.filter(x=>x.capaian);
      kotak.ringkasan.value=c.length?`${s.nama} mengikuti ${c.length} pertemuan pada ${p.nama.toLowerCase()}.\n\n${brs(c,x=>`${bacaTanggal(x.tanggal)}${x.mapel?`, ${x.mapel}`:''}: ${x.isi}`)}`:'';
      kotak.perkembangan.value=[cp.length?`Di awal semester: ${cp[0].capaian.toLowerCase()}. Pada pertemuan terakhir: ${cp.at(-1).capaian.toLowerCase()}.`:'',n.length?`Hasil latihan:\n${brs(n,x=>`${x.judul} (${x.mapel}): ${Number(x.nilai).toLocaleString('id-ID')}`)}`:''].filter(Boolean).join('\n\n');
      kotak.kesulitan.value=brs(c.filter(x=>x.kesulitan),x=>`${x.mapel?x.mapel+': ':''}${x.kesulitan.replace(/[.\s]+$/,'')}.${x.metode?` Cara mendampingi: ${x.metode.replace(/[.\s]+$/,'')}.`:''}`);
      Object.values(kotak).forEach(x=>x.value=x.value.slice(0,5000));kotor=true;tulis();k.textContent='Tersusun dari catatan. Rapikan kalimatnya dan isi saran sebelum diterbitkan.'};
    const simpan=async st=>{if(st==='Terbit'&&!BAGIAN.some(([b])=>kotak[b].value.trim())){k.textContent='Isi laporannya dulu.';return}
      if(rekap.pertemuan===undefined)await hitung();if(await kabarkan(k,()=>F.setDoc(ref(),{semester:kini().nama,...Object.fromEntries(BAGIAN.map(([b])=>[b,kotak[b].value.trim()])),rekap,status:st,oleh:user.nama,diubah:waktu()}),st==='Terbit'?'Laporan terbit. Orang tua sudah bisa membacanya.':'Draf tersimpan')){status=st;kotor=false;tarik.hidden=st!=='Terbit';tulis()}};
    const tarik=tombol('Tarik kembali jadi draf','btn line',()=>simpan('Draf'));tarik.hidden=true;let lama='0';
    pil.onchange=()=>{if(kotor&&!confirm('Perubahan belum disimpan. Pindah semester?')){pil.value=lama;return}lama=pil.value;k.textContent='';muat()};
    wadah.append(el('div',{className:'penuh aksi'},tombol('Simpan draf','btn line',()=>simpan('Draf')),tombol('Terbitkan ke orang tua','btn dark',()=>simpan('Terbit')),tarik,unduh(async()=>{if(rekap.pertemuan===undefined)await hitung();return {semester:kini().nama,rekap,status:kotor?'Draf':status,oleh:user.nama,...Object.fromEntries(BAGIAN.map(([b])=>[b,kotak[b].value]))}},k,'Unduh PDF','btn line')),k);
    muat().catch(e=>{console.error(e);k.textContent='Laporan belum bisa dimuat.'});
    return el('div',{},el('div',{className:'aturSem'},el('div',{},el('label',{className:'t',htmlFor:pil.id,textContent:'Semester'}),pil),tombol('Susun dari catatan','btn dark',dariCatatan)),stat,wadah)};
  const wa=(isi,t)=>el('a',{className:'btn line',target:'_blank',rel:'noopener',textContent:t,href:`https://wa.me/${ctx.wa}?text=${encodeURIComponent(`Halo Grow Edu, saya ${user.nama}, orang tua/wali ${s.nama} (${s.nomor??'-'}). ${isi}`)}`});

  /* Data siswa dan orang tua yang terhubung */
  const data=()=>{const kd=kabar(),kw=kabar(),n=el('div');const f=isian([{k:'nama',label:'Nama lengkap anak',maks:80,wajib:true,awal:s.nama,tetap:true},{k:'jenjang',label:'Jenjang',jenis:'pilih',opsi:JENJANG,awal:s.jenjang,tetap:true},{k:'program',label:'Program',jenis:'pilih',opsi:PROGRAM,awal:s.program,tetap:true},{k:'buku',label:'Buku acuan',maks:200,penuh:true,awal:s.buku??'',tetap:true}],'Simpan data',async v=>{await F.updateDoc(F.doc(db,'siswa',s.id),v);return 'Data siswa tersimpan'});
    const daftar=el('div');ctx.saatOrtu(ortu=>{const nama=new Map(ortu.map(o=>[o.email,o.nama]));daftar.isi=()=>daftar.replaceChildren(...(s.wali.length?s.wali.map(e=>el('div',{className:'waliBaris'},el('span',{textContent:nama.has(e)?`${nama.get(e)}, ${e}`:`${e} (akun sudah dicabut)`}),hapus('Putuskan','Ya, putuskan',()=>kabarkan(kw,()=>F.updateDoc(F.doc(db,'siswa',s.id),{wali:F.arrayRemove(e)}),'')))):[info('Belum ada orang tua yang terhubung.')]));daftar.isi()});
    ctx.segar=()=>daftar.isi?.();
    const h=isian([{k:'email',label:'Email akun orang tua',maks:120,wajib:true},{k:'anak',label:'Nama anak menurut orang tua',maks:80,wajib:true,bantu:'Harus sama dengan nama siswa di atas, supaya laporan tidak salah alamat.'}],'Hubungkan orang tua',async v=>{const e=v.email.toLowerCase(),salah=p=>{throw Object.assign(new Error(p),{pesan:p})};
      if(rapi(v.anak)!==rapi(s.nama))salah(`Nama anak tidak sama dengan data siswa ${s.nomor??''}. Periksa lagi sebelum menghubungkan.`);if(!ctx.ortu.some(o=>o.email===e))salah('Email itu belum terdaftar sebagai Orang tua/Wali.');if(s.wali.length>=4)salah('Paling banyak 4 orang tua atau wali.');
      await F.updateDoc(F.doc(db,'siswa',s.id),{wali:F.arrayUnion(e)});return 'Orang tua terhubung'});
    n.append(f.f,el('h3',{textContent:'Orang tua atau wali'}),daftar,kw,h.f);
    n.append(hapus('Hapus siswa','Ya, hapus siswa dan semua datanya',async()=>{
      // Data psikologis dihapus lebih dulu, jadi kalau tidak berhak tidak ada data lain yang terlanjur hilang
      let psi=['psikologis','rangkuman','persetujuan'];if(user.role!=='superadmin')try{if(!(await F.getDoc(F.doc(akar('persetujuan'),'psikologis'))).exists())psi=[];else await F.getDocs(akar('psikologis'))}catch(e){console.error(e);kd.textContent=e.code==='permission-denied'?'Siswa ini punya data psikologis. Hanya pemantau psikologis atau Super Admin yang bisa menghapusnya.':'Belum berhasil. Periksa koneksi, lalu coba lagi.';return}
      return kabarkan(kd,async()=>{await hapusPresensi(ctx,s.id);for(const c of[...psi,'catatan','tugas','nilai','jadwal','aktivitas','laporan'])for(;;){const q=await F.getDocs(F.query(akar(c),F.limit(200)));if(!q.docs.length)break;const b=F.writeBatch(db);q.docs.forEach(x=>b.delete(x.ref));await b.commit()}await F.deleteDoc(F.doc(db,'siswa',s.id))},'')}),kd);return n};

  return bagian(`Data ${s.nama}`,staf?[['catatan','Catatan',catatan],['tugas','PR',tugas],['nilai','Latihan',nilai],['jadwal','Jadwal',jadwal],['psikologis','Psikologis',()=>psikologis(ctx,s)],['laporan','Laporan',laporan],['data','Data & orang tua',data]]:[['jadwal','Jadwal',jadwal],['catatan','Aktivitas',catatan],['tugas','PR',tugas],['nilai','Hasil latihan',nilai],['laporan','Laporan',laporan],['masukan','Masukan',()=>masukanOrtu(ctx,s)]])};

export const barisTugas=({F,hapus,kabarkan},d,staf,denganNama)=>{const k=kabar(),telat=d.tenggat&&d.tenggat<tanggalLokal()&&d.status!==STATUS[2];let st;
  if(staf){st=el('select',{className:'isian'},...STATUS.map(x=>el('option',{textContent:x})));st.value=d.status;st.setAttribute('aria-label',`Status ${d.judul}`);st.onchange=()=>kabarkan(k,()=>F.updateDoc(d.ref,{status:st.value}),'Tersimpan')}else st=el('span',{className:'cap',textContent:d.status});
  return el('article',{className:`butir pr${d.status===STATUS[2]?' beres':''}`},el('div',{},el('h3',{textContent:d.judul}),info([denganNama?`${d.namaSiswa} (${d.siswa})`:'',d.mapel,d.tenggat?`${telat?'lewat tenggat':'dikumpulkan'} ${bacaTanggal(d.tenggat)}`:'',`dari ${d.dari==='ortu'?'orang tua':'pengajar'}`].filter(Boolean).join(', ')),d.catatan?el('p',{textContent:d.catatan}):null),el('div',{},st,k,staf||(d.dari==='ortu'&&d.status===STATUS[0])?hapus('Hapus','Ya, hapus',()=>kabarkan(k,()=>F.deleteDoc(d.ref),'')):null))};
