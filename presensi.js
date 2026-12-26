// Presensi harian yang tersimpan di sistem, dan Excel untuk dicetak atau disimpan sebagai cadangan.
// Satu dokumen per tanggal: presensi/{tanggal}.isi.{nomor siswa} = {s, nama, oleh, waktu}
import {el,tanggalLokal,bacaTanggal,rapi,info,kabar} from '/alat.js?v=25';
const KODE=[['H','Hadir'],['I','Izin'],['S','Sakit'],['A','Alpa']];
const namaBulan=b=>{const[y,m]=b.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('id-ID',{month:'long',year:'numeric'})};
const akhir=b=>{const[y,m]=b.split('-').map(Number);return new Date(y,m,0).getDate()};
const bulanIni=()=>tanggalLokal().slice(0,7);
const rentang=({F,db},b)=>F.query(F.collection(db,'presensi'),F.where('tanggal','>=',`${b}-01`),F.where('tanggal','<=',`${b}-31`));
let alat;const muat=()=>alat??=new Promise((y,x)=>{if(window.ExcelJS)return y();const s=document.createElement('script');s.src='/exceljs.js?v=25';s.onload=y;s.onerror=()=>{s.remove();alat=null;x(new Error('exceljs.js gagal dimuat'))};document.head.append(s)});

/* hari=null berarti lembar kosong; kalau diisi, jadi rekap dari sistem */
export async function unduhExcel(ctx,bulan,rekap){
  await muat();const siswa=[...(ctx.siswa??[])],hari=rekap?(await ctx.F.getDocs(rentang(ctx,bulan))).docs.map(d=>d.data()).sort((a,b)=>a.tanggal.localeCompare(b.tanggal)):[];
  const wb=new ExcelJS.Workbook();wb.creator='Grow Edu';wb.created=new Date();
  const garis={style:'thin',color:{argb:'FF9DB8A8'}},kotak={top:garis,left:garis,bottom:garis,right:garis},isi=w=>({type:'pattern',pattern:'solid',fgColor:{argb:'FF'+w}}),tengah={horizontal:'center',vertical:'middle'};
  const kepala=(ws,r)=>{const b=ws.getRow(r);b.height=24;b.eachCell(c=>{c.font={name:'Calibri',bold:true,color:{argb:'FFFFFFFF'},size:10};c.fill=isi('0B4B50');c.border=kotak;c.alignment={...tengah,wrapText:true}})};
  const n=akhir(bulan),[y,m]=bulan.split('-').map(Number),A=5,kol=i=>ws.getColumn(i).letter;
  const ws=wb.addWorksheet('Presensi',{views:[{state:'frozen',xSplit:3,ySplit:4}],pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,printTitlesRow:'4:4',margins:{left:.3,right:.3,top:.4,bottom:.5,header:.2,footer:.25}},headerFooter:{oddFooter:'&LGrow Edu&RHalaman &P dari &N'}});
  ws.columns=[{width:5},{width:11},{width:28},{width:9},...Array.from({length:n},()=>({width:3.7})),...KODE.map(()=>({width:6.5}))];
  ws.getCell('A1').value=`${rekap?'Rekap presensi':'Presensi siswa'} Grow Edu`;ws.getCell('A1').font={name:'Calibri',bold:true,size:16,color:{argb:'FF02302D'}};ws.getRow(1).height=24;
  ws.getCell('A2').value=`${namaBulan(bulan)}. H = hadir, I = izin, S = sakit, A = alpa.${rekap?` Diunduh ${bacaTanggal(tanggalLokal())}.`:''}`;
  ws.getRow(4).values=['No','Nomor','Nama siswa','Jenjang',...Array.from({length:n},(_,i)=>i+1),...KODE.map(k=>k[1])];kepala(ws,4);
  const minggu=new Set(Array.from({length:n},(_,i)=>i+1).filter(d=>new Date(y,m-1,d).getDay()===0)),peta=new Map(hari.map(h=>[Number(h.tanggal.slice(8)),h.isi??{}]));
  siswa.forEach((s,i)=>{const r=5+i,b=ws.getRow(r);b.height=20;b.values=[i+1,s.nomor??'-',s.nama,s.jenjang,...Array.from({length:n},(_,d)=>peta.get(d+1)?.[s.id]?.s??null)];
    KODE.forEach(([k],j)=>{const jml=Array.from({length:n},(_,d)=>peta.get(d+1)?.[s.id]?.s).filter(x=>x===k).length;b.getCell(A+n+j).value={formula:`COUNTIF(${kol(A)}${r}:${kol(A+n-1)}${r},"${k}")`,result:jml}});
    for(let c=1;c<A+n+4;c++){const x=b.getCell(c);x.border=kotak;x.font={name:'Calibri',size:c===3?11:10,bold:c===3};x.alignment=c===3?{vertical:'middle',shrinkToFit:true}:tengah;if(c>=A+n){x.fill=isi('EEF7CD');if(!rekap)x.numFmt='0;-0;;@'}else if(c>=A&&minggu.has(c-A+1))x.fill=isi('FFE3DB')}});
  if(siswa.length)ws.dataValidations.add(`${kol(A)}5:${kol(A+n-1)}${4+siswa.length}`,{type:'list',allowBlank:true,formulae:['"H,I,S,A"'],showErrorMessage:true,errorTitle:'Kode presensi',error:'Isi H, I, S, atau A.'});
  const kaki=6+siswa.length;ws.getCell(`C${kaki}`).value='Kolom merah muda adalah hari Minggu.';ws.getCell(`C${kaki}`).font={name:'Calibri',size:9,italic:true};
  if(!rekap)ws.getCell(`${kol(A+n-8)}${kaki}`).value='Pengajar: ____________________';
  if(rekap){const l=wb.addWorksheet('Catatan harian',{views:[{state:'frozen',ySplit:1}],pageSetup:{paperSize:9,orientation:'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:'1:1'}});l.columns=[14,12,30,12,26,20].map(width=>({width}));l.getRow(1).values=['Tanggal','Nomor','Nama siswa','Presensi','Dicatat oleh','Waktu dicatat'];kepala(l,1);
    for(const h of hari)for(const[id,v]of Object.entries(h.isi??{}).sort((a,b)=>a[1].nama.localeCompare(b[1].nama,'id'))){const[p,q,o]=h.tanggal.split('-').map(Number),w=v.waktu?.toDate?.(),r=l.addRow([new Date(Date.UTC(p,q-1,o)),id,v.nama,KODE.find(k=>k[0]===v.s)?.[1]??v.s,v.oleh,w?new Date(w-w.getTimezoneOffset()*6e4):null]);r.getCell(1).numFmt='dd/mm/yyyy';r.getCell(6).numFmt='dd/mm/yyyy hh:mm';r.eachCell(c=>{c.border=kotak;c.alignment={vertical:'middle',horizontal:'left'}})}
    l.autoFilter='A1:F1'}
  const d=wb.addWorksheet('Daftar siswa',{views:[{state:'frozen',ySplit:1}],pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:'1:1'}});d.columns=[5,12,30,10,22,30,14].map(width=>({width}));d.getRow(1).values=['No','Nomor','Nama siswa','Jenjang','Program','Buku acuan','Terdaftar'];kepala(d,1);
  siswa.forEach((s,i)=>{const t=s.dibuat?.toDate?.(),r=d.addRow([i+1,s.nomor??'-',s.nama,s.jenjang,s.program,s.buku||'-',t?new Date(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())):null]);r.getCell(7).numFmt='dd/mm/yyyy';r.eachCell({includeEmpty:true},c=>{c.border=kotak;c.alignment={vertical:'middle',horizontal:'left',wrapText:true}})});
  const url=URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=el('a',{href:url,download:`${rekap?'Rekap presensi':'Presensi'} Grow Edu - ${namaBulan(bulan)}.xlsx`});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),6e4)}

