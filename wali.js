// Ruang orang tua: hanya data anak yang terhubung ke akunnya.
import {el,info,isian,rapi} from '/alat.js?v=24';
import {panel} from '/siswa.js?v=24';
export function wali(ctx,wadah){
  const {F,db,user,gagal}=ctx,isi=el('div'),anak=el('div',{className:'saring'}),minta=el('div'),ref=F.doc(db,'klaim',user.email);let data=[],kini=null,p=null,ket,judul,klaim=null;anak.setAttribute('role','group');anak.setAttribute('aria-label','Pilih anak');
  wadah.append(el('div',{className:'kepala'},el('h1',{textContent:`Halo, ${user.nama}`})),anak,isi,minta);
  const buka=d=>{p?.henti();kini=d;p=panel(ctx,d,false);judul=el('h2');ket=info('');label();isi.replaceChildren(el('div',{className:'kartuAnak'},el('div',{},judul,ket),el('a',{className:'btn dark',target:'_blank',rel:'noopener',textContent:'Hubungi pengajar',href:`https://wa.me/${ctx.wa}?text=${encodeURIComponent(`Halo Grow Edu, saya ${user.nama}, orang tua/wali ${d.nama} (${d.nomor??'-'}).`)}`})),p.n);tombol()};
  const label=()=>{judul.textContent=kini.nama;ket.textContent=[`Nomor siswa ${kini.nomor??'-'}`,kini.jenjang,kini.program,kini.buku?`buku ${kini.buku}`:''].filter(Boolean).join(', ')};
  const tombol=()=>{anak.hidden=data.length<2;anak.replaceChildren(...data.map(d=>{const b=el('button',{type:'button',textContent:d.nama,onclick:()=>buka(d)});b.setAttribute('aria-pressed',d.id===kini?.id);return b}))};
  const form=isian([{k:'nomor',label:'Nomor siswa',maks:12,wajib:true,bantu:'Contoh: GE26001. Tanyakan ke pengajar kalau belum punya.'},{k:'nama',label:'Nama lengkap anak',maks:80,wajib:true,bantu:'Tulis sama seperti saat mendaftar.'}],'Kirim permintaan',async v=>{await F.setDoc(ref,{nomor:v.nomor.toUpperCase().replace(/[^A-Z0-9]/g,''),nama:v.nama,dibuat:F.serverTimestamp()});return 'Permintaan terkirim'});
  const gambarMinta=()=>{const t=data.length?'Hubungkan anak lain':'Hubungkan data anak';
    const inti=klaim?[el('p',{textContent:`Permintaan untuk ${klaim.nama}, nomor siswa ${klaim.nomor}, sedang menunggu diperiksa pengajar.`}),el('button',{className:'btn line',type:'button',textContent:'Batalkan permintaan',onclick:()=>F.deleteDoc(ref).catch(console.error)})]:[el('p',{textContent:'Nomor siswa dan nama anak harus cocok supaya laporan sampai ke orang tua yang tepat. Pengajar akan memeriksanya dulu.'}),form.f];
    minta.replaceChildren(data.length?el('details',{className:'lagi',open:!!klaim},el('summary',{textContent:t}),...inti):el('div',{className:'awalWali'},el('h2',{textContent:t}),...inti))};
  F.onSnapshot(ref,s=>{klaim=s.exists()?s.data():null;gambarMinta()},e=>{console.error(e);gambarMinta()});
  F.onSnapshot(F.query(F.collection(db,'siswa'),F.where('wali','array-contains',user.email)),s=>{data=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.nama.localeCompare(b.nama));
    const sama=data.find(d=>d.id===kini?.id);if(sama){Object.assign(kini,sama);label();tombol()}else if(data.length)buka(data[0]);else{p?.henti();p=kini=null;isi.replaceChildren();tombol()}gambarMinta()},gagal);
}
