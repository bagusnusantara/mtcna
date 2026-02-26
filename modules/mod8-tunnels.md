# Module 8: Tunnels (PPP & VPN)

## Tunnel Fundamentals

### Apa itu Tunnel?
Tunnel adalah metode untuk mengirimkan data dari satu network ke network lain melalui network publik (Internet) dengan cara meng-encapsulasi paket data.

### Tunnel vs VPN
| Tunnel | VPN |
|--------|-----|
| General term untuk encapsulation | Secure tunnel dengan encryption |
| Tidak selalu encrypted | Selalu encrypted |
| Contoh: EoIP, GRE | Contoh: IPsec, OpenVPN, WireGuard |

### Use Cases
- Remote access ke kantor dari rumah
- Menghubungkan branch office dengan headquarters
- Secure access melalui public Internet
- Extending LAN over Internet

## Protokol PPP (Point-to-Point Protocol)

### PPP Overview
PPP adalah protokol data link layer yang digunakan untuk koneksi point-to-point.

### PPP Components
- **LCP (Link Control Protocol)**: Establish, configure, test link
- **NCP (Network Control Protocol)**: Configure network layer protocols
- **Authentication**: PAP, CHAP, MS-CHAP

### PPP Interface Types
| Type | Description | Port |
|------|-------------|------|
| PPPoE | PPP over Ethernet | UDP 67/68 |
| PPTP | Point-to-Point Tunneling Protocol | TCP 1723 |
| L2TP | Layer 2 Tunneling Protocol | UDP 1701 |
| SSTP | Secure Socket Tunneling Protocol | TCP 443 |
| OVPN | OpenVPN | TCP/UDP 1194 |

## PPPoE (PPP over Ethernet)

### Konsep
PPPoE sering digunakan oleh ISP untuk autentikasi user (username & password).

### PPPoE Client (Sisi Customer)
```bash
# Add PPPoE Client
/interface pppoe-client add \
    name=pppoe-out1 \
    interface=ether1-WAN \
    user=customer_username \
    password=customer_password \
    service-name=ISP-Service \
    add-default-route=yes \
    default-route-distance=1 \
    use-peer-dns=yes \
    disabled=no \
    comment="PPPoE to ISP"

# Monitor PPPoE connection
/interface pppoe-client monitor pppoe-out1

# View PPPoE status
/interface pppoe-client print
```

### PPPoE Server (Sisi ISP/Provider)
```bash
# PPPoE Profile
/ppp profile add \
    name=pppoe-profile \
    local-address=10.0.0.1 \
    remote-address=pppoe-pool \
    rate-limit=10M/20M \
    bridge=bridge-lan \
    comment="PPPoE User Profile"

# PPPoE Pool
/ip pool add \
    name=pppoe-pool \
    ranges=10.0.0.100-10.0.0.200

# PPPoE Secret (User credentials)
/ppp secret add \
    name=user1 \
    password=password123 \
    service=pppoe \
    profile=pppoe-profile \
    comment="PPPoE User 1"

# PPPoE Server
/interface pppoe-server server add \
    interface=bridge-lan \
    service-name=MyISP \
    ppp-profile=pppoe-profile \
    disabled=no \
    comment="PPPoE Server LAN"
```

### PPPoE Discovery
```bash
# Scan for PPPoE servers
/interface pppoe-client scan ether1-WAN

# Monitor active sessions
/ppp active print
```

## PPTP (Point-to-Point Tunneling Protocol)

### Konsep
PPTP adalah protokol VPN yang menggunakan TCP port 1723. **Kurang aman** dan sudah mulai ditinggalkan.

### PPTP Server
```bash
# PPTP Profile
/ppp profile add \
    name=pptp-profile \
    local-address=192.168.100.1 \
    remote-address=pptp-pool \
    dns-server=8.8.8.8,1.1.1.1 \
    rate-limit=5M/10M \
    comment="PPTP Profile"

# PPTP Pool
/ip pool add \
    name=pptp-pool \
    ranges=192.168.100.100-192.168.100.200

# PPTP Secret (User)
/ppp secret add \
    name=remote-user1 \
    password=SecurePass123! \
    service=pptp \
    profile=pptp-profile \
    comment="Remote User 1"

# Enable PPTP Server
/interface pptp-server server set enabled=yes \
    authentication=mschap2 \
    keepalive-timeout=30 \
    default-profile=pptp-profile
```

