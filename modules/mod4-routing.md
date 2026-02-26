# Module 4: Routing

## Konsep Routing
Routing adalah proses menentukan jalur terbaik untuk mengirimkan paket data antar network yang berbeda. Router bekerja di **Layer 3 (Network Layer)** dari OSI model.

### Routing Table
Tabel yang berisi informasi tentang network tujuan dan cara mencapainya:
- **Dst. Address**: Network tujuan
- **Gateway**: Next hop router
- **Distance**: Prioritas route
- **Metric**: Biaya untuk mencapai tujuan

### Jenis Routing
| Jenis | Keterangan | Use Case |
|-------|------------|----------|
| Directly Connected | Network yang langsung terhubung | Interface dengan IP |
| Static | Konfigurasi manual | Network kecil, simple |
| Dynamic | Otomatis via routing protocol | Network besar, kompleks |

## Static Routing

### Konsep
Static routing adalah konfigurasi manual rute menuju network tujuan. Cocok untuk network kecil dengan topologi sederhana.

### Konfigurasi Static Route
```bash
# Default Route (ke Internet)
/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1 comment="ISP-Gateway"

# Route ke network spesifik
/ip route add dst-address=10.0.0.0/8 gateway=192.168.1.254 distance=1 comment="Office-Network"

# Route dengan multiple gateway (ECMP)
/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1,192.168.1.2 distance=1 comment="Load-Balancing"
```

### Parameter Static Route
| Parameter | Keterangan | Default |
|-----------|------------|---------|
| dst-address | Network tujuan (CIDR) | - |
| gateway | Next hop IP atau interface | - |
| distance | Prioritas route (semakin kecil semakin prioritas) | 1 |
| metric | Biaya tambahan untuk route | 0 |
| scope | Scope route (255 = local, 30 = global) | 30 |
| target-scope | Target scope untuk lookup | 10 |
| comment | Keterangan route | - |

### Route Flags
| Flag | Keterangan |
|------|------------|
| A | Active (route aktif) |
| S | Static (route statis) |
| D | Dynamic (route dinamis) |
| C | Connected (directly connected) |
| I | Inactive (route tidak aktif) |
| B | Blackhole (paket dibuang) |

### Viewing Routes
```bash
# Lihat semua route
/ip route print

# Lihat detail route
/ip route detail

# Filter route aktif
/ip route print where active=yes

# Filter route static
/ip route print where dynamic=no

# Lihat route ke network tertentu
/ip route print where dst-address~"10.0.0"
```

## Check Gateway

### Konsep
Fitur untuk memantau status gateway menggunakan **Ping** atau **ARP**. Jika gateway mati, route akan menjadi inactive secara otomatis.

### Konfigurasi Check Gateway
```bash
# ICMP Ping Check
/ip route set [find dst-address=0.0.0.0/0] check-gateway=ping

# ARP Check (untuk local network)
/ip route set [find dst-address=0.0.0.0/0] check-gateway=arp

# Dengan target address spesifik
/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 check-gateway=ping target-scope=10
```

### Check Gateway Options
| Option | Keterangan |
|--------|------------|
| off | Tidak ada pengecekan gateway |
| ping | Ping gateway untuk cek status |
| arp | ARP check untuk local gateway |

### Failover Configuration
```bash
# Primary Route (ISP 1)
/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1 check-gateway=ping comment="Primary-ISP"

# Backup Route (ISP 2)
/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 distance=2 check-gateway=ping comment="Backup-ISP"
```

## Distance dan Route Selection

### Konsep Distance
Distance menentukan prioritas route. Route dengan distance lebih kecil akan lebih diprioritaskan.

### Default Distance Values
| Route Type | Default Distance |
|------------|-----------------|
| Connected | 0 |
| Static | 1 |
| BGP | 20 |
| OSPF | 110 |
| RIP | 120 |

### Route Selection Process
1. **Longest Prefix Match**: Route dengan subnet mask lebih panjang diprioritaskan
2. **Distance**: Jika prefix sama, pilih distance terkecil
3. **ECMP**: Jika distance sama, load balance ke multiple gateway

