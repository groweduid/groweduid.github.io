// Laporan semester dalam bentuk PDF bertema Grow Edu. Alat PDF baru dimuat saat tombol unduh ditekan.
const TEAL='#0b4b50',GELAP='#02302d',LIME='#c3e645',LIME2='#eef7cd',MANGO='#ffb638',MANGO2='#fff0cf',CORAL='#ff8468',DASAR='#fbfcef',TEKS='#0c3a3e',PUTIH='#ffffff';

/* Kutipan tokoh: isi, nama, sumber. Kutipan asing diterjemahkan ke bahasa Indonesia.
   Tambahkan hanya kutipan yang jelas sumbernya, karena banyak kutipan di internet salah nama. */
export const KUTIPAN=[
['Di depan memberi teladan, di tengah membangun semangat, di belakang memberi dorongan.','Ki Hajar Dewantara','arti semboyan Tut Wuri Handayani'],
['Pohon sebesar pelukan orang dewasa tumbuh dari tunas yang sangat kecil.','Laozi','Tao Te Ching, bab 64'],
['Siapa yang tidak berani, tidak akan menang.','R.A. Kartini','semboyan dalam suratnya'],
['Pikiran tidak perlu diisi seperti botol. Seperti kayu, ia hanya perlu dinyalakan.','Plutarkhos','Tentang Mendengarkan'],
['Anak-anak saling belajar dan bekerja dengan semangat dan gembira.','Maria Montessori','Dr. Montessori’s Own Handbook, 1914'],
['Pendidikan adalah senjata paling ampuh yang bisa kita gunakan untuk mengubah dunia.','Nelson Mandela','pidato Mindset Network, 2003'],
['Tumbuhkan kegemarannya pada ilmu, dan ajari ia cara mempelajarinya.','Jean-Jacques Rousseau','disarikan dari Emile, 1762'],
['Pendidikan berarti membentuk pikiran dan jiwa.','R.A. Kartini','kumpulan surat'],
['Yang hari ini bisa dilakukan anak bersama orang lain, besok bisa ia lakukan sendiri.','Lev Vygotsky','Mind in Society, 1978'],
['Pendidikan adalah proses menjalani hidup, bukan persiapan untuk hidup nanti.','John Dewey','My Pedagogic Creed, 1897'],
['Anak memiliki kekuatan yang belum kita kenal, yang dapat menuntun ke masa depan cerah.','Maria Montessori','The Absorbent Mind, 1949'],
['Satu anak, satu guru, satu pena, dan satu buku bisa mengubah dunia.','Malala Yousafzai','pidato di PBB, 2013'],
['Pendidikan paling awal membayangi seluruh kehidupan sesudahnya.','R.A. Kartini','kumpulan surat'],
['Cintailah masa kanak-kanak, permainannya, dan kegembiraannya.','Jean-Jacques Rousseau','Emile, 1762'],
['Keinginan mencapai tujuan yang ia pahami menuntun anak memperbaiki kesalahannya sendiri.','Maria Montessori','Dr. Montessori’s Own Handbook, 1914'],
['Perjalanan seribu li dimulai dari satu langkah.','Laozi','Tao Te Ching, bab 64'],
['Menyiapkan anak untuk masa depan berarti membuatnya mampu memimpin dirinya sendiri.','John Dewey','My Pedagogic Creed, 1897'],
['Kecerdasan dan budi pekerti harus dididik beriringan.','R.A. Kartini','kumpulan surat'],
['Hidup adalah keahlian yang ingin saya ajarkan kepadanya.','Jean-Jacques Rousseau','Emile, 1762'],
['Membangkitkan kehidupan, lalu membiarkannya berkembang bebas, itulah tugas pertama pendidik.','Maria Montessori','The Discovery of the Child, 1948']];
/* Dipilih dari nomor siswa dan semester: tetap sama kalau diunduh ulang, berganti di semester berikutnya */
export const kutipan=(nomor,semester)=>{const n=Number(String(nomor??'').replace(/\D/g,''))||0,m=String(semester??'').match(/(ganjil|genap) (\d{4})/),k=m?m[2]*2+(m[1]==='genap'):0;return KUTIPAN[(n+k*7)%KUTIPAN.length]};

