# Module 1: Introduction to MikroTik

## Apa itu MikroTik?
MikroTik adalah perusahaan asal Latvia yang memproduksi peralatan networking baik software maupun hardware. Produk software utamanya adalah **RouterOS**, sebuah sistem operasi berbasis Linux yang dirancang khusus untuk keperluan perutean (routing).

### Produk Hardware MikroTik
- **hEX Series**: Router desktop untuk SOHO (Small Office/Home Office)
- **Cloud Router Switch (CRS)**: Switch managed dengan fitur Layer 3
- **Wireless Wire**: Produk wireless point-to-point kecepatan tinggi
- **PowerBox**: Router dengan fitur PoE output
- **RB (RouterBOARD)**: Berbagai varian router untuk kebutuhan berbeda

## Fitur Utama RouterOS
- **Firewall & NAT**: Stateful firewall, connection tracking, source/destination NAT
- **Routing**: Static routing, dynamic routing (RIP, OSPF, BGP)
- **Wireless**: Access Point, Station, Bridge, WDS, Mesh
- **Bandwidth Management**: Simple Queue, Queue Tree, PCQ, HTB
- **VPN**: PPTP, L2TP/IPsec, SSTP, OpenVPN, WireGuard, EoIP
- **Hotspot & User Manager**: Portal autentikasi untuk public WiFi
- **Caching**: DNS cache, web proxy cache
- **Monitoring**: Torch, Graphing, SNMP, Netwatch, Traffic Flow

## Cara Mengakses MikroTik

### 1. **WinBox** (Paling Populer)
- Tool GUI proprietary MikroTik
- Menggunakan port **8291** (TCP/UDP)
- Dapat connect via MAC Address meskipun belum ada IP
- Fitur lengkap dan responsif
- Download: mikrotik.com/download

### 2. **WebFig** (Web Interface)
- Akses via browser (Chrome, Firefox, Edge)
- Menggunakan port **80** (HTTP) atau **443** (HTTPS)
- Tidak perlu install aplikasi tambahan
- Cocok untuk konfigurasi dasar dan monitoring

### 3. **CLI (Command Line Interface)**
- Via **SSH** (port 22) atau **Telnet** (port 23)
- Menggunakan terminal/command prompt
- Powerful untuk scripting dan automasi
- Syntax: `/menu sub-menu print`, `/set`, `/add`, `/remove`

### 4. **Terminal Console**
- Kabel serial (RS232) untuk konfigurasi awal
- Layar fisik pada router tertentu
- Baud rate: 115200

## Default Configuration
Setelah reset atau instalasi baru:
- **Username**: `admin`
- **Password**: (kosong)
- **IP Address**: `192.168.88.1/24`
- **DHCP Server**: Aktif di ether2-5 dan wireless
- **NAT**: Aktif untuk ether1 (WAN)
- **Firewall**: Default protection rules

## Dasar Konfigurasi Pertama

### 1. Identity (Nama Router)
```bash
/system identity set name=Router-UTAMA
# atau via terminal
/system identity set name=Branch-Jakarta
```

### 2. User Management
```bash
# Membuat user baru
/system user add name=operator password=operator123 group=read
/system user add name=admin2 password=secure123 group=full policy=ftp,reboot,read,write,policy,test,password,sniff,sensitive,romon

# Mengganti password admin
/system user set admin password=NewPassword123!
```

### 3. Safe Mode (Fitur Penting!)
- Mencegah konfigurasi yang menyebabkan putusnya akses
- Aktif dengan tekan **Ctrl+X** di WinBox atau ketik `/safe-mode`
- Jika koneksi terputus setelah safe mode, konfigurasi akan rollback otomatis
- Selalu gunakan safe mode saat konfigurasi remote!

### 4. Backup Configuration
```bash
# Backup penuh (binary, encrypted)
/system backup save name=backup-2024

# Export script (text, bisa diedit)
/export file=config-clean

# Download file backup via Files menu
```

### 5. Update RouterOS
```bash
/system package update check-for-updates
/system package update download
/system reboot
```

## Level Lisensi RouterOS
| Level | Nama | Keterangan |
|-------|------|------------|
| 0 | Demo | Trial 24 jam, semua fitur terbuka |
| 1 | Free | Hanya untuk testing, reboot setiap 24 jam |
| 3 | L3 | Wireless station & AP, unlimited tunnel |
| 4 | L4 | Wireless AP + client, 200 user hotspot |
| 5 | L5 | 500 user hotspot, lebih banyak tunnel |
| 6 | L6 | Unlimited user hotspot, semua fitur |

## Best Practices
1. **Ganti password default** segera setelah instalasi
2. **Update RouterOS** ke versi stable terbaru
3. **Disable service tidak perlu** (FTP, Telnet, WWW jika tidak dipakai)
4. **Backup konfigurasi** sebelum dan sesudah perubahan besar
5. **Gunakan Safe Mode** saat konfigurasi remote
6. **Documentasi** setiap perubahan yang dilakukan

## Troubleshooting Dasar
- **Tidak bisa connect**: Cek IP, ping router, cek service WinBox/WebFig
- **Lupa password**: Reset konfigurasi (tahan tombol reset 5 detik)
- **Router bootloop**: Gunakan Netinstall untuk reinstall OS
- **Koneksi putus-nyambung**: Cek kabel, interface status, log system
