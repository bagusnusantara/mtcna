# Module 5: Wireless

## Wireless Fundamentals

### Wireless Standards (802.11)
| Standard | Frequency | Max Speed | Year |
|----------|-----------|-----------|------|
| 802.11a | 5 GHz | 54 Mbps | 1999 |
| 802.11b | 2.4 GHz | 11 Mbps | 1999 |
| 802.11g | 2.4 GHz | 54 Mbps | 2003 |
| 802.11n (WiFi 4) | 2.4/5 GHz | 600 Mbps | 2009 |
| 802.11ac (WiFi 5) | 5 GHz | 6.9 Gbps | 2014 |
| 802.11ax (WiFi 6) | 2.4/5 GHz | 9.6 Gbps | 2019 |

### Wireless Terminology
- **SSID (Service Set Identifier)**: Nama network wireless
- **BSSID**: MAC address dari Access Point
- **ESSID**: SSID untuk network dengan multiple AP
- **Channel**: Frekuensi spesifik yang digunakan
- **Bandwidth**: Lebar channel (20/40/80 MHz)
- **Signal Strength**: Kekuatan sinyal (dBm)
- **SNR (Signal-to-Noise Ratio)**: Rasio sinyal terhadap noise
- **CCQ (Client Connection Quality)**: Kualitas koneksi (0-100%)

## Wireless Mode

### 1. AP Bridge (Access Point)
MikroTik bertindak sebagai pemancar (Access Point) untuk melayani client wireless.

```bash
/interface wireless set wlan1 \
    mode=ap-bridge \
    ssid=MikroTik-AP \
    frequency=2437 \
    band=2ghz-b/g/n \
    channel-width=20mhz \
    disabled=no
```

### 2. Station
MikroTik bertindak sebagai klien yang menangkap sinyal WiFi dari AP lain.

```bash
/interface wireless set wlan1 \
    mode=station \
    ssid=Target-AP \
    frequency=2437 \
    band=2ghz-b/g/n \
    disabled=no
```

### 3. Bridge (Point-to-Point)
Mode untuk koneksi wireless antara dua device (PTP link).

```bash
# Side A
/interface wireless set wlan1 mode=bridge ssid=PTP-Link frequency=5800

# Side B
/interface wireless set wlan1 mode=bridge ssid=PTP-Link frequency=5800
```

### 4. Station Pseudobridge
Station mode dengan kemampuan bridge ke local network.

```bash
/interface wireless set wlan1 \
    mode=station-pseudobridge \
    ssid=Main-AP \
    frequency=2437
```

### 5. WDS (Wireless Distribution System)
Memungkinkan multiple AP terhubung wirelessly sambil tetap melayani client.

```bash
/interface wireless set wlan1 \
    mode=ap-bridge \
    wds-mode=dynamic \
    wds-default-bridge=bridge1 \
    ssid=WDS-Network
```

## Frequency & Channel Planning

### 2.4 GHz Band
| Channel | Frequency (MHz) | Overlap |
|---------|-----------------|---------|
| 1 | 2412 | Overlap dengan 2,3,4,5 |
| 6 | 2437 | Overlap dengan 3,4,5,7,8,9 |
| 11 | 2462 | Overlap dengan 7,8,9,10 |
| 13 | 2472 | Overlap dengan 9,10,11,12 |

**Recommended**: Channel 1, 6, 11 (non-overlapping)

### 5 GHz Band (UNII)
| Band | Channels | Frequency Range |
|------|----------|-----------------|
| UNII-1 | 36, 40, 44, 48 | 5150-5250 MHz |
| UNII-2 | 52, 56, 60, 64 | 5250-5350 MHz |
| UNII-2e | 100-144 | 5470-5725 MHz |
| UNII-3 | 149-165 | 5725-5850 MHz |

### Channel Width
| Width | Throughput | Range | Interference |
|-------|------------|-------|--------------|
| 20 MHz | Standard | Better | Less |
| 40 MHz | Higher | Good | Moderate |
| 80 MHz | Highest | Less | More |

### Konfigurasi Frequency
```bash
# 2.4 GHz - Channel 6
/interface wireless set wlan1 \
    frequency=2437 \
    channel-width=20mhz \
    band=2ghz-b/g/n

# 5 GHz - Channel 149
/interface wireless set wlan2 \
    frequency=5745 \
    channel-width=40mhz \
    band=5ghz-a/n/ac
```

## Wireless Security

### Security Profiles
```bash
# WPA2 Personal (Recommended untuk home/SOHO)
/interface wireless security-profiles add \
    name=secure-profile \
    mode=dynamic-keys \
    authentication-types=wpa2-psk \
    unicast-ciphers=aes-ccm \
    group-ciphers=aes-ccm \
    wpa2-pre-shared-key=StrongPassword123!

# WPA3 Personal (Latest standard)
/interface wireless security-profiles add \
    name=wpa3-profile \
    mode=dynamic-keys \
    authentication-types=wpa3-psk \
    unicast-ciphers=aes-ccm \
    group-ciphers=aes-ccm \
    wpa-pre-shared-key=StrongPassword123!

# WPA2 Enterprise (dengan RADIUS)
/interface wireless security-profiles add \
    name=enterprise-profile \
    mode=dynamic-keys \
    authentication-types=wpa-eap,wpa2-eap \
    unicast-ciphers=aes-ccm \
    group-ciphers=aes-ccm \
    eap-methods=passthrough \
    radius-mac-authentication=yes
```

