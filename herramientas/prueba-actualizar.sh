#!/bin/bash
# Prueba la descarga de actualizaciones contra un servidor que falla. Uso: bash herramientas/prueba-actualizar.sh
set -euo pipefail
cd "$(dirname "$0")/.."
O=$(mktemp -d); trap 'rm -rf "$O"' EXIT
javac -nowarn -d "$O" android/src/com/manada/mar/Paquete.java herramientas/java/com/manada/mar/PruebaPaquete.java
java -cp "$O" com.manada.mar.PruebaPaquete "$(grep -oP '"zip": "\K[^"]+' version.json)" "$(grep -oP '"sha256": "\K[^"]+' version.json)" "$O/juego" && echo "Todo bien"
