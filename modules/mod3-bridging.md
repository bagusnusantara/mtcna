# Module 3: Bridging

## Apa itu Bridge?
Bridge digunakan untuk menggabungkan dua atau lebih interface (misal ether2, ether3, dan wireless) sehingga berada dalam satu segment Layer 2 yang sama (satu broadcast domain). Bridge bekerja di **Layer 2 (Data Link Layer)** dari OSI model.

### Bridge vs Switch
| Bridge (MikroTik) | Switch (Hardware) |
|-------------------|-------------------|
| Software-based | Hardware-based (ASIC) |
| Flexible configuration | Fixed configuration |
| CPU processing | Hardware processing |
| Dapat dikombinasi dengan fitur RouterOS | Terbatas pada fitur switch |

## Cara Kerja Bridge
1. **Learning**: Bridge mempelajari MAC address yang terhubung ke setiap port
2. **Forwarding**: Meneruskan frame berdasarkan MAC address table
3. **Filtering**: Mencegah frame ke port yang tidak perlu
4. **Flooding**: Broadcast frame dikirim ke semua port (kecuali source port)

### Bridge Forwarding Database (FDB)
```bash
# Lihat MAC address table
/interface bridge host print

# Detail FDB
/interface bridge host detail

# Filter berdasarkan bridge
/interface bridge host print where bridge=bridge1
```

## Mengapa Menggunakan Bridge?

### Use Cases
1. **Membuat switch virtual** di dalam router
2. **Memudahkan distribusi DHCP server** ke banyak port sekaligus
3. **Interface utama yang diberikan IP address** adalah interface Bridge-nya
4. **Menggabungkan有线 dan wireless** dalam satu network
5. **Isolasi traffic** dengan multiple bridges

## Konfigurasi Bridge

### Metode 1: Bridge Setup Wizard
Menu: `Bridge -> Setup Wizard`
1. Pilih interface yang akan di-bridge
2. Tentukan IP address untuk bridge
3. Aktifkan DHCP server (opsional)
4. Apply konfigurasi

### Metode 2: Konfigurasi Manual (GUI)

#### A. Membuat Bridge Interface
Menu: `Bridge -> Bridge -> Add New (+)`
- **Name**: bridge1 (default)
- **VLAN Filtering**: Enable jika butuh VLAN
- **STP Protocol**: Enable untuk loop prevention

#### B. Menambahkan Ports
Menu: `Bridge -> Ports -> Add New (+)`
- **Bridge**: bridge1
- **Interface**: ether2, ether3, wlan1, dll
- **Path Cost**: Priority (semakin kecil semakin prioritas)
- **Edge**: yes/no (untuk STP)
- **Auto Isolate**: yes (untuk keamanan)

#### C. Menambahkan IP Address
Menu: `IP -> Addresses -> Add New (+)`
- **Address**: 192.168.10.1/24
- **Interface**: bridge1
- **Network**: 192.168.10.0

### Metode 3: Konfigurasi Manual (CLI)
```bash
# 1. Buat Bridge Interface
/interface bridge add name=bridge1 vlan-filtering=no

# 2. Tambahkan Ports ke Bridge
/interface bridge port add bridge=bridge1 interface=ether2
/interface bridge port add bridge=bridge1 interface=ether3
/interface bridge port add bridge=bridge1 interface=ether4
/interface bridge port add bridge=bridge1 interface=ether5
/interface bridge port add bridge=bridge1 interface=wlan1

# 3. Tambahkan IP Address ke Bridge
/ip address add address=192.168.10.1/24 interface=bridge1

# 4. (Opsional) Aktifkan DHCP Server
/ip pool add name=dhcp-bridge ranges=192.168.10.100-192.168.10.200
/ip dhcp-server network add address=192.168.10.0/24 gateway=192.168.10.1 dns-server=8.8.8.8
/ip dhcp-server add name=dhcp-bridge1 interface=bridge1 address-pool=dhcp-bridge
```

## Bridge Settings

