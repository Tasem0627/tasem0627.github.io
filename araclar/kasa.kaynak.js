/*
 * Yeni kasalar. Oyundaki ilk 10 kasanın ardına eklenir (oyun.kaynak.js, Xs); sıra değişmez, çünkü skin numarası = kasa * 80 + sıra.
 *
 * Her kasa: 12 desen (6 sıradan, 3 nadir, 2 değerli, 1 efsane) ve 1 bıçak. Bir desen [ad, tip, 5 renk, ölçek, bükülme, pürüz, metal, ek].
 * bic: [bıçağın türü, skinin adı, tip, 5 renk, ölçek, bükülme, model, özel]. gizli: yalnızca etkinlikte verilir, kasalar sayfasında görünmez.
 */
const KASALAR = [
  {
    id: 'yilbasi',
    ad: 'Yılbaşı',
    ac: 'Kar taneleri, şeker bastonu ve çam ışıkları',
    renk: ['#b3202c', '#f3e6d2'],
    gizli: 1,
    des: [
      ['Kazak', 0, 'a81e2af4ece0f4ece0205c3ad9a441', 19, 0.6, 0.78],
      ['Şeker Bastonu', 1, 'f7f3eec4202cf7f3ee2f8f57e8e0d8', 9, 0.6, 0.14],
      ['İlk Kar', 2, '1c3a6b3d6ea8a9cdeae8f3fbffffff', 9, 0.6, 0.3],
      ['Yeşil Kazak', 0, '1f5a3cf2eadcf2eadcb3242fd9a441', 19, 0.6, 0.78],
      ['Çam Dalı', 3, '123524235c3a3f8453c8202ff2c14a', 12, 0.6, 0.42],
      ['Nane Şekeri', 1, 'f6fbf82a9d6ff6fbf8bfe8d5e4f0ea', 10, 0.6, 0.14],
      ['Gece Ayazı', 2, '0a1433173066345fa08fbde8ffffff', 8, 0.6, 0.22],
      ['Geyikli Kazak', 0, '23375ef5efe4d23440f5efe4f2c14a', 19, 0.6, 0.78],
      ['Süslü Çam', 3, '0f2e1f1d553a34784cd8283affc94d', 11, 0.8, 0.3, 0.1],
      ['Altın Yaldız', 1, '7c0f1cd9a63c7c0f1c0f4a30ffe2a0', 8, 0.6, 0.16, 0.35, 1],
      ['Buz Kristali Gecesi', 2, '05081f12246b4a3cc090d8ffffffff', 7, 1, 0.12, 0.3, 1],
      ['Yılbaşı Gecesi', 3, '140a2e3a1460741e8affd34dfff2c0', 10.5, 1.2, 0.12, 0.35, 1],
    ],
    bic: ['Karambit', 'Yılbaşı Karambiti', 4, 'fbf6eec81f2de4f4ff1f7a4cffd76a', 34, 0.8, 'karambit', 2],
  },
  {
    id: 'kaplan',
    ad: 'Kaplan',
    ac: 'Ormanın çizgileri, benekleri ve pulları',
    renk: ['#c9611a', '#f3d9a4'],
    des: [
      ['Kaplan Sırtı', 0, 'd9741cf4d9a01a0f0af7e9c8b04a12', 8, 1, 0.5],
      ['Leopar', 1, 'd8a45aefd2963a22107a4a1cf6e6c0', 9, 0.8, 0.5],
      ['Zebra', 0, 'f1ede4fbf9f41512138c8880d8d2c6', 8, 1.2, 0.46],
      ['Engerek', 2, '4b5a2a8b9a4a1c230fc9b46ce8dc9a', 12, 0.6, 0.38],
      ['Kar Leoparı', 1, 'c9ced2eef1f33a3f467f8890ffffff', 9, 0.8, 0.5],
      ['Çakal Tırmığı', 3, '7a5a3aa8835a2b1d12e7d2aad89048', 7, 0.8, 0.6],
      ['Mercan Yılanı', 2, 'b8241cf0c23c14100ef4e6cce86a2c', 11, 0.6, 0.3],
      ['Gece Panteri', 1, '15161c2a2c3a050508484c6c7a80b0', 9, 0.9, 0.24, 0.2],
      ['Orman Kaplanı', 0, '1f6b3c7fc06a07180db8e08ae8f8b0', 8, 1.1, 0.34],
      ['Kobra', 2, '101a2c2e6ea805080f7fd4f0f0c84c', 10, 0.6, 0.2, 0.4],
      ['Kızıl Pençe', 3, '1a0c0e3a1418060304ff4a1cffc060', 6, 1, 0.22, 0.2, 1],
      ['Altın Kaplan', 0, 'e0a020ffe08a120a04fff0bcb06a08', 7, 1.2, 0.18, 0.75, 1],
    ],
    bic: ['Karambit', 'Kaplan Pençesi', 0, 'e8791af8d9921a0e08fff0ccb84a10', 26, 1.1, 'karambit'],
  },
  {
    id: 'ejder',
    ad: 'Ejder',
    ac: 'Pullar, alevler ve fırtına bulutları',
    renk: ['#8e1f1a', '#f0b64a'],
    des: [
      ['Ejder Pulu', 0, '5a1512a8301cd8702aefb65a1c0606', 9, 0.6, 0.3, 0.3],
      ['Alev Bulutu', 1, '1d1420c8402ef08a3cf8d98cfff3d2', 7, 1, 0.34],
      ['Yeşim Ejder', 0, '0d3a2e1d7a5a4cb888a8e8b804160f', 9, 0.6, 0.26, 0.25],
      ['Fırtına', 2, '1a2233344866586f9cb4c8e8f0f6ff', 7, 0.9, 0.3],
      ['Kül Derisi', 3, '2a2624554c48857870d0a070120e0d', 7, 0.7, 0.6],
      ['Mor Bulut', 1, '1a1030583098a060d8e8b0f0fff0ff', 7, 1, 0.3],
      ['Buz Ejderi', 0, '12345a2f78b86cc0ecd8f4ff081828', 9, 0.6, 0.18, 0.4],
      ['Kor Damarı', 3, '1a0e0a3c1a10ff6a1cffc24a060302', 6.5, 0.8, 0.4, 0, 1],
      ['Şimşek', 2, '080a1c1a1e4c4860d8a8c0ffffffff', 6.5, 1.1, 0.16, 0.2, 1],
      ['Altın Pul', 0, '6a3c08c88818f4c850fff0b0201002', 8, 0.6, 0.14, 0.85],
      ['Kızıl Bulut', 1, '200408a01018f04828ffc870fff4d8', 6, 1.2, 0.18, 0.2, 1],
      ['Son Ejder', 3, '05060c12204828e0c0f0ffa8010204', 6, 1, 0.14, 0.3, 1],
    ],
    bic: ['Kelebek', 'Ejder Kanadı', 0, '7a1410d03a1cf8902cffd880180404', 34, 0.7, 'kelebek'],
  },
  {
    id: 'sam',
    ad: 'Şam Çeliği',
    ac: 'Dövülmüş, katlanmış, suyu verilmiş çelik',
    renk: ['#4a525c', '#d5d9de'],
    des: [
      ['Kat Kat', 0, '4c5158868c94c6cbd1e8ecf0262a30', 9, 1, 0.34, 0.9],
      ['Yağmur Damlası', 1, '4a4f565f666eb4bac0e4e8ec2c3036', 9, 0.8, 0.32, 0.9],
      ['Mavi Su', 2, '2a4a7a5a7ab0a8b8d0c8a868d8c8a0', 7, 0.9, 0.24, 0.9],
      ['Çekiç İzi', 3, '5a5e648a9098c0c6ccb08d4a30343a', 10, 0.6, 0.36, 0.9],
      ['Bakır Kat', 0, '6a3a22a8683cd8a070f0d0a83a1c10', 9, 1, 0.32, 0.9],
      ['Kurşuni Damla', 1, '24282e3c424a7a828ab8c0c8101216', 8, 0.8, 0.3, 0.9],
      ['Tav Rengi', 2, '7a3a7ac87848e8b850688ac85a4a90', 6.5, 1.1, 0.2, 0.9],
      ['Kara Demir', 3, '14161a2a2e344a5058d8a03c08090b', 10, 0.6, 0.34, 0.85],
      ['Altın Kat', 0, '7a5210c8942cf0cc6cfff2c03a2404', 8, 1.2, 0.2, 0.95],
      ['Gece Tavı', 2, '0c1440283ca07040c0d85a8cf0c070', 6, 1.2, 0.14, 0.9],
      ['Ustanın İmzası', 3, '1c1e2432363e606870ffcc5c0a0b0e', 8, 0.8, 0.18, 0.95, 1],
      ['Damasko', 1, '101828284060789cc8f4d890060a12', 6.5, 1, 0.12, 0.95, 1],
    ],
    bic: ['Karambit', 'Şam Karambiti', 0, '3c4148767c84c2c8ceeef2f61c2026', 40, 1.2, 'karambit'],
  },
  {
    id: 'seker',
    ad: 'Şeker',
    ac: 'Lokum, lolipop ve pudra şekeri',
    renk: ['#e8609a', '#ffe9b8'],
    des: [
      ['Lolipop', 0, 'ff6fa8fff4f86ad4e8ffd25cff9ac4', 7, 0.6, 0.12],
      ['Şekerleme', 1, 'fff2f6ff5c9833c8a4ffc02c9468f0', 9, 0.6, 0.16],
      ['Balonlu Sakız', 2, 'ff8cc0ff4c94fff0f870d4f4ffffff', 8, 0.6, 0.12],
      ['Vişneli Donut', 3, 'e8b878d83060fff4e060c8e0ffe060', 8, 0.6, 0.24],
      ['Naneli Lolipop', 0, '5cd0b0f4fffaff8cb4fff4c08ae8d0', 7, 0.6, 0.12],
      ['Akide', 2, 'f8a848f87830ffe8c0e84870fff8e8', 8, 0.6, 0.1],
      ['Pamuk Şeker', 1, 'c4a4ffff74c058b8ffffe050fff4ff', 8, 0.6, 0.2],
      ['Çikolatalı Donut', 3, 'e0a860582c18fff0dcff80a8ffe070', 8, 0.6, 0.2],
      ['Gökkuşağı', 0, 'ff5a7affb03cffe85c4cd0a05a90f0', 6, 0.7, 0.1],
      ['Neon Sakız', 2, 'ff3ca03cf0e8fff05c9c50ffffffff', 7, 0.7, 0.08, 0.2],
      ['Altın Şekerleme', 1, '3a1028ffcc50ff5c90fff0b8ffd870', 7, 0.6, 0.12, 0.3, 1],
      ['Şeker Fırtınası', 0, 'ff2c88fff83c2ce0ffa83cffffffff', 5.5, 0.9, 0.08, 0.15, 1],
    ],
    bic: ['Kelebek', 'Şeker Kanat', 0, 'ff5c9cfff6fa58d0f0ffd048ff94c8', 26, 0.7, 'kelebek'],
  },
  {
    id: 'sokak',
    ad: 'Sokak',
    ac: 'Sprey boya, çizgi roman ve uyarı bantları',
    renk: ['#f2c20c', '#25272d'],
    des: [
      ['Çizgi Roman', 0, 'fff4e0e83a3a2a78d8ffd23c14141a', 8, 0.6, 0.4],
      ['Sprey', 1, 'd8d4ccf04a8c30c0d0ffcc3c1c1c22', 7, 0.9, 0.55],
      ['Uyarı Bandı', 2, 'f2c20c1a1a1ef4f0e8d83a2c3a3a42', 8, 0.6, 0.4],
      ['Çıkartma', 3, 'f0ece4e84c5c38a8c8f8c840181820', 7, 0.6, 0.36],
      ['Beton Duvar', 1, '8c8a88c84830e8e4dc4c78a02c2c30', 7, 0.9, 0.7],
      ['Kırmızı Bant', 2, 'e0382ef4f0e81a1a1ef2c20c541814', 8, 0.6, 0.36],
      ['Pop Art', 0, 'ffe85cff4c9c3cc8f0fff8f0181420', 7, 0.6, 0.3],
      ['Gece Duvarı', 1, '1c1c28ff3c8c3cf0c0ffe03c0a0a12', 6.5, 1, 0.34],
      ['Çıkartma Bombası', 3, 'ffd83cff4c6c3cc0ff7cf08c14141c', 6, 0.6, 0.24],
      ['Neon Uyarı', 2, '101018ff5c1cfff03cff2c6c2a2a34', 7, 0.6, 0.16, 0.2, 1],
      ['Altın Sprey', 1, '14100cffc83cf8f0d0d85c2c060504', 6, 1.1, 0.18, 0.45, 1],
      ['Manşet', 0, '0c0c14ff2c4cffe83cf8f4ff000000', 5.5, 0.6, 0.12, 0.25, 1],
    ],
    bic: ['Karambit', 'Sokak Pençesi', 1, 'e8e4dcff3c8428c8e0ffd0301a1a22', 24, 1, 'karambit'],
  },
  {
    id: 'mucevher',
    ad: 'Mücevher',
    ac: 'Kesme taşlar, mermer damarları ve sedef',
    renk: ['#1c6a5c', '#e6c46a'],
    des: [
      ['Zümrüt Kesim', 0, '063c2c0f7a563cb888a0f0ccf0fff8', 9, 0.6, 0.1, 0.3],
      ['Beyaz Mermer', 1, 'f4f2eed8d6d2a8a6a4c89c3cffffff', 7, 1, 0.2],
      ['Sedef', 2, 'f4ecdc7fc4cce8a4c0a8d49cb89ce0', 7, 0.8, 0.12, 0.3],
      ['Akik', 3, '7a3020c87040f0c890f8ece038140c', 7, 0.8, 0.14],
      ['Siyah Mermer', 1, '1414163a3a3e6c6c70d8a848f4f4f4', 7, 1, 0.16],
      ['Safir Kesim', 0, '0a1c5c1c44b05088e8b0d0ffecf4ff', 9, 0.6, 0.1, 0.3],
      ['Gül Akiği', 3, '8c3c50d87c90f8c0ccfff0f0501c2c', 7, 0.8, 0.14],
      ['Opal', 2, '3cc8c0f0609ca06cf0f8d060f8f8ff', 6, 1, 0.08, 0.35],
      ['Yakut Kesim', 0, '3c040ca01028e84860ffa8b0fff0f0', 8, 0.6, 0.08, 0.35],
      ['Yeşim Mermer', 1, '0c3c2c1c6c4c4ca880f0c860e0fff0', 6, 1.2, 0.12, 0.15, 1],
      ['Ametist Damarı', 3, '1c0c3c5c2ca0a86ce8f0d8ff0c0420', 6, 1, 0.1, 0.2, 1],
      ['Taç Elması', 0, '304868a0c0e0e0f0fcffffffffe8b0', 7, 0.6, 0.05, 0.6, 1],
    ],
    bic: ['Kelebek', 'Mücevher Kanat', 0, '08382810805848c898b0f8d8ffffff', 30, 0.6, 'kelebek'],
  },
];