export const tombolExcel=(ctx,k,t,kelas,bulan,rekap)=>{const b=el('button',{className:kelas,type:'button',textContent:t});b.onclick=async()=>{if(!ctx.siswa?.length){k.textContent='Belum ada siswa.';return}b.disabled=true;k.textContent='Menyiapkan Excel';try{await unduhExcel(ctx,bulan(),rekap);k.textContent='Excel sudah diunduh. Cek folder unduhan.'}catch(e){console.error(e);k.textContent=e.code==='permission-denied'?'Presensi belum bisa dibuka. Pasang aturan Firestore terbaru.':'Excel belum bisa dibuat. Periksa koneksi, lalu coba lagi.'}b.disabled=false};return b};

/* Dipanggil saat siswa dihapus, supaya nomor yang dipakai ulang tidak mewarisi presensi lama */
export const hapusPresensi=async({F,db},id)=>{const a=(await F.getDocs(F.collection(db,'presensi'))).docs.filter(d=>d.data().isi?.[id]);for(let i=0;i<a.length;i+=200){const b=F.writeBatch(db);a.slice(i,i+200).forEach(d=>b.update(d.ref,{[`isi.${id}`]:F.deleteField()}));await b.commit()}};

export function presensi(ctx,wadah){
  const {F,db,user}=ctx,hari=tanggalLokal();let data=new Map(),bulan='',henti=null,cari='';
  const tgl=el('input',{className:'isian',type:'date',value:hari,max:hari,id:'pTanggal'}),cr=el('input',{className:'isian',type:'search',placeholder:'Cari nama atau nomor siswa'}),ringkas=el('p',{className:'rekap'}),k=kabar(),list=el('div',{className:'hadir'}),semua=el('button',{className:'btn line',type:'button',textContent:'Yang belum ditandai: hadir semua'});ringkas.setAttribute('role','status');cr.setAttribute('aria-label','Cari nama atau nomor siswa');
  const kini=()=>data.get(tgl.value)??{},tampil=()=>(ctx.siswa??[]).filter(s=>!cari||rapi(s.nama).includes(cari)||rapi(s.nomor).includes(cari));
  const gagal=e=>{console.error(e);k.textContent=e.code==='permission-denied'?'Presensi belum bisa dibuka. Pasang aturan Firestore terbaru.':'Belum tersimpan. Periksa koneksi, lalu coba lagi.'};
  const catat=async(a,s)=>{const t=tgl.value;k.textContent='';try{await F.setDoc(F.doc(db,'presensi',t),{tanggal:t,isi:Object.fromEntries(a.map(x=>[x.id,{s,nama:x.nama,oleh:user.nama,waktu:F.serverTimestamp()}]))},{merge:true})}catch(e){gagal(e)}};
  const batal=async s=>{k.textContent='';try{await F.updateDoc(F.doc(db,'presensi',tgl.value),{[`isi.${s.id}`]:F.deleteField()})}catch(e){gagal(e)}};
  const gambar=()=>{const fokus=document.activeElement?.dataset?.f,h=kini(),a=tampil(),sw=ctx.siswa??[],jml=c=>sw.filter(s=>h[s.id]?.s===c).length,belum=sw.filter(s=>!h[s.id]).length;
    ringkas.textContent=sw.length?`${bacaTanggal(tgl.value)}: ${KODE.map(([c,t])=>`${jml(c)} ${t.toLowerCase()}`).join(', ')}, ${belum} belum ditandai.`:'';semua.hidden=!belum;
    list.replaceChildren(...(a.length?a.map(s=>{const v=h[s.id],b=[...data.values()].filter(x=>x[s.id]?.s==='H').length,g=el('div',{className:'kodeH'});g.setAttribute('role','group');g.setAttribute('aria-label',`Presensi ${s.nama}`);
      KODE.forEach(([c,t])=>{const x=el('button',{type:'button',textContent:t,onclick:()=>v?.s===c?batal(s):catat([s],c)});x.dataset.f=`${s.id}-${c}`;x.dataset.c=c;x.setAttribute('aria-pressed',v?.s===c);g.append(x)});
      return el('article',{className:'butir'},el('div',{},el('h3',{textContent:s.nama}),info(`${s.nomor??'Tanpa nomor'}, ${b} kali hadir bulan ini${v?`. Dicatat ${v.oleh}`:''}`)),g)}):[el('p',{className:'kosongKecil',textContent:sw.length?'Tidak ada yang cocok.':'Belum ada siswa.'})]));
    if(fokus)list.querySelector(`[data-f="${CSS.escape(fokus)}"]`)?.focus()};
  const ikut=()=>{const b=tgl.value.slice(0,7);if(b===bulan)return gambar();bulan=b;bln.value=b;henti?.();data=new Map();gambar();henti=F.onSnapshot(rentang(ctx,b),s=>{data=new Map(s.docs.map(d=>[d.id,d.data({serverTimestamps:'estimate'}).isi??{}]));gambar()},gagal)};
  const bln=el('input',{className:'isian',type:'month',value:hari.slice(0,7),id:'pBulan'}),kx=kabar();
  tgl.onchange=()=>{if(!tgl.value||tgl.value>tanggalLokal())tgl.value=tanggalLokal();k.textContent='';ikut()};cr.oninput=()=>{cari=rapi(cr.value);gambar()};semua.onclick=()=>catat((ctx.siswa??[]).filter(s=>!kini()[s.id]),'H');
  const pilihBulan=()=>/^\d{4}-\d{2}$/.test(bln.value)?bln.value:bulanIni();
  wadah.append(el('div',{className:'kepala'},el('h1',{textContent:'Presensi'})),info('Tekan statusnya, langsung tersimpan. Tekan sekali lagi untuk membatalkan.'),el('div',{className:'aturP'},el('div',{},el('label',{className:'t',htmlFor:tgl.id,textContent:'Tanggal'}),tgl),cr,semua),ringkas,k,list,
    el('h2',{className:'kecilH',textContent:'Unduh Excel',style:'margin-top:36px'}),info('Lembar kosong untuk dicetak dan diisi tangan. Rekap berisi presensi yang sudah tercatat di sini, simpan sebagai cadangan tiap akhir bulan.'),el('div',{className:'aturP'},el('div',{},el('label',{className:'t',htmlFor:bln.id,textContent:'Bulan'}),bln),tombolExcel(ctx,kx,'Lembar kosong','btn dark',pilihBulan,false),tombolExcel(ctx,kx,'Rekap dari sistem','btn line',pilihBulan,true)),kx);
  const lama=ctx.siswaBerubah;ctx.siswaBerubah=()=>{lama?.();gambar()};ikut();
}