### PPTP Client
```bash
# PPTP Client Configuration
/interface pptp-client add \
    name=pptp-out1 \
    connect-to=vpn.example.com \
    user=remote-user1 \
    password=SecurePass123! \
    add-default-route=yes \
    disabled=no \
    comment="PPTP to Office"
```

### PPTP Security Considerations
```bash
# Use MS-CHAPv2 (more secure than PAP/CHAP)
/interface pptp-server server set authentication=mschap2

# Consider using L2TP/IPsec instead
# PPTP is vulnerable to known attacks
```

## L2TP (Layer 2 Tunneling Protocol)

### Konsep
L2TP biasanya dikombinasikan dengan IPsec untuk keamanan tinggi.

### L2TP/IPsec Server
```bash
# IPsec Proposal
/ip ipsec proposal add \
    name=l2tp-proposal \
    auth-algorithms=sha256 \
    enc-algorithms=aes-256-cbc \
    pfs-group=modp2048 \
    lifetime=1h

# IPsec Peer
/ip ipsec peer add \
    address=0.0.0.0/0 \
    secret=MyIPsecSecret123! \
    exchange-mode=main \
    send-initial-contact=no \
    nat-traversal=yes \
    proposal-check=obey \
    comment="L2TP IPsec Peer"

# IPsec Policy
/ip ipsec policy add \
    src-address=0.0.0.0/0 \
    dst-address=0.0.0.0/0 \
    protocol=l2tp \
    action=encrypt \
    proposal=l2tp-proposal \
    comment="L2TP Traffic"

# L2TP Profile
/ppp profile add \
    name=l2tp-profile \
    local-address=192.168.100.1 \
    remote-address=l2tp-pool \
    dns-server=8.8.8.8,1.1.1.1 \
    rate-limit=10M/20M \
    comment="L2TP Profile"

# L2TP Pool
/ip pool add \
    name=l2tp-pool \
    ranges=192.168.100.100-192.168.100.200

# L2TP Secret
/ppp secret add \
    name=vpn-user1 \
    password=SecurePass123! \
    service=l2tp \
    profile=l2tp-profile \
    comment="L2TP User 1"

# Enable L2TP Server
/interface l2tp-server server set \
    enabled=yes \
    use-ipsec=yes \
    ipsec-secret=MyIPsecSecret123! \
    authentication=mschap2 \
    default-profile=l2tp-profile
```

### L2TP Client
```bash
# L2TP Client Configuration
/interface l2tp-client add \
    name=l2tp-out1 \
    connect-to=vpn.example.com \
    user=vpn-user1 \
    password=SecurePass123! \
    use-ipsec=yes \
    ipsec-secret=MyIPsecSecret123! \
    add-default-route=yes \
    disabled=no \
    comment="L2TP to Office"
```

## SSTP (Secure Socket Tunneling Protocol)

### Konsep
SSTP menggunakan port 443 (HTTPS), sangat handal menembus firewall dan NAT.

### SSTP Server
```bash
# SSL Certificate (required for SSTP)
/certificate add name=sstp-cert common-name=vpn.example.com
/certificate sign sstp-cert

# SSTP Profile
/ppp profile add \
    name=sstp-profile \
    local-address=192.168.100.1 \
    remote-address=sstp-pool \
    dns-server=8.8.8.8,1.1.1.1 \
    rate-limit=10M/20M \
    comment="SSTP Profile"

# SSTP Pool
/ip pool add \
    name=sstp-pool \
    ranges=192.168.100.100-192.168.100.200

# SSTP Secret
/ppp secret add \
    name=sstp-user1 \
    password=SecurePass123! \
    service=sstp \
    profile=sstp-profile \
    comment="SSTP User 1"

# Enable SSTP Server
/interface sstp-server server set \
    enabled=yes \
    certificate=sstp-cert \
    authentication=mschap2 \
    default-profile=sstp-profile \
    port=443
```

### SSTP Client
```bash
# SSTP Client Configuration
/interface sstp-client add \
    name=sstp-out1 \
    connect-to=vpn.example.com \
    certificate=sstp-cert \
    user=sstp-user1 \
    password=SecurePass123! \
    add-default-route=yes \
    disabled=no \
    comment="SSTP to Office"
```

### SSTP Advantages
- Uses TCP 443 (HTTPS) - rarely blocked
- SSL/TLS encryption
- Good firewall traversal
- Native support in Windows

## OpenVPN

### Konsep
OpenVPN adalah solusi VPN open-source yang sangat flexible dan secure.

