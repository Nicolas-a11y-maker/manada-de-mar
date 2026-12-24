#!/bin/bash
# Prepara una versión: juego.zip, version.json y, si está la llave, ManadaDeMar.apk.
# Antes, sube code y name en juego/version.js. Uso: bash herramientas/publicar.sh "Qué hay de nuevo"
set -euo pipefail
cd "$(dirname "$0")/.."
NOTAS=${1:?Escribe qué hay de nuevo}
APP_MINIMA=11 # súbelo al code nuevo solo si cambió algo dentro de android/
CODE=$(grep -oP 'code:\K\d+' juego/version.js); NAME=$(grep -oP "name:'\K[^']+" juego/version.js)
OLD=$(grep -oP '"code": \K\d+' version.json 2>/dev/null || echo 0)
[ "$CODE" -gt "$OLD" ] || [ "${REPETIR:-}" = 1 ] || { echo "Sube el code en juego/version.js (ya está el $OLD)"; exit 1; }
python3 -I - "$CODE" "$NAME" "$NOTAS" "$APP_MINIMA" <<'PY'
import zipfile,hashlib,json,sys,pathlib
code,name,notas,app=sys.argv[1:]
j=pathlib.Path('juego')
with zipfile.ZipFile('juego.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted(j.rglob('*')):
        if f.is_file(): z.writestr(zipfile.ZipInfo(f.relative_to(j).as_posix(),(2026,1,1,0,0,0)),f.read_bytes(),zipfile.ZIP_DEFLATED)
# Cada versión tiene su propio archivo: así ninguna copia guardada en el camino se confunde con otra. Quedan las tres últimas
v=pathlib.Path('versiones');v.mkdir(exist_ok=True);(v/f'juego-{code}.zip').write_bytes(pathlib.Path('juego.zip').read_bytes())
for f in sorted(v.glob('juego-*.zip'),key=lambda f:int(f.stem[6:]))[:-3]: f.unlink()
json.dump(dict(code=int(code),name=name,appMinima=int(app),zip=f'versiones/juego-{code}.zip',sha256=hashlib.sha256(pathlib.Path('juego.zip').read_bytes()).hexdigest(),notas=notas),open('version.json','w'),ensure_ascii=False,indent=2)
PY
cat version.json; echo
K=android/clave/manada.keystore
[ -f $K ] || { echo "Sin llave: no se arma el APK (las actualizaciones no lo necesitan)."; exit 0; }
SDK=/usr/lib/android-sdk; JAR=$SDK/platforms/android-23/android.jar; O=android/out
rm -rf android/out; mkdir -p $O/gen $O/obj
aapt package -f -m -J $O/gen -M android/AndroidManifest.xml -S android/res -I $JAR
javac -nowarn -Xlint:-options --release 8 -classpath $JAR -d $O/obj $(find android/src $O/gen -name '*.java')
$SDK/build-tools/debian/dx --dex --min-sdk-version=24 --output=$O/classes.dex $O/obj
aapt package -f -M android/AndroidManifest.xml --version-code $CODE --version-name $NAME -S android/res -A juego -I $JAR -F $O/a.apk
(cd $O && aapt add a.apk classes.dex >/dev/null)
zipalign -f -p 4 $O/a.apk $O/b.apk
apksigner sign --ks $K --ks-pass file:android/clave/clave.txt --v4-signing-enabled false --out ManadaDeMar.apk $O/b.apk
apksigner verify --print-certs ManadaDeMar.apk | head -2; ls -la ManadaDeMar.apk juego.zip
