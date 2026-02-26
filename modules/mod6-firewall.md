# Module 6: Firewall

## Firewall Fundamentals

### Apa itu Firewall?
Firewall adalah sistem keamanan network yang memonitor dan mengontrol traffic network berdasarkan security rules yang telah ditentukan.

### Firewall Types
| Type | Layer | Description |
|------|-------|-------------|
| Packet Filter | Layer 3 | Filter berdasarkan IP address, port, protocol |
| Stateful Firewall | Layer 3-4 | Track connection state |
| Application Firewall | Layer 7 | Filter berdasarkan aplikasi/content |

### MikroTik Firewall Chains
```
PREROUTING → INPUT → FORWARD → OUTPUT → POSTROUTING
              ↓                    ↓
           Router              Router
          Protection           Generated
```

## Filter Rules

### Chain Input
Trafik yang **ditujukan ke router itu sendiri**.

**Use Cases:**
- Melindungi akses WinBox, WebFig, SSH
- Blocking ping dari internet
- Membatasi akses management

```bash
# Allow established connections
/ip firewall filter add \
    chain=input \
    connection-state=established,related \
    action=accept \
    comment="Allow Established"

# Drop invalid connections
/ip firewall filter add \
    chain=input \
    connection-state=invalid \
    action=drop \
    comment="Drop Invalid"

# Allow from LAN
/ip firewall filter add \
    chain=input \
    src-address=192.168.10.0/24 \
    action=accept \
    comment="Allow LAN Access"

# Allow WinBox from specific IP
/ip firewall filter add \
    chain=input \
    protocol=tcp \
    dst-port=8291 \
    src-address=192.168.10.50 \
    action=accept \
    comment="Allow WinBox Admin"

# Block WinBox from WAN
/ip firewall filter add \
    chain=input \
    protocol=tcp \
    dst-port=8291 \
    in-interface=ether1-WAN \
    action=drop \
    comment="Block WinBox WAN"

# Allow ICMP (ping) from LAN only
/ip firewall filter add \
    chain=input \
    protocol=icmp \
    src-address=192.168.10.0/24 \
    action=accept \
    comment="Allow Ping LAN"

# Drop all other input
/ip firewall filter add \
    chain=input \
    action=drop \
    comment="Drop All Other Input"
```

### Chain Forward
Trafik yang **melintasi router** (dari client ke internet atau sebaliknya).

**Use Cases:**
- Filtering traffic LAN to Internet
- Blocking website categories
- Port forwarding validation

```bash
# Allow established connections
/ip firewall filter add \
    chain=forward \
    connection-state=established,related \
    action=accept \
    comment="Allow Established Forward"

# Drop invalid
/ip firewall filter add \
    chain=forward \
    connection-state=invalid \
    action=drop \
    comment="Drop Invalid Forward"

# Allow LAN to Internet
/ip firewall filter add \
    chain=forward \
    src-address=192.168.10.0/24 \
    out-interface=ether1-WAN \
    action=accept \
    comment="Allow LAN to Internet"

# Block access to specific website
/ip firewall filter add \
    chain=forward \
    dst-address=192.0.2.1 \
    action=drop \
    comment="Block Specific Server"

# Block social media during work hours
/ip firewall filter add \
    chain=forward \
    dst-address-list=SocialMedia \
    src-address=192.168.10.0/24 \
    time=8h-17h,sat,mon,tue,wed,thu,fri \
    action=drop \
    comment="Block Social Media Work Hours"

# Allow port forwarding (will be accepted by NAT)
/ip firewall filter add \
    chain=forward \
    dst-address=192.168.10.100 \
    protocol=tcp \
    dst-port=80 \
    action=accept \
    comment="Allow HTTP to Web Server"

# Drop all other forward
/ip firewall filter add \
    chain=forward \
    action=drop \
    comment="Drop All Other Forward"
```

### Chain Output
Trafik yang **berasal dari router**.

**Use Cases:**
- Mengontrol traffic yang dihasilkan router
- DNS query control
- NTP traffic control

```bash
# Allow established
/ip firewall filter add \
    chain=output \
    connection-state=established,related \
    action=accept

# Allow DNS queries
/ip firewall filter add \
    chain=output \
    protocol=udp \
    dst-port=53 \
    action=accept \
    comment="Allow DNS Out"

# Allow NTP
/ip firewall filter add \
    chain=output \
    protocol=udp \
    dst-port=123 \
    action=accept \
    comment="Allow NTP"

# Allow ICMP from router
/ip firewall filter add \
    chain=output \
    protocol=icmp \
    action=accept \
    comment="Allow Ping from Router"
```

