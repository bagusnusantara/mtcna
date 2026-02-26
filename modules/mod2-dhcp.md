# Module 2: DHCP (Dynamic Host Configuration Protocol)

## Konsep DHCP
DHCP (Dynamic Host Configuration Protocol) digunakan untuk memberikan konfigurasi IP secara otomatis ke perangkat network yang terhubung. Protokol ini menggunakan metode **DORA**:
- **D**iscover: Client broadcast mencari DHCP server
- **O**ffer: Server menawarkan IP address
- **R**equest: Client meminta IP yang ditawarkan
- **A**cknowledge: Server mengkonfirmasi dan assign IP

### Port DHCP
- **UDP 67**: DHCP Server
- **UDP 68**: DHCP Client

## DHCP Client (WAN)
Digunakan agar MikroTik mendapatkan IP address secara otomatis dari ISP (Internet Service Provider).

### Konfigurasi DHCP Client
```bash
# Menambahkan DHCP Client di ether1 (WAN)
/ip dhcp-client add interface=ether1 disabled=no

# View status
/ip dhcp-client print

# Detail informasi
/ip dhcp-client detail
```

### Opsi Penting DHCP Client
- **Add Default Route**: 
  - `yes` = MikroTik otomatis membuat route default (0.0.0.0/0)
  - `no` = Tidak membuat route otomatis
  - `distance` = Menentukan prioritas route (default: 1)
  
- **Use Peer DNS**: 
  - `yes` = Menggunakan DNS server dari ISP
  - `no` = Tidak menggunakan DNS dari ISP
  
- **Default Route Distance**: Nilai distance untuk route default (semakin kecil semakin prioritas)

### Contoh Konfigurasi Lengkap
```bash
/ip dhcp-client add \
    interface=ether1 \
    disabled=no \
    add-default-route=yes \
    default-route-distance=1 \
    use-peer-dns=yes \
    client-id=none
```

### DHCP Client Status
| Status | Keterangan |
|--------|------------|
| Bound | Berhasil mendapatkan IP |
| Searching | Masih mencari DHCP server |
| Rebinding | Memperbarui lease |
| Stopped | DHCP client dimatikan |

## DHCP Server (LAN)
Digunakan untuk memberikan IP address ke user (PC, Laptop, HP) di jaringan lokal.

### Komponen DHCP Server
1. **Network**: Network address dan gateway
2. **Pool**: Range IP yang akan didistribusikan
3. **DHCP Server**: Service yang menjalankan DHCP
4. **Lease**: Daftar IP yang sudah di-assign

### Metode Konfigurasi

#### A. DHCP Setup (Otomatis)
Menu: `IP -> DHCP Server -> DHCP Setup`

Langkah-langkah:
1. Pilih interface (misal: `bridge1` atau `ether2-lan`)
2. Tentukan **DHCP Address Space** (misal: `192.168.10.0/24`)
3. Tentukan **Gateway** (misal: `192.168.10.1`)
4. Tentukan **Addresses to Give Out** (misal: `192.168.10.100-192.168.10.200`)
5. Tentukan **DNS Servers** (misal: `8.8.8.8, 1.1.1.1`)
6. Tentukan **Lease Time** (default: 10 menit)

#### B. Konfigurasi Manual (CLI)
```bash
# 1. Buat Address Pool
/ip pool add name=dhcp-pool-lan ranges=192.168.10.100-192.168.10.200

# 2. Konfigurasi DHCP Network
/ip dhcp-server network add \
    address=192.168.10.0/24 \
    gateway=192.168.10.1 \
    dns-server=8.8.8.8,1.1.1.1 \
    netmask=24

# 3. Buat DHCP Server
/ip dhcp-server add \
    name=dhcp-lan \
    interface=bridge1 \
    address-pool=dhcp-pool-lan \
    disabled=no \
    lease-time=10m

# 4. (Opsional) Tambahkan IP Address ke interface bridge
/ip address add address=192.168.10.1/24 interface=bridge1
```

## DHCP Lease Management

### Viewing Leases
```bash
# Lihat semua lease
/ip dhcp-server lease print

# Lihat detail lease
/ip dhcp-server lease detail

# Filter lease aktif
/ip dhcp-server lease print where status=bound
```

### Status Lease
| Status | Keterangan |
|--------|------------|
| Bound | IP sedang digunakan client |
| Waiting | Menunggu konfirmasi client |
| Offering | IP ditawarkan ke client |
| Released | Client melepas IP secara manual |

### Static Lease (IP Fix)
Mengikat MAC address ke IP tertentu agar selalu mendapat IP yang sama:

```bash
/ip dhcp-server lease add \
    mac-address=AA:BB:CC:DD:EE:01 \
    address=192.168.10.50 \
    server=dhcp-lan \
    comment="Printer Kantor"
```

### Mengelola Lease
```bash
# Make static (mengubah dynamic lease jadi static)
/ip dhcp-server lease make-static [lease-number]

# Release lease (memaksa client release IP)
/ip dhcp-server lease release [lease-number]

# Renew lease (memaksa client renew IP)
/ip dhcp-server lease renew [lease-number]

# Remove lease
/ip dhcp-server lease remove [lease-number]
```

## Address Pool
Kumpulan IP address yang dialokasikan untuk DHCP Server.

### Pool Configuration
```bash
# Membuat pool baru
/ip pool add name=pool-employee ranges=192.168.20.100-192.168.20.200

# Pool dengan multiple ranges
/ip pool add name=pool-guest ranges=192.168.30.10-192.168.30.50,192.168.30.100-192.168.30.150

# View pool usage
/ip pool print
```

### Pool Monitoring
```bash
# Lihat pool yang sedang digunakan
/ip pool used
```

## DHCP Options
Tambahan informasi yang dikirim ke client:

```bash
# Option 3: Router/Gateway
/ip dhcp-server option add name=option3 code=3 value=0xc0a80a01

# Option 6: DNS Server
/ip dhcp-server option add name=option6 code=6 value=0x08080808

# Option 15: Domain Name
/ip dhcp-server option add name=option15 code=15 value=0x6b616e746f722e6c6f6b616c

# Option 66: TFTP Server (untuk IP Phone)
/ip dhcp-server option add name=option66 code=66 value="192.168.10.5"

# Option 150: TFTP Server IP (Cisco IP Phone)
/ip dhcp-server option add name=option150 code=150 value=0xc0a80a05
```

## DHCP Relay
Digunakan untuk meneruskan request DHCP ke server di network berbeda.

```bash
# Konfigurasi DHCP Relay
/ip dhcp-relay add \
    name=dhcp-relay-1 \
    interface=ether3 \
    dhcp-server=192.168.100.1 \
    disabled=no
```

## DHCP Snooping & Security

### DHCP Snooping
Mencegah rogue DHCP server dengan memfilter DHCP messages:

```bash
# Enable DHCP Snooping di interface trusted
/interface ethernet set [find] dhcp-snooping-enabled=yes
```

### Best Practices Security
1. **Batasi DHCP Pool**: Jangan give out semua IP dalam subnet
2. **Gunakan Static Lease**: Untuk perangkat penting (printer, server)
3. **Monitor Lease**: Cek lease table secara berkala
4. **Short Lease Time**: Untuk network publik (30 menit - 1 jam)
5. **Long Lease Time**: Untuk network kantor (1 hari - 1 minggu)

## Troubleshooting DHCP

### Client tidak mendapat IP
```bash
# Cek DHCP server status
/ip dhcp-server print

# Cek pool availability
/ip pool print

# Cek network configuration
/ip dhcp-server network print

# Lihat log DHCP
/log print where topics~"dhcp"

# Test dengan torch
/torch interface=bridge1
```

### IP Conflict
```bash
# Cek duplicate IP
/ip dhcp-server lease print where status=bound

# Ping IP yang konflik
/ping 192.168.10.100

# Cek ARP table
/ip arp print
```

### Debug Mode
```bash
# Enable DHCP debug logging
/system logging add topics=dhcp action=memory
/log print where topics~"dhcp"
```

## Studi Kasus: Multiple DHCP Server

### Scenario: VLAN-based DHCP
```bash
# VLAN 10 - Employee
/ip pool add name=pool-employee ranges=192.168.10.100-192.168.10.200
/ip dhcp-server network add address=192.168.10.0/24 gateway=192.168.10.1 dns-server=8.8.8.8
/ip dhcp-server add name=dhcp-employee interface=vlan10 address-pool=pool-employee

# VLAN 20 - Guest
/ip pool add name=pool-guest ranges=192.168.20.100-192.168.20.200
/ip dhcp-server network add address=192.168.20.0/24 gateway=192.168.20.1 dns-server=8.8.8.8
/ip dhcp-server add name=dhcp-guest interface=vlan20 address-pool=pool-guest

# VLAN 30 - IoT
/ip pool add name=pool-iot ranges=192.168.30.100-192.168.30.200
/ip dhcp-server network add address=192.168.30.0/24 gateway=192.168.30.1 dns-server=8.8.8.8
/ip dhcp-server add name=dhcp-iot interface=vlan30 address-pool=pool-iot
```