const W=595.28,H=841.89,M=46,LEBAR=W-2*M,BAWAH=H-74,LH=16.5;
let siap;
const muat=()=>siap??=Promise.all([new Promise((y,x)=>{if(window.jspdf)return y();const s=document.createElement('script');s.src='/jspdf.js?v=21';s.onload=y;s.onerror=()=>{s.remove();x(new Error('jspdf.js gagal dimuat'))};document.head.append(s)}),import('/laporan-aset.js?v=21')]).then(a=>a[1]).catch(e=>{siap=null;throw e});
/* Huruf yang tidak ada di font diganti huruf dasarnya, emoji dibuang */
const bersih=s=>[...String(s??'').normalize('NFC').replace(/\r/g,'').replace(/\t/g,' ')].map(c=>/[\n\x20-\x7e\xa0-\xff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026]/.test(c)?c:c.normalize('NFKD').replace(/[^\x20-\x7e]/g,'')).join('');
const angka=n=>Number(n).toLocaleString('id-ID',{maximumFractionDigits:1});
const telepon=w=>`+${w.slice(0,2)} ${w.slice(2,5)}-${w.slice(5,9)}-${w.slice(9)}`;

import {ASPEK,TINGKAT,BATASAN} from '/psikologi.js?v=21';
export async function buatLaporan({siswa:s,laporan:d,bagian,wa,tanggal,psikologi:p0}){
  const aset=await muat(),doc=new window.jspdf.jsPDF({unit:'pt',format:'a4',compress:true});
  [['yeseva','Yeseva'],['figtree','Figtree'],['tebal','Tebal']].forEach(([k,n])=>{doc.addFileToVFS(n+'.ttf',aset[k]);doc.addFont(n+'.ttf',n,'normal')});
  const nama=bersih(s.nama).trim()||'Siswa',sem=bersih(d.semester),draf=d.status!=='Terbit';
  doc.setProperties({title:`Laporan perkembangan ${nama}, ${sem}`,author:'Grow Edu',creator:'Grow Edu'});doc.setLanguage('id');
  let y=0;
  const huruf=(f,u,w)=>{doc.setFont(f,'normal');doc.setFontSize(u);doc.setTextColor(w)};
  const kotak=(x,t,l,h,w,r=0)=>{doc.setFillColor(w);r?doc.roundedRect(x,t,l,h,r,r,'F'):doc.rect(x,t,l,h,'F')};
  const bulat=(x,t,r,w)=>{doc.setFillColor(w);doc.circle(x,t,r,'F')};
  const gambar=(k,x,t,l,h)=>doc.addImage(aset[k],'PNG',x,t,l,h,k,'FAST');
  const renda=(t,w,r=11)=>{const n=Math.round(W/(r*2)),j=W/n;for(let i=0;i<n;i++)bulat(j*(i+.5),t,j/2,w)};
  const daun=(x,t,w,k=1)=>{doc.setFillColor(w);doc.lines([[17*k,0,30*k,10*k,31*k,30*k],[-19*k,0,-31*k,-10*k,-31*k,-30*k]],x,t,[1,1],'F',true)};
  const pecah=(t,l)=>bersih(t).split('\n').flatMap(b=>b.trim()?doc.splitTextToSize(b.trim(),l):['']);

  const latar=()=>{kotak(0,0,W,H,DASAR);doc.setDrawColor('#eef2e2');doc.setLineWidth(1);for(let x=W/2%38;x<W;x+=38)doc.line(x,0,x,H);for(let t=0;t<H;t+=38)doc.line(0,t,W,t);
    doc.setFillColor(GELAP);doc.lines([[90,-22,180,-4,W/2,-8],[110,-4,200,-14,W/2,4],[0,50],[-W,0]],0,H-42,[1,1],'F',true)};
  const halaman=()=>{doc.addPage();latar();kotak(0,0,W,34,LIME);renda(34,LIME);huruf('Tebal',10.5,GELAP);doc.text(doc.splitTextToSize(nama,LEBAR-190)[0],M,24);huruf('Figtree',10.5,GELAP);doc.text(sem,W-M,24,{align:'right'});y=78};
  const ruang=h=>{if(y+h>BAWAH)halaman()};

  /* Kepala: nama anak jadi yang paling menonjol */
  latar();kotak(0,0,W,222,LIME);
  doc.setDrawColor('#d3ee74');doc.setLineWidth(15);[36,68,100].forEach(r=>doc.circle(W-8,8,r,'S'));
  gambar('anak',W-M-212,65,210,157.5);
  kotak(M-4,26,106,50,PUTIH,16);gambar('logo',M+7,34.5,84,33);
  if(draf){kotak(M+112,40,46,22,CORAL,11);huruf('Tebal',10.5,GELAP);doc.text('Draf',M+135,54.7,{align:'center'})}
  huruf('Figtree',13,GELAP);doc.text('Laporan perkembangan',M,110);
  let u=38,brs;do{huruf('Yeseva',u,GELAP);brs=doc.splitTextToSize(nama,LEBAR-212);u-=2}while(u>16&&(brs.length>2||brs.some(b=>doc.getTextWidth(b)>LEBAR-212)));u+=2;
  brs=brs.slice(0,2);let yn=114+u*.95;brs.forEach((b,i)=>doc.text(b,M,yn+i*u*1.05));
  kotak(0,222,W,58,TEAL);renda(280,TEAL);
  [['Nomor siswa',s.nomor??'-',.2],['Jenjang',s.jenjang??'-',.15],['Program',s.program??'-',.31],['Semester',sem.replace(/^Semester (.)/,(_,h)=>h.toUpperCase()),.34]].reduce((x,[a,b,l])=>{huruf('Figtree',10,LIME);doc.text(a,x,244);huruf('Tebal',12.5,PUTIH);doc.text(doc.splitTextToSize(bersih(b),LEBAR*l-6)[0]??'-',x,262);return x+LEBAR*l},M);

  /* Tiga angka semester ini */
  y=312;const r=d.rekap??{},k3=(LEBAR-24)/3,pr=r.pr??0,ps=r.prSelesai??0,lat=r.latihan??0;
  [[TEAL,PUTIH,LIME,'Pertemuan',angka(r.pertemuan??0),'selama semester ini',null],
   [MANGO,GELAP,GELAP,'PR selesai',pr?`${ps} dari ${pr}`:'Belum ada',pr?null:'PR yang dicatat',pr?ps/pr:null],
   [CORAL,GELAP,GELAP,'Rata-rata latihan',lat?angka(r.rata):'Belum ada',lat?`dari ${lat} latihan`:'latihan yang dinilai',null]].forEach(([w,t,j,a,b,c,p],i)=>{const x=M+i*(k3+12);
    kotak(x,y,k3,96,w,20);huruf('Tebal',11.5,j);doc.text(a,x+16,y+25);huruf('Yeseva',b.length>8?22:30,t);doc.text(b,x+16,y+58);
    if(p!==null){kotak(x+16,y+73,k3-32,9,'#ffd98f',4.5);if(p>0)kotak(x+16,y+73,Math.max(9,(k3-32)*Math.min(1,p)),9,GELAP,4.5)}else{huruf('Figtree',11,t);doc.text(c,x+16,y+80)}});
  y+=96+38;

  const judul=(t,w,perlu=60)=>{ruang(34+perlu);daun(M-8,y-20,w);huruf('Yeseva',21,GELAP);doc.text(t,M+4,y);y+=25};
  const alinea=(t,x=M,l=LEBAR)=>{huruf('Figtree',11.5,TEKS);pecah(t,l).forEach(b=>{if(!b){y+=7;return}ruang(0);huruf('Figtree',11.5,TEKS);doc.text(b,x,y);y+=LH})};

  /* Teks biasa; baris bertanggal jadi linimasa, baris nilai jadi batang */
  const isiTeks=t=>{for(const b of bersih(t).split('\n').map(b=>b.trim())){
    const tg=b.match(/^(\d{1,2} \S+ \d{4}[^:]{0,70}): (.+)$/),nl=b.match(/^(.{1,120}): (\d{1,3}(?:,\d+)?)$/),n=nl&&Number(nl[2].replace(',','.'));
    if(!b)y+=7;
    else if(tg){huruf('Figtree',11.5,TEKS);const isi=pecah(tg[2],LEBAR-20);ruang(LH*Math.min(isi.length,3)+4);bulat(M+4,y-4,4,CORAL);huruf('Tebal',11.5,TEAL);doc.text(doc.splitTextToSize(tg[1],LEBAR-20)[0],M+20,y);y+=LH;alinea(tg[2],M+20,LEBAR-20);y+=5}
    else if(nl&&n<=100){huruf('Figtree',11.5,TEKS);const lb=doc.splitTextToSize(nl[1],LEBAR*.5),h=lb.length*LH;ruang(h);huruf('Figtree',11.5,TEKS);doc.text(lb,M,y,{lineHeightFactor:LH/11.5});const x=M+LEBAR*.54,l=LEBAR*.36;kotak(x,y-9,l,11,'#dcebc0',5.5);if(n>0)kotak(x,y-9,Math.max(11,l*n/100),11,TEAL,5.5);huruf('Tebal',12,GELAP);doc.text(nl[2],W-M,y,{align:'right'});y+=h+5}
    else{alinea(b);if(b.endsWith(':'))y+=4}}};

  /* Kotak berwarna; kalau panjang, disambung di halaman berikutnya */
  const panel=(t,isi,w,warnaJudul,warnaIsi,hias)=>{huruf('Figtree',11.5,warnaIsi);let sisa=pecah(isi,LEBAR-48),awal=true;while(sisa.at(-1)==='')sisa.pop();
    ruang(46+LH*Math.min(sisa.length,4)+20);
    while(sisa.length){const atas=awal?54:30,n=Math.max(1,Math.min(sisa.length,Math.floor((BAWAH-y-atas-8)/LH))),h=atas+n*LH+8;
      kotak(M,y,LEBAR,h,w,22);if(awal){hias(W-M-26,y+26);huruf('Yeseva',21,warnaJudul);doc.text(t,M+24,y+36)}
      huruf('Figtree',11.5,warnaIsi);sisa.splice(0,n).forEach((b,i)=>b&&doc.text(b,M+24,y+atas+i*LH+6));y+=h+16;awal=false;while(sisa[0]==='')sisa.shift();if(sisa.length)halaman()}};
  const bunga=(x,t)=>{for(let i=0;i<8;i++)bulat(x+9*Math.cos(i*Math.PI/4),t+9*Math.sin(i*Math.PI/4),5,LIME);bulat(x,t,6,MANGO)};
  const matahari=(x,t)=>{doc.setDrawColor(CORAL);doc.setLineWidth(3.4);doc.setLineCap('round');for(let i=0;i<8;i++){const a=i*Math.PI/4;doc.line(x+5*Math.cos(a),t+5*Math.sin(a),x+13*Math.cos(a),t+13*Math.sin(a))}};

  const T=Object.fromEntries(bagian),ada=k=>bersih(d[k]).trim();
  if(ada('ringkasan')){judul(T.ringkasan,MANGO);isiTeks(d.ringkasan.trim());y+=26}
  if(ada('perkembangan')){judul(T.perkembangan,LIME);isiTeks(d.perkembangan.trim());y+=20}
  if(p0){const a=ASPEK.filter(([k])=>p0.aspek?.[k]),br=Math.ceil(a.length/2),t=br*44+16;judul('Sisi psikologis','#8fcdf0',a.length?t:60);
    if(a.length){kotak(M,y-8,LEBAR,t,'#dff1fb',20);a.forEach(([k,n],i)=>{const x=M+20+(i%2)*(LEBAR/2),b=y+19+Math.floor(i/2)*44,v=p0.aspek[k];huruf('Tebal',11.5,GELAP);doc.text(n,x,b);huruf('Figtree',10.5,TEKS);doc.text(TINGKAT[v],x,b+15);for(let j=0;j<3;j++)bulat(x+LEBAR/2-76+j*17,b+3,6,j<v?TEAL:'#b4d9ec')});y+=t+18}
    alinea(p0.isi);if(p0.saran){y+=8;ruang(LH*2);huruf('Tebal',11.5,TEAL);doc.text('Saran pendampingan',M,y);y+=LH;alinea(p0.saran)}
    y+=6;ruang(LH*2);huruf('Figtree',10,TEKS);const c=doc.splitTextToSize(bersih(`${BATASAN} Diamati oleh ${p0.oleh}.`),LEBAR);doc.text(c,M,y,{lineHeightFactor:1.35});y+=c.length*13.5+22}
  if(ada('kesulitan')){panel(T.kesulitan,d.kesulitan.trim(),MANGO2,GELAP,TEKS,matahari)}
  if(ada('saran')){panel(T.saran,d.saran.trim(),TEAL,LIME,PUTIH,bunga)}
  ruang(20);y+=6;huruf('Figtree',10.5,TEKS);doc.text(doc.splitTextToSize(bersih(`Disusun oleh ${d.oleh}${tanggal?`, ${tanggal}`:''}.`),LEBAR),M,y);
  /* Kutipan tokoh penutup; diperkecil dulu sebelum terpaksa pindah halaman */
  const [kt,kn,ks]=kutipan(s.nomor,d.semester);let kb,ku;
  for(ku of[20,17,14]){huruf('Yeseva',ku,GELAP);kb=doc.splitTextToSize(kt,LEBAR-90);if(y+61+ku*(1.3*kb.length-.3)<=BAWAH+10)break}
  if(y+61+ku*(1.3*kb.length-.3)>BAWAH+10){halaman();y=300;ku=26;huruf('Yeseva',ku,GELAP);kb=doc.splitTextToSize(kt,LEBAR-90)}
  y+=20;[-1,1].forEach(a=>{doc.setFillColor(MANGO);const x=W/2+a*8-5;bulat(x+5,y+4,5,MANGO);doc.lines([[0,-8,3,-12,9,-13],[-3,4,-4,8,-3,13]],x,y+4,[1,1],'F',true)});
  y+=16+ku;huruf('Yeseva',ku,GELAP);kb.forEach((b,i)=>doc.text(b,W/2,y+i*ku*1.3,{align:'center'}));y+=(kb.length-1)*ku*1.3+25;
  huruf('Tebal',11.5,TEAL);const l1=doc.getTextWidth(kn+', ');huruf('Figtree',11.5,TEKS);const l2=doc.getTextWidth(ks),x0=(W-l1-l2)/2;doc.text(ks,x0+l1,y);huruf('Tebal',11.5,TEAL);doc.text(kn+',',x0,y);
  if(H-48-y>108)gambar('kebun',W/2-205,H-48-86,410,90.2);

  const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);huruf('Tebal',10.5,LIME);doc.text('Grow Edu',M,H-19);huruf('Figtree',10.5,PUTIH);doc.text(`WhatsApp ${telepon(wa)}`,W/2,H-19,{align:'center'});doc.text(`Halaman ${i} dari ${n}`,W-M,H-19,{align:'right'})}
  return {doc,nama:`Laporan Grow Edu - ${nama} - ${sem}${draf?' (draf)':''}.pdf`.replace(/\//g,'-').replace(/[\\:*?"<>|]/g,'')}}

export const unduhLaporan=async o=>{const {doc,nama}=await buatLaporan(o);await doc.save(nama,{returnPromise:true})};
