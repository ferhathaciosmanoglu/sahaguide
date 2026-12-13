// ENORPA pano kılavuzu – yerleşik proje verisi
const DS={
ms116:"https://library.e.abb.com/public/1d36a8c35ad4c6d5c125761d004e3435/2CDC131025D0201.pdf",
ax:"https://library.e.abb.com/public/c213b3f7257541ca9942a47c154cde27/9AKK108468A1159_Catalog_AX_Brasil.pdf",
dgk:"https://www.ple.vn/images/virtuemart/datasheet/7883-dgk-03-04-04f-04pf-en.pdf",
pt:"https://www.farnell.com/datasheets/573461.pdf",
vsr:"https://ple.vn/images/virtuemart/datasheet/7857-vsr-05.pdf",
imit:"https://www.altecnic.co.uk/wp/wp-content/uploads/downloads/IM-TC%20Mechanical%20Thermostat%20Data%20Sheet.pdf"
};
window.BUILTIN=[{
id:"aqua-6000",builtin:true,
name:"AQUA 6000 kW – kondenserli",
sub:"Kazan · kondenser · baca · Pano PR25-0783",
base:"projects/aqua-6000/",
views:[
 {key:"sistem",title:"Sistem",img:"sistem.jpg",w:5026,h:2597,zoom:2.6},
 {key:"ic",title:"Pano içi",img:"pano-ic.jpg",w:1659,h:2212},
 {key:"kapak",title:"Kapak",img:"pano-kapak.jpg",w:1200,h:1600}
],
pages:[
 {img:"proj-1.jpg",title:"Güç devresi"},{img:"proj-2.jpg",title:"Emniyet ve sinyal devresi"},
 {img:"proj-3.jpg",title:"Brülör ve pompa kumandası"},{img:"proj-4.jpg",title:"X1 klemensleri"},{img:"proj-5.jpg",title:"Pano yerleşimi"}
],
pw:1819,ph:1287,
note:"Elektrik projesi: AQUA 6000KW KONDENSERLİ 2026 EMNİYETLİ (VOLTRAL, 22-10-2026). Arıza rehberi projeye ve kondenser kılavuzuna (ENR-KLV-011) göre hazırlandı; sahada doğrulayın.",
parts:[
{id:"F1",v:"ic",box:[330,320,548,668],code:"-F1",name:"Ana sigorta",model:"Makel 3MK B50, 3 kutuplu otomatik sigorta",fn:"Panonun ana güç girişini (X1 1–5) aşırı akım ve kısa devreye karşı korur. Gerilim koruma rölesi, pompa ve kumanda devreleri bu sigortadan beslenir.",warn:"Projede bu sigorta 3×63A (K60N, C eğrisi) yazıyor, fotoğraftaki cihaz B50. Sahada hangisinin doğru olduğunu kontrol et.",ds:null,pj:[[1,[10,505,165,580]],[5,null]]},
{id:"Q1",v:"ic",box:[548,300,742,672],code:"-Q1",name:"Kondenser pompası motor koruma",model:"ABB MS116 + HKF1-11 yardımcı kontak, ayar 6–10 A",fn:"3 kW kondenser pompasını aşırı yük, kısa devre ve faz kaybına karşı korur. Yardımcı kontağı (11-12) atınca panodaki POMPA ARIZA lambasını (H8) yakar; 13-14 kontağı pompa kumandasındadır.",ds:DS.ms116,dsl:"ABB MS116 data sheet",pj:[[1,[775,290,1040,365]],[2,[1405,530,1480,590]],[3,[1085,785,1150,835]]]},
{id:"GK",v:"ic",box:[740,262,932,672],code:"GK",name:"Gerilim koruma rölesi",model:"Tense DGK-04F, dijital 3 faz",fn:"Şebekede yüksek/düşük gerilim, faz kaybı ve faz sırası hatasını izler. Gerilim normalse kumanda devresine enerji verir ve GERİLİM NORMAL lambası (H1) yanar.",ds:DS.dgk,dsl:"Tense DGK-03/04/04F kılavuzu",pj:[[1,[1400,280,1625,650]]]},
{id:"SV",v:"ic",box:[912,318,1075,700],code:"SV",name:"Su seviye rölesi",model:"Fotoğrafta: ER-NA SSR-10 · Projede: Tense VSR-05",fn:"Kazan gövdesindeki sıvı seviye elektrodunu (X1 25-26) izler. Su yeterliyse R1 rölesini çektirir; su düşerse SU SEVİYE DÜŞÜK lambası (H2) yanar ve brülör start zinciri açılır.",warn:"Panoda takılı röle ER-NA SSR-10, projede ise Tense VSR-05 çizilmiş. Datasheet bağlantısı projedeki VSR-05'e aittir; SSR-10 için üretici dokümanı bulunamadı.",ds:DS.vsr,dsl:"Tense SSR-05 / VSR-05 kılavuzu",pj:[[2,[90,330,500,680]]]},
{id:"F2",v:"ic",box:[360,995,600,1310],code:"-F2",name:"Brülör sigortası",model:"Makel 3MK B50, 3 kutuplu otomatik sigorta",fn:"Brülörün 18,5 kW, 400 V beslemesini (X1 6–9, 5×6 TTR kablo) korur.",warn:"Projede bu sigorta 3×63A yazıyor, fotoğraftaki cihaz B50. Kontrol et.",ds:null,pj:[[1,[375,505,530,580]],[4,[395,60,605,830]]]},
{id:"KM1",v:"ic",box:[592,1000,778,1285],code:"-KM1",name:"Kondenser pompası kontaktörü",model:"ABB AX09-30-01, 9 A",fn:"Pompa aktif anahtarı (B3) açıkken ve brülör çalıştı sinyali gelince bobini enerjilenir, pompayı çalıştırır. Yardımcı kontağı POMPA ÇALIŞTI lambasını (H7) yakar.",ds:DS.ax,dsl:"ABB AX kontaktör kataloğu",pj:[[1,[805,505,945,585]],[3,[1060,870,1160,940]]]},
{id:"R1",v:"ic",box:[776,1000,882,1290],code:"R1",name:"Su seviye ara rölesi",model:"TE Schrack PT570730, 4 C/O, 230 V AC",fn:"Su seviye rölesinin çıkışıyla çeker. 13-14 kontağı brülör start zincirinde (T1→T2) seridir: su düşükse brülör çalışmaz.",warn:"Rölelerin sırası (soldan R1, R2, R3) fotoğraftan varsayıldı; röle üzerindeki etiketle doğrula.",ds:DS.pt,dsl:"Schrack PT röle datasheet",pj:[[2,[390,865,470,920]],[3,[290,365,365,425]]]},
{id:"R2",v:"ic",box:[882,1000,987,1290],code:"R2",name:"Kazan sıcaklık ara rölesi",model:"TE Schrack PT570730, 4 C/O, 230 V AC",fn:"Kazan gövdesindeki IMIT termostat (X1 19-21) sıcaklık normalken röleyi çektirir. Aşırı sıcaklıkta düşer, brülör start zincirini açar ve KAZAN YÜKSEK SICAKLIK lambası (H3) yanar.",ds:DS.pt,dsl:"Schrack PT röle datasheet",pj:[[2,[835,865,915,920]],[3,[290,555,365,610]]]},
{id:"R3",v:"ic",box:[987,1000,1092,1290],code:"R3",name:"Kondenser sıcaklık ara rölesi",model:"TE Schrack PT570730, 4 C/O, 230 V AC",fn:"Kondenser üzerindeki IMIT termostat (X1 22-24) normalken çeker. Kondenser aşırı ısınırsa düşer, brülör start zincirini açar ve KONDENSER YÜKSEK SICAKLIK lambası (H4) yanar.",ds:DS.pt,dsl:"Schrack PT röle datasheet",pj:[[2,[1135,865,1215,920]],[3,[290,745,365,800]]]},
{id:"X1a",v:"ic",box:[345,1585,500,1760],code:"X1 1–5",name:"Ana güç girişi klemensleri",model:"L1 · L2 · L3 · N · PE",fn:"Şebekeden gelen 3 faz + nötr + toprak bu klemenslere bağlanır.",ds:null,pj:[[4,[135,60,395,490]],[1,[40,860,265,975]]]},
{id:"X1b",v:"ic",box:[500,1585,665,1760],code:"X1 6–9",name:"Brülör besleme klemensleri",model:"5×6 TTR kablo ile brülöre",fn:"F2 sigortasından sonra brülörün 18,5 kW 400 V beslemesi buradan çıkar.",ds:null,pj:[[4,[395,60,605,830]],[1,[430,860,610,1000]]]},
{id:"X1c",v:"ic",box:[665,1585,770,1760],code:"X1 10–14",name:"Kondenser pompası besleme klemensleri",model:"4×1,5 TTR kablo ile pompaya",fn:"KM1 kontaktöründen sonra 3 kW pompanın U1-V1-W1 ve PE bağlantısı.",ds:null,pj:[[4,[605,60,865,940]],[1,[815,860,995,1100]]]},
{id:"X1d",v:"ic",box:[820,1585,915,1760],code:"X1 15–18",name:"Brülör sinyal klemensleri",model:"4×0,75 TTR: T1 · T2 · Arıza · Çalıştı",fn:"15 brülör kontrol fazı T1, 16 brülör start çıkışı T2, 17 brülör arıza ve 18 brülör çalıştı sinyali.",ds:null,pj:[[4,[865,60,1075,900]],[3,[100,930,840,1160]]]},
{id:"X1e",v:"ic",box:[928,1585,1075,1760],code:"X1 19–24",name:"Emniyet termostatı klemensleri",model:"2 × 3×0,75 TTR",fn:"19-21 kazan gövdesindeki IMIT termostat (ortak uç, yüksek sıcaklık, normal). 22-24 kondenser termostatı (aynı sıra).",ds:DS.imit,dsl:"IMIT TC2 termostat datasheet",pj:[[4,[1075,60,1385,1110]],[2,[715,280,1265,840]]]},
{id:"X1f",v:"ic",box:[1080,1585,1145,1760],code:"X1 25–26",name:"Sıvı seviye elektrodu klemensleri",model:"2×0,75 TTR",fn:"25 elektrot ucu 1, 26 elektrot ucu 2 (şase). Kazan üstündeki seviye elektroduna gider.",ds:null,pj:[[4,[1385,60,1495,1110]],[2,[100,330,290,560]]]},


// ---- sistem şeması (5026x2597) ----
{id:"S_KAZAN",v:"sistem",box:[640,1460,2190,2125],code:"KAZAN",name:"Akuamarin kazan",manual:{title:"Akuamarin kullanım kılavuzu",url:""},model:"Brülör tarafı solda, duman çıkışı sağda (ara kanala)",fn:"Üstündeki sensör yuvasında mekanik termostat, sıvı seviye elektrodu ve PT100 var. Yan yüzeyinde, brülör tarafında kontrol panosu monteli.",ds:null,nods:"Kazan – üretici ENORPA",pj:[]},
{id:"S_PANO",v:"sistem",box:[675,1588,888,1870],code:"PANO",name:"Kontrol panosu",model:"Kazan yan yüzeyi, brülör tarafı",fn:"Sensörlerin (elektrot, kazan termostatı, kondenser termostatı) kabloları alt rakorlardan girer. Brülöre besleme ve T1–T2, kondenser pompasına 4 kablo buradan çıkar.",ds:null,nods:"Pano – aşağıdan içine bak",go:[["ic","Pano içini aç"],["kapak","Pano kapağını aç"]],pj:[[4,null]]},
{id:"S_PT",v:"sistem",box:[1545,1360,1618,1458],code:"3 · PT100",name:"PT100 sıcaklık sensörü",model:"Tecon TR11 (etikete göre)",fn:"Kazan suyu sıcaklığını ölçer. Kablosu panoya değil, doğrudan brülöre gider (sarı hat); brülör modülasyonu bu ölçümle yapılır.",ds:null,pj:[]},
{id:"S_EL",v:"sistem",box:[1668,1340,1732,1458],code:"2 · ELEKTROT",name:"Sıvı seviye elektrodu",model:"Kazan üstü, tek çubuk + şase",fn:"Kazanda su olduğunu algılar. Kablosu panoda X1 25-26'ya, oradan su seviye rölesine gider (mavi hat). Su düşerse H2 yanar, brülör start zinciri açılır.",ds:DS.vsr,dsl:"Bağlı olduğu röle: Tense VSR-05 kılavuzu",pj:[[2,[90,330,500,680]],[4,[1385,60,1495,1110]]]},
{id:"S_KT",v:"sistem",box:[1758,1372,1898,1458],code:"1 · TERMOSTAT",name:"Kazan emniyet termostatı",model:"IMIT TC2 1750, 0–90 °C · kazan çıkış suyuna yakın",fn:"Kazan suyu ayarlanan sıcaklığı aşarsa kontağı değişir. Kablosu panoda X1 19-20-21'e gider (yeşil hat), R2 rölesi düşer ve H3 yanar.",ds:DS.imit,dsl:"IMIT TC2 termostat datasheet",pj:[[2,[715,280,965,840]],[4,[1075,60,1230,1110]]]},
{id:"S_BR",v:"sistem",box:[285,1795,625,2075],code:"BRÜLÖR",name:"Brülör",model:"18,5 kW, 400 V",fn:"Panodan güç (X1 6–9, kırmızı hat) ve T1–T2 start sinyali (camgöbeği hat) alır. PT100 kablosu doğrudan brülöre bağlıdır. Arıza ve çalıştı sinyallerini panoya geri verir (X1 17-18).",ds:null,pj:[[4,[395,60,1075,900]],[3,[100,365,840,1160]]]},
{id:"S_AK",v:"sistem",box:[2210,1520,2665,1750],code:"ARA KANAL",name:"Ara kanal",model:"Kazan duman çıkışı → kondenser girişi",fn:"Kazandan çıkan baca gazını kondenserin giriş flanşına taşır.",ds:null,nods:"Mekanik parça – datasheet yok",pj:[]},
{id:"S_KD",v:"sistem",box:[2668,1316,3032,2000],code:"KONDENSER",name:"Baca gazı kondenseri",model:"ENORPA EBK · kılavuz ENR-KLV-011",fn:"Baca gazındaki su buharını yoğuşturup gizli ısıyı geri kazanır. Üzerinde havalık, emniyet ventili, iki manometre ve mekanik termostat var.",ds:null,nods:"Kullanma kılavuzu: ENR-KLV-011",img:"kondenser-ekipman.jpg",pj:[]},
{id:"S_HV",v:"sistem",box:[2843,1362,2895,1436],code:"HAVALIK",name:"Havalık",model:"Kondenser üst ortası",fn:"Kondenserin su tarafındaki havayı atar. Devreye almada hava tahliyesi buradan yapılır.",ds:null,nods:"Model bilinmiyor",pj:[]},
{id:"S_EV",v:"sistem",box:[2742,1428,2803,1516],code:"EMNİYET V.",name:"Emniyet ventili",model:"Kondenser sol üst",fn:"Su tarafında basınç ayar değerini aşarsa açarak tahliye eder.",ds:null,nods:"Model bilinmiyor",pj:[]},
{id:"S_M1",v:"sistem",box:[2934,1446,3010,1534],code:"MANOMETRE",name:"Manometre (üst)",model:"Kondenser sağ üst",fn:"Su tarafı basıncını gösterir.",ds:null,nods:"Model bilinmiyor",pj:[]},
{id:"S_M2",v:"sistem",box:[2733,1676,2808,1764],code:"MANOMETRE",name:"Manometre (alt)",model:"Kondenser sol alt",fn:"Su tarafı basıncını gösterir.",ds:null,nods:"Model bilinmiyor",pj:[]},
{id:"S_TM",v:"sistem",box:[2918,1676,3038,1750],code:"TERMOSTAT",name:"Kondenser emniyet termostatı",model:"IMIT TC2 1750, 0–90 °C",fn:"Kondenser aşırı ısınırsa kontağı değişir. Kablosu panoda X1 22-23-24'e gider (pembe hat), R3 düşer, H4 yanar ve brülör start zinciri açılır.",ds:DS.imit,dsl:"IMIT TC2 termostat datasheet",pj:[[2,[1015,280,1265,840]],[4,[1230,60,1385,1110]]]},
{id:"S_FG",v:"sistem",box:[2836,1452,2902,1514],code:"GİRİŞ FL.",name:"Pompa giriş flanşı",model:"Kondenser su girişi (üst)",fn:"Kondenser pompasının bastığı su buradan kondensere girer.",ds:null,nods:"Mekanik parça – datasheet yok",pj:[]},
{id:"S_FC",v:"sistem",box:[2836,1682,2902,1744],code:"ÇIKIŞ FL.",name:"Pompa çıkış flanşı",model:"Kondenser su çıkışı (alt)",fn:"Isınan su buradan tesisata döner.",ds:null,nods:"Mekanik parça – datasheet yok",pj:[]},
{id:"S_PM",v:"sistem",box:[3018,1938,3238,2078],code:"POMPA",name:"Kondenser pompası",model:"3 kW, 400 V · giriş hattı üzerinde",fn:"Panodan 4 kablo (4×1,5 TTR, X1 10–14, mor hat) ile beslenir. Q1 ile korunur, KM1 ile çalışır; pompa aktifken brülör çalışınca otomatik devreye girer.",ds:null,nods:"Pompa modeli bilinmiyor",pj:[[1,[805,505,965,1100]],[4,[605,60,865,940]]]},
{id:"S_KTH",v:"sistem",box:[2788,2018,2888,2137],code:"TAHLİYE",name:"Kondensat tahliyesi",model:"Asidik kondensat (pH 3–5)",fn:"Yoğuşan su buradan alınır. Kanala vermeden önce nötralize edilmelidir.",ds:null,nods:"Kılavuz: ENR-KLV-011",pj:[]},
{id:"S_BB",v:"sistem",box:[2790,955,3876,1125],code:"BAĞLANTI",name:"Baca bağlantı borusu",model:"Kondenser çıkışı → Te (90°)",fn:"Kondenserden çıkan soğumuş baca gazını bacadaki Te parçasına taşır.",ds:null,nods:"Mekanik parça – datasheet yok",pj:[]},
{id:"S_BC",v:"sistem",box:[3848,140,4205,2137],code:"BACA",name:"Bina dışında baca",model:"H 10 m · Ø1100 · iç cidar 1 mm AISI 316L · 30 mm taşyünü",fn:"Parçaları aşağıdan yukarı: sifon, kondens parçası, temizleme kapaklı modül, Te (90°), düz parçalar, duvar kelepçeleri, terminal.",ds:null,nods:"Baca – çizim aşağıda",img:"baca-cizim.jpg",pj:[]},
{id:"H1",v:"kapak",c:[562,548,44],code:"-H1",name:"Gerilim normal / acil stop basılı değil",model:"Sarı sinyal lambası",fn:"Gerilim koruma rölesi şebekeyi uygun bulduğunda ve acil stop basılı değilken yanar.",pj:[[2,[55,880,125,1085]]]},
{id:"B1",v:"kapak",c:[570,705,48],code:"B1",name:"Acil stop",model:"Kırmızı mantar buton, çevirerek açılır",fn:"Basılınca 11-12 kontağı açar ve tüm kumanda devresinin enerjisini keser.",pj:[[2,[50,130,125,195]]]},
{id:"H2",v:"kapak",c:[430,850,36],code:"-H2",name:"Kazan su seviyesi düşük",model:"Kırmızı sinyal lambası",fn:"Sıvı seviye elektrodu suyu görmediğinde yanar.",pj:[[2,[285,930,355,1035]]]},
{id:"H3",v:"kapak",c:[575,850,36],code:"-H3",name:"Kazan sıcaklığı yüksek",model:"Kırmızı sinyal lambası",fn:"Kazan gövdesindeki emniyet termostatı açtığında yanar.",pj:[[2,[795,925,865,1050]]]},
{id:"H4",v:"kapak",c:[722,840,36],code:"-H4",name:"Kondenser sıcaklığı yüksek",model:"Kırmızı sinyal lambası",fn:"Kondenser üzerindeki emniyet termostatı açtığında yanar.",pj:[[2,[1095,915,1165,1060]]]},
{id:"H5",v:"kapak",c:[510,998,36],code:"-H5",name:"Brülör arıza",model:"Kırmızı sinyal lambası",fn:"Brülörden gelen arıza sinyaliyle (X1 17) yanar.",pj:[[3,[655,755,725,845]]]},
{id:"H8",v:"kapak",c:[655,988,36],code:"-H8",name:"Kondenser pompası arıza",model:"Kırmızı sinyal lambası",fn:"Pompa motor koruma şalteri (Q1) attığında yanar.",pj:[[2,[1405,945,1480,1035]]]},
{id:"H6",v:"kapak",c:[515,1130,36],code:"-H6",name:"Brülör çalıştı",model:"Yeşil sinyal lambası",fn:"Brülörden gelen çalıştı sinyaliyle (X1 18) yanar. Bu sinyal pompanın otomatik devreye girmesi için şarttır.",pj:[[3,[890,755,960,845]]]},
{id:"H7",v:"kapak",c:[655,1125,36],code:"-H7",name:"Kondenser pompası çalıştı",model:"Yeşil sinyal lambası",fn:"KM1 kontaktörü çektiğinde yanar.",pj:[[3,[1255,985,1325,1075]]]},
{id:"B2",v:"kapak",c:[522,1268,40],code:"B2",name:"Brülör start",model:"Seçici anahtar",fn:"Brülör start zincirinin başıdır: B2 → R1 → R2 → R3 → T2. Emniyetlerden biri açıksa brülör çalışmaz.",pj:[[3,[40,360,150,425]]]},
{id:"B3",v:"kapak",c:[665,1260,40],code:"B3",name:"Kondenser pompası aktif",model:"Seçici anahtar",fn:"Açıkken pompa, brülör çalışınca otomatik devreye girer. Kapalıyken kondenser klapesi bypass konumuna alınmalıdır.",pj:[[3,[1040,665,1150,725]]]},
{id:"QR",v:"kapak",c:[165,460,44],code:"QR",name:"Elektrik projesi QR etiketi",model:"PR25-0783",fn:"Kapaktaki QR kod bu panonun elektrik projesine yönlendirir. Projeyi bu sayfanın Elektrik projesi sekmesinde de açabilirsin.",pj:[[1,null]]}
],
faults:
[
{id:"f-h1",lamp:"yellow-off",title:"GERİLİM NORMAL (H1) lambası yanmıyor",sym:"Panoda hiçbir şey çalışmıyor, H1 sönük.",causes:[
 ["Acil stop (B1) basılı","B1'i ok yönünde çevirerek bırak. H1 yanmalı.",["B1"]],
 ["Gerilim koruma rölesi (GK) hata veriyor","GK ekranında faz-faz gerilimlerini oku. U> veya U< LED'i yanıyorsa şebeke gerilimi ayar aralığı dışında; faz sırası yanlışsa röle çıkış vermez.",["GK"]],
 ["Ana sigorta (F1) kapalı / atmış","F1 kollarını kontrol et, atmışsa sebebini bulmadan tekrar kaldırma.",["F1","X1a"]]],
 parts:["H1","B1","GK","F1"]},
{id:"f-h2",lamp:"red",title:"KAZAN SU SEVİYESİ DÜŞÜK (H2) yanıyor",sym:"H2 yanıyor, brülör start almıyor.",causes:[
 ["Kazanda su gerçekten az / tesisat basıncı düşük","Kazan manometresini ve tesisat basıncını kontrol et, gerekirse su tamamla.",["S_KAZAN"]],
 ["Elektrot kirli ya da kablosu kopuk","Kazan üstündeki elektrot bağlantısını ve X1 25-26 klemenslerini kontrol et. Elektrodu temizle.",["S_EL","X1f"]],
 ["Su seviye rölesinin hassasiyet ayarı yanlış","Rölenin hassasiyet (kΩ) düğmesini kontrol et.",["SV"]],
 ["R1 ara rölesi çekmiyor","Su seviye rölesi çıkış verdiği hâlde R1 çekmiyorsa R1 bobini / soketi kontrol edilmeli.",["R1"]]],
 parts:["H2","S_EL","SV","R1","X1f"]},
{id:"f-h3",lamp:"red",title:"KAZAN SICAKLIĞI YÜKSEK (H3) yanıyor",sym:"H3 yanıyor, brülör durdu.",causes:[
 ["Kazan suyu gerçekten aşırı ısındı","Sirkülasyon pompalarını ve vanaları kontrol et; ısı çekilmiyorsa kazan suyu yükselir.",["S_KAZAN"]],
 ["Termostat ayarı düşük","Kazan üstündeki IMIT termostatın set değerini kontrol et (brülör çalışma sıcaklığının üstünde olmalı).",["S_KT"]],
 ["Termostat kablosu / klemens hatası","X1 19-20-21 bağlantılarını kontrol et (ortak uç, yüksek sıcaklık, normal).",["X1e","R2"]]],
 parts:["H3","S_KT","R2","X1e"]},
{id:"f-h4",lamp:"red",title:"KONDENSER SICAKLIĞI YÜKSEK (H4) yanıyor",sym:"H4 yanıyor, brülör durdu.",causes:[
 ["Kondenserde su dolaşmıyor","Kondenser pompası çalışıyor mu (H7)? Pompa aktif değilse kondenser klapesi bypass konumunda olmalı.",["S_PM","B3","H7"]],
 ["Su giriş sıcaklığı çok yüksek","Kondensere giren su sıcaklığı yüksekse yoğuşma olmaz ve kondenser ısınır (kılavuz ENR-KLV-011, Arıza tablosu).",["S_FG"]],
 ["Termostat ayarı / kablosu","Kondenser termostatının set değerini ve X1 22-23-24 klemenslerini kontrol et.",["S_TM","X1e","R3"]]],
 parts:["H4","S_TM","R3","S_PM"]},
{id:"f-h5",lamp:"red",title:"BRÜLÖR ARIZA (H5) yanıyor",sym:"Brülör kendi kontrol ünitesinde kilitlendi.",causes:[
 ["Brülör kilitlemesi (alev yok, hava presostatı, gaz basıncı vb.)","Brülörün kendi ekranındaki/beyindeki arıza kodunu oku ve brülör kılavuzuna göre gider; sonra brülör üzerinden reset at.",["S_BR"]],
 ["Arıza sinyal hattı","Brülör arızada değilken H5 yanıyorsa X1 17 hattını kontrol et.",["X1d"]]],
 parts:["H5","S_BR","X1d"]},
{id:"f-h8",lamp:"red",title:"KONDENSER POMPASI ARIZA (H8) yanıyor",sym:"Pompa motor koruma şalteri (Q1) attı.",causes:[
 ["Motor aşırı akım çekti / pompa sıkıştı","Pompanın serbest döndüğünü kontrol et; Q1 akım ayarı (6–10 A) motor etiket akımına uygun mu?",["Q1","S_PM"]],
 ["Faz kaybı","Q1 faz kaybında atar. Üç fazı ve X1 10–14 bağlantısını kontrol et.",["X1c","GK"]],
 ["Tekrar devreye alma","Sebep giderildikten sonra Q1 kolunu kapatarak resetle; H8 sönmeli.",["Q1"]]],
 parts:["H8","Q1","S_PM","X1c"]},
{id:"f-brl",lamp:"none",title:"Brülör çalışmıyor ama arıza lambası yok",sym:"B2 açık, H5 sönük, brülör start almıyor.",causes:[
 ["Brülör start anahtarı (B2) kapalı","B2'yi aç.",["B2"]],
 ["Emniyet zinciri açık","Start zinciri B2 → R1 → R2 → R3 → T2. H2, H3 veya H4'ten biri yanıyorsa ilgili arızaya bak; lamba yanmadan röle düşükse röleyi kontrol et.",["R1","R2","R3"]],
 ["T1–T2 hattı","X1 15 (T1) ve 16 (T2) bağlantısını ve brülör tarafındaki T1-T2 köprüsünü kontrol et.",["X1d"]],
 ["Brülör kendi set değerine ulaştı","Kazan suyu PT100 set değerinin üstündeyse brülör bekler; PT100 kablosu doğrudan brülöre gider.",["S_PT","S_BR"]]],
 parts:["B2","R1","R2","R3","X1d","S_PT"]},
{id:"f-pmp",lamp:"none",title:"Kondenser pompası çalışmıyor (H7 sönük)",sym:"Brülör çalışıyor ama pompa devreye girmiyor.",causes:[
 ["Pompa aktif anahtarı (B3) kapalı","B3'ü aç. Kapalı kalacaksa kondenser klapesini bypass konumuna al.",["B3"]],
 ["Brülör çalıştı sinyali gelmiyor","H6 yanıyor mu? Yanmıyorsa X1 18 hattını kontrol et; bu sinyal olmadan pompa otomatik devreye girmez.",["H6","X1d"]],
 ["Q1 kapalı / KM1 çekmiyor","Q1 açık konumda değilse H8'e bak; KM1 bobinini (A1-A2) kontrol et.",["Q1","KM1"]]],
 parts:["B3","H6","H7","Q1","KM1"]},
{id:"f-kon",lamp:"none",title:"Kondensat gelmiyor / tahliye sorunu",sym:"Yoğuşma az ya da tahliyeden su akmıyor.",causes:[
 ["Sifon tıkalı","Sifonları temizle.",["S_KTH","S_BC"]],
 ["Hat eğimi yetersiz","Kondensat hattının eğimini düzelt.",["S_KTH"]],
 ["Su giriş sıcaklığı çok yüksek","Yoğuşma için giriş suyu çiğlenme noktasının altında olmalı; giriş sıcaklığını düşür.",["S_FG"]],
 ["Baca gazı debisi düşük","Kazan yükü çok düşükse yoğuşma azalır.",["S_KAZAN"]]],
 parts:["S_KTH","S_FG","S_KD"]}
]
}];

