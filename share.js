// Imagen vertical (1080x1920) del menú del día para los estados de WhatsApp.
// Si existe share-bg.jpg en el sitio, se usa como fondo; si no, madera oscura con el logo.
(function(){
  const W=1080,H=1920;
  const img=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
  const wrap=(x,t,max)=>{const w=String(t).split(/\s+/),out=[];let l="";w.forEach(p=>{const n=l?l+" "+p:p;if(x.measureText(n).width>max&&l){out.push(l);l=p}else l=n});if(l)out.push(l);return out};
  const cover=(x,i)=>{const s=Math.max(W/i.width,H/i.height),w=i.width*s,h=i.height*s;x.drawImage(i,(W-w)/2,(H-h)/2,w,h)};
  const spaced=(x,t,cx,y,sp)=>{const cs=[...t];const tw=cs.reduce((a,c)=>a+x.measureText(c).width,0)+sp*(cs.length-1);let px=cx-tw/2;x.textAlign="left";cs.forEach(c=>{x.fillText(c,px,y);px+=x.measureText(c).width+sp});x.textAlign="center"};
  async function build(menu){
    try{await Promise.all(['800 100px Montserrat','400 80px Montserrat','400 60px Rye'].map(f=>document.fonts.load(f)))}catch(e){}
    const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
    const bg=await img("share-bg.jpg"),logo=await img("logo.png");
    if(bg){cover(x,bg);x.fillStyle="rgba(0,0,0,.18)";x.fillRect(0,0,W,H)}
    else{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#3b2617");g.addColorStop(1,"#1d120b");x.fillStyle=g;x.fillRect(0,0,W,H);
      x.fillStyle="rgba(0,0,0,.28)";for(let px=170;px<W;px+=180)x.fillRect(px,0,5,H);
      if(logo){x.globalAlpha=.16;x.drawImage(logo,W/2-430,H/2-430,860,860);x.globalAlpha=1}}
    x.textAlign="center";x.textBaseline="alphabetic";x.fillStyle="#fff";x.shadowColor="rgba(0,0,0,.45)";x.shadowBlur=14;
    let tf=120;do{x.font=`600 ${tf}px Montserrat`;tf-=4}while(x.measureText("MENÚ DEL DÍA").width>W-120&&tf>40);x.fillText("MENÚ DEL DÍA",W/2,250);
    // contenido del panel
    const blocks=[];menu.grupos.forEach(g=>blocks.push({h:g.nombre.toUpperCase(),l:g.opciones}));
    if(menu.especiales.length)blocks.push({h:"TAMBIÉN HOY",l:menu.especiales.map(e=>e.nombre+(e.precio?` ($${(+e.precio).toLocaleString("es-CO")})`:""))});
    const top=340,bottom=H-330,pw=900,inner=pw-90;
    let k=1,lines;
    for(;k>.45;k-=.05){lines=[];let h=60;x.font=`400 ${76*k}px Montserrat`;
      blocks.forEach(b=>{lines.push({t:b.h,head:1});h+=110*k;b.l.forEach(o=>{x.font=`400 ${76*k}px Montserrat`;wrap(x,o,inner).forEach(t=>{lines.push({t});h+=92*k})});h+=18*k});
      if(menu.precio){lines.push({t:"$"+menu.precio.toLocaleString("es-CO"),price:1});h+=130*k}
      if(top+h<=bottom)break}
    let h=60;lines.forEach(l=>h+=l.head?110*k:l.price?130*k:92*k);h+=blocks.length*18*k;
    const py=top+Math.max(0,(bottom-top-h)/2);
    x.shadowBlur=0;x.fillStyle="rgba(255,255,255,.28)";x.beginPath();x.roundRect((W-pw)/2,py,pw,h,46);x.fill();
    x.fillStyle="#fff";x.shadowColor="rgba(0,0,0,.5)";x.shadowBlur=10;
    let y=py+30,prevHead=false;
    lines.forEach((l,i)=>{
      if(l.head){if(i)y+=18*k;y+=105*k;let hf=96*k;do{x.font=`800 ${hf}px Montserrat`;hf-=3}while(x.measureText(l.t).width+10*k*l.t.length>inner&&hf>30);spaced(x,l.t,W/2,y,10*k)}
      else if(l.price){y+=125*k;x.font=`800 ${100*k}px Montserrat`;x.fillStyle="#f3cf7a";x.fillText(l.t,W/2,y);x.fillStyle="#fff"}
      else{y+=92*k;x.font=`400 ${76*k}px Montserrat`;x.fillText(l.t,W/2,y)}
    });
    x.shadowBlur=12;
    if(logo){x.save();x.beginPath();x.arc(W/2,H-205,82,0,7);x.clip();x.drawImage(logo,W/2-82,H-287,164,164);x.restore()}
    x.font="400 50px Rye";x.fillText("Restaurante La Fonda el Potrillo",W/2,H-70);
    x.font="700 40px Montserrat";x.fillText("Pedidos: 302 642 5058",W/2,H-20);
    return new Promise(r=>c.toBlob(r,"image/png"));
  }
  window.__shareMenu=async(menu,btn,err)=>{
    err.hidden=true;btn.disabled=true;const t=btn.textContent;btn.textContent="Preparando imagen…";
    try{
      const blob=await build(menu);const file=new File([blob],"menu-del-dia-el-potrillo.png",{type:"image/png"});
      if(navigator.canShare&&navigator.canShare({files:[file]})){
        try{await navigator.share({files:[file],title:"Menú del día · La Fonda El Potrillo"})}catch(e){if(e.name!=="AbortError")throw e}
      }else{
        const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
        err.textContent="Se descargó la imagen. Súbela a tu estado desde WhatsApp.";err.hidden=false;
      }
    }catch(e){err.textContent="No se pudo crear la imagen. Intenta de nuevo.";err.hidden=false}
    btn.disabled=false;btn.textContent=t;
  };
})();
