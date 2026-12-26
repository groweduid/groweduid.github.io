// Alat bersama untuk ruang pengajar dan orang tua.
import {SKRIP} from '/firebase.js?v=24';
export const el=(t,p={},...anak)=>{const n=Object.assign(document.createElement(t),p);n.append(...anak.filter(x=>x!=null));return n};
export const JENJANG=['TK','SD','SMP','SMA'],PROGRAM=['Pendampingan PR','Belajar kelompok','Persiapan ujian','Privat','Calistung'],HARI=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
export const tanggalLokal=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const bacaTanggal=s=>{const[a,b,c]=String(s??'').split('-').map(Number);return a?new Date(a,b-1,c).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):''};
export const rapi=s=>String(s??'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
/* Semester ganjil Juli sampai Desember, genap Januari sampai Juni */
export const semester=(d=new Date())=>{const y=d.getFullYear(),g=d.getMonth()>=6;return g?{id:`${y}-1`,nama:`Semester ganjil ${y}/${y+1}`,dari:`${y}-07-01`,sampai:`${y}-12-31`}:{id:`${y-1}-2`,nama:`Semester genap ${y-1}/${y}`,dari:`${y}-01-01`,sampai:`${y}-06-30`}};
export const daftarSemester=()=>{const o=[],d=new Date();for(let i=0;i<4;i++)o.push(semester(new Date(d.getFullYear(),d.getMonth()-6*i,1)));return o};
export const tautan=(u,t)=>/^https:\/\//.test(u??'')?el('a',{href:u,target:'_blank',rel:'noopener',textContent:t}):null;
export const info=t=>el('p',{className:'kecil',textContent:t});
export const kabar=()=>{const p=el('p',{className:'info'});p.setAttribute('role','status');return p};

/* Formulir dari daftar bidang. kirim(nilai) mengembalikan true kalau berhasil. */
let nomorForm=0;
export const isian=(bidang,tombol,kirim)=>{
  const f=el('form',{className:'kotak',noValidate:true}),id=++nomorForm,k=kabar(),b=el('button',{className:'btn dark',type:'submit',textContent:tombol}),n={};
  bidang.forEach(x=>{
    const c=x.jenis==='panjang'?el('textarea',{rows:x.baris??3,maxLength:x.maks??1500}):x.jenis==='pilih'?el('select',{},...x.opsi.map(o=>Array.isArray(o)?el('option',{value:o[0],textContent:o[1]}):el('option',{textContent:o}))):el('input',{type:{tanggal:'date',jam:'time',angka:'number',file:'file',url:'url'}[x.jenis]??'text',autocomplete:'off'});
    if(x.jenis==='angka'){c.min=0;c.max=x.maks??100;c.step='any';c.inputMode='decimal'}else if(!x.jenis)c.maxLength=x.maks??120;if(x.terima)c.accept=x.terima;if(x.banyak)c.multiple=true;
    c.className='isian';c.id=`f${id}-${x.k}`;if(x.awal!==undefined)c.value=x.awal;n[x.k]=c;
    f.append(el('div',{className:x.penuh||x.jenis==='panjang'?'penuh':''},el('label',{className:'t',htmlFor:c.id,textContent:x.label}),c,x.bantu?info(x.bantu):null))});
  f.append(el('div',{className:'penuh'},b,k));
  f.onsubmit=async e=>{e.preventDefault();if(b.disabled)return;
    for(const x of bidang){const c=n[x.k];if(x.wajib&&!c.value.trim()){k.textContent=`Isi ${x.label.toLowerCase()}.`;return c.focus()}if(c.value&&!c.checkValidity()){k.textContent=`${x.label} belum benar.`;return c.focus()}}
    const v={};bidang.forEach(x=>{const c=n[x.k];v[x.k]=x.jenis==='file'?(x.banyak?[...c.files]:c.files[0]??null):x.jenis==='angka'?(c.value===''?null:Number(c.value)):c.value.trim()});
    b.disabled=true;k.textContent='Menyimpan';
    try{const h=await kirim(v,k);if(h!==false){bidang.forEach(x=>{if(!x.tetap)n[x.k].value=x.awal??(x.jenis==='pilih'?n[x.k].options[0]?.value??'':'')});k.textContent=typeof h==='string'?h:'Tersimpan';const t=k.textContent;setTimeout(()=>{if(k.textContent===t)k.textContent=''},5000)}}
    catch(x){console.error(x);k.textContent=x.pesan??(x.code==='permission-denied'?'Akun Anda tidak punya izin untuk ini.':'Belum tersimpan. Periksa koneksi, lalu coba lagi.')}
    b.disabled=false};
  return {f,n,k}};

/* Daftar yang selalu mengikuti isi database */
export const pantau=(F,q,urut,baris,kosong)=>{const n=el('div',{className:'baris2'});n.data=[];
  n.henti=F.onSnapshot(q,s=>{n.data=s.docs.map(d=>({id:d.id,ref:d.ref,...d.data({serverTimestamps:'estimate'})})).sort(urut);n.replaceChildren(...(n.data.length?n.data.map(baris):[el('p',{className:'kosongKecil',textContent:kosong})]));n.onubah?.(n.data)},e=>{console.error(e);n.replaceChildren(el('p',{className:'kosongKecil',textContent:e.code==='permission-denied'?'Data ini belum bisa dibuka. Pasang aturan Firestore terbaru.':'Data belum bisa dimuat. Periksa koneksi, lalu muat ulang.'}))});return n};

/* Sub-menu; isi tiap bagian baru dibuat saat dibuka */
export const bagian=(label,daftar)=>{const m=el('div',{className:'saring sub'}),isi=el('div'),jadi={};m.setAttribute('role','group');m.setAttribute('aria-label',label);
  const buka=k=>{[...m.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));jadi[k]??=daftar.find(d=>d[0]===k)[2]();isi.replaceChildren(jadi[k])};
  daftar.forEach(([k,t])=>{const b=el('button',{type:'button',textContent:t,onclick:()=>buka(k)});b.dataset.k=k;m.append(b)});buka(daftar[0][0]);
  return {n:el('div',{},m,isi),henti:()=>Object.values(jadi).forEach(x=>[x,...x.querySelectorAll('*')].forEach(y=>y.henti?.()))}};