### General Settings
```bash
/interface bridge set bridge1 \
    arp=enabled \
    arp-timeout=auto \
    dhcp-snooping=no \
    fast-forward=yes \
    firewall=no \
    igmp-snooping=no \
    multicast-querier=no \
    priority=0x8000 \
    protocol-mode=none \
    ptp-re-examine=no \
    vlan-filtering=no
```

### Bridge Port Settings
```bash
/interface bridge port set [port-number] \
    auto-isolate=no \
    bpdu-guard=no \
    broadcast-flood=yes \
    edge=auto \
    external-fdb=no \
    frame-types=admit-all \
    hw=yes \
    ingress-filtering=no \
    internal-path-cost=100 \
    learn=yes \
    multicast-router=temporary-query \
    path-cost=100 \
    point-to-point=auto \
    priority=0x80 \
    restricted-role=no \
    restricted-tcn=no \
    tag-stacking=no \
    trusted=no \
    unknown-multicast-flood=yes \
    unknown-unicast-flood=yes
```

## Spanning Tree Protocol (STP)

### Konsep STP
STP mencegah loop dalam network dengan cara:
1. **Root Bridge Election**: Memilih bridge utama
2. **Root Port Selection**: Port terdekat ke root bridge
3. **Designated Port**: Port yang diizinkan forward traffic
4. **Blocking Port**: Port yang diblokir untuk mencegah loop

### Konfigurasi STP/RSTP
```bash
# Enable RSTP (Recommended)
/interface bridge set bridge1 protocol-mode=rstp priority=0x8000

# Set Root Bridge Priority (semakin kecil semakin prioritas)
/interface bridge set bridge1 priority=0x4000

# Configure Port Priority
/interface bridge port set [find interface=ether2] priority=0x10 path-cost=10
/interface bridge port set [find interface=ether3] priority=0x20 path-cost=20

# View STP Status
/interface bridge port print
```

### STP Parameters
| Parameter | Default | Range | Keterangan |
|-----------|---------|-------|------------|
| Priority | 0x8000 | 0x0000-0xF000 | Bridge priority |
| Max Message Age | 20s | 6-40s | BPDU timeout |
| Hello Time | 2s | 1-10s | BPDU interval |
| Forward Delay | 15s | 4-30s | Listening to forwarding |

## VLAN Filtering pada Bridge

### Konsep VLAN Filtering
VLAN filtering memungkinkan bridge untuk:
- Memisahkan traffic berdasarkan VLAN ID
- Mengontrol akses VLAN ke port tertentu
- Mendukung tagged dan untagged traffic

### Konfigurasi VLAN Filtering
```bash
# 1. Enable VLAN Filtering
/interface bridge set bridge1 vlan-filtering=yes

# 2. Tambahkan Bridge VLAN
/interface bridge vlan add \
    bridge=bridge1 \
    vlan-ids=10 \
    tagged=ether1 \
    untagged=ether2,ether3

/interface bridge vlan add \
    bridge=bridge1 \
    vlan-ids=20 \
    tagged=ether1 \
    untagged=ether4,ether5

# 3. Set Port VLAN Mode
/interface bridge port set [find interface=ether1] frame-types=admit-only-tagged
/interface bridge port set [find interface=ether2] frame-types=admit-only-untagged-and-priority-tagged pvid=10
/interface bridge port set [find interface=ether4] frame-types=admit-only-untagged-and-priority-tagged pvid=20

# 4. Tambahkan IP Address per VLAN
/ip address add address=192.168.10.1/24 interface=bridge1 vlan=10
/ip address add address=192.168.20.1/24 interface=bridge1 vlan=20
```

## Hardware Offloading

### Konsep Hardware Offloading
Hardware offloading mendelegasikan switching ke hardware switch chip untuk performa lebih baik.

### Cek Hardware Offloading Status
```bash
/interface bridge port print where hw=yes
```

### Enable Hardware Offloading
```bash
# Pastikan switch chip support
/interface ethernet switch print

# Enable HW offloading di bridge port
/interface bridge port set [find] hw=yes
```