### Connection States
| State | Description |
|-------|-------------|
| new | Connection baru (SYN packet) |
| established | Connection sudah established |
| related | Connection terkait dengan existing (FTP data, ICMP error) |
| invalid | Packet tidak valid |
| untracked | Connection tidak di-track |

## NAT (Network Address Translation)

### SrcNAT (Source NAT / Masquerade)
Digunakan agar IP lokal bisa terkoneksi ke internet menggunakan IP publik router.

```bash
# Basic Masquerade
/ip firewall nat add \
    chain=srcnat \
    out-interface=ether1-WAN \
    action=masquerade \
    comment="Masquerade WAN"

# Masquerade dengan source address
/ip firewall nat add \
    chain=srcnat \
    src-address=192.168.10.0/24 \
    out-interface=ether1-WAN \
    action=masquerade \
    comment="Masquerade LAN"

# SrcNAT dengan specific IP (untuk multiple public IP)
/ip firewall nat add \
    chain=srcnat \
    src-address=192.168.10.0/24 \
    out-interface=ether1-WAN \
    action=src-nat \
    to-addresses=203.0.113.10 \
    comment="Static NAT"

# Exclude VPN traffic from NAT
/ip firewall nat add \
    chain=srcnat \
    src-address=192.168.10.0/24 \
    dst-address=10.0.0.0/8 \
    action=accept \
    comment="No NAT for VPN"

/ip firewall nat add \
    chain=srcnat \
    src-address=192.168.10.0/24 \
    out-interface=ether1-WAN \
    action=masquerade \
    comment="Masquerade Other Traffic"
```

### DstNAT (Destination NAT / Port Forwarding)
Digunakan agar server di jaringan lokal bisa diakses dari internet.

```bash
# Forward HTTP to Web Server
/ip firewall nat add \
    chain=dstnat \
    in-interface=ether1-WAN \
    protocol=tcp \
    dst-port=80 \
    action=dst-nat \
    to-addresses=192.168.10.100 \
    to-ports=80 \
    comment="HTTP to Web Server"

# Forward HTTPS to Web Server
/ip firewall nat add \
    chain=dstnat \
    in-interface=ether1-WAN \
    protocol=tcp \
    dst-port=443 \
    action=dst-nat \
    to-addresses=192.168.10.100 \
    to-ports=443 \
    comment="HTTPS to Web Server"

# Forward SSH to specific port
/ip firewall nat add \
    chain=dstnat \
    in-interface=ether1-WAN \
    protocol=tcp \
    dst-port=2222 \
    action=dst-nat \
    to-addresses=192.168.10.50 \
    to-ports=22 \
    comment="SSH to Admin PC"

# Forward multiple ports (port range)
/ip firewall nat add \
    chain=dstnat \
    in-interface=ether1-WAN \
    protocol=tcp \
    dst-port=8000-8010 \
    action=dst-nat \
    to-addresses=192.168.10.150 \
    comment="Port Range Forward"

# Forward based on destination IP (multiple public IP)
/ip firewall nat add \
    chain=dstnat \
    dst-address=203.0.113.10 \
    protocol=tcp \
    dst-port=21 \
    action=dst-nat \
    to-addresses=192.168.10.200 \
    to-ports=21 \
    comment="FTP Server"

# Hairpin NAT (akses server lokal via public IP)
/ip firewall nat add \
    chain=dstnat \
    src-address=192.168.10.0/24 \
    dst-address=203.0.113.10 \
    protocol=tcp \
    dst-port=80 \
    action=dst-nat \
    to-addresses=192.168.10.100 \
    comment="Hairpin NAT Web"

/ip firewall nat add \
    chain=srcnat \
    src-address=192.168.10.0/24 \
    dst-address=192.168.10.100 \
    action=masquerade \
    comment="Hairpin SrcNAT"
```

### NAT Connection Tracking
```bash
# View NAT connections
/ip firewall connection print where nat

# Monitor NAT in real-time
/ip firewall connection monitor
```

## Address List

### Konsep
Address List adalah kumpulan IP address yang dikelompokkan untuk memudahkan pembuatan rule firewall.