// ENORPA kazan kataloğu – yakıt tipine göre (enorpa.com ürün sayfalarından)
// Her yaprak (leaf) bir kategori klasörüdür; projeler p.cat ile bağlanır.
window.CATALOG = [
 { fuel: "sg", title: "Sıvı / gaz yakıtlı", groups: [
  { type: "Sıcak su / kızgın su kazanları", models: [
   { name: "Akuamarin", spec: "Tam silindirik, skoç tipi, 3 geçişli, alev duman borulu · 510–20.000 kW", url: "https://enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/akuamarin/",
     leaves: [{ id: "sg-akuamarin-kondenserli", name: "Kondenserli" }, { id: "sg-akuamarin-kondensersiz", name: "Kondensersiz" }] },
   { name: "Obsidyen", spec: "Yarım silindirik, 4 geçişli · sıvı/gaz: 1.500–10.000 kW", url: "https://enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/obsidyen/", leaves: [{ id: "sg-obsidyen" }] }
  ]},
  { type: "Buhar kazanları ve jeneratörleri", models: [
   { name: "Kuvars NG", spec: "Tam silindirik, skoç tipi, 3 geçişli · 500–20.000 kg/h", url: "https://enorpa.com/urunler/buhar-kazanlari/kuvars-ng/", leaves: [{ id: "sg-kuvars-ng" }] },
   { name: "Turmalin", spec: "Yarım silindirik, 4 geçişli · sıvı/gaz: 2.000–9.000 kg/h", url: "https://enorpa.com/urunler/buhar-kazanlari/turmalin/", leaves: [{ id: "sg-turmalin" }] },
   { name: "Jasper", spec: "Spiral sarım, su borulu buhar jeneratörü · 500–3.000 kg/h", url: "https://enorpa.com/urunler/buhar-kazanlari/jasper/", leaves: [{ id: "sg-jasper" }] }
  ]},
  { type: "Sıcak hava kazanları", models: [
   { name: "HAS NG", spec: "Susuz, 3 geçişli · 200.000–1.000.000 kcal/h", url: "https://enorpa.com/urunler/sicak-hava-kazanlari/has-ng/", leaves: [{ id: "sg-has-ng" }] }
  ]}
 ]},
 { fuel: "ky", title: "Katı yakıtlı", groups: [
  { type: "Sıcak su / kızgın su kazanları", models: [
   { name: "Ametist", spec: "Yarım silindirik, 3 geçişli, tam otomatik · 2.000.000–5.000.000 kcal/h", url: "https://enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/ametist/", leaves: [{ id: "ky-ametist" }] },
   { name: "Obsidyen", spec: "Yarım silindirik, 4 geçişli · katı: 750.000–5.000.000 kcal/h", url: "https://enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/obsidyen/", leaves: [{ id: "ky-obsidyen" }] },
   { name: "Turkuaz", spec: "Tam silindirik, skoç tipi, 3 geçişli · 200.000–1.750.000 kcal/h", url: "https://enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/turkuaz/", leaves: [{ id: "ky-turkuaz" }] },
   { name: "Kalsedon", spec: "Tam silindirik, skoç tipi, 3 geçişli · 1.500.000–3.500.000 kcal/h", url: "https://enorpa.com/urunler/sicak-su-kizgin-su-kazanlari/kalsedon/", leaves: [{ id: "ky-kalsedon" }] }
  ]},
  { type: "Buhar kazanları", models: [
   { name: "Ametrin", spec: "Yarım silindirik, 3 geçişli · 2.000–5.000 kg/h", url: "https://enorpa.com/urunler/buhar-kazanlari/ametrin/", leaves: [{ id: "ky-ametrin" }] },
   { name: "Turmalin", spec: "Yarım silindirik, 4 geçişli · katı: 2.000–5.000 kg/h", url: "https://enorpa.com/urunler/buhar-kazanlari/turmalin/", leaves: [{ id: "ky-turmalin" }] },
   { name: "Kuvars Tek Külhanlı", spec: "Tam silindirik, skoç tipi, 3 geçişli · 300–3.000 kg/h", url: "https://enorpa.com/urunler/buhar-kazanlari/kuvars-tek-kulhanli/", leaves: [{ id: "ky-kuvars-tek" }] },
   { name: "Kuvars Çift Külhanlı", spec: "Tam silindirik, skoç tipi, 3 geçişli · 3.000–6.000 kg/h", url: "https://enorpa.com/urunler/buhar-kazanlari/kuvars-cift-kulhanli/", leaves: [{ id: "ky-kuvars-cift" }] }
  ]},
  { type: "Sıcak hava kazanları", models: [
   { name: "HAS Turbo", spec: "Susuz, 3 geçişli, çift ızgaralı · 300.000–600.000 kcal/h", url: "https://enorpa.com/urunler/sicak-hava-kazanlari/has-turbo/", leaves: [{ id: "ky-has-turbo" }] },
   { name: "HAS", spec: "Susuz, 3 geçişli, tek ızgaralı · 75.000–200.000 kcal/h", url: "https://enorpa.com/urunler/sicak-hava-kazanlari/has/", leaves: [{ id: "ky-has" }] }
  ]}
 ]}
];
window.BUILTIN[0].cat = "sg-akuamarin-kondenserli";