### OpenVPN Server
```bash
# Generate Certificate Authority
/certificate add name=CA-OpenVPN common-name=MyCA key-size=4096
/certificate sign CA-OpenVPN

# Generate Server Certificate
/certificate add name=OVPN-Server common-name=vpn.example.com
/certificate sign OVPN-Server ca=CA-OpenVPN

# Generate Client Certificate
/certificate add name=OVPN-Client1 common-name=client1
/certificate sign OVPN-Client1 ca=CA-OpenVPN

# OpenVPN Profile
/ppp profile add \
    name=openvpn-profile \
    local-address=192.168.100.1 \
    remote-address=openvpn-pool \
    dns-server=8.8.8.8,1.1.1.1 \
    rate-limit=10M/20M \
    comment="OpenVPN Profile"

# OpenVPN Pool
/ip pool add \
    name=openvpn-pool \
    ranges=192.168.100.100-192.168.100.200

# OpenVPN Secret
/ppp secret add \
    name=ovpn-user1 \
    password=SecurePass123! \
    service=openvpn \
    profile=openvpn-profile \
    comment="OpenVPN User 1"

# Enable OpenVPN Server
/interface ovpn-server server set \
    enabled=yes \
    certificate=OVPN-Server \
    auth=sha256 \
    cipher=aes-256-cbc \
    port=1194 \
    default-profile=openvpn-profile \
    mode=ip
```

### OpenVPN Client Configuration Export
```bash
# Export client configuration
/export file=ovpn-client1

# Export client certificate
/certificate export-keystore name=OVPN-Client1 file=client1
```

### OpenVPN Client
```bash
# Import CA and Client certificate
/certificate import file-name=ca.crt
/certificate import file-name=client1.crt
/certificate import file-name=client1.key

# OpenVPN Client
/interface ovpn-client add \
    name=ovpn-out1 \
    connect-to=vpn.example.com \
    certificate=client1 \
    user=ovpn-user1 \
    password=SecurePass123! \
    add-default-route=yes \
    disabled=no \
    comment="OpenVPN to Office"
```

## WireGuard (Modern VPN)

### Konsep
WireGuard adalah protokol VPN modern yang cepat, ringan, dan menggunakan cryptographic state-of-the-art.

### WireGuard Server
```bash
# Generate WireGuard keys
/wireguard generate-key

# WireGuard Interface
/interface wireguard add \
    name=wireguard1 \
    listen-port=13231 \
    private-key="server-private-key" \
    comment="WireGuard Server"

# WireGuard IP Address
/ip address add \
    address=10.0.0.1/24 \
    interface=wireguard1

# WireGuard Peer (Client)
/interface wireguard peers add \
    interface=wireguard1 \
    public-key="client-public-key" \
    allowed-address=10.0.0.2/32 \
    endpoint-address=0.0.0.0 \
    endpoint-port=13231 \
    persistent-keepalive=25s \
    comment="Client 1"
```

### WireGuard Client
```bash
# WireGuard Interface
/interface wireguard add \
    name=wireguard1 \
    private-key="client-private-key" \
    comment="WireGuard Client"

# WireGuard IP Address
/ip address add \
    address=10.0.0.2/24 \
    interface=wireguard1

# WireGuard Peer (Server)
/interface wireguard peers add \
    interface=wireguard1 \
    public-key="server-public-key" \
    allowed-address=0.0.0.0/0 \
    endpoint-address=vpn.example.com \
    endpoint-port=13231 \
    persistent-keepalive=25s \
    comment="WireGuard Server"

# Route all traffic through VPN
/ip route add \
    dst-address=0.0.0.0/0 \
    gateway=wireguard1 \
    distance=1 \
    comment="Default via WireGuard"
```

## EoIP (Ethernet over IP)

### Konsep
EoIP membuat tunnel Layer 2 antara dua router MikroTik, seolah-olah terhubung dengan kabel Ethernet.

### EoIP Server (Side A)
```bash
# EoIP Tunnel
/interface eoip add \
    name=eoip-tunnel1 \
    remote-address=203.0.113.2 \
    tunnel-id=1 \
    comment="EoIP to Branch Office"

# Bridge with EoIP
/interface bridge add name=bridge-eoip
/interface bridge port add bridge=bridge-eoip interface=ether2-LAN
/interface bridge port add bridge=bridge-eoip interface=eoip-tunnel1

# IP Address
/ip address add address=192.168.10.1/24 interface=bridge-eoip
```