### Membuat Address List
```bash
# Static address list
/ip firewall address-list add \
    address=192.168.10.50 \
    list=Admin-PCs \
    comment="Admin Computer"

/ip firewall address-list add \
    address=192.168.10.51 \
    list=Admin-PCs \
    comment="Admin Laptop"

# Network range
/ip firewall address-list add \
    address=10.0.0.0/8 \
    list=Private-Networks \
    comment="RFC1918 Private"

# Multiple addresses
/ip firewall address-list add \
    address=8.8.8.8 \
    list=DNS-Servers \
    comment="Google DNS"

/ip firewall address-list add \
    address=1.1.1.1 \
    list=DNS-Servers \
    comment="Cloudflare DNS"
```

### Dynamic Address List (dengan Timeout)
```bash
# Address list dengan timeout (untuk blocking temporary)
/ip firewall address-list add \
    address=192.168.10.100 \
    list=Blocked-Users \
    timeout=1h \
    comment="Blocked for 1 hour"

# Address list dari address-list (auto-populated)
/ip firewall address-list add \
    address-list=Blocked-Countries \
    list=Geo-Blocked \
    timeout=1d
```

### Using Address List in Firewall Rules
```bash
# Allow Admin PCs full access
/ip firewall filter add \
    chain=input \
    src-address-list=Admin-PCs \
    action=accept \
    comment="Allow Admin Full Access"

# Block blocked users
/ip firewall filter add \
    chain=forward \
    src-address-list=Blocked-Users \
    action=drop \
    comment="Block Listed Users"

# Allow DNS queries only to trusted DNS
/ip firewall filter add \
    chain=forward \
    protocol=udp \
    dst-port=53 \
    dst-address-list=DNS-Servers \
    action=accept \
    comment="Allow Trusted DNS"

# Block all other DNS
/ip firewall filter add \
    chain=forward \
    protocol=udp \
    dst-port=53 \
    action=drop \
    comment="Block Other DNS"
```

### Managing Address Lists
```bash
# View address lists
/ip firewall address-list print

# Find by list name
/ip firewall address-list print where list="Admin-PCs"

# Remove from list
/ip firewall address-list remove [number]

# Disable/Enable
/ip firewall address-list disable [number]
/ip firewall address-list enable [number]

# Export address list
/export file=address-lists
```

## Mangle

### Konsep
Mangle digunakan untuk **menandai paket** (marking) untuk keperluan:
- Policy Based Routing
- Quality of Service (QoS)
- Traffic accounting
- Connection tracking

### Mangle Chains
| Chain | Traffic Type |
|-------|-------------|
| prerouting | Semua traffic masuk (sebelum routing decision) |
| input | Traffic ditujukan ke router |
| forward | Traffic melintasi router |
| output | Traffic dari router |
| postrouting | Traffic keluar (setelah routing) |

### Marking Connection
```bash
# Mark HTTP connections
/ip firewall mangle add \
    chain=prerouting \
    protocol=tcp \
    dst-port=80 \
    action=mark-connection \
    new-connection-mark=http-conn \
    comment="Mark HTTP Connection"

# Mark HTTPS connections
/ip firewall mangle add \
    chain=prerouting \
    protocol=tcp \
    dst-port=443 \
    action=mark-connection \
    new-connection-mark=https-conn \
    comment="Mark HTTPS Connection"

# Mark gaming traffic
/ip firewall mangle add \
    chain=prerouting \
    protocol=udp \
    dst-port=27015-27030 \
    action=mark-connection \
    new-connection-mark=game-conn \
    comment="Mark Game Connection"

# Mark VoIP traffic
/ip firewall mangle add \
    chain=prerouting \
    protocol=udp \
    dst-port=5060 \
    action=mark-connection \
    new-connection-mark=voip-conn \
    comment="Mark VoIP Connection"
```

### Marking Routing
```bash
# Route HTTP via ISP 2
/ip firewall mangle add \
    chain=prerouting \
    connection-mark=http-conn \
    action=mark-routing \
    new-routing-mark=http-route \
    comment="Route HTTP via ISP2"

# Route gaming traffic via low-latency ISP
/ip firewall mangle add \
    chain=prerouting \
    connection-mark=game-conn \
    action=mark-routing \
    new-routing-mark=game-route \
    comment="Route Game via Low-Latency"
```

### Marking Packet
```bash
# Mark HTTP packets for queue
/ip firewall mangle add \
    chain=prerouting \
    connection-mark=http-conn \
    action=mark-packet \
    new-packet-mark=http-packet \
    passthrough=no \
    comment="Mark HTTP Packets"

# Mark VoIP packets for priority queue
/ip firewall mangle add \
    chain=prerouting \
    connection-mark=voip-conn \
    action=mark-packet \
    new-packet-mark=voip-packet \
    dscp=46 \
    passthrough=no \
    comment="Mark VoIP Packets EF"
```

