# Module 9: Miscellaneous

## RouterOS Tools

### Ping
Mengecek konektivitas IP address.

```bash
# Basic ping
/ping 8.8.8.8

# Ping dengan count
/ping 8.8.8.8 count=10

# Ping dengan packet size
/ping 8.8.8.8 size=1500

# Ping dengan interface spesifik
/ping 8.8.8.8 interface=ether1-WAN

# Ping dengan source address
/ping 8.8.8.8 src-address=192.168.10.1

# Continuous ping (Ctrl+C to stop)
/ping 8.8.8.8 count=0
```

### Ping Output Interpretation
```
8.8.8.8 ping: 64 byte reply: seq=1 ttl=117 time=25 ms
8.8.8.8 ping: 64 byte reply: seq=2 ttl=117 time=28 ms
8.8.8.8 ping: 64 byte reply: seq=3 ttl=117 time=24 ms

--- 8.8.8.8 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2002ms
rtt min/avg/max = 24/25.667/28 ms
```

| Metric | Good | Fair | Poor |
|--------|------|------|------|
| Latency | < 50ms | 50-100ms | > 100ms |
| Packet Loss | 0% | < 1% | > 1% |
| Jitter | < 10ms | 10-30ms | > 30ms |

### Traceroute
Melihat jalur/lompatan paket ke tujuan.

```bash
# Basic traceroute
/traceroute 8.8.8.8

# Traceroute dengan interface
/traceroute 8.8.8.8 interface=ether1-WAN

# Traceroute dengan count
/traceroute 8.8.8.8 count=5
```

### Traceroute Output
```
  # ADDRESS                                    SENT    AVG. RTT
  1 192.168.1.1                                1       2ms
  2 10.0.0.1                                   1       10ms
  3 203.0.113.1                                1       15ms
  4 8.8.8.8                                    1       25ms
```

### Torch
Monitoring trafik secara real-time pada interface.

```bash
# Basic torch
/torch interface=ether1-WAN

# Torch dengan protocol filter
/torch interface=ether1-WAN protocol=tcp

# Torch dengan port filter
/torch interface=ether1-WAN port=80

# Torch dengan address filter
/torch interface=ether1-WAN src-address=192.168.10.0/24
```

### Torch Columns
| Column | Description |
|--------|-------------|
| Src. Address | Source IP address |
| Dst. Address | Destination IP address |
| Protocol | Protocol (TCP/UDP/ICMP) |
| Port | Destination port |
| Rate | Current bandwidth |
| Bytes | Total bytes transferred |

### Profiles (CPU Monitoring)
Melihat beban CPU untuk proses tertentu.

```bash
# View CPU usage per process
/tool profile

# Profile dengan interval
/tool profile interval=5s

# Profile specific CPU
/tool profile cpu=all
```

### Profile Output
```
  NAME                COUNT       USE
  idle                            85.2%
  softirq                       8.5%
  process: routeros             3.2%
  process: firewall             1.8%
  process: queue                0.8%
  process: other                0.5%
```

## Monitoring Tools

### Netwatch
Script otomatis yang berjalan saat sebuah IP up atau down.

```bash
# Monitor gateway
/tool netwatch add \
    host=192.168.1.1 \
    interval=10s \
    timeout=5s \
    up-script="/log info message=\"Gateway is UP\"" \
    down-script="/log warning message=\"Gateway is DOWN\"" \
    comment="Monitor Gateway"

# Monitor ISP with failover notification
/tool netwatch add \
    host=8.8.8.8 \
    interval=30s \
    timeout=10s \
    up-script="[/system scheduler disable ISP-DOWN-NOTIF]" \
    down-script="[/system scheduler enable ISP-DOWN-NOTIF]" \
    comment="Monitor ISP Connectivity"

# Monitor server with email notification
/tool netwatch add \
    host=192.168.10.100 \
    interval=60s \
    timeout=10s \
    down-script="/tool e-mail send to=\"admin@example.com\" subject=\"Server Down\" body=\"Web server is not responding\"" \
    comment="Monitor Web Server"

# View netwatch status
/tool netwatch print
```

### Graphing
Membuat grafik penggunaan interface berbasis web.