### Contoh Longest Prefix Match
```bash
# Route 1: 0.0.0.0/0 (distance 1)
# Route 2: 10.0.0.0/8 (distance 1)
# Route 3: 10.10.0.0/16 (distance 1)

# Traffic ke 10.10.5.1 akan menggunakan Route 3 (lebih spesifik)
# Traffic ke 10.20.0.1 akan menggunakan Route 2
# Traffic ke 8.8.8.8 akan menggunakan Route 1
```

## ECMP (Equal Cost Multi Path)

### Konsep
ECMP memungkinkan load balancing traffic ke multiple gateway dengan distance yang sama.

### Konfigurasi ECMP
```bash
# Load Balancing 2 ISP
/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1,192.168.2.1 distance=1 comment="ECMP-ISP"

# ECMP dengan ECMP algorithm
/routing table set use-ecmp=yes
```

### ECMP Algorithms
| Algorithm | Keterangan |
|-----------|------------|
| per-connection-classifier | Load balance berdasarkan connection |
| round-robin | Round robin distribution |
| random | Random distribution |

## Policy Based Routing (PBR)

### Konsep
PBR memungkinkan routing berdasarkan kriteria tertentu (source address, port, protocol) bukan hanya destination address.

### Konfigurasi PBR
```bash
# 1. Buat Routing Mark dengan Mangle
/ip firewall mangle add chain=prerouting src-address=192.168.10.0/24 action=mark-routing new-routing-mark=route-lan10

# 2. Buat Route dengan Routing Mark
/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 routing-mark=route-lan10 distance=1
```

### Use Cases PBR
- Route traffic dari department berbeda ke ISP berbeda
- Route traffic berdasarkan aplikasi
- Route traffic dengan QoS requirements

## Dynamic Routing

### RIP (Routing Information Protocol)
Protocol distance-vector yang sederhana, cocok untuk network kecil.

```bash
# Enable RIP
/routing rip interface add interface=ether1
/routing rip interface add interface=ether2

/routing rip network add network=192.168.0.0/16

# View RIP routes
/routing route print where protocol=rip
```

### OSPF (Open Shortest Path First)
Protocol link-state yang lebih kompleks, cocok untuk network besar.

```bash
# Enable OSPF
/routing ospf instance add name=ospf-instance router-id=192.168.1.1

/routing ospf area add name=ospf-area instance=ospf-instance

/routing ospf interface-template add area=ospf-area networks=192.168.1.0/24
/routing ospf interface-template add area=ospf-area networks=10.0.0.0/8

# View OSPF neighbors
/routing ospf neighbor print

# View OSPF routes
/routing route print where protocol=ospf
```

### BGP (Border Gateway Protocol)
Protocol path-vector untuk routing antar autonomous systems (Internet).

```bash
# Enable BGP
/routing bgp instance add name=bgp-instance as=65000 router-id=192.168.1.1

/routing bgp peer add name=bgp-peer-1 remote-as=65001 remote-address=10.0.0.1 instance=bgp-instance

/routing bgp network add network=192.168.0.0/16 synchronize=no

# View BGP peers
/routing bgp peer print

# View BGP routes
/routing route print where protocol=bgp
```

## Routing Filters

### Konsep
Filter digunakan untuk mengontrol route mana yang diterima atau diiklankan dalam dynamic routing.

### Contoh Filter
```bash
# Filter incoming routes
/routing filter add chain=ospf-in prefix=10.0.0.0/8 action=accept
/routing filter add chain=ospf-in prefix=0.0.0.0/0 action=discard

# Filter outgoing routes
/routing filter add chain=ospf-out prefix=192.168.0.0/16 action=accept
```

## Route Redistribution

### Konsep
Redistribusi memungkinkan sharing route antara routing protocol berbeda.

### Contoh Redistribusi
```bash
# Redistribute static ke OSPF
/routing ospf instance set ospf-instance redistribute-static=enabled

# Redistribute connected ke BGP
/routing bgp instance set bgp-instance redistribute-connected=enabled
```