### Per Connection Classifier (PCC)
```bash
# Load balancing dengan PCC
/ip firewall mangle add \
    chain=prerouting \
    src-address=192.168.10.0/24 \
    in-interface=bridge-lan \
    connection-mark=no-mark \
    action=mark-connection \
    new-connection-mark=conn-1 \
    per-connection-classifier=both-addresses-and-ports:2/0 \
    comment="PCC Connection 1"

/ip firewall mangle add \
    chain=prerouting \
    src-address=192.168.10.0/24 \
    in-interface=bridge-lan \
    connection-mark=no-mark \
    action=mark-connection \
    new-connection-mark=conn-2 \
    per-connection-classifier=both-addresses-and-ports:2/1 \
    comment="PCC Connection 2"

# Mark routing untuk PCC
/ip firewall mangle add \
    chain=prerouting \
    connection-mark=conn-1 \
    action=mark-routing \
    new-routing-mark=route-1 \
    comment="Route Connection 1"

/ip firewall mangle add \
    chain=prerouting \
    connection-mark=conn-2 \
    action=mark-routing \
    new-routing-mark=route-2 \
    comment="Route Connection 2"
```

## Layer 7 Protocol

### Konsep
Layer 7 filtering berdasarkan pattern matching pada payload packet.

### Configuration
```bash
# Define L7 pattern
/ip firewall layer7-protocol add \
    name=YouTube \
    regexp="youtube\\.com|googlevideo\\.com|youtu\\.be"

/ip firewall layer7-protocol add \
    name=Facebook \
    regexp="facebook\\.com|fbcdn\\.net"

# Use in firewall rule
/ip firewall filter add \
    chain=forward \
    layer7-protocol=YouTube \
    action=drop \
    comment="Block YouTube"

/ip firewall filter add \
    chain=forward \
    layer7-protocol=Facebook \
    action=drop \
    comment="Block Facebook"
```

**Note:** L7 filtering membutuhkan resource CPU tinggi dan kurang efektif untuk HTTPS traffic.

## Connection Tracking

### Konsep
Connection tracking memungkinkan firewall untuk "mengingat" connection state.

### Configuration
```bash
# View connection tracking settings
/ip firewall connection-tracking print

# Set connection tracking timeout
/ip firewall connection-tracking set \
    tcp-established-timeout=1d \
    tcp-close-timeout=10s \
    tcp-fin-wait-timeout=10s \
    tcp-last-ack-timeout=10s \
    tcp-time-wait-timeout=10s \
    tcp-syn-sent-timeout=15s \
    tcp-syn-received-timeout=15s \
    udp-timeout=10s \
    icmp-timeout=10s

# View tracked connections
/ip firewall connection print

# Filter by protocol
/ip firewall connection print where protocol=tcp

# Filter by state
/ip firewall connection print where state=established
```

## Firewall Best Practices

### 1. Default Deny Policy
```bash
# Always end with drop rules
/ip firewall filter add chain=input action=drop comment="Drop All Other Input"
/ip firewall filter add chain=forward action=drop comment="Drop All Other Forward"
```

### 2. Allow Established First
```bash
# First rules should allow established/related
/ip firewall filter add chain=input connection-state=established,related action=accept
/ip firewall filter add chain=forward connection-state=established,related action=accept
```

### 3. Disable Unused Services
```bash
# Disable unused services
/ip service disable telnet
/ip service disable ftp
/ip service disable www
```

### 4. Rate Limiting
```bash
# Protect against brute force
/ip firewall filter add \
    chain=input \
    protocol=tcp \
    dst-port=22 \
    connection-state=new \
    action=add-src-to-address-list \
    address-list=SSH-Attempts \
    address-list-timeout=1m \
    comment="Track SSH Attempts"

/ip firewall filter add \
    chain=input \
    protocol=tcp \
    dst-port=22 \
    src-address-list=SSH-Attempts \
    action=drop \
    comment="Block SSH Brute Force"
```

### 5. Logging
```bash
# Log dropped packets
/ip firewall filter add \
    chain=input \
    action=log \
    log-prefix="INPUT-DROP: " \
    comment="Log Dropped Input"

/ip firewall filter add \
    chain=forward \
    action=log \
    log-prefix="FORWARD-DROP: " \
    comment="Log Dropped Forward"
```

## Monitoring & Troubleshooting

