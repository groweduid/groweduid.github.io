// Jadwal mengajar mingguan. Pengajar mengisi jam bisa dan jam terpakai; Super Admin dan Admin memilih guru yang luang untuk privat.
// Satu dokumen per guru: mengajar/{email} = {nama, isi:[jam bisa dan kelas], privat:[penugasan dari admin]}
import {el,HARI,info,kabar,isian} from '/alat.js?v=25';
const JENIS={bisa:'Bisa mengajar',kelas:'Sudah ada kelas'},galat=p=>Object.assign(new Error(p),{pesan:p});
const tabrak=(a,b)=>a.hari===b.hari&&a.mulai<b.selesai&&b.mulai<a.selesai;
const menit=x=>{const f=t=>{const[a,b]=t.split(':').map(Number);return a*60+b};return f(x.selesai)-f(x.mulai)};
const jam=x=>`${HARI[x.hari]}, ${x.mulai} sampai ${x.selesai}`;
const urut=(a,b)=>a.hari-b.hari||a.mulai.localeCompare(b.mulai);
/* Keadaan seorang guru pada jam yang diminta */
export const cekLuang=(d,x)=>{const b=[...(d?.isi??[]).filter(i=>i.jenis==='kelas'),...(d?.privat??[])].find(i=>tabrak(i,x));if(b)return {luang:false,ket:`Bentrok dengan ${b.nama?`privat ${b.nama}`:b.ket||'kelas lain'}, ${b.mulai} sampai ${b.selesai}`};
  const bisa=(d?.isi??[]).filter(i=>i.jenis==='bisa'),pas=bisa.some(i=>i.hari===x.hari&&i.mulai<=x.mulai&&i.selesai>=x.selesai);return pas?{luang:true,ket:'Luang'}:{luang:false,ket:bisa.length?'Di luar jam yang bisa':'Belum mengisi jam bisa mengajar'}};

