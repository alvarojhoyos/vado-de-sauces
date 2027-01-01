#!/bin/sh
# Compila RevisorEstetica.exe (Windows 10 u 11, sin instalar nada). Necesita mono-mcs.
# Uso: compilar.sh <DLL de referencia de .NET Framework 4.5> [carpeta de salida]
# Referencias: paquete NuGet Microsoft.NETFramework.ReferenceAssemblies.net45. NO compilar contra las DLL de Mono.
R=$(cd "$1" && pwd) && [ -f "$R/mscorlib.dll" ] || { echo "falta la carpeta de referencias"; exit 1; }
cd "$(dirname "$0")" || exit 1
S=${2:-.}; mkdir -p "$S"
refs=""; for d in mscorlib System System.Core System.Windows.Forms System.Drawing System.Web.Extensions System.IO.Compression System.IO.Compression.FileSystem; do refs="$refs -r:$R/$d.dll"; done
mcs -nostdlib -noconfig -target:winexe -optimize+ -out:"$S/RevisorEstetica.exe" $refs Revisor.cs Codex.cs Navegador.cs Informe.cs Comparar.cs && cp captura.js LEEME.txt "$S/"