```bash
# Enable graphing for interface
/tool graphing interface add \
    interface=ether1-WAN \
    allow-address=192.168.10.0/24 \
    comment="WAN Traffic"

/tool graphing interface add \
    interface=bridge-LAN \
    allow-address=192.168.10.0/24 \
    comment="LAN Traffic"

# Enable graphing for resources
/tool graphing resource add \
    allow-address=192.168.10.0/24 \
    comment="System Resources"

# Enable graphing for queue
/tool graphing queue simple add \
    simple-queue=0 \
    allow-address=192.168.10.0/24 \
    comment="User Queue"

# Access graphs via web browser
# http://router-ip/graph
```

### SNMP (Simple Network Management Protocol)
Untuk monitoring dengan external tools (PRTG, Cacti, Zabbix).

```bash
# Enable SNMP
/snmp set enabled=yes \
    contact="Admin Network" \
    location="Jakarta Office" \
    community=public \
    trap-community=public \
    trap-version=2

# SNMP trap targets
/snmp trap-target add \
    address=192.168.10.50 \
    community=public \
    version=2

# View SNMP statistics
/snmp print stats
```

### Traffic Flow (NetFlow)
Export traffic data untuk analysis dengan external tools.

```bash
# Enable traffic flow
/ip traffic-flow set enabled=yes

# Traffic flow target (collector)
/ip traffic-flow target add \
    address=192.168.10.50:9995 \
    version=5 \
    comment="PRTG Collector"

# Traffic flow cache
/ip traffic-flow cache set timeout=30s
```

### Packet Sniffer
Capture packets untuk analysis mendalam.

```bash
# Quick sniffer
/tool sniffer quick interface=ether1-WAN

# Sniffer dengan filter
/tool sniffer quick interface=ether1-WAN protocol=tcp port=80

# Sniffer dengan address filter
/tool sniffer quick interface=ether1-WAN src-address=192.168.10.0/24

# Start sniffer session
/tool sniffer start interface=ether1-WAN file-name=capture.pcap

# Stop sniffer
/tool sniffer stop

# Download capture file via Files menu
```

### Bandwidth Test
Test bandwidth ke device lain.

```bash
# Bandwidth test to another MikroTik
/tool bandwidth-test 192.168.10.50

# Bandwidth test dengan direction
/tool bandwidth-test 192.168.10.50 direction=receive
/tool bandwidth-test 192.168.10.50 direction=transmit
/tool bandwidth-test 192.168.10.50 direction=both

# Bandwidth test dengan duration
/tool bandwidth-test 192.168.10.50 duration=30s
```

## Maintenance

### System Backup

#### Backup File (.backup)
File binary encrypted untuk restore di perangkat yang sama.

```bash
# Create backup
/system backup save name=backup-2024-01-15

# Backup dengan password
/system backup save name=backup-secure password=BackupPass123!

# Download backup via Files menu
# Files -> backup-2024-01-15.backup -> Download

# Restore backup
# Upload file via Files menu
# System -> Backup -> Restore
```

#### Export Script (.rsc)
File text yang bisa dibaca dan dimodifikasi.

```bash
# Export full configuration
/export file=config-full

# Export tanpa default values
/export file=config-clean verbose=no

# Export specific section
/export file=config-ip-only compact

# Export with password
/export file=config-secure password=ExportPass123!

# Export to specific path
/export file=backup/config-2024

# Download export file via Files menu
```

#### Backup Best Practices
1. **Backup sebelum perubahan besar**
2. **Backup setelah konfigurasi selesai**
3. **Simpan backup di multiple locations**
4. **Test restore procedure secara berkala**
5. **Gunakan password untuk backup sensitive**

### System Upgrade

#### Check for Updates
```bash
# Check available updates
/system package update check-for-updates

# View available updates
/system package update print

# Download update
/system package update download

# Install update (requires reboot)
/system reboot
```

#### Manual Update
```bash
# Download package dari mikrotik.com
# Upload ke router via Files menu
# System -> Packages -> Check for Updates
# Reboot router
```

#### Update Best Practices
1. **Backup sebelum upgrade**
2. **Baca changelog** untuk breaking changes
3. **Test di lab** sebelum production
4. **Schedule downtime** untuk upgrade
5. **Rollback plan** jika ada masalah

