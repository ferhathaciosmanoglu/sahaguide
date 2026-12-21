# Sistem şeması üretici

`build_sistem.py`, AQUA 6000 kW projesinin sistem şeması görselini üretir. Görselde kazan, ara kanal, kondenser, baca, kontrol panosu, sensörler, pompa ve kablo güzergâhları yer alır.

```bash
pip install pillow numpy opencv-python cairocffi
python3 build_sistem.py cikti.png
# Uygulamaya koymak için 3000 px genişliğe küçült:
python3 -c "from PIL import Image; im=Image.open('cikti.png').convert('RGB'); im.resize((3000, round(3000*im.height/im.width))).save('../../projects/aqua-6000/sistem.jpg', quality=82)"
```

### Kablosuz sürüm (uygulamadaki kablo katmanı için)
```bash
python3 build_sistem.py cikti-kablosuz.png --kablosuz --kablolar kablolar.json
```
- `--kablosuz`: kablolar ve kablo lejantı görsele çizilmez. Uygulama kabloları `project.json` içindeki `cables[]` listesinden SVG katmanı olarak çizer.
- `--kablolar`: kablo güzergâhlarını (5026×2597 piksel koordinatında) JSON olarak yazar. Güzergâh değişirse `projects/aqua-6000/project.json` dosyasındaki `cables[].pts` değerlerini bununla güncelle.
- Kablosuz görsel `sistem.jpg` olarak konunca `project.json` içinde sistem görünümünün `"bakedCables": true` alanını sil. Bu alan varken uygulama, gömülü kabloları gizleyemediği için kablo seçiminde görseli karartır.

## Girdiler (`girdiler/`)
- `kazan-A0600-yan.jpg`: ENORPA A0600 kazanın yan render'ı. Betik bu görseli aynalar ve ENORPA logosunu düz okunacak şekilde yeniden yerleştirir.
- `kimg-006.png`: Kondenser kılavuzundaki kazan + ara kanal + kondenser görünümü (ENR-KLV-011, sayfa 9).
- `kimg-020.png`: Kondenser ekipman çizimi (sayfa 14).
- `bacaH-1.png`: Bina dışı baca çizimi.
- `panel_flat.png`: Pano kapağı fotoğrafının perspektifi düzeltilmiş hâli.
- `sensor-yuvasi.jpg`: Kazan üstündeki sensör yuvasının saha fotoğrafı.
- PDF'ler: elektrik projesi ve kondenser kullanma kılavuzu (kaynak belgeler).

## Notlar
- Çıktı tuvali 5026×2597 piksel. `projects/aqua-6000/project.json` dosyasındaki `S_*` parçalarının `box` koordinatları ve `cables[]` güzergâhları bu boyuta göre. Yerleşimi değiştirirsen koordinatları da güncelle.
- Kablo renkleri: sarı = PT100 → brülör, mavi = elektrot → pano, yeşil = kazan termostatı → pano, kırmızı = brülör besleme, camgöbeği = T1–T2, mor = pompa (4 kablo), pembe = kondenser termostatı → pano.
- `helpers.txt` ve `baca.txt`, betiğin `exec` ile içe aldığı çizim yardımcılarıdır.