### Security Best Practices
1. **Gunakan WPA2/WPA3**: Hindari WEP dan WPA (tidak aman)
2. **Strong Password**: Minimal 12 karakter, kombinasi huruf, angka, simbol
3. **Disable WPS**: WPS memiliki vulnerability
4. **MAC Filtering**: Tambahan security layer (bukan pengganti encryption)
5. **Hide SSID**: Optional, bukan security measure yang efektif
6. **Client Isolation**: Mencegah client-to-client communication

### MAC Access List
```bash
# Allow specific MAC addresses
/interface wireless access-list add \
    interface=wlan1 \
    mac-address=AA:BB:CC:DD:EE:01 \
    authentication=yes \
    private-ap-only=no

# Block specific MAC addresses
/interface wireless access-list add \
    interface=wlan1 \
    mac-address=AA:BB:CC:DD:EE:02 \
    authentication=no
```

## Scan & Snooper

### Wireless Scan
Mencari SSID dan AP di sekitar.

```bash
# Scan wireless
/interface wireless scan wlan1

# Scan dengan duration
/interface wireless scan wlan1 duration=10s

# Scan specific frequency
/interface wireless scan wlan1 frequency=2412,2437,2462
```

### Wireless Snooper
Menganalisa beban trafik dan interference pada frekuensi tertentu.

```bash
# Start snooper
/interface wireless snooper start wlan1

# Snooper dengan duration
/interface wireless snooper start wlan1 duration=60s
```

### Interpretasi Hasil Scan
| Parameter | Keterangan |
|-----------|------------|
| SSID | Nama access point |
| BSSID | MAC address AP |
| Frequency | Channel frequency |
| Signal | Kekuatan sinyal (dBm) |
| Noise | Noise floor (dBm) |
| SNR | Signal-to-Noise Ratio |
| CCQ | Connection Quality |
| Capabilities | 802.11 standard support |

## Advanced Wireless Settings

### TX Power
```bash
# Set transmit power
/interface wireless set wlan1 tx-power=20

# TX power mode
/interface wireless set wlan1 tx-power-mode=all-rates-fixed
```

| TX Power | Coverage | Interference |
|----------|----------|--------------|
| High (20-30 dBm) | Larger | Higher |
| Medium (15-20 dBm) | Moderate | Moderate |
| Low (5-15 dBm) | Smaller | Lower |

### Antenna Gain
```bash
/interface wireless set wlan1 \
    antenna-gain=5 \
    antenna-mode=ant-a
```

### Distance
```bash
# Wireless distance setting
/interface wireless set wlan1 distance=indoors
# atau
/interface wireless set wlan1 distance=1000  # meters
```

### HW Retries
```bash
/interface wireless set wlan1 \
    hw-retries=15 \
    frame-lifetime=30
```

### WMM (WiFi Multimedia)
```bash
# Enable WMM for QoS
/interface wireless set wlan1 wmm-mode=enabled
```

## Wireless Bridge Configuration

### Point-to-Point (PTP) Link
```bash
# Side A (AP Bridge)
/interface wireless set wlan1 \
    mode=ap-bridge \
    ssid=PTP-Link \
    frequency=5800 \
    channel-width=40mhz \
    band=5ghz-a/n/ac \
    security-profile=ptp-security \
    hide-ssid=yes \
    wds-mode=static \
    wds-default-bridge=bridge1

# Side B (Station)
/interface wireless set wlan1 \
    mode=station \
    ssid=PTP-Link \
    frequency=5800 \
    channel-width=40mhz \
    band=5ghz-a/n/ac \
    security-profile=ptp-security

# Add station interface to bridge
/interface bridge port add bridge=bridge1 interface=wlan1
```

### Point-to-Multipoint (PTMP)
```bash
# AP Side
/interface wireless set wlan1 \
    mode=ap-bridge \
    ssid=PTMP-Network \
    frequency=5800 \
    security-profile=ptmp-security \
    wds-mode=dynamic

# Station Side 1
/interface wireless set wlan1 \
    mode=station \
    ssid=PTMP-Network \
    frequency=5800

# Station Side 2
/interface wireless set wlan1 \
    mode=station \
    ssid=PTMP-Network \
    frequency=5800
```

## Wireless Monitoring

### Registration Table
```bash
# View connected clients
/interface wireless registration-table print

# Detail client information
/interface wireless registration-table detail

# Monitor specific client
/interface wireless registration-table monitor [client-number]
```

### Wireless Statistics
```bash
# Interface statistics
/interface wireless monitor wlan1

# Real-time monitoring
/interface wireless monitor wlan1 once
```

### Signal Quality Metrics
| Metric | Good | Fair | Poor |
|--------|------|------|------|
| Signal (dBm) | > -65 | -65 to -75 | < -75 |
| Noise (dBm) | < -90 | -90 to -85 | > -85 |
| SNR (dB) | > 25 | 15-25 | < 15 |
| CCQ (%) | > 80 | 50-80 | < 50 |

