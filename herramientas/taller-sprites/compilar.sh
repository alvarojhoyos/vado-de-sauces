#!/bin/sh
# Compila TallerSprites.exe (sirve en cualquier Windows 10 u 11, sin instalar nada). Necesita mono-mcs.
# Uso: compilar.sh <carpeta con las DLL de referencia de .NET Framework 4.5>
# Son las del paquete de NuGet Microsoft.NETFramework.ReferenceAssemblies.net45 (build/.NETFramework/v4.5).
# NO compilar contra las DLL de Mono: tienen funciones que Windows no tiene y el programa falla al abrir.
R=$(cd "$1" && pwd) && [ -f "$R/mscorlib.dll" ] || { echo "falta la carpeta de referencias"; exit 1; }
cd "$(dirname "$0")" && mcs -nostdlib -noconfig -target:winexe -optimize+ -out:../TallerSprites/TallerSprites.exe -r:"$R/mscorlib.dll" -r:"$R/System.dll" -r:"$R/System.Core.dll" -r:"$R/System.Windows.Forms.dll" -r:"$R/System.Drawing.dll" -r:"$R/System.Web.Extensions.dll" -r:"$R/System.IO.Compression.dll" Taller.cs Codex.cs Recorte.cs Vivo.cs Paquete.cs Ordenes.cs Ahora.cs Bandeja.cs