### Log Management

#### View Logs
```bash
# View all logs
/log print

# View last N lines
/log print lines=50

# Filter by topics
/log print where topics~"firewall"
/log print where topics~"ppp"
/log print where topics~"wireless"

# Filter by message
/log print where message~"error"
```

#### Log Configuration
```bash
# Add memory logging
/system logging add topics=firewall action=memory
/system logging add topics=ppp action=memory
/system logging add topics=error action=memory

# Add disk logging
/system logging add topics=critical action=disk

# Add email logging for critical
/system logging add topics=critical action=email

# View logging configuration
/system logging print
```

#### Log Actions
```bash
# Memory logging (default)
/system logging action add name=memory type=memory

# Disk logging
/system logging action add name=disk type=disk disk-file-name=router-log

# Email logging
/system logging action add name=email type=email email-to=admin@example.com

# Remote syslog
/system logging action add name=remote type=remote remote=192.168.10.50:514
```

### Scheduled Tasks

#### Scheduler
```bash
# Daily backup at 2 AM
/system scheduler add \
    name=daily-backup \
    start-time=02:00:00 \
    interval=1d \
    on-event="/system backup save name=backup-daily" \
    comment="Daily Backup"

# Weekly reboot Sunday 3 AM
/system scheduler add \
    name=weekly-reboot \
    start-time=03:00:00 \
    interval=1w \
    on-event="/system reboot" \
    comment="Weekly Reboot"

# Check connectivity every 5 minutes
/system scheduler add \
    name=connectivity-check \
    interval=5m \
    on-event="/ping 8.8.8.8 count=3" \
    comment="Connectivity Check"

# View scheduler
/system scheduler print
```

#### Script
```bash
# Create script
/system script add \
    name=backup-script \
    owner=admin \
    source="/system backup save name=backup-\[/system clock get date\]"

# Run script
/system script run backup-script

# Schedule script
/system scheduler add \
    name=run-backup \
    start-time=01:00:00 \
    interval=1d \
    on-event="/system script run backup-script"
```

### Watchdog

#### Watchdog Timer
```bash
# Configure watchdog
/system watchdog set \
    watch-address=8.8.8.8 \
    watchdog-timer=yes \
    auto-send-reset=yes \
    send-email=yes \
    email-to=admin@example.com

# View watchdog status
/system watchdog print
```

## System Tools

### Reset Configuration

#### Soft Reset
```bash
# Reset configuration tanpa reset password
/system reset-configuration keep-users=yes skip-backup=yes

# Reset dengan backup
/system reset-configuration keep-users=no skip-backup=no
```

#### Hard Reset (Physical)
1. Unplug power
2. Hold reset button
3. Plug power while holding reset
4. Hold for 5 seconds until LED flashes
5. Release reset button

### Identity & Location

```bash
# Set system identity
/system identity set name=Router-HQ-Jakarta

# Set system clock
/system clock set time-zone-name=Asia/Jakarta

# Set NTP client
/system ntp client set enabled=yes primary-ntp=pool.ntp.org

# Set location (untuk GPS routers)
/system gps set enabled=yes
```

### User Management

```bash
# Create user
/system user add \
    name=operator \
    password=Operator123! \
    group=read \
    comment="Network Operator"

# Create admin user
/system user add \
    name=admin2 \
    password=Admin123! \
    group=full \
    comment="Secondary Admin"

# View users
/system user print

# Change password
/system user set admin password=NewPassword123!

# Disable user
/system user disable [user-number]

# Remove user
/system user remove [user-number]
```

### Service Management

```bash
# View services
/ip service print

# Disable unused services
/ip service disable telnet
/ip service disable ftp
/ip service disable www

# Change service port
/ip service set ssh port=2222
/ip service set winbox port=8291

# Allow service from specific network
/ip service set winbox address=192.168.10.0/24
```

### Resource Monitoring

```bash
# View system resources
/system resource print

# Monitor CPU usage
/system resource monitor

# View memory
/system resource memory print

# View disk usage
/system resource disk print

# View health (temperature, voltage)
/system health print
```

## Troubleshooting Tools