## Troubleshooting Wireless

### Common Issues

#### 1. Client Tidak Bisa Connect
```bash
# Cek wireless interface status
/interface wireless print

# Cek security profile
/interface wireless security-profiles print

# Cek access list
/interface wireless access-list print

# Cek registration table
/interface wireless registration-table print

# Scan untuk verify SSID
/interface wireless scan wlan1
```

#### 2. Koneksi Putus-Nyambung
```bash
# Cek signal strength
/interface wireless monitor wlan1

# Cek interference
/interface wireless snooper start wlan1

# Cek channel utilization
/interface wireless scan wlan1
```

#### 3. Performance Rendah
```bash
# Cek channel width
/interface wireless print detail

# Cek TX power
/interface wireless monitor wlan1

# Cek registered clients count
/interface wireless registration-table print

# Test throughput
/tool bandwidth-test wlan1
```

### Debug Commands
```bash
# Enable wireless logging
/system logging add topics=wireless action=memory

# View wireless log
/log print where topics~"wireless"

# Reset wireless interface
/interface wireless disable wlan1
/interface wireless enable wlan1

# Reset wireless configuration
/interface wireless set wlan1 default-ap-connect=no
```

## Best Practices

### 1. Site Survey
- Lakukan survey lokasi sebelum instalasi
- Identifikasi sumber interference
- Pilih channel yang optimal
- Tentukan posisi AP yang tepat

### 2. Channel Planning
```bash
# 2.4 GHz: Gunakan channel 1, 6, atau 11
/interface wireless set wlan1 frequency=2437 channel-width=20mhz

# 5 GHz: Gunakan channel yang tidak overlap
/interface wireless set wlan2 frequency=5745 channel-width=40mhz
```

### 3. Power Adjustment
```bash
# Sesuaikan TX power dengan coverage area
/interface wireless set wlan1 tx-power=17
```

### 4. Security
```bash
# Gunakan WPA2/WPA3 dengan strong password
/interface wireless security-profiles set [find] authentication-types=wpa2-psk
/interface wireless security-profiles set [find] wpa2-pre-shared-key=StrongP@ssw0rd123
```

### 5. Network Isolation
```bash
# Enable client isolation untuk guest network
/interface wireless set wlan1 default-client-bridge=no
```

## Studi Kasus: SOHO Wireless Setup

### Scenario
- 1 Router MikroTik dengan wireless
- Dual SSID (Corporate & Guest)
- WPA2 security
- Client isolation untuk guest

### Configuration
```bash
# Corporate Wireless (2.4 GHz)
/interface wireless security-profiles add \
    name=corp-profile \
    mode=dynamic-keys \
    authentication-types=wpa2-psk \
    unicast-ciphers=aes-ccm \
    group-ciphers=aes-ccm \
    wpa2-pre-shared-key=CorpP@ssw0rd2024!

/interface wireless set wlan1 \
    mode=ap-bridge \
    ssid=Corporate-WiFi \
    frequency=2437 \
    channel-width=20mhz \
    band=2ghz-b/g/n \
    security-profile=corp-profile \
    tx-power=20

# Guest Wireless (5 GHz)
/interface wireless security-profiles add \
    name=guest-profile \
    mode=dynamic-keys \
    authentication-types=wpa2-psk \
    unicast-ciphers=aes-ccm \
    group-ciphers=aes-ccm \
    wpa2-pre-shared-key=GuestP@ssw0rd2024!

/interface wireless set wlan2 \
    mode=ap-bridge \
    ssid=Guest-WiFi \
    frequency=5745 \
    channel-width=40mhz \
    band=5ghz-a/n/ac \
    security-profile=guest-profile \
    tx-power=20 \
    default-client-bridge=no \
    hide-ssid=no

# Bridge Configuration
/interface bridge add name=bridge-corp
/interface bridge add name=bridge-guest

/interface bridge port add bridge=bridge-corp interface=wlan1
/interface bridge port add bridge=bridge-guest interface=wlan2

# IP Address
/ip address add address=192.168.10.1/24 interface=bridge-corp
/ip address add address=192.168.20.1/24 interface=bridge-guest

# DHCP Server
/ip pool add name=pool-corp ranges=192.168.10.100-192.168.10.200
/ip pool add name=pool-guest ranges=192.168.20.100-192.168.20.200

/ip dhcp-server add name=dhcp-corp interface=bridge-corp address-pool=pool-corp
/ip dhcp-server add name=dhcp-guest interface=bridge-guest address-pool=pool-guest

/ip dhcp-server network add address=192.168.10.0/24 gateway=192.168.10.1 dns-server=8.8.8.8
/ip dhcp-server network add address=192.168.20.0/24 gateway=192.168.20.1 dns-server=8.8.8.8

# Firewall - Isolate Guest Network
/ip firewall filter add chain=forward src-address=192.168.20.0/24 dst-address=192.168.10.0/24 action=drop comment="Block-Guest-to-Corp"
```