## Monitoring & Troubleshooting

### Monitoring Commands
```bash
# Lihat routing table
/ip route print

# Lihat route detail
/ip route detail

# Monitor route changes
/log print where topics~"route"

# Test connectivity dengan traceroute
/traceroute 8.8.8.8

# Ping test
/ping 8.8.8.8 count=10

# Torch untuk monitoring traffic
/torch interface=ether1
```

### Route Testing
```bash
# Test route ke destination
/tool path 8.8.8.8

# Lookup route untuk IP tertentu
/ip route print where dst-address~"8.8.8"

# Check gateway status
/ip route print where check-gateway=ping
```

### Troubleshooting Steps
```bash
# 1. Cek routing table
/ip route print

# 2. Cek route aktif
/ip route print where active=yes

# 3. Test gateway reachability
/ping 192.168.1.1

# 4. Cek ARP table
/ip arp print

# 5. Trace route ke destination
/traceroute 8.8.8.8

# 6. Cek firewall rules (mungkin blocking)
/ip firewall filter print

# 7. Cek NAT configuration
/ip firewall nat print

# 8. Monitor traffic
/torch interface=ether1
```

### Common Issues & Solutions

| Issue | Possible Cause | Solution |
|-------|---------------|----------|
| No route to host | Gateway unreachable | Cek gateway connectivity |
| Route inactive | Check gateway failed | Verify gateway status |
| Asymmetric routing | Multiple paths | Adjust distance/metric |
| Routing loop | Misconfigured static routes | Check route configuration |
| Slow convergence | Dynamic routing issue | Adjust timers/check neighbors |

## Best Practices

### 1. Route Documentation
```bash
/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1 comment="Primary-ISP-Telkom"
/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 distance=2 comment="Backup-ISP-IndiHome"
```

### 2. Route Summarization
```bash
# Daripada membuat banyak route spesifik
# Gunakan summarization jika memungkinkan
/ip route add dst-address=10.0.0.0/8 gateway=192.168.1.254 comment="Summary-Route"
```

### 3. Redundancy
```bash
# Selalu sediakan backup route
/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1 check-gateway=ping
/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 distance=2 check-gateway=ping
```

### 4. Route Filtering
```bash
# Filter route yang tidak diinginkan
/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1 routing-filter=only-allowed
```

## Studi Kasus: Multi-WAN Setup

### Scenario
- 2 ISP (Primary & Backup)
- Load balancing untuk traffic tertentu
- Failover otomatis

### Configuration
```bash
# ISP 1 (Primary)
/ip address add address=192.168.1.100/24 interface=ether1
/ip dhcp-client add interface=ether1 add-default-route=no disabled=no

# ISP 2 (Backup)
/ip address add address=192.168.2.100/24 interface=ether2
/ip dhcp-client add interface=ether2 add-default-route=no disabled=no

# LAN
/ip address add address=192.168.10.1/24 interface=bridge-lan

# Default Routes
/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1 check-gateway=ping comment="Primary-ISP"
/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 distance=2 check-gateway=ping comment="Backup-ISP"

# NAT
/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade comment="NAT-ISP1"
/ip firewall nat add chain=srcnat out-interface=ether2 action=masquerade comment="NAT-ISP2"

# Load Balancing (Optional)
/ip firewall mangle add chain=prerouting src-address=192.168.10.0/24 action=mark-connection new-connection-mark=conn-1 per-connection-classifier=both-addresses-and-ports:2/0
/ip firewall mangle add chain=prerouting src-address=192.168.10.0/24 action=mark-connection new-connection-mark=conn-2 per-connection-classifier=both-addresses-and-ports:2/1

/ip firewall mangle add chain=prerouting connection-mark=conn-1 action=mark-routing new-routing-mark=route-1
/ip firewall mangle add chain=prerouting connection-mark=conn-2 action=mark-routing new-routing-mark=route-2

/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 routing-mark=route-1 distance=1
/ip route add dst-address=0.0.0.0/0 gateway=192.168.2.1 routing-mark=route-2 distance=1
```
