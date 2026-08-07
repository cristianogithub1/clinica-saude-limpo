@echo off
setlocal EnableExtensions EnableDelayedExpansion

title Reparo de Dependencias - Clinica Saude
color 0A

echo =====================================================
echo   REPARO DE DEPENDENCIAS - CLINICA SAUDE
echo =====================================================
echo.

:: Verifica se esta como administrador
net session >nul 2>&1
if %errorlevel% neq 0 (
  echo [ERRO] Execute este arquivo como Administrador.
  echo Clique com o botao direito e escolha "Executar como administrador".
  echo.
  pause
  exit /b 1
)

set "BASE_DIR=%~dp0"
set "DEP_DIR=%BASE_DIR%Dependencias"
set "VC_EXE=%DEP_DIR%\VC_redist.x64.exe"
set "WV_EXE=%DEP_DIR%\MicrosoftEdgeWebView2Setup.exe"

echo [INFO] Pasta base: %BASE_DIR%
echo [INFO] Pasta dependencias: %DEP_DIR%
echo.

:: ----------------------------------------------------------------
:: VC++ Runtime
:: ----------------------------------------------------------------
echo [1/2] Verificando Microsoft Visual C++ Runtime...
reg query "HKLM\SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64" /v Installed >nul 2>&1
if %errorlevel% equ 0 (
  echo [OK] Visual C++ Runtime ja instalado.
) else (
  echo [INFO] Runtime nao encontrado. Instalando...
  if exist "%VC_EXE%" (
    "%VC_EXE%" /install /quiet /norestart
    if %errorlevel% equ 0 (
      echo [OK] Visual C++ Runtime instalado com sucesso.
    ) else (
      echo [AVISO] Falha na instalacao local do VC++ (codigo %errorlevel%).
      echo [INFO] Tentando via winget...
      winget install --id Microsoft.VCRedist.2015+.x64 -e --accept-package-agreements --accept-source-agreements
    )
  ) else (
    echo [AVISO] Arquivo nao encontrado: %VC_EXE%
    echo [INFO] Tentando via winget...
    winget install --id Microsoft.VCRedist.2015+.x64 -e --accept-package-agreements --accept-source-agreements
  )
)
echo.

:: ----------------------------------------------------------------
:: WebView2 Runtime
:: ----------------------------------------------------------------
echo [2/2] Verificando Microsoft Edge WebView2 Runtime...
reg query "HKLM\SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" /v pv >nul 2>&1
if %errorlevel% equ 0 (
  echo [OK] WebView2 Runtime ja instalado.
) else (
  echo [INFO] WebView2 nao encontrado. Instalando...
  if exist "%WV_EXE%" (
    "%WV_EXE%" /silent /install
    if %errorlevel% equ 0 (
      echo [OK] WebView2 instalado com sucesso.
    ) else (
      echo [AVISO] Falha na instalacao local do WebView2 (codigo %errorlevel%).
      echo [INFO] Tentando via winget...
      winget install --id Microsoft.EdgeWebView2Runtime -e --accept-package-agreements --accept-source-agreements
    )
  ) else (
    echo [AVISO] Arquivo nao encontrado: %WV_EXE%
    echo [INFO] Tentando via winget...
    winget install --id Microsoft.EdgeWebView2Runtime -e --accept-package-agreements --accept-source-agreements
  )
)
echo.

echo =====================================================
echo  Reparo concluido.
echo  Se atualizou alguma dependencia, reinicie o Windows.
echo =====================================================
echo.
pause
exit /b 0