/*
 * Hücrelere bölünen desenlerde fwidth(d) hücre sınırında sıçrar ve ince çizgi bırakır. fk/lk kenar yumuşatmayı desenin kendi
 * ölçeğinden (Wd) alır; s = o katmanın ölçeği.
 */
const ORTAK = `float Wd; float fk(float d,float s){ float e=Wd*s; return 1.-smoothstep(-e,e,d); } float lk(float d,float w,float s){ float e=Wd*s; return 1.-smoothstep(w-e,w+e,abs(d)); }
`;
const DESEN = {
  yilbasi: `const int GEYIK[13]=int[13](1290,1290,1290,774,1022,1022,2046,1793,15872,15872,3072,7936,5376); const int CAM[13]=int[13](16,16,511,254,124,254,124,56,124,56,16,56,16);
float bit(int a,float x){ return x<0.||x>30.?0.:float((a>>int(x))&1); }
float kar(vec2 r,float R0){ float L=length(r),a=atan(r.y,r.x); a=abs(mod(a+T6/12.,T6/6.)-T6/12.); vec2 u=vec2(cos(a),sin(a))*L/R0; float d=max(abs(u.y)-.045,u.x-1.); for(int i=0;i<3;i++){ float o=.38+.24*float(i); vec2 v=u-vec2(o,0.); v=vec2(v.x*.5+v.y*.866,-v.x*.866+v.y*.5); d=min(d,max(abs(v.y)-.035,max(-v.x,v.x-(.42-.12*float(i))))); } return min(d,length(u)-.13); }
vec3 karlar(vec2 p,vec3 c,vec3 k1,vec3 k2,float az,float isik,out float ust){ ust=0.; for(int k=0;k<4;k++){ float s=.62+.48*float(k); vec2 w=p*s+float(k)*7.3+uP.w; vec2 n=floor(w),h=h2(n+float(k)*3.); if(h1(n+5.+float(k))<az)continue; float R0=.29+.09*h.y; vec2 r=R(h.x*T6)*(fract(w)-.5-(.96-2.*R0)*(h-.5)); float d=kar(r,R0); float a=fk(d,s/R0); c+=uC[2]*exp(-max(d,0.)*9.)*isik; c=mix(c,mix(k1,k2,h.y),a*(.96-.17*float(k))); ust=max(ust,a); } return c; }
vec3 desen(vec2 p,vec2 q,inout float ro,inout float me){ int tip=int(uP.z+.5); vec3 c; if(tip==0){ vec2 s=p*vec2(5.,6.); vec2 id=floor(s),f=fract(s); float a=abs(f.x-.5); float g=.74+.40*cos((f.y-a*1.1)*T6)*.55; g*=1.-.45*smoothstep(.34,.5,a); float by=mod(id.y,30.); c=uC[0]; if(by<2.||by==12.||by==13.){ if(mod(id.x+id.y,2.)<1.)c=uC[1]; } else if(by==2.||by==11.||by==14.||by==29.)c=uC[3]; else if(by<11.){ vec2 m=abs(vec2(mod(id.x,12.)-5.5,by-6.5)); if(m.x<4.6&&(m.x<1.||m.y<1.||abs(m.x-m.y)<.6&&m.x<4.))c=uC[1]; } else if(by<28.){ float x=mod(id.x,28.); int y=int(by-15.+.5); if(bit(GEYIK[y],x)>.5)c=uC[2]; if(x>16.5&&bit(CAM[y],x-17.)>.5)c=y>10?uC[4]:uC[3]; } c*=g*(.90+.2*h1(id)); ro=.86; }
 else if(tip==1){ float w=p.x*.9+p.y*.9+.06*sin(p.x*3.)+uP.w; float f=fract(w); float b=fk(abs(f-.5)-.27,1.3); c=mix(uC[0],uC[1],b); float g=abs(fract(w+.5)-.5); c=mix(c,uC[3],fk(g-.046,1.3)); c*=.94+.10*cos((f-.5)*T6); if(uQ.z>.5){ float au=lk(abs(f-.5)-.27,.03,1.3); c=mix(c,uC[4],au); me=mix(me,1.,au); ro=mix(ro,.2,au); vec2 n=floor(p*7.); float s=step(.90,h1(n))*fk(length(fract(p*7.)-.5)-.12,7.); c=mix(c,uC[4],s); me=mix(me,1.,s); } }
 else if(tip==2){ c=mix(uC[0],uC[1],clamp(.5+q.y*3.2+.7*(fb(p*.7)-.5),0.,1.)); c=mix(c,uC[2],.30*pow(fb(p*1.3+7.),2.)); float r0; c=karlar(p,c,uC[3],uC[4],uQ.z>.5?.36:.46,uQ.z>.5?.10:.05,r0); vec2 m=p*6.; vec2 n=floor(m); float s=fk(length(fract(m)-.5-.5*(h2(n)-.5))-.09,6.)*step(.55,h1(n)); c=mix(c,uC[4],s*.85); if(uQ.z>.5){ c+=uC[2]*.8*pow(fb(p*.9+3.),3.); me=mix(me,.8,r0); } }
 else if(tip==4){ float nm=smoothstep(uBic-1.-.003,uBic-1.+.003,q.x); float w=p.x*.42+p.y*.62+uP.w; float f=fract(w); vec3 sap=mix(uC[0],uC[1],fk(abs(f-.5)-.26,.8)); float g=abs(fract(w+.5)-.5); sap=mix(sap,uC[3],fk(g-.05,.8)); float au=lk(abs(f-.5)-.26,.022,.8); sap=mix(sap,uC[4],au); float t=clamp((q.x-(uBic-1.))/.115,0.,1.); vec3 na=mix(uC[1]*.95,vec3(.13,.03,.34),smoothstep(.02,.34,t)); na=mix(na,vec3(.05,.28,.95),smoothstep(.28,.62,t)); na=mix(na,vec3(.62,.93,1.),smoothstep(.62,1.,t)); na*=.80+.7*fb(p*.9); float r0; na=karlar(p*.72,na,vec3(.80,.93,1.),vec3(1.),.30,.08,r0); float dal=0.; float y=q.y*uP.x*.42+.30*sin(p.x*.62+uP.w); dal=lk(y,.022,.6)+lk(y+.10*sin(p.x*2.1),.014,.8)*.8; vec2 yp=vec2(fract(p.x*.55)-.5,y); dal+=fk(length(yp*vec2(1.6,1.))-.075,.8); dal=clamp(dal,0.,1.)*(1.-smoothstep(.30,.62,t)); na=mix(na,uC[4],dal); c=mix(sap,na,nm); ro=mix(ro,.10,au*(1.-nm)); }
 else { c=mix(uC[0],uC[1],clamp(.45+q.y*2.+fb3(p)-.5,0.,1.)); for(int k=0;k<5;k++){ float o=float(k),s=2.2+.5*o; vec2 w=R(.5+o*1.9)*p*s+o*9.; vec2 n=vec2(floor(w.x),floor(w.y*.5)); vec2 f=vec2(fract(w.x)-.5,fract(w.y*.5)-.5); float h=h1(n+o*7.); f.x+=f.y*(h-.5)*1.1; float d=abs(f.x)-.13*(1.-abs(f.y)*1.9); c=mix(c,mix(uC[1],uC[2],h)*(.72+.6*smoothstep(-.5,.5,f.x*6.)),fk(d,s)*.92); } vec2 w=p*.62; float y=w.y+.22*sin(w.x*3.1+uP.w); c=mix(c,uC[0]*.4,lk(fract(y)-.5,.012,.8)*.9); { float sx=w.x*3.4; float i=floor(sx); vec2 r=vec2((fract(sx)-.5)/3.4,fract(y)-.5+.05); float d=length(r*vec2(1.,.72))-.052; float h=h1(vec2(i,floor(y)+3.)); vec3 y2=h<.34?uC[4]:h<.67?uC[3]:mix(vec3(.3,.6,1.),uC[4],uQ.z*.5); c+=y2*exp(-max(d,0.)*26.)*.55*smoothstep(.49,.36,abs(r.y)); c=mix(c,y2*1.25+.12,fk(d,.62)); } vec2 g=p*.95+3.7; vec2 n=floor(g),h=h2(n+1.); float R0=.19+.08*h.y; vec2 r=fract(g)-.5-(.86-2.*R0)*(h-.5); float L=length(r); if(h1(n+8.)>.45){ float t=fk(L-R0,.95); vec3 nn=vec3(r/R0,sqrt(max(0.,1.-L*L/(R0*R0)))); float li=clamp(dot(nn,normalize(vec3(-.5,.6,.65))),0.,1.); vec3 b=mix(uC[3],uC[4],step(.5,h.x)); b=mix(b,uC[4],lk(r.y/R0,.10,.95/R0)*.8*step(h.x,.5)); b=b*(.22+.95*li)+pow(li,24.)*.9; c=mix(c,b,t); me=mix(me,.55,t); ro=mix(ro,.12,t); vec2 k2=r-vec2(0.,R0+.03); c=mix(c,uC[4],fk(max(abs(k2.x)-.035,abs(k2.y)-.03),.95)); } } return c; }`,
  kaplan: `vec3 desen(vec2 p,vec2 q,inout float ro,inout float me){ int tip=int(uP.z+.5); vec3 c; float tuy=vn(vec2(p.x*46.+p.y*9.,p.y*13.)); if(tip==0){ float a=clamp(.5+q.y*3.+.9*(fb(p*.6)-.5),0.,1.); c=mix(uC[4],uC[0],smoothstep(.0,.55,a)); c=mix(c,uC[1],smoothstep(.0,.9,1.-a)*.8); vec2 w=p; w.x+=uP.y*(.75*(fb(p*vec2(.5,1.2)+uP.w)-.5)*2.+.28*sin(p.y*1.8+uP.w)); float t=w.x*1.15; float k=floor(t); float f=fract(t)-.5; float g=.30*(.35+.85*vn(vec2(k*3.7,p.y*1.15+k*9.)))*smoothstep(-.1,.55,fb3(vec2(k*5.1,p.y*1.6+uP.w))+.18); float ay=.13*smoothstep(.45,.75,vn(vec2(k*2.3+9.,p.y*2.2))); float d=min(abs(f+.10*sin(p.y*3.+k))-g*.62,abs(f-.17)-ay*.4*g*3.); d+=.05*(tuy-.5); float s=fl(d); c*=.90+.18*tuy; c=mix(c,uC[2]*(.8+.4*tuy),s); c=mix(c,uC[3],smoothstep(.11,.03,d)*(1.-s)*.35); if(uQ.z>.5){ me=mix(me,.1,s); ro=mix(ro,.5,s); } }
 else if(tip==1){ float a=clamp(.55+q.y*3.+.8*(fb(p*.6)-.5),0.,1.); c=mix(uC[1],uC[0],a)*(.90+.20*tuy); vec2 w=p*1.45+.25*(vec2(fb3(p*1.4),fb3(p*1.4+9.))-.5); vec4 v=vor(w); float h=h1(v.zw); float L=v.x*(1.+.35*(vn(w*4.+h*7.)-.5)); float R0=.20+.10*h; float an=vn(vec2(h*40.,0.)+normalize(vec2(v.y,v.x)+1e-3)*2.+w*2.6); float hal=abs(L-R0)-.075*(.55+.9*an); c=mix(c,uC[3]*(.85+.3*tuy),fk(L-R0,1.6)*.75); float s=fk(hal+.05*(tuy-.5),2.)*step(.26,an); c=mix(c,uC[2],s); vec2 n=floor(w*2.6); float b=length(fract(w*2.6)-.5-.5*(h2(n)-.5))-.13; c=mix(c,uC[2],fk(b,3.8)*step(.72,h1(n+3.))*(1.-fk(L-R0-.09,1.6))); c=mix(c,uC[4],smoothstep(.75,1.,a*fb3(p*2.))*.25); }
 else if(tip==2){ vec2 g=p*vec2(2.6,2.6); g=R(.7854)*g; vec2 n=floor(g),f=fract(g)-.5; vec2 u=R(-.7854)*(n+.5)/2.6; float bant=abs(fract(u.x*.42+uP.w)-.5)*2.; float el=abs(u.y*1.1)+bant*1.15; vec3 z=el<.62?uC[2]:el<.84?uC[4]:el<1.25?uC[1]:uC[0]; if(h1(n+2.)>.93)z=uC[3]; float d=max(abs(f.x),abs(f.y)); float k=clamp((.5-d)*3.2,0.,1.); vec2 e=R(-.7854)*f; c=z*(.46+.62*k)*(.92+.22*smoothstep(-.4,.4,e.y))*(.94+.12*h1(n)); c+=.10*smoothstep(.10,.0,abs(e.y-.16)-.02)*k; c=mix(c,uC[2]*.35,fl(.455-d)); ro=mix(ro,ro+.25,fl(.455-d)); }
 else { float a=fb(p*vec2(1.,2.2)); c=mix(uC[0],uC[1],a)*(.80+.34*tuy); float s=0.,ic=0.; for(int k=0;k<2;k++){ vec2 w=R(.62-.2*float(k))*p*(.55+.1*float(k))+float(k)*5.3+uP.w; vec2 n=floor(w*vec2(1.,.55)); vec2 f=vec2(fract(w.x)-.5,fract(w.y*.55)-.5); if(h1(n+float(k)*3.)<.30)continue; for(int i=-1;i<3;i++){ float o=float(i)*.19-.09; float y=f.y*2.; float e=.050*(1.-pow(abs(f.y)*2.1,2.)); float d=abs(f.x-o-.12*y*y+.02*(vn(vec2(f.y*30.,float(i)*9.))-.5))-max(e,0.)*(.75+.6*h1(n+float(i))); s=max(s,fl(d)*step(abs(f.y),.46)); ic=max(ic,smoothstep(.0,-.030,d)*step(abs(f.y),.44)); } } c=mix(c,uC[2],s); c=mix(c,mix(uC[3],uC[4],vn(p*7.)),ic*(uQ.z>.5?1.:.55)); if(uQ.z>.5)c+=uC[3]*ic*.6; } return c; }`,
  ejder: `float pul(vec2 g,out vec2 id,out vec2 r){ float dd=1.; id=vec2(0.); r=vec2(0.); for(int j=2;j>=-1;j--){ float ry=floor(g.y)+float(j); float ox=mod(ry,2.)*.5; float cx=floor(g.x-ox)+.5+ox; vec2 u=vec2(g.x-cx,g.y-ry); float d=length(vec2(u.x*1.04,u.y*.56+.30*abs(u.x)))-.60; if(d<0.){ dd=d; id=vec2(cx*2.,ry); r=u; } } return dd; }
vec3 desen(vec2 p,vec2 q,inout float ro,inout float me){ int tip=int(uP.z+.5); vec3 c; if(tip==0){ vec2 id,r; float d=pul(p*vec2(1.7,2.5),id,r); float t=clamp(-d/.5,0.,1.),h=h1(id); float m=clamp(.5+q.y*3.+.6*(fb(p*.45)-.5)+.25*(h-.5),0.,1.); c=mix(uC[0],uC[1],m); c=mix(c,uC[2],smoothstep(.45,1.,m)); c*=.42+.95*smoothstep(-1.0,.75,-r.y*.55+t*.9-.2); c=mix(c,uC[3],ln(d+.035,.022)*.85); c=mix(c,uC[3],.35*exp(-abs(r.x)*16.)*smoothstep(.0,.35,t)); c=mix(c,uC[4],fl(-d-.012)); ro=mix(ro+.22,ro,t); }
 else if(tip==1){ c=mix(uC[0],uC[0]*1.6+uC[1]*.12,clamp(.4+q.y*3.,0.,1.)); for(int k=0;k<7;k++){ float o=float(k),s=.62+.05*o; vec2 w=p*s+vec2(o*2.71+uP.w,o*1.63); vec2 n=floor(w); vec2 h=h2(n+o*5.); if(h1(n+o)<.22)continue; float R0=.23+.06*h.y; float yo=h.x>.5?1.:-1.; vec2 r=(fract(w)-.5-(.94-2.6*R0)*(h-.5)); r.x*=yo; r+=vec2(.18*R0,-.18*R0); float L=length(r),a=atan(r.y,r.x); float d=L-R0; float d2=length(r-vec2(R0*.82,-R0*.42))-R0*.56,d3=length(r-vec2(R0*1.16,-R0*.70))-R0*.30; float t=min(min(d,d2),d3); vec3 y=mix(uC[1],uC[2],clamp(L/R0,0.,1.)); float f=fract(a/T6+L/R0*(1.25+.5*uP.y)); float ic=fk(d+.016,s); y=mix(y,uC[3],smoothstep(.55,.95,f)*ic); vec3 z=mix(uC[2],uC[3],clamp(.5+d2/R0*.9+.4*r.y/R0,0.,1.)); vec3 b=mix(z,y,fk(d,s)); c=mix(c,b,fk(t,s)); float ka=fwidth(L)*0.+Wd*s; float cz=1.-smoothstep(.040,.040+ka*4.,abs(f-.5)); cz=max(cz,0.)*ic*smoothstep(.03,.10,L/R0); c=mix(c,uC[4],cz*.95); c=mix(c,uC[4],lk(d,.011,s)); c=mix(c,uC[4],lk(min(d2,d3),.010,s)*(1.-fk(d,s))); } if(uQ.z>.5)c+=uC[1]*pow(fb(p*1.1+3.),3.)*.8; }
 else if(tip==2){ float f=fb(p*.9+uP.y*fb(p*.7)); c=mix(uC[0],uC[1],f*1.3); c=mix(c,uC[2],smoothstep(.5,.85,f)*.8); float s=0.; for(int k=0;k<3;k++){ float o=float(k); vec2 w=R(.35+o*1.1)*p*(.45+.16*o)+o*4.1; float y=w.y+.55*(fb(vec2(w.x*1.4,o*7.))-.5)*2.+.12*(vn(vec2(w.x*9.,o))-.5); float d=abs(fract(y)-.5); float g=smoothstep(.30,.42,vn(vec2(floor(y)*7.+o,w.x*.7))); s=max(s,(smoothstep(.026,.006,d)+.35*exp(-d*22.))*g); float dl=fract(w.x*1.3+floor(y)*3.)-.5; float yy=fract(y)-.5; s=max(s,smoothstep(.018,.004,abs(yy-dl*.9))*step(0.,dl)*step(dl,.32)*g*.8); } c=mix(c,uC[3],clamp(s,0.,1.)*.7); c=mix(c,uC[4],smoothstep(.75,1.1,s)); if(uQ.z>.5)c+=uC[2]*s*.5; }
 else { vec2 w=p*1.3+.35*(vec2(fb3(p*1.5),fb3(p*1.5+9.))-.5); vec4 v=vor(w),v2=vor(w*3.1+4.); float h=h1(v.zw); float k=smoothstep(.0,.20,v.y); c=mix(uC[0],uC[1],h*.75+.35*v2.x); c*=(.45+.7*k)*(.75+.4*smoothstep(.0,.2,v2.y)); float g=exp(-v.y*22.)*(.55+.8*fb3(p*.9+2.)); if(uQ.z>.5){ c=mix(c,mix(uC[2],uC[3],clamp(g,0.,1.)),clamp(g*1.25,0.,1.)); ro=mix(ro,.3,clamp(g,0.,1.)); } else { c=mix(c,uC[4],clamp(1.-k,0.,1.)*.9); c=mix(c,uC[3],smoothstep(.80,.98,k*(.8+.3*h))*.18); } } return c; }`,
  sam: `vec3 desen(vec2 p,vec2 q,inout float ro,inout float me){ int tip=int(uP.z+.5); vec3 c; float cz=vn(vec2(p.x*3.,p.y*120.)); if(tip==0){ vec2 w=p*vec2(.55,1.); w+=uP.y*.9*(vec2(fb(p*.55+uP.w),fb(p*.55+uP.w+7.))-.5)*2.; float f=fb(w*.9+3.)*7.5+w.y*1.6; float s=fract(f),k=floor(f); float b=smoothstep(.0,.10,s)*(1.-smoothstep(.42,.56,s)); c=mix(uC[0],uC[2],b*(.55+.45*h1(vec2(k,2.)))); c=mix(c,uC[1],(1.-b)*step(.55,h1(vec2(k,7.)))); c=mix(c,uC[3],ln(s-.05,.018)*.8); c=mix(c,uC[4],ln(s-.55,.020)*.75); ro+=.16*(1.-b); c*=.94+.10*cz; }
 else if(tip==1){ vec2 w=p*1.05+.35*(vec2(fb3(p*.8),fb3(p*.8+5.))-.5); vec4 v=vor(w); float h=h1(v.zw); float L=v.x*(1.+.10*sin(atan(v.y,v.x)*3.+h*9.)); float f=L*(8.5+2.*h)+h*5.; float f2=fb(p*vec2(.6,1.5))*6.+p.y; float kn=min(.40,.30+.12*h); float da=fk(v.x-kn,1.05); float s1=fract(f),s2=fract(f2); float b1=smoothstep(.0,.12,s1)*(1.-smoothstep(.48,.60,s1)),b2=smoothstep(.0,.12,s2)*(1.-smoothstep(.48,.60,s2)); float b=mix(b2,b1,da),s=mix(s2,s1,step(.5,da)); c=mix(uC[0],uC[2],b); c=mix(c,uC[1],(1.-b)*.5); c=mix(c,uC[3],lk(s-.06,.02,6.)*.7); c=mix(c,uC[4],lk(s-.60,.022,6.)*.7); c=mix(c,uC[4],lk(v.x-kn,.012,1.05)*.8); ro+=.14*(1.-b); c*=.95+.09*cz; if(uQ.z>.5)c=mix(c,uC[3],smoothstep(.10,.0,v.x)*.8); }
 else if(tip==2){ float f=fb(p*.75+uP.y*vec2(fb(p*.9),fb(p*.9+11.))); float g=fb(p*.75+9.+uP.y*vec2(fb(p*1.1+4.),fb(p*1.1+2.))); c=ramp(clamp(f*1.75-.42,0.,1.)); c=mix(c,uC[3],smoothstep(.52,.62,g)*.85); c=mix(c,uC[4],smoothstep(.50,.36,f)*.5); float k=abs(f-.5); c*=1.-.28*smoothstep(.03,.0,k); c*=.93+.12*cz; ro+=.10*g; }
 else { vec2 w=p*1.7+.2*(vec2(vn(p*3.),vn(p*3.+8.))-.5); vec4 v=vor(w); float k=smoothstep(.0,.42,v.x); vec2 y=normalize(h2(v.zw)-.5); c=mix(uC[1],uC[0],k); c=mix(c,uC[2],smoothstep(.16,.02,v.y)*.75); c*=.86+.28*h1(v.zw+3.); ro+=.12*k; float au=0.; vec2 g=p*vec2(.42,1.)+uP.w; float yl=abs(q.y*uP.x*.9+.35*sin(p.x*.9)); au=(ln(yl-.42,.022)+ln(yl-.50,.009))*(uQ.z>.5?1.:0.); vec2 m=vec2(fract(p.x*.5)-.5,q.y*uP.x*.9+.35*sin(p.x*.9)); float a=atan(m.y,m.x*2.),L=length(m*vec2(2.,1.)); au+=ln(L-(.18+.06*cos(a*4.)),.016)+fl(L-.06); au=clamp(au,0.,1.); c=mix(c,uC[3],au); ro=mix(ro,.16,au); c*=.95+.09*cz; } return c; }`,
  seker: `float sac(vec2 p,out float h){ vec2 n=floor(p); vec2 g=h2(n+3.); vec2 r=R(g.x*T6)*(fract(p)-.5-.36*(g-.5)); h=h1(n+9.); r.x-=clamp(r.x,-.15,.15); return length(r)-.060; }
vec3 desen(vec2 p,vec2 q,inout float ro,inout float me){ int tip=int(uP.z+.5); vec3 c; if(tip==0){ vec2 w=p*.62+uP.w; vec2 n=floor(w); float bs=9.,b2=9.; vec2 br=vec2(0.),bn=n; for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ vec2 o=vec2(i,j); vec2 u=fract(w)-o-.5-.16*(h2(n+o)-.5); if(mod(n.y+o.y,2.)>.5)u.x-=.28; float d=length(u); if(d<bs){ b2=bs; bs=d; br=u; bn=n+o; } else b2=min(b2,d); } float a=atan(br.y,br.x),L=length(br); float yo=h1(bn+4.)>.5?1.:-1.; float s=a/T6*5.+yo*L*4.6*(1.+uP.y)+h1(bn)*5.; float k=mod(floor(s),5.); float f=fract(s); c=k<1.?uC[0]:k<2.?uC[1]:k<3.?uC[2]:k<4.?uC[3]:uC[4]; c=mix(c,vec3(1.),.30*smoothstep(.30,.0,abs(f-.32))); float ke=(b2-bs)*.5; c*=mix(.62,1.,smoothstep(.0,.10,ke)); c=mix(c,vec3(1.),lk(ke-.075,.012,.62)*.55); c=mix(c,vec3(1.),fk(L-.035,.62)); if(uQ.z>.5){ vec2 m=p*5.; float q2=h1(floor(m)); c=mix(c,vec3(1.),smoothstep(.10,.0,length(fract(m)-.5))*step(.86,q2)); } }
 else if(tip==1){ c=mix(uC[0],uC[4],.35*smoothstep(.45,.75,fb(p*.6))); float w=p.x*.75-p.y*.75; float b=fk(abs(fract(w)-.5)-.17,1.05); c=mix(c,mix(c,uC[1],.72),b); for(int k=0;k<3;k++){ float h,s=1.9+.4*float(k); float d=sac(p*s+float(k)*5.7,h); vec3 y=h<.25?uC[1]:h<.5?uC[2]:h<.75?uC[3]:uC[4]; c=mix(c,c*.72,smoothstep(.07,.0,d-.02)*.5); c=mix(c,y,fk(d,s)); c=mix(c,vec3(1.),fk(d+.042,s)*.55); if(uQ.z>.5&&h>.5){ me=mix(me,1.,fk(d,s)); ro=mix(ro,.16,fk(d,s)); } } }
 else if(tip==2){ c=mix(uC[0],uC[1],clamp(.5+q.y*3.+.8*(fb(p*.7)-.5),0.,1.)); for(int k=0;k<4;k++){ float s=.62+.42*float(k); vec2 w=p*s+float(k)*6.1+uP.w,n=floor(w),h=h2(n+float(k)*4.); float R0=.18+.20*h.y; vec2 r=fract(w)-.5-(.96-2.*R0)*(h-.5); float L=length(r)/R0,S=s/R0; if(h1(n+7.)<.25)continue; float in_=fk(L-1.,S); vec3 y=mix(h.x<.33?uC[1]:h.x<.66?uC[2]:uC[3],uC[4],.25); c=mix(c,mix(c,y,.62),in_); c=mix(c,mix(y,vec3(1.),.6),smoothstep(.72,.98,L)*in_*.75); c=mix(c,vec3(1.),fk(length((r/R0-vec2(-.36,.40))*vec2(1.,1.5))-.17,S)*in_*.95); c=mix(c,vec3(1.),fk(length(r/R0-vec2(.42,-.42))-.07,S)*in_*.7); } }
 else { float y=q.y*uP.x*.9; float d=y+.18+.26*sin(p.x*1.6+uP.w)+.16*sin(p.x*3.7+1.)+.22*(vn(vec2(p.x*2.2,3.))-.5); float g=fk(-d,1.6); vec3 ha=uC[0]*(.82+.34*fb(p*3.)); vec3 kr=uC[1]*(.92+.16*fb3(p)); kr*=mix(.80,1.,smoothstep(.0,.12,d)); kr=mix(kr,mix(kr,vec3(1.),.62),smoothstep(.045,.012,abs(d-.15-.03*vn(vec2(p.x*3.,1.))))*smoothstep(.30,.55,vn(vec2(p.x*1.7,8.)))); c=mix(ha,kr,g); c*=1.-.35*smoothstep(.12,.0,abs(d+.05))*(1.-g); ro=mix(.62,ro,g); for(int k=0;k<2;k++){ float h,s=2.1+.5*float(k); float e=sac(p*s+float(k)*4.4,h); vec3 z=h<.33?uC[2]:h<.66?uC[3]:uC[4]; float t=smoothstep(.20,.24,d); c=mix(c,c*.7,smoothstep(.08,.0,e-.02)*.45*t); c=mix(c,z,fk(e,s)*t); c=mix(c,vec3(1.),fk(e+.042,s)*.5*t); } } return c; }`,
  sokak: `vec3 desen(vec2 p,vec2 q,inout float ro,inout float me){ int tip=int(uP.z+.5); vec3 c; if(tip==0){ vec2 w=p*.42+uP.w; vec2 n=floor(w); vec2 f=fract(w); float dg=(h1(n)>.5?f.x-f.y:f.x+f.y-1.)*.7071; float s=dg>0.?1.:0.; float h=h1(n+s*7.+2.); vec3 z=h<.3?uC[1]:h<.58?uC[2]:h<.82?uC[3]:uC[0]; vec2 g=R(.7854)*p*6.2; float gr=clamp(.5+.9*(fract(h*17.+dot(f,vec2(.6,-.8)))-.35),0.,1.); float nk=fl(length(fract(g)-.5)-.46*sqrt(gr)); c=mix(z,h<.82&&h>=.58?uC[1]:uC[0],nk*(h<.82?.9:.0)); if(h>=.82)c=mix(uC[0],uC[2],nk*.75); float ck=min(abs(dg),min(min(f.x,1.-f.x),min(f.y,1.-f.y))); vec2 m=fract(w*1.)-.5; float a=atan(m.y,m.x),L=length(m); if(h1(n+11.)>.55){ float y=L-(.22+.085*(step(.5,fract(a/T6*9.))*2.-1.)*0.-.07*abs(fract(a/T6*9.)-.5)*2.+.05); c=mix(c,uC[3],fl(y)); c=mix(c,uC[4],ln(y,.012)); float y2=L-(.115-.05*abs(fract(a/T6*7.+.3)-.5)*2.+.02); c=mix(c,uC[0],fl(y2)); c=mix(c,uC[1],fl(y2+.05)); c=mix(c,uC[4],ln(y2,.009)); } c=mix(c,uC[4],fl(ck-.016)); }
 else if(tip==1){ c=uC[0]*(.84+.28*fb(p*2.4)); c*=.92+.12*step(.5,vn(floor(p*vec2(1.5,3.)))); for(int k=0;k<5;k++){ float o=float(k),S=.42+.09*o; vec2 w=p*S+o*3.9+uP.w; vec2 n=floor(w),h=h2(n+o*3.); if(h1(n+o+1.)<.28)continue; float R0=.18+.10*h.y; vec2 r=fract(w)-.5-(.62-2.*R0)*(h-.5)-vec2(0.,.08); float L=length(r*vec2(1.,1.15))+.10*(fb3(p*1.6+o*7.)-.5)*uP.y; vec3 z=h.x<.34?uC[1]:h.x<.67?uC[2]:uC[3]; float gr=smoothstep(R0+.09,R0-.05,L); float tz=step(1.-gr*.96,vn(p*34.+o*9.)*.55+h1(floor(p*30.)+o)*.45); c=mix(c,z*(.92+.16*fb3(p*3.)),clamp(gr*.75+tz*gr*.6,0.,1.)); for(int i=0;i<3;i++){ float dx=r.x-(float(i)-1.)*R0*.55-.03*(h.x-.5); float bo=(.06+.17*h1(n+float(i)+o)); float d=max(abs(dx)-.011,max(r.y+R0*.35,-(r.y+R0*.6+bo))); d=min(d,length(vec2(dx,r.y+R0*.6+bo))-.017); c=mix(c,z*.95,fk(d,S)); } c=mix(c,uC[4],lk(L-R0*.55,.016,S)*step(.55,h.y)*.9); if(h.y>.55){ float gz=min(length((r-vec2(-.07,.05)*R0*3.)*vec2(1.5,1.))-R0*.10,length((r-vec2(.07,.05)*R0*3.)*vec2(1.5,1.))-R0*.10); c=mix(c,uC[4],fk(gz,S)*.9); float ag=max(abs(length(r-vec2(0.,.02))-R0*.30)-.012,r.y+R0*.06); c=mix(c,uC[4],fk(ag,S)*.9); } } vec2 m=p*9.; c=mix(c,uC[1],smoothstep(.13,.06,length(fract(m)-.5-.4*(h2(floor(m))-.5)))*step(.93,h1(floor(m)))); if(uQ.z>.5){ float a=dot(c,vec3(.33)); me=mix(.1,me,smoothstep(.25,.6,a)); } }
 else if(tip==2){ float b=p.x*.85+p.y*.85; float s=step(.5,fract(b)); c=mix(uC[0],uC[1],s); float asn=fb(p*3.1); c=mix(c,uC[4],smoothstep(.62,.74,asn)*.55); float y=q.y*uP.x; float u=fract(p.x*.17+uP.w)*5.9; if(u<1.9){ c=uC[2]*(.94+.1*asn); vec2 m=vec2(fract(p.x*.17+uP.w)*5.9-.95,y*.9); float ok=min(max(abs(m.x)-.62,abs(m.y)-.10),1.); vec2 z=vec2(m.x-.42,abs(m.y)); float uc=max(z.x+z.y*1.-.30,-(z.x)-.10); ok=min(ok,max(uc,-z.x-.05)); c=mix(c,uC[3],fl(ok)); c=mix(c,uC[1],ln(abs(u-.95)-.93,.03)); } else if(u<2.5){ c=uC[3]*(.94+.1*asn); float bc=step(.5,fract(p.y*3.)); c=mix(c,uC[2],bc*step(abs(u-2.2),.10)); } float ce=smoothstep(.70,.80,fb(p*vec2(1.2,7.)+5.)); c=mix(c,uC[4]*1.3,ce*.5); ro+=.2*ce; if(uQ.z>.5)c*=1.15; }
 else { c=uC[0]; for(int k=0;k<6;k++){ float o=float(k),S=.60+.07*o; vec2 w=R(o*.9)*p*S+o*4.7+uP.w; vec2 n=floor(w),h=h2(n+o*6.); if(h1(n+o)<.12)continue; vec2 r=R((h.x-.5)*1.4)*(fract(w)-.5-.10*(h-.5)); float t=h1(n+o*2.+5.); float a=atan(r.y,r.x),L=length(r),R0=.27+.09*h.y; float d=t<.25?L-R0:t<.5?max(abs(r.x)-R0,abs(r.y)-R0*.62):t<.75?L-R0*(.78+.22*cos(a*5.)):max(abs(r.x)*.866+r.y*.5,-r.y)-R0*.62; vec3 z=h.x<.25?uC[1]:h.x<.5?uC[2]:h.x<.75?uC[3]:uC[4]; vec3 z2=h.y<.33?uC[0]:h.y<.66?uC[3]:uC[1]; c=mix(c,c*.55,smoothstep(.07,.0,d-.02)*.6); c=mix(c,vec3(.97),fk(d-.022,S)); c=mix(c,z,fk(d,S)); float ic=t<.25?lk(L-R0*.62,.022,S)+fk(L-R0*.22,S):t<.5?fk(max(abs(r.x)-R0*.7,abs(abs(r.y)-R0*.2)-R0*.07),S):t<.75?fk(L-R0*.36,S):fk(max(abs(r.x)-R0*.07,abs(r.y-.02)-R0*.24),S); c=mix(c,z2,clamp(ic,0.,1.)*fk(d+.015,S)); c=mix(c,uC[4]*.8,lk(d+.012,.006,S)*.6); } } return c; }`,
  mucevher: `vec3 desen(vec2 p,vec2 q,inout float ro,inout float me){ int tip=int(uP.z+.5); vec3 c; if(tip==0){ vec4 v=vor(p*1.05); vec2 o=(h2(v.zw)-.5); vec2 w=p*1.05; vec2 m=v.zw+h2(v.zw); vec2 r=w-m; float a=atan(r.y,r.x)+h1(v.zw)*T6; float n=6.+floor(h1(v.zw+3.)*3.); float k=floor(a/T6*n); float L=length(r); float ic=step(L*cos((fract(a/T6*n)-.5)*T6/n),.17); vec2 yo=vec2(cos((k+.5)/n*T6),sin((k+.5)/n*T6)); float is=.5+.5*dot(yo,normalize(vec2(-.6,.8))); is=mix(is,.80+.2*h1(v.zw+8.),ic); is*=.80+.4*h1(v.zw+k*3.); c=ramp(clamp(is*.95,0.,1.)); float kn=min(abs(fract(a/T6*n)-.0),abs(fract(a/T6*n)-1.))*L*T6/n; c=mix(c,uC[4],smoothstep(.016,.004,kn)*.55*(1.-ic)); c=mix(c,uC[4],exp(-v.y*46.)*.75); c=mix(c,uC[0]*.5,exp(-abs(v.y-.05)*60.)*.4); vec2 s=p*4.; float y=step(.90,h1(floor(s))); vec2 z=fract(s)-.5; float pr=max(smoothstep(.40,.0,abs(z.x))*smoothstep(.030,.0,abs(z.y)),smoothstep(.40,.0,abs(z.y))*smoothstep(.030,.0,abs(z.x))); c+=vec3(1.)*pr*y*(uQ.z>.5?1.2:.6); ro+=.12*h1(v.zw+k); }
 else if(tip==1){ vec2 w=p*.8+uP.y*.8*(vec2(fb(p*.5+uP.w),fb(p*.5+9.))-.5)*2.; float f=fb(w); c=mix(uC[0],uC[1],smoothstep(.35,.75,f)); float s=0.,g=0.; float a=1.; vec2 u=w; for(int i=0;i<4;i++){ float r=abs(vn(u*1.15+float(i)*7.)*2.-1.); s=max(s,a*smoothstep(.085,.0,r)*(.4+.6*vn(u*2.+4.))); if(i==1)g=smoothstep(.030,.006,r)*smoothstep(.38,.62,vn(w*.9+20.)); u=R(.8)*u*1.9+3.; a*=.66; } c=mix(c,uC[2],clamp(s,0.,1.)*.85); c=mix(c,uC[3],g); me=mix(me,1.,g); ro=mix(ro,.2,g); if(uQ.z>.5){ c=mix(c,uC[3],smoothstep(.05,.0,abs(f-.52))*.9); me=max(me,smoothstep(.05,.0,abs(f-.52))); } }
 else if(tip==2){ float f=fb(p*.6+uP.y*vec2(fb(p*.8+uP.w),fb(p*.8+5.))); float g=fb3(p*1.5+f*3.); c=pal(f*2.4+q.x*1.1+q.y*1.7+uP.w); c=mix(c,pal(g*2.+.4),.45); c=mix(c,vec3(1.),.42*pow(.5+.5*sin(f*26.+g*6.),6.)); vec4 v=vor(p*2.2); c=mix(c,pal(h1(v.zw)+f),.35*smoothstep(.02,.2,v.y)); c*=.93+.12*vn(p*19.); }
 else { vec2 w=p*.6+uP.w; vec4 v=vor(w+.18*(vec2(fb3(p),fb3(p+6.))-.5)); float L=v.x*(1.+.30*(fb3(p*1.6+v.zw)-.5)*2.); float f=L*6.2+h1(v.zw)*3.; float b=floor(f*1.6),s=fract(f*1.6); c=ramp(fract(b*.31+h1(v.zw)*.7)); c=mix(c,c*1.18+.03,smoothstep(.2,.8,s)); c=mix(c,uC[3],ln(s-.5,.05)*.35*step(.5,h1(vec2(b,1.)))); c=mix(c,uC[4],smoothstep(.05,.0,abs(s-.02))*.35); float ic=smoothstep(.20,.12,L); vec4 k=vor(p*3.6); c=mix(c,mix(uC[2],uC[3],h1(k.zw))*(.7+.5*k.x),ic); { vec2 z=p*3.1,m=floor(z),u=fract(z)-.5; float y=max(smoothstep(.34,.0,abs(u.x))*smoothstep(.035,.0,abs(u.y)),smoothstep(.34,.0,abs(u.y))*smoothstep(.035,.0,abs(u.x))); c=mix(c,vec3(1.),ic*y*step(.55,h1(m+5.))); } c=mix(c,uC[4]*.8,exp(-v.y*16.)*.6); } return c; }`,
};

for (const id in DESEN) DESEN[id] = ORTAK + DESEN[id].replace('int tip=int(uP.z+.5);', 'int tip=int(uP.z+.5); Wd=.55*length(fwidth(p));');

window.KH_KASA = { KASALAR, DESEN };
