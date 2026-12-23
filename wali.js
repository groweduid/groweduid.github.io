// Ruang orang tua: hanya membaca catatan perkembangan anaknya sendiri.
export function wali({$,el,F,db,user,tgl,gagal}){
  $('sapa').textContent=`Halo, ${user.nama}`;const kartu=new Map();
  F.onSnapshot(F.query(F.collection(db,'siswa'),F.where('wali','array-contains',user.email)),s=>{
    const ada=new Set(s.docs.map(d=>d.id));for(const[id,k]of kartu)if(!ada.has(id)){k.henti();k.n.remove();kartu.delete(id)}
    s.docs.forEach(d=>{const x=d.data();let k=kartu.get(d.id);
      if(!k){k={judul:el('h2'),info:el('p',{className:'kecil'}),jurnal:el('div',{className:'jurnal'})};k.n=el('article',{className:'siswa'},k.judul,k.info,k.jurnal);kartu.set(d.id,k);$('listWali').append(k.n);
        k.henti=F.onSnapshot(F.query(F.collection(db,'siswa',d.id,'catatan'),F.orderBy('dibuat','desc'),F.limit(50)),c=>k.jurnal.replaceChildren(...(c.docs.length?c.docs.map(y=>{const z=y.data({serverTimestamps:'estimate'});return el('article',{},el('p',{textContent:z.isi}),el('p',{className:'kecil',textContent:`${z.oleh}, ${z.dibuat?.toDate?tgl.format(z.dibuat.toDate()):''}`}))}):[el('p',{textContent:'Belum ada catatan dari pengajar.'})])),e=>{console.error(e);k.jurnal.replaceChildren(el('p',{textContent:'Catatan belum bisa dimuat. Muat ulang halaman.'}))})}
      k.judul.textContent=x.nama;k.info.textContent=`${x.jenjang}, ${x.program}`});
    $('kosongWali').hidden=s.docs.length>0;$('kosongWali').replaceChildren(el('h2',{textContent:'Data anak belum terhubung'}),el('p',{textContent:'Pengajar akan menghubungkan data anak ke akun ini. Kalau belum muncul, hubungi Grow Edu lewat WhatsApp.'}),el('a',{className:'btn dark',href:'https://wa.me/6288741093704',target:'_blank',rel:'noopener',textContent:'Hubungi Grow Edu'}))},gagal);
}
