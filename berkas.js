// Mengambil file soal dari Google Drive lewat Apps Script, lalu mengubahnya jadi gambar siap cetak.
import {el,alamatSkrip} from '/alat.js?v=23';
const LEBAR=168,TINGGI=235,salah=p=>Object.assign(new Error(p),{pesan:p}),simpanan=new Map();
const idDrive=u=>String(u??'').match(/\/d\/([\w-]{20,})|[?&]id=([\w-]{20,})/)?.slice(1).find(Boolean);
let alat;const pdf=()=>alat??=import('/pdfjs.js?v=23').then(m=>{m.GlobalWorkerOptions.workerSrc='/pdfjs-worker.js?v=23';return m}).catch(e=>{alat=null;throw e});
const alamat=(c,t)=>new Promise((y,x)=>c.toBlob(b=>b?y(URL.createObjectURL(b)):x(new Error('toBlob')),t,.93));

/* Tepi putih dibuang supaya soal setengah halaman tidak memakan satu halaman penuh */
const potong=c=>{const {width:w,height:h}=c,d=new Uint32Array(c.getContext('2d').getImageData(0,0,w,h).data.buffer);let a=w,b=-1,t=-1,u=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=d[y*w+x];if((p&255)<235||(p>>8&255)<235||(p>>16&255)<235){if(x<a)a=x;if(x>b)b=x;if(t<0)t=y;u=y}}
  if(t<0)return null;const j=12;a=Math.max(0,a-j);t=Math.max(0,t-j);b=Math.min(w-1,b+j);u=Math.min(h-1,u+j);const o=el('canvas',{width:b-a+1,height:u-t+1});o.getContext('2d').drawImage(c,-a,-t);return o};

const halamanPdf=async data=>{const m=await pdf(),dok=await m.getDocument({data,isEvalSupported:false}).promise,o=[];
  try{for(let i=1;i<=dok.numPages;i++){const h=await dok.getPage(i),a=h.getViewport({scale:1}),s=Math.min(2.8,2600/Math.max(a.width,a.height)),v=h.getViewport({scale:s}),c=el('canvas',{width:Math.ceil(v.width),height:Math.ceil(v.height)});
    await h.render({canvasContext:c.getContext('2d',{willReadFrequently:true}),viewport:v,intent:'print'}).promise;const p=potong(c);h.cleanup();
    if(p)o.push({src:await alamat(p,'image/jpeg'),w:p.width/s*25.4/72,h:p.height/s*25.4/72});c.width=c.height=0}}finally{dok.destroy()}
  if(!o.length)throw salah('PDF ini tidak ada isinya.');return o};

const ambil=async(ctx,id)=>{let h;try{h=await(await fetch(await alamatSkrip(ctx),{method:'POST',body:JSON.stringify({aksi:'ambil',id,token:await ctx.token()})})).json()}catch(e){console.error(e);throw salah('Google Drive belum bisa dihubungi.')}
  if(!h.ok)throw salah(/tidak didukung/.test(h.pesan)&&!h.versi?'Pasang apps-script-v4 dulu supaya file bisa dicetak.':h.pesan||'File belum bisa diambil.');
  const data=Uint8Array.from(atob(h.data),c=>c.charCodeAt(0));
  if(h.tipe==='application/pdf')return halamanPdf(data).catch(e=>{console.error(e);throw e.pesan?e:salah(e.name==='PasswordException'?'PDF ini terkunci kata sandi.':'PDF ini belum bisa dibaca.')});
  const src=URL.createObjectURL(new Blob([data],{type:h.tipe})),g=new Image();g.src=src;try{await g.decode()}catch{throw salah('Gambar ini rusak atau belum bisa dibaca.')}
  return [{src,w:g.naturalWidth*25.4/96,h:g.naturalHeight*25.4/96}]};

/* berkas=[{nama,url}] untuk satu soal; sisa=tinggi (mm) yang tersedia di halaman pertama di bawah judul latihan, 0 untuk soal berikutnya */
export const gambarCetak=async(ctx,berkas,sisa=0)=>{const o=[];
  for(const f of berkas){const id=idDrive(f.url);if(!id)throw salah(`${f.nama}: tautannya bukan file Google Drive.`);
    if(!simpanan.has(id)){const p=ambil(ctx,id);simpanan.set(id,p);p.catch(()=>simpanan.delete(id))}
    try{o.push(...await simpanan.get(id))}catch(e){throw e.pesan?salah(`${f.nama}: ${e.pesan}`):e}}
  return o.map((g,i)=>{let k=Math.min(1,LEBAR/g.w,TINGGI/g.h);if(sisa&&!i&&g.h*k>sisa&&g.h*k*.7<=sisa)k=sisa/g.h;
    const n=el('img',{src:g.src,alt:'',className:'berkasCetak'});n.style.width=`${(g.w*k).toFixed(1)}mm`;n.style.height=`${(g.h*k).toFixed(1)}mm`;return n})};