### EoIP Client (Side B)
```bash
# EoIP Tunnel
/interface eoip add \
    name=eoip-tunnel1 \
    remote-address=203.0.113.1 \
    tunnel-id=1 \
    comment="EoIP to HQ"

# Bridge with EoIP
/interface bridge add name=bridge-eoip
/interface bridge port add bridge=bridge-eoip interface=ether2-LAN
/interface bridge port add bridge=bridge-eoip interface=eoip-tunnel1

# IP Address
/ip address add address=192.168.10.2/24 interface=bridge-eoip
```

### EoIP Use Cases
- Extending LAN over Internet
- Bridging remote locations
- VLAN extension over tunnel

## GRE (Generic Routing Encapsulation)

### GRE Tunnel
```bash
# GRE Tunnel
/interface gre add \
    name=gre-tunnel1 \
    remote-address=203.0.113.2 \
    local-address=203.0.113.1 \
    comment="GRE to Branch"

# IP Address on GRE
/ip address add \
    address=10.0.0.1/30 \
    interface=gre-tunnel1

# Route over GRE
/ip route add \
    dst-address=192.168.20.0/24 \
    gateway=gre-tunnel1 \
    comment="Route to Branch via GRE"
```

## PPP Secrets & Profiles

### PPP Profiles
Template konfigurasi untuk user VPN/PPPoE.

```bash
# Basic Profile
/ppp profile add \
    name=basic-profile \
    local-address=192.168.100.1 \
    remote-address=ppp-pool \
    dns-server=8.8.8.8 \
    comment="Basic User Profile"

# Premium Profile with Rate Limit
/ppp profile add \
    name=premium-profile \
    local-address=192.168.100.1 \
    remote-address=premium-pool \
    dns-server=8.8.8.8,1.1.1.1 \
    rate-limit=20M/50M \
    queue=pcq-upload-default/pcq-download-default \
    comment="Premium User Profile"

# Bridge Profile
/ppp profile add \
    name=bridge-profile \
    local-address=192.168.100.1 \
    remote-address=bridge-pool \
    bridge=bridge-vpn \
    comment="Bridge VPN Users"
```

### PPP Secrets
Username dan password untuk user VPN/PPPoE.

```bash
# Standard User
/ppp secret add \
    name=user1 \
    password=Password123! \
    service=l2tp,sstp,openvpn \
    profile=basic-profile \
    comment="Standard User"

# Premium User
/ppp secret add \
    name=premium-user1 \
    password=PremiumPass123! \
    service=l2tp,sstp \
    profile=premium-profile \
    comment="Premium User"

# Admin User
/ppp secret add \
    name=admin-vpn \
    password=AdminPass123! \
    service=l2tp,sstp,openvpn \
    profile=premium-profile \
    comment="Admin VPN Access"

# View active secrets
/ppp secret print

# Monitor active connections
/ppp active print
```

### PPP AAA (Authentication, Authorization, Accounting)
```bash
# Use RADIUS for authentication
/ppp aaa set \
    use-radius=yes \
    accounting=yes \
    interim-update=5m

# RADIUS configuration
/radius add \
    address=192.168.100.50 \
    secret=RADIUS-Secret \
    service=ppp \
    timeout=3s
```

## Monitoring & Troubleshooting

### Monitoring Commands
```bash
# View PPP interfaces
/interface print where type~"ppp"

# View active PPP connections
/ppp active print

# View PPP secrets
/ppp secret print

# Monitor PPP connection
/interface pppoe-client monitor pppoe-out1
/interface l2tp-client monitor l2tp-out1
/interface sstp-client monitor sstp-out1

# View IPsec policies
/ip ipsec policy print

# View IPsec peers
/ip ipsec peer print

# Monitor tunnel traffic
/torch interface=pppoe-out1
/torch interface=l2tp-out1
```

### Troubleshooting Steps

#### 1. VPN Connection Fails
```bash
# Check PPP status
/ppp active print

# Check authentication
/log print where topics~"ppp"

# Verify credentials
/ppp secret print

# Check network connectivity
/ping vpn-server-address
```

#### 2. Tunnel Unstable
```bash
# Check keepalive settings
/interface l2tp-client print detail

# Monitor connection quality
/interface monitor-traffic l2tp-out1

# Check MTU
/ip firewall mangle add chain=forward protocol=tcp tcp-flags=syn action=change-mss new-mss=clamp-to-pmtu passthrough=no
```

#### 3. Slow VPN Performance
```bash
# Check encryption overhead
/interface monitor-traffic l2tp-out1

# Adjust MTU/MSS
/interface l2tp-client set l2tp-out1 mtu=1400 mss=1360

# Check bandwidth limits
/ppp profile print
```