/* Cetak hanya bagian yang dipilih */
/* Margin halaman dibuat 0 supaya browser tidak menambahkan tanggal, judul, alamat situs, dan nomor halaman.
   Jarak tepinya diganti kepala dan kaki tabel kosong, yang berulang di setiap halaman. */
export const cetak=async(...isi)=>{const jarak=t=>el(t,{},el('tr',{},el('td',{}))),p=el('div',{id:'cetak'},el('style',{textContent:'@page{margin:0}'}),el('table',{},jarak('thead'),jarak('tfoot'),el('tbody',{},el('tr',{},el('td',{},el('img',{src:'/logo.png',alt:'Grow Edu',width:143,height:56}),...isi)))));document.body.append(p);
  const beres=()=>{p.remove();document.body.classList.remove('mencetak');removeEventListener('afterprint',beres)};await Promise.all([...p.querySelectorAll('img')].map(g=>g.decode().catch(()=>{})));document.body.classList.add('mencetak');addEventListener('afterprint',beres);window.print()};

/* Nomor siswa melanjutkan nomor terbesar yang masih terdaftar tahun ini, jadi kembali ke 001 kalau daftarnya kosong.
   Dibuat dalam satu transaksi, dan nomor yang sudah ada selalu dilewati, jadi tidak mungkin kembar. */
export const buatSiswa=async({F,db},{nama,jenjang,program,buku=''},wali=[])=>{const th=String(new Date().getFullYear()).slice(2),awal=`GE${th}`,akhir=Math.max(0,...(await F.getDocs(F.collection(db,'siswa'))).docs.filter(d=>d.id.startsWith(awal)).map(d=>Number(d.id.slice(4))||0));
  return F.runTransaction(db,async t=>{const c=F.doc(db,'setelan','nomor'),x=await t.get(c);let u=akhir+1,nomor;for(;;u++){nomor=awal+String(u).padStart(3,'0');if(!(await t.get(F.doc(db,'siswa',nomor))).exists())break}
    t.set(c,{...(x.exists()?x.data():{}),['t'+th]:u});t.set(F.doc(db,'siswa',nomor),{nomor,nama,jenjang,program,buku,wali,dibuat:F.serverTimestamp()});return nomor})};

/* Unggah file ke Google Drive lewat Apps Script. Alamatnya diatur Super Admin di menu Situs. */
const MAKS=10*1024*1024,sudah=new WeakMap();
export const alamatSkrip=async ctx=>{const s=await ctx.F.getDoc(ctx.F.doc(ctx.db,'setelan','drive'));return (s.exists()&&s.data().url)||SKRIP};
export const unggah=async(ctx,file,jenis,nama=file.name)=>{if(sudah.has(file))return sudah.get(file);const salah=p=>Object.assign(new Error(p),{pesan:p});
  if(file.size>MAKS)throw salah('File terlalu besar. Maksimal 10 MB.');
  const url=await alamatSkrip(ctx);
  const data=await new Promise((y,x)=>{const r=new FileReader();r.onload=()=>y(r.result.split(',')[1]);r.onerror=x;r.readAsDataURL(file)});
  let h;try{h=await(await fetch(url,{method:'POST',body:JSON.stringify({token:await ctx.token(),nama,tipe:file.type,jenis,data})})).json()}catch(e){console.error(e);throw salah('File belum terkirim ke Google Drive. Periksa alamat Apps Script, lalu coba lagi.')}
  if(!h.ok)throw salah(h.pesan||'Google Drive menolak file ini.');sudah.set(file,h.url);return h.url};
export const PDFGAMBAR='.pdf,.png,.jpg,.jpeg';
export const TERIMA='.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg';
