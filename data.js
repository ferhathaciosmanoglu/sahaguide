// ENORPA Servis-Saha Kılavuzu – kazan kataloğu
// Yerleşik projeler artık projects/<id>/project.json dosyalarında; liste projects/index.json içinde.
// Yakıt tipine göre (enorpa.com ürün sayfalarından). Her yaprak (leaf) bir kategori klasörüdür; projeler p.cat ile bağlanır.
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