### Common Issues & Solutions

| Issue | Possible Cause | Solution |
|-------|---------------|----------|
| Cannot connect | Wrong credentials | Verify username/password |
| Connection drops | Keepalive timeout | Adjust keepalive settings |
| Slow performance | MTU issues | Set MTU to 1400 or lower |
| No internet via VPN | Routing issue | Check default route |
| IPsec negotiation fails | Mismatch settings | Verify proposal/policy |

## Best Practices

### 1. Use Strong Encryption
```bash
# Use AES-256 for encryption
# Use SHA-256 for authentication
# Use DH group 14 or higher
```

### 2. Implement Proper Authentication
```bash
# Use certificates where possible
# Strong passwords (min 12 characters)
# Enable two-factor authentication if available
```

### 3. Network Segmentation
```bash
# Put VPN users in separate network
# Use firewall to control access
# Limit VPN access to necessary resources only
```

### 4. Monitoring & Logging
```bash
# Enable logging for VPN connections
# Monitor bandwidth usage
# Set up alerts for failed connections
```

### 5. Redundancy
```bash
# Configure backup VPN servers
# Use multiple VPN protocols
# Implement failover routing
```

## Studi Kasus: Site-to-Site VPN

### Scenario
- Head Office: 192.168.10.0/24
- Branch Office: 192.168.20.0/24
- L2TP/IPsec Site-to-Site
- Full network access between sites

### Head Office Configuration
```bash
# ===========================================
# IPsec Configuration
# ===========================================
/ip ipsec proposal add \
    name=site-to-site-proposal \
    auth-algorithms=sha256 \
    enc-algorithms=aes-256-cbc \
    pfs-group=modp2048 \
    lifetime=8h

/ip ipsec peer add \
    address=203.0.113.2 \
    port=500 \
    secret=SiteToSiteSecret123! \
    exchange-mode=main \
    nat-traversal=yes \
    proposal-check=obey \
    comment="Branch Office Peer"

/ip ipsec policy add \
    src-address=192.168.10.0/24 \
    dst-address=192.168.20.0/24 \
    protocol=all \
    action=encrypt \
    proposal=site-to-site-proposal \
    comment="HQ to Branch Traffic"

# ===========================================
# L2TP Configuration
# ===========================================
/ppp profile add \
    name=site-to-site-profile \
    local-address=10.0.0.1 \
    remote-address=10.0.0.2 \
    comment="Site-to-Site Profile"

/ppp secret add \
    name=branch-office \
    password=BranchPass123! \
    service=l2tp \
    profile=site-to-site-profile \
    comment="Branch Office VPN"

/interface l2tp-server server set \
    enabled=yes \
    use-ipsec=yes \
    ipsec-secret=SiteToSiteSecret123! \
    authentication=mschap2 \
    default-profile=site-to-site-profile

# ===========================================
# Routing
# ===========================================
/ip route add \
    dst-address=192.168.20.0/24 \
    gateway=l2tp-out1 \
    comment="Route to Branch Office"
```

### Branch Office Configuration
```bash
# ===========================================
# IPsec Configuration
# ===========================================
/ip ipsec proposal add \
    name=site-to-site-proposal \
    auth-algorithms=sha256 \
    enc-algorithms=aes-256-cbc \
    pfs-group=modp2048 \
    lifetime=8h

/ip ipsec peer add \
    address=203.0.113.1 \
    port=500 \
    secret=SiteToSiteSecret123! \
    exchange-mode=main \
    nat-traversal=yes \
    proposal-check=obey \
    comment="Head Office Peer"

/ip ipsec policy add \
    src-address=192.168.20.0/24 \
    dst-address=192.168.10.0/24 \
    protocol=all \
    action=encrypt \
    proposal=site-to-site-proposal \
    comment="Branch to HQ Traffic"

# ===========================================
# L2TP Client
# ===========================================
/interface l2tp-client add \
    name=l2tp-out1 \
    connect-to=203.0.113.1 \
    user=branch-office \
    password=BranchPass123! \
    use-ipsec=yes \
    ipsec-secret=SiteToSiteSecret123! \
    add-default-route=no \
    disabled=no \
    comment="L2TP to Head Office"

# ===========================================
# Routing
# ===========================================
/ip route add \
    dst-address=192.168.10.0/24 \
    gateway=l2tp-out1 \
    comment="Route to Head Office"
```