## Bridge Monitoring & Troubleshooting

### Monitoring Commands
```bash
# Lihat bridge status
/interface bridge print

# Lihat bridge ports
/interface bridge port print

# Lihat MAC address table
/interface bridge host print

# Lihat VLAN configuration
/interface bridge vlan print

# Bridge traffic statistics
/interface bridge port monitor [port-number]
```

### Troubleshooting
```bash
# 1. Cek bridge status
/interface bridge print detail

# 2. Cek port status
/interface bridge port print detail

# 3. Cek FDB table
/interface bridge host print detail

# 4. Test connectivity
/ping 192.168.10.1 interface=bridge1

# 5. Torch untuk monitoring traffic
/torch interface=bridge1

# 6. Cek log
/log print where topics~"bridge"
```

### Common Issues & Solutions

| Issue | Possible Cause | Solution |
|-------|---------------|----------|
| Client tidak dapat IP | DHCP server tidak terikat bridge | Pastikan DHCP server interface = bridge |
| Traffic tidak lewat | Fast-forward disabled | Enable fast-forward di bridge settings |
| Loop network | STP tidak aktif | Enable RSTP protocol |
| Performance rendah | HW offloading disabled | Enable hardware offloading |
| VLAN tidak work | VLAN filtering misconfigured | Cek bridge VLAN configuration |

## Best Practices

### 1. Naming Convention
```bash
/interface bridge set bridge1 name=bridge-lan
/interface bridge port set [find interface=ether2] comment="LAN-Port-1"
```

### 2. Security
```bash
# Disable unused ports
/interface bridge port set [find interface=ether5] disabled=yes

# Enable BPDU guard
/interface bridge port set [find] bpdu-guard=yes

# Limit MAC addresses per port
/interface bridge port set [find] max-message-age=10s
```

### 3. Performance
```bash
# Enable fast-forward untuk performance
/interface bridge set bridge1 fast-forward=yes

# Enable hardware offloading
/interface bridge port set [find] hw=yes

# Disable firewall di bridge jika tidak diperlukan
/interface bridge set bridge1 firewall=no
```

## Studi Kasus: SOHO Network

### Scenario
- 1 Router MikroTik (RB750Gr3)
- 4 Port LAN (ether2-5)
- 1 Wireless AP
- 1 VLAN untuk Guest Network

### Configuration
```bash
# Main Bridge (LAN)
/interface bridge add name=bridge-lan vlan-filtering=yes
/interface bridge port add bridge=bridge-lan interface=ether2
/interface bridge port add bridge=bridge-lan interface=ether3
/interface bridge port add bridge=bridge-lan interface=ether4
/interface bridge port add bridge=bridge-lan interface=wlan1

# Guest Bridge
/interface bridge add name=bridge-guest
/interface bridge port add bridge=bridge-guest interface=ether5

# VLAN Configuration
/interface bridge vlan add bridge=bridge-lan vlan-ids=10 tagged=ether1 untagged=ether2,ether3,wlan1
/interface bridge vlan add bridge=bridge-lan vlan-ids=20 tagged=ether1 untagged=ether4

# IP Address
/ip address add address=192.168.10.1/24 interface=bridge-lan
/ip address add address=192.168.20.1/24 interface=bridge-guest

# DHCP Server
/ip pool add name=pool-lan ranges=192.168.10.100-192.168.10.200
/ip pool add name=pool-guest ranges=192.168.20.100-192.168.20.200

/ip dhcp-server add name=dhcp-lan interface=bridge-lan address-pool=pool-lan
/ip dhcp-server add name=dhcp-guest interface=bridge-guest address-pool=pool-guest

/ip dhcp-server network add address=192.168.10.0/24 gateway=192.168.10.1 dns-server=8.8.8.8
/ip dhcp-server network add address=192.168.20.0/24 gateway=192.168.20.1 dns-server=8.8.8.8
```