### Problem Diagnosis

#### Network Connectivity Issues
```bash
# 1. Check interface status
/interface print

# 2. Check IP configuration
/ip address print

# 3. Check routing table
/ip route print

# 4. Test connectivity
/ping 8.8.8.8
/traceroute 8.8.8.8

# 5. Check DNS
/ip dns print
/nslookup google.com

# 6. Check firewall
/ip firewall filter print
/ip firewall nat print

# 7. Monitor traffic
/torch interface=ether1-WAN
```

#### Slow Performance Issues
```bash
# 1. Check CPU usage
/system resource print

# 2. Check interface traffic
/interface monitor-traffic ether1-WAN

# 3. Check queue usage
/queue simple print stats

# 4. Check connections
/ip firewall connection print

# 5. Profile CPU usage
/tool profile
```

#### VPN Issues
```bash
# 1. Check PPP status
/ppp active print

# 2. Check IPsec policies
/ip ipsec policy print

# 3. Check IPsec peers
/ip ipsec peer print

# 4. Check logs
/log print where topics~"ppp"
/log print where topics~"ipsec"

# 5. Test tunnel connectivity
/ping 10.0.0.1 interface=l2tp-out1
```

### Debug Mode

```bash
# Enable debug logging
/system logging add topics=debug action=memory

# Enable specific debug
/system logging add topics=wireless action=memory
/system logging add topics=ospf action=memory
/system logging add topics=bgp action=memory

# View debug logs
/log print where topics~"debug"
```

### Safe Mode

```bash
# Enter safe mode (WinBox: Ctrl+X)
/safe-mode

# Safe mode akan rollback jika koneksi terputus
# Tekan Ctrl+X lagi untuk commit changes
```

## Best Practices

### 1. Regular Maintenance Schedule
```
Daily:
- Check system logs
- Monitor bandwidth usage
- Verify backup status

Weekly:
- Review firewall logs
- Check for firmware updates
- Verify VPN connections

Monthly:
- Full configuration backup
- Review user accounts
- Test failover procedures
```

### 2. Documentation
```bash
# Add comments to all configurations
/ip route add dst-address=0.0.0.0/0 gateway=192.168.1.1 comment="Primary-ISP-Telkom"

# Document changes in system note
/system note set note="Last maintenance: 2024-01-15 by Admin"
```

### 3. Security Hardening
```bash
# Disable unused services
/ip service disable telnet
/ip service disable ftp
/ip service disable www

# Use secure ports
/ip service set ssh port=2222
/ip service set winbox port=8291

# Restrict access
/ip service set winbox address=192.168.10.0/24
/ip service set ssh address=192.168.10.0/24

# Enable firewall logging
/ip firewall filter add chain=input action=log log-prefix="INPUT-DROP: "
```

### 4. Monitoring Setup
```bash
# Configure SNMP for external monitoring
/snmp set enabled=yes community=MonitoringCommunity

# Configure email alerts
/tool e-mail set server=smtp.example.com from=router@example.com

# Configure netwatch for critical hosts
/tool netwatch add host=192.168.10.1 interval=30s down-script="/tool e-mail send to=\"admin@example.com\" subject=\"Gateway Down\""
```

### 5. Backup Strategy
```bash
# Automated daily backup
/system scheduler add name=daily-backup start-time=02:00 interval=1d on-event="/system backup save name=backup-daily"

# Weekly export
/system scheduler add name=weekly-export start-time=03:00 interval=1w on-event="/export file=config-weekly"

# Download backups to external storage regularly
```

## Quick Reference Commands

### Essential Commands
```bash
# System info
/system resource print
/system clock print
/system identity print

# Network status
/interface print
/ip address print
/ip route print

# Active connections
/ip firewall connection print
/ppp active print

# Traffic monitoring
/torch interface=ether1
/interface monitor-traffic ether1

# Quick tests
/ping 8.8.8.8
/traceroute 8.8.8.8
/nslookup google.com
```

### Emergency Commands
```bash
# Safe mode
/safe-mode

# Disable problematic interface
/interface disable ether1

# Reset configuration
/system reset-configuration

# Reboot
/system reboot

# Shutdown
/system shutdown
```
