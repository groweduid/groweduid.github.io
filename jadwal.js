// Jadwal materi: rencana mengajar per minggu, dilihat dan diatur semua pengajar.
import {el,HARI,JENJANG,PROGRAM,tanggalLokal,bacaTanggal,rapi,tautan,info,kabar,isian} from '/alat.js?v=24';
const geser=(t,n)=>{const[a,b,c]=t.split('-').map(Number);return tanggalLokal(new Date(a,b-1,c+n))};
const hariKe=t=>{const[a,b,c]=t.split('-').map(Number);return (new Date(a,b-1,c).getDay()+6)%7};
const senin=t=>geser(t,-hariKe(t)),SEMUA='Semua program';

export function jadwalMateri(ctx,wadah){
  const {F,db,user,hapus,kabarkan}=ctx,akar=F.collection(db,'rencana');
  let awal=senin(tanggalLokal()),data=[],materi=[],henti=null,siap=false;const ubah=new Map();
  const list=el('div'),ket=el('h2',{className:'kecilH'}),ringkas=el('p',{className:'rekap'}),k0=kabar();ringkas.setAttribute('role','status');

  /* Formulir yang sama untuk jadwal baru dan perubahan */
  const formulir=(d,tombol,simpan)=>{
    const f=isian([{k:'tanggal',label:'Tanggal',jenis:'tanggal',wajib:true,awal:d?.tanggal??tanggalLokal(),tetap:true},{k:'mulai',label:'Mulai',jenis:'jam',wajib:true,awal:d?.mulai??'',tetap:true},{k:'selesai',label:'Selesai (boleh kosong)',jenis:'jam',awal:d?.selesai??'',tetap:true},
      {k:'jenjang',label:'Jenjang',jenis:'pilih',opsi:JENJANG,awal:d?.jenjang??'SD',tetap:true},{k:'program',label:'Program',jenis:'pilih',opsi:[SEMUA,...PROGRAM],awal:d?.program??SEMUA,tetap:true},{k:'pengajar',label:'Pengajar',maks:80,wajib:true,awal:d?.pengajar??user.nama,tetap:true},
      {k:'materi',label:'Ambil dari menu Materi (boleh kosong)',jenis:'pilih',opsi:[['','Tulis sendiri']],penuh:true},{k:'mapel',label:'Mata pelajaran',maks:60,wajib:true,awal:d?.mapel??''},{k:'topik',label:'Materi yang diajarkan',maks:150,wajib:true,awal:d?.topik??''},{k:'catatan',label:'Catatan (boleh kosong)',jenis:'panjang',baris:2,maks:500,awal:d?.catatan??''}],tombol,
      async v=>{if(v.selesai&&v.selesai<=v.mulai){const p='Jam selesai harus setelah jam mulai.';throw Object.assign(new Error(p),{pesan:p})}return simpan(v)});
    let pilihan=d?.materi??'';const m=f.n.materi;
    f.segarkan=()=>{const kini=siap&&m.options.length>1?m.value:pilihan;m.replaceChildren(el('option',{value:'',textContent:'Tulis sendiri'}),...materi.map(x=>el('option',{value:x.id,textContent:`${x.mapel}, ${x.judul} (${x.jenjang})`})));m.value=materi.some(x=>x.id===kini)?kini:''};
    m.onchange=()=>{pilihan=m.value;const x=materi.find(x=>x.id===m.value);if(!x)return;f.n.mapel.value=x.mapel;f.n.topik.value=[x.judul,x.bab].filter(Boolean).join(', ').slice(0,150);if(JENJANG.includes(x.jenjang))f.n.jenjang.value=x.jenjang};
    f.segarkan();return f};
  const tambah=el('button',{className:'btn dark',type:'button',textContent:'Tambah jadwal'});
  const baru=formulir(null,'Simpan jadwal',async v=>{await F.addDoc(akar,{...v,diajarkan:false,oleh:user.nama,dibuat:F.serverTimestamp()});if(senin(v.tanggal)!==awal){awal=senin(v.tanggal);ikut()}return `Tersimpan untuk ${bacaTanggal(v.tanggal)}`});
  baru.f.hidden=true;tambah.setAttribute('aria-expanded',false);tambah.onclick=()=>{baru.f.hidden=!baru.f.hidden;tambah.textContent=baru.f.hidden?'Tambah jadwal':'Tutup formulir';tambah.setAttribute('aria-expanded',!baru.f.hidden);if(!baru.f.hidden)baru.n.tanggal.focus()};

  const siapa=el('select',{className:'isian'},...['Semua pengajar','Jadwal saya'].map(t=>el('option',{textContent:t}))),jen=el('select',{className:'isian'},...['Semua jenjang',...JENJANG].map(t=>el('option',{textContent:t})));
  siapa.setAttribute('aria-label','Pengajar');jen.setAttribute('aria-label','Jenjang');siapa.onchange=jen.onchange=()=>gambar();

  const kartu=d=>{const k=kabar(),m=materi.find(x=>x.id===d.materi);
    if(ubah.has(d.id))return el('article',{className:'butir'},ubah.get(d.id),el('button',{className:'tipis biasa',type:'button',textContent:'Batal mengubah',onclick:()=>{ubah.delete(d.id);gambar()}}));
    const tb=(t,f)=>el('button',{className:'tipis biasa',type:'button',textContent:t,onclick:f});
    return el('article',{className:`butir rencana${d.diajarkan?' beres':''}`},el('b',{textContent:d.selesai?`${d.mulai} sampai ${d.selesai}`:d.mulai}),
      el('div',{},el('h3',{textContent:d.topik}),info([d.mapel,d.jenjang,d.program,d.pengajar].join(', ')),d.catatan?el('p',{className:'alinea',textContent:d.catatan}):null,d.diajarkan?el('span',{className:'cap',textContent:'Sudah diajarkan'}):null,tautan(m?.tautan,'Buka file materi')),
      el('div',{className:'aksiR'},tb(d.diajarkan?'Batalkan tanda':'Tandai sudah diajarkan',()=>kabarkan(k,()=>F.updateDoc(d.ref,{diajarkan:!d.diajarkan}),'')),
        tb('Ubah',()=>{const f=formulir(d,'Simpan perubahan',async v=>{await F.updateDoc(d.ref,v);ubah.delete(d.id);gambar();return ''});ubah.set(d.id,f.f);gambar();f.n.topik.focus()}),
        tb('Salin ke minggu depan',()=>kabarkan(k0,()=>F.addDoc(akar,{...Object.fromEntries(['mulai','selesai','jenjang','program','pengajar','materi','mapel','topik','catatan'].map(x=>[x,d[x]??''])),tanggal:geser(d.tanggal,7),diajarkan:false,oleh:user.nama,dibuat:F.serverTimestamp()}),`Tersalin ke ${bacaTanggal(geser(d.tanggal,7))}`)),
        hapus('Hapus','Ya, hapus',()=>kabarkan(k,()=>F.deleteDoc(d.ref),'')),k))};
  const gambar=()=>{const x=data.filter(d=>(!siapa.selectedIndex||rapi(d.pengajar)===rapi(user.nama))&&(!jen.selectedIndex||d.jenjang===jen.value)),kini=tanggalLokal();
    ket.textContent=`${awal===senin(kini)?'Minggu ini, ':''}${bacaTanggal(awal)} sampai ${bacaTanggal(geser(awal,6))}`;ringkas.textContent=x.length?`${x.length} jadwal, ${x.filter(d=>d.diajarkan).length} sudah diajarkan.`:'';
    list.replaceChildren(...(x.length?HARI.flatMap((h,i)=>{const t=geser(awal,i),a=x.filter(d=>d.tanggal===t);return a.length?[el('section',{className:'hariR'},el('h3',{textContent:`${h}, ${bacaTanggal(t)}${t===kini?' (hari ini)':''}`}),...a.map(kartu))]:[]}):[el('p',{className:'kosongKecil',textContent:data.length?'Tidak ada yang cocok.':'Belum ada jadwal materi di minggu ini.'})]))};
  const ikut=()=>{henti?.();data=[];ubah.clear();gambar();henti=F.onSnapshot(F.query(akar,F.where('tanggal','>=',awal),F.where('tanggal','<=',geser(awal,6))),s=>{data=s.docs.map(d=>({id:d.id,ref:d.ref,...d.data()})).sort((a,b)=>a.tanggal.localeCompare(b.tanggal)||a.mulai.localeCompare(b.mulai));gambar()},
    e=>{console.error(e);list.replaceChildren(el('p',{className:'kosongKecil',textContent:e.code==='permission-denied'?'Jadwal materi belum bisa dibuka. Pasang aturan Firestore terbaru.':'Data belum bisa dimuat. Periksa koneksi, lalu muat ulang.'}))})};
  const pindah=(t,f)=>el('button',{className:'btn line',type:'button',textContent:t,onclick:()=>{awal=f();k0.textContent='';ikut()}});
  F.onSnapshot(F.collection(db,'materi'),s=>{materi=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>`${a.mapel}${a.judul}`.localeCompare(`${b.mapel}${b.judul}`,'id'));baru.segarkan();siap=true;gambar()},e=>console.error(e));
  wadah.append(el('div',{className:'kepala'},el('h1',{textContent:'Jadwal materi'}),tambah),baru.f,el('div',{className:'aturP'},pindah('Sebelumnya',()=>geser(awal,-7)),pindah('Minggu ini',()=>senin(tanggalLokal())),pindah('Berikutnya',()=>geser(awal,7)),el('div',{},siapa),el('div',{},jen)),ket,ringkas,k0,list);
  ikut();
}