### Monitoring Commands
```bash
# View firewall filter rules
/ip firewall filter print

# View firewall NAT rules
/ip firewall nat print

# View firewall mangle rules
/ip firewall mangle print

# View connection tracking
/ip firewall connection print

# View firewall counters
/ip firewall filter print stats

# Monitor firewall in real-time
/ip firewall filter monitor [rule-number]
```

### Packet Flow Debugging
```bash
# Enable firewall logging
/system logging add topics=firewall action=memory

# View firewall log
/log print where topics~"firewall"

# Use torch to see traffic
/torch interface=ether1

# Use packet sniffer
/tool sniffer quick interface=ether1
```

### Common Issues & Solutions

| Issue | Possible Cause | Solution |
|-------|---------------|----------|
| Cannot access router | Input chain blocking | Check input filter rules |
| LAN cannot access internet | Forward chain blocking | Check forward rules and NAT |
| Port forwarding not working | NAT or filter issue | Check dstnat and forward accept |
| High CPU usage | Too many rules/L7 filtering | Optimize rules, disable L7 |
| Connection timeout | Connection tracking issue | Check conntrack settings |

## Studi Kasus: Complete Firewall Setup

### Scenario
- SOHO network dengan WAN dan LAN
- Web server di DMZ
- Remote management via VPN only

### Configuration
```bash
# ===========================================
# ADDRESS LISTS
# ===========================================
/ip firewall address-list add address=192.168.10.50 list=Admin-PCs
/ip firewall address-list add address=192.168.10.51 list=Admin-PCs
/ip firewall address-list add address=192.168.10.100 list=Web-Server
/ip firewall address-list add address=10.0.0.0/8 list=Private-Networks

# ===========================================
# FILTER RULES - INPUT CHAIN
# ===========================================
# Allow established connections
/ip firewall filter add chain=input connection-state=established,related action=accept comment="Allow Established"

# Drop invalid
/ip firewall filter add chain=input connection-state=invalid action=drop comment="Drop Invalid"

# Allow from LAN
/ip firewall filter add chain=input src-address=192.168.10.0/24 action=accept comment="Allow LAN"

# Allow WinBox from Admin PCs only
/ip firewall filter add chain=input protocol=tcp dst-port=8291 src-address-list=Admin-PCs action=accept comment="Allow WinBox Admin"

# Allow SSH from Admin PCs only
/ip firewall filter add chain=input protocol=tcp dst-port=22 src-address-list=Admin-PCs action=accept comment="Allow SSH Admin"

# Allow ICMP from LAN
/ip firewall filter add chain=input protocol=icmp src-address=192.168.10.0/24 action=accept comment="Allow Ping LAN"

# Drop all other input
/ip firewall filter add chain=input action=drop comment="Drop All Other Input"

# ===========================================
# FILTER RULES - FORWARD CHAIN
# ===========================================
# Allow established
/ip firewall filter add chain=forward connection-state=established,related action=accept comment="Allow Established Forward"

# Drop invalid
/ip firewall filter add chain=forward connection-state=invalid action=drop comment="Drop Invalid Forward"

# Allow LAN to Internet
/ip firewall filter add chain=forward src-address=192.168.10.0/24 out-interface=ether1-WAN action=accept comment="Allow LAN to Internet"

# Allow Internet to Web Server (port 80, 443)
/ip firewall filter add chain=forward dst-address-list=Web-Server protocol=tcp dst-port=80 action=accept comment="Allow HTTP to Web"
/ip firewall filter add chain=forward dst-address-list=Web-Server protocol=tcp dst-port=443 action=accept comment="Allow HTTPS to Web"

# Allow Web Server to respond
/ip firewall filter add chain=forward src-address-list=Web-Server action=accept comment="Allow Web Server Out"

# Drop all other forward
/ip firewall filter add chain=forward action=drop comment="Drop All Other Forward"

# ===========================================
# NAT RULES
# ===========================================
# Masquerade for LAN
/ip firewall nat add chain=srcnat src-address=192.168.10.0/24 out-interface=ether1-WAN action=masquerade comment="Masquerade LAN"

# Port forwarding to Web Server
/ip firewall nat add chain=dstnat in-interface=ether1-WAN protocol=tcp dst-port=80 action=dst-nat to-addresses=192.168.10.100 to-ports=80 comment="HTTP Forward"
/ip firewall nat add chain=dstnat in-interface=ether1-WAN protocol=tcp dst-port=443 action=dst-nat to-addresses=192.168.10.100 to-ports=443 comment="HTTPS Forward"
```