export function jadwalMengajar(ctx,wadah){
  const {F,db,user,hapus,kabarkan}=ctx,atasan=['superadmin','admin'].includes(user.role),dok=e=>F.doc(db,'mengajar',e);
  let data=new Map(),staf=[{email:user.email,nama:user.nama,role:user.role}];
  const list=el('div'),k0=kabar();
  /* Baca lalu tulis dalam satu transaksi, supaya dua orang tidak mengisi jam yang sama */
  const ubah=(g,f)=>F.runTransaction(db,async t=>{const s=await t.get(dok(g.email)),d=s.exists()?s.data():{isi:[],privat:[]},n={isi:d.isi??[],privat:d.privat??[]};f(n,t);t.set(dok(g.email),{nama:g.nama,isi:n.isi,privat:n.privat,diubah:F.serverTimestamp()})});
  const cekJam=v=>{if(v.selesai<=v.mulai)throw galat('Jam selesai harus setelah jam mulai.')};
  const bidangJam=[{k:'hari',label:'Hari',jenis:'pilih',opsi:HARI.map((h,i)=>[String(i),h]),tetap:true},{k:'mulai',label:'Mulai',jenis:'jam',wajib:true},{k:'selesai',label:'Selesai',jenis:'jam',wajib:true}];

  const f=isian([...(atasan?[{k:'guru',label:'Pengajar',jenis:'pilih',opsi:[[user.email,user.nama]],tetap:true}]:[]),{k:'jenis',label:'Keterangan jam',jenis:'pilih',opsi:Object.entries(JENIS),tetap:true},...bidangJam,{k:'ket',label:'Catatan (boleh kosong)',maks:80}],'Simpan jam',async v=>{
    cekJam(v);const x={id:crypto.randomUUID(),jenis:v.jenis,hari:Number(v.hari),mulai:v.mulai,selesai:v.selesai,ket:v.ket},g=staf.find(s=>s.email===(v.guru??user.email));
    await ubah(g,n=>{const b=x.jenis==='bisa'?n.isi.find(i=>i.jenis==='bisa'&&tabrak(i,x)):[...n.isi.filter(i=>i.jenis==='kelas'),...n.privat].find(i=>tabrak(i,x));
      if(b)throw galat(`Bentrok dengan ${b.nama?`privat ${b.nama}`:(b.jenis==='bisa'?'jam yang sudah diisi':'kelas lain')}: ${jam(b)}.`);if(n.isi.length>=60)throw galat('Terlalu banyak jam. Hapus yang tidak dipakai dulu.');n.isi.push(x)});
    return `Tersimpan: ${jam(x)}`});
  const tambah=el('button',{className:'btn dark',type:'button',textContent:'Tambah jam'});f.f.hidden=true;tambah.setAttribute('aria-expanded',false);
  tambah.onclick=()=>{f.f.hidden=!f.f.hidden;tambah.textContent=f.f.hidden?'Tambah jam':'Tutup formulir';tambah.setAttribute('aria-expanded',!f.f.hidden);if(!f.f.hidden)f.f.querySelector('select').focus()};

  /* Pencarian guru luang, khusus Super Admin dan Admin */
  const cari=el('section',{hidden:!atasan}),hasil=el('div');let diminta=null;
  const c=isian([...bidangJam.map(b=>({...b,tetap:true})),{k:'siswa',label:'Siswa (pilih saat menugaskan)',jenis:'pilih',opsi:[['','Belum dipilih']],tetap:true}],'Cari guru yang luang',async v=>{cekJam(v);diminta={hari:Number(v.hari),mulai:v.mulai,selesai:v.selesai};gambarHasil();return ''});
  const beban=d=>({n:d?.privat?.length??0,m:(d?.privat??[]).reduce((a,p)=>a+menit(p),0)}),bacaBeban=b=>b.n?`${b.n} privat, ${(b.m/60).toLocaleString('id-ID',{maximumFractionDigits:1})} jam seminggu`:'Belum ada privat';
  const tugaskan=(g,k)=>kabarkan(k,async()=>{const s=(ctx.siswa??[]).find(s=>s.id===c.n.siswa.value),x={...diminta};if(!s){hasilKabar('Pilih siswanya dulu.');c.n.siswa.focus();return}
    const ganda=[...data].flatMap(([e,d])=>(d.privat??[]).map(p=>({...p,guru:d.nama}))).find(p=>p.siswa===s.id&&tabrak(p,x));if(ganda)return hasilKabar(`${s.nama} sudah punya privat dengan ${ganda.guru}, ${jam(ganda)}.`);
    const id=crypto.randomUUID();let tolak='';
    await ubah(g,(n,t)=>{const l=cekLuang(n,x);if(!l.luang){tolak=l.ket;return}n.privat.push({id,...x,nama:s.nama,siswa:s.id,jadwal:id,oleh:user.nama});t.set(F.doc(db,'siswa',s.id,'jadwal',id),{...x,tempat:'Les',kegiatan:`Privat dengan ${g.nama}`.slice(0,80),oleh:user.nama,dibuat:F.serverTimestamp()})});
    hasilKabar(tolak?`Jam ${g.nama} baru saja berubah. ${tolak}.`:`${g.nama} mengajar privat ${s.nama}, ${jam(x)}. Jadwalnya juga muncul di halaman orang tua.`)},null);
  const kh=kabar(),hasilKabar=t=>{kh.textContent=t};
  const gambarHasil=()=>{if(!diminta)return hasil.replaceChildren();
    const a=staf.map(g=>({g,l:cekLuang(data.get(g.email),diminta),b:beban(data.get(g.email))})).filter(x=>x.g.role==='pengajar'||data.get(x.g.email)?.isi?.length).sort((p,q)=>q.l.luang-p.l.luang||p.b.m-q.b.m||p.g.nama.localeCompare(q.g.nama,'id')),n=a.filter(x=>x.l.luang).length;
    hasil.replaceChildren(el('h3',{className:'subR',textContent:`${jam(diminta)}: ${n?`${n} guru luang`:'belum ada guru yang luang'}`}),...(n>1?[info('Yang jam privatnya paling sedikit ada di urutan atas.')]:[]),...a.map(({g,l,b})=>{const k=kabar();return el('article',{className:'butir guruL'},el('div',{},el('h3',{textContent:g.nama}),info(bacaBeban(b)),el('span',{className:`cap${l.luang?'':' awas'}`,textContent:l.ket})),el('div',{},l.luang?el('button',{className:'btn dark',type:'button',textContent:'Pilih guru ini',onclick:async e=>{const t=e.currentTarget;t.disabled=true;kh.textContent='';await tugaskan(g,k);t.disabled=false}}):null,k))}))};
  const isiSiswa=()=>{const p=c.n.siswa.value,s=ctx.siswa??[],o=x=>el('option',{value:x.id,textContent:`${x.nama} (${x.nomor??'tanpa nomor'})`}),pr=s.filter(x=>x.program==='Privat'),ln=s.filter(x=>x.program!=='Privat'),g=(t,a)=>a.length?[el('optgroup',{label:t},...a.map(o))]:[];
    c.n.siswa.replaceChildren(el('option',{value:'',textContent:'Belum dipilih'}),...g('Program Privat',pr),...g('Program lain',ln));c.n.siswa.value=s.some(x=>x.id===p)?p:''};
  cari.append(el('h2',{className:'kecilH',textContent:'Cari guru untuk privat'}),info('Guru dianggap luang kalau jamnya ada di dalam jam bisa mengajar dan tidak bentrok dengan kelas atau privat lain.'),c.f,kh,hasil);

  const kartu=g=>{const d=data.get(g.email),k=kabar(),semua=[...(d?.isi??[]),...(d?.privat??[]).map(p=>({...p,jenis:'privat'}))].sort(urut);
    return el('section',{className:'guruJ'},el('h3',{className:'subR',textContent:g.nama}),info(g.dicabut?'Akunnya sudah dicabut. Pindahkan privatnya ke guru lain.':bacaBeban(beban(d))),
      ...(semua.length?semua.map(x=>{const p=x.jenis==='privat',s=p&&(ctx.siswa??[]).find(s=>s.id===x.siswa),hilang=p&&ctx.siswa&&s?.nama!==x.nama;
        return el('article',{className:'butir jad jamG'},el('b',{textContent:HARI[x.hari]}),el('span',{textContent:`${x.mulai} sampai ${x.selesai}`}),el('div',{},el('span',{className:`cap ${p?'mango':x.jenis==='kelas'?'awas':''}`,textContent:p?`Privat ${x.nama}`:JENIS[x.jenis]}),x.ket?info(x.ket):null,hilang?info(s?`Nama siswa sekarang ${s.nama}.`:'Siswa ini sudah tidak terdaftar. Lepas supaya jamnya kosong lagi.'):null),
          p?(atasan?hapus('Lepas','Ya, lepas',()=>kabarkan(k,()=>ubah(g,(n,t)=>{n.privat=n.privat.filter(i=>i.id!==x.id);t.delete(F.doc(db,'siswa',x.siswa,'jadwal',x.jadwal))}),'')):null):hapus('Hapus','Ya, hapus',()=>kabarkan(k,()=>ubah(g,n=>{n.isi=n.isi.filter(i=>i.id!==x.id)}),'')))}):[el('p',{className:'kosongKecil',textContent:'Belum mengisi jam mengajar.'})]),k)};
  const gambar=()=>{const cabut=atasan?[...data].filter(([e,d])=>d.privat?.length&&!staf.some(s=>s.email===e)).map(([email,d])=>({email,nama:d.nama,dicabut:true})):[];
    list.replaceChildren(...[...staf.filter(g=>!atasan||g.role==='pengajar'||data.has(g.email)),...cabut].map(kartu));if(atasan&&!list.children.length)list.append(el('p',{className:'kosongKecil',textContent:'Belum ada akun Pengajar. Tambahkan lewat menu Akun.'}));gambarHasil()};
  const salah=e=>{console.error(e);list.replaceChildren(el('p',{className:'kosongKecil',textContent:e.code==='permission-denied'?'Jadwal mengajar belum bisa dibuka. Pasang aturan Firestore terbaru.':'Data belum bisa dimuat. Periksa koneksi, lalu muat ulang.'}))};
  if(atasan){F.onSnapshot(F.collection(db,'mengajar'),s=>{data=new Map(s.docs.map(d=>[d.id,d.data()]));gambar()},salah);
    F.onSnapshot(F.collection(db,'akses'),s=>{staf=s.docs.map(d=>({email:d.id,...d.data()})).filter(d=>d.role!=='ortu').sort((a,b)=>a.nama.localeCompare(b.nama,'id'));const p=f.n.guru.value;f.n.guru.replaceChildren(...staf.map(g=>el('option',{value:g.email,textContent:g.nama})));f.n.guru.value=staf.some(g=>g.email===p)?p:staf[0]?.email??'';gambar()},salah)}
  else F.onSnapshot(dok(user.email),s=>{data=s.exists()?new Map([[user.email,s.data()]]):new Map();gambar()},salah);
  const lama=ctx.siswaBerubah;ctx.siswaBerubah=()=>{lama?.();isiSiswa();gambar()};isiSiswa();
  /* Dipanggil dari menu Pendaftar */
  if(atasan)ctx.cariGuru=d=>{const h=HARI.indexOf(String(d.hari??'').split(',')[0].trim());if(h>=0)c.n.hari.value=String(h);if(/^\d\d:\d\d$/.test(d.jam??'')){c.n.mulai.value=d.jam;const[a,b]=d.jam.split(':').map(Number);c.n.selesai.value=`${String(Math.min(23,a+1)).padStart(2,'0')}:${String(a>22?59:b).padStart(2,'0')}`}ctx.bukaRuang('mengajar');scrollTo({top:0});if(c.n.mulai.value)c.f.requestSubmit();else c.n.mulai.focus()};
  wadah.append(el('div',{className:'kepala'},el('h1',{textContent:'Jadwal mengajar'}),tambah),info(atasan?'Jadwal ini berulang tiap minggu.':'Isi jam Anda bisa mengajar dan jam yang sudah terpakai kelas. Jadwal ini berulang tiap minggu, dan dipakai admin untuk memilih guru privat tanpa bentrok.'),f.f,k0,cari,el('h2',{className:'kecilH',textContent:atasan?'Jadwal semua pengajar':'Jadwal saya',style:'margin-top:36px'}),list);
}
