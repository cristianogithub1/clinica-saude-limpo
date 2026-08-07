; ============================================================
; Instalador Clinica Saude - Inno Setup
; ============================================================

#define MyAppName "Clinica Saude"
#define MyAppVersion "1.0.0"
#define MyAppPublisher "CRISTIANO"
#define MyAppURL "https://appclinica.local/"
#define MyAppExeName "ClinicaSaude.exe"

; Ajuste estes caminhos se o projeto estiver em outro local
#define SourceBuildDir "C:\Users\crist\OneDrive\Área de Trabalho\clinica-saude\clinica_saude\out\ClinicaSaude-win32-x64"
#define SourceDepsDir "C:\Users\crist\OneDrive\Área de Trabalho\clinica-saude\clinica_saude\Dependencias"
#define SourceRepairBat "C:\Users\crist\OneDrive\Área de Trabalho\clinica-saude\clinica_saude\reparar-dependencias.bat"
#define SourceIconIco "C:\Users\crist\OneDrive\Área de Trabalho\clinica-saude\clinica_saude\electron\assets\app-icon.ico"
#define SourceLicense "C:\Users\crist\OneDrive\Área de Trabalho\clinica-saude\clinica_saude\LICENSE.txt"

[Setup]
AppId={{A28B4D5F-8A1F-4F67-9E10-7E8F13F1C2A1}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
AppUpdatesURL={#MyAppURL}
DefaultDirName={autopf}\ClinicaSaude
DefaultGroupName={#MyAppName}
UninstallDisplayIcon={app}\{#MyAppExeName}
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=admin
Compression=lzma2
SolidCompression=yes
LZMAUseSeparateProcess=yes
WizardStyle=modern
LicenseFile={#SourceLicense}
SetupIconFile={#SourceIconIco}
OutputDir=C:\Users\crist\Desktop\Distribuicao_Clinica\Instalador
OutputBaseFilename=ClinicaSaude_Installer
VersionInfoVersion=1.0.0.0
VersionInfoCompany=CRISTIANO
VersionInfoDescription=Sistema Clinica Saude
VersionInfoCopyright=© 2026 Cristiano
CloseApplications=yes
RestartApplications=no

[Languages]
Name: "portuguese"; MessagesFile: "compiler:Languages\Portuguese.isl"

[Tasks]
Name: "desktopicon"; Description: "Criar icone do sistema na area de trabalho"; GroupDescription: "Atalhos:"
Name: "repairicon"; Description: "Criar icone de reparo de dependencias"; GroupDescription: "Atalhos:"; Flags: checkedonce

[Files]
; App Electron empacotado
Source: "{#SourceBuildDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "{#SourceIconIco}"; DestDir: "{app}"; Flags: ignoreversion
; Dependencias offline
Source: "{#SourceDepsDir}\VC_redist.x64.exe"; DestDir: "{app}\Dependencias"; Flags: ignoreversion
Source: "{#SourceDepsDir}\MicrosoftEdgeWebView2Setup.exe"; DestDir: "{app}\Dependencias"; Flags: ignoreversion

; Script de reparo
Source: "{#SourceRepairBat}"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{autoprograms}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"
Name: "{autodesktop}\Clinica Saude"; Filename: "{app}\{#MyAppExeName}"; Tasks: desktopicon

Name: "{autoprograms}\Reparar Clinica Saude"; Filename: "{app}\reparar-dependencias.bat"
Name: "{autodesktop}\Reparar Clinica Saude"; Filename: "{app}\reparar-dependencias.bat"; Tasks: repairicon

[Run]
; Instala VC++ somente se necessario
Filename: "{app}\Dependencias\VC_redist.x64.exe"; Parameters: "/install /quiet /norestart"; \
	StatusMsg: "Instalando Microsoft Visual C++ Runtime..."; Flags: waituntilterminated; Check: not IsVCRedistInstalled

; Instala WebView2 somente se necessario
Filename: "{app}\Dependencias\MicrosoftEdgeWebView2Setup.exe"; Parameters: "/silent /install"; \
	StatusMsg: "Instalando Microsoft Edge WebView2 Runtime..."; Flags: waituntilterminated; Check: not IsWebView2Installed

; Abre sistema ao final
Filename: "{app}\{#MyAppExeName}"; Description: "Abrir Clinica Saude agora"; Flags: nowait postinstall skipifsilent

[Code]
function IsVCRedistInstalled: Boolean;
var
	Installed: Cardinal;
begin
	Result :=
		RegQueryDWordValue(HKLM64, 'SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64', 'Installed', Installed) and
		(Installed = 1);
end;

function IsWebView2Installed: Boolean;
var
	Version: string;
begin
	Result :=
		RegQueryStringValue(HKLM64, 'SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', Version) and
		(Version <> '');
end;
