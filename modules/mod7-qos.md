# Module 7: QoS (Quality of Service)

## Apa itu QoS?
QoS (Quality of Service) digunakan untuk mengatur penggunaan bandwidth agar setiap user mendapatkan porsi yang adil atau sesuai kebutuhan. QoS membantu:
- Mencegah satu user menghabiskan semua bandwidth
- Memprioritaskan traffic penting (VoIP, gaming, business apps)
- Menjamin performa aplikasi kritis
- Mengelola congestion

## QoS Methods di MikroTik

| Method | Complexity | Use Case |
|--------|------------|----------|
| Simple Queue | Low | Basic bandwidth limiting |
| Queue Tree | Medium | Advanced QoS with mangle |
| PCQ (Per Connection Queue) | High | Dynamic fair sharing |
| HTB (Hierarchical Token Bucket) | High | Complex hierarchical queues |

## Simple Queues

### Konsep
Simple Queues adalah cara paling mudah membatasi bandwidth berdasarkan target IP atau interface.

### Basic Configuration
```bash
# Limit bandwidth per IP
/queue simple add \
    name="User-1" \
    target=192.168.10.10/32 \
    max-limit=5M/10M \
    comment="Limit User 1"

# Limit bandwidth per subnet
/queue simple add \
    name="LAN-Limit" \
    target=192.168.10.0/24 \
    max-limit=50M/100M \
    comment="Limit Entire LAN"

# Limit per interface
/queue simple add \
    name="WAN-Limit" \
    target=ether1-WAN \
    max-limit=100M/100M \
    comment="Limit WAN Interface"
```

### Queue Parameters
| Parameter | Description | Example |
|-----------|-------------|---------|
| target | IP address/interface yang dilimit | 192.168.10.10/32 |
| max-limit | Bandwidth maksimal (upload/download) | 5M/10M |
| limit-at | Bandwidth minimal (garansi) | 1M/2M |
| priority | Prioritas queue (1-8, 1 = highest) | 1 |
| burst-limit | Bandwidth saat burst | 8M/15M |
| burst-threshold | Threshold untuk burst | 3M/5M |
| burst-time | Durasi burst | 10s |
| queue-type | Queue algorithm | default, pcq, sfq, red |

### Limit At vs Max Limit
```bash
# Guaranteed bandwidth (limit-at) dan Maximum bandwidth (max-limit)
/queue simple add \
    name="VIP-User" \
    target=192.168.10.50/32 \
    limit-at=10M/20M \
    max-limit=20M/50M \
    comment="VIP with guaranteed bandwidth"

# Explanation:
# - User selalu mendapat minimal 10M upload, 20M download
# - Jika bandwidth tersedia, bisa sampai 20M/50M
# - Jika congestion, user tetap dapat 10M/20M
```

### Priority System
```bash
# Priority 1 (Highest) - VoIP
/queue simple add \
    name="VoIP-Priority" \
    target=192.168.10.0/24 \
    max-limit=1M/1M \
    priority=1/1 \
    comment="VoIP Highest Priority"

# Priority 4 - Web Browsing
/queue simple add \
    name="Web-Priority" \
    target=192.168.10.0/24 \
    max-limit=10M/20M \
    priority=4/4 \
    comment="Web Normal Priority"

# Priority 8 (Lowest) - Downloads
/queue simple add \
    name="Download-Priority" \
    target=192.168.10.0/24 \
    max-limit=50M/50M \
    priority=8/8 \
    comment="Download Lowest Priority"
```

## Burst Configuration

### Konsep
Burst memungkinkan bandwidth tambahan dalam jangka waktu singkat pada awal pemakaian.

### Burst Parameters
| Parameter | Description |
|-----------|-------------|
| burst-limit | Bandwidth maksimum saat burst |
| burst-threshold | Bandwidth rata-rata untuk trigger burst |
| burst-time | Durasi burst |

### Configuration Example
```bash
/queue simple add \
    name="Burst-User" \
    target=192.168.10.100/32 \
    max-limit=5M/10M \
    burst-limit=8M/20M \
    burst-threshold=2M/5M \
    burst-time=10s \
    comment="User with burst"
```

### How Burst Works
```
1. User mulai download → Dapat burst-limit (20M)
2. Burst berlangsung maksimal burst-time (10s)
3. Setelah burst-time, bandwidth turun ke max-limit (10M)
4. Jika average usage < burst-threshold (5M), burst bisa aktif lagi
5. Burst reset setelah periode tidak aktif
```

### Burst Time Calculation
```bash
# Longer burst time = burst lasts longer
# Shorter burst time = burst ends quicker

# Aggressive burst (short burst, high speed)
burst-limit=15M/30M
burst-threshold=3M/8M
burst-time=5s

# Conservative burst (longer burst, moderate speed)
burst-limit=8M/15M
burst-threshold=4M/8M
burst-time=30s
```

## Queue Tree

### Konsep
Queue Tree adalah advanced QoS yang bekerja bersama firewall mangle untuk marking traffic.

### Advantages over Simple Queue
- Lebih flexible dalam klasifikasi traffic
- Bisa berdasarkan protocol, port, content
- Support hierarchical queue structure
- Lebih efficient untuk complex QoS

### Basic Queue Tree Configuration
```bash
# Step 1: Mark traffic dengan firewall mangle
/ip firewall mangle add \
    chain=prerouting \
    src-address=192.168.10.10 \
    action=mark-packet \
    new-packet-mark=user1-packet \
    passthrough=no \
    comment="Mark User 1"

# Step 2: Create queue tree
/queue tree add \
    name="User1-Queue" \
    parent=global \
    packet-mark=user1-packet \
    max-limit=5M/10M \
    comment="User 1 Bandwidth"
```

### Hierarchical Queue Tree
```bash
# Parent Queue (Total bandwidth)
/queue tree add \
    name="Total-Bandwidth" \
    parent=global \
    max-limit=100M/100M \
    comment="Total Available Bandwidth"

# Child Queues
/queue tree add \
    name="VoIP-Queue" \
    parent=Total-Bandwidth \
    packet-mark=voip-packet \
    priority=1 \
    max-limit=5M/5M \
    comment="VoIP Queue"

/queue tree add \
    name="Web-Queue" \
    parent=Total-Bandwidth \
    packet-mark=web-packet \
    priority=4 \
    max-limit=50M/70M \
    comment="Web Queue"

/queue tree add \
    name="Download-Queue" \
    parent=Total-Bandwidth \
    packet-mark=download-packet \
    priority=8 \
    max-limit=80M/80M \
    comment="Download Queue"
```

### Complete Queue Tree Example
```bash
# ===========================================
# MANGLE RULES
# ===========================================
# Mark VoIP traffic (UDP 5060, 10000-20000)
/ip firewall mangle add \
    chain=prerouting \
    protocol=udp \
    dst-port=5060 \
    action=mark-packet \
    new-packet-mark=voip-packet \
    passthrough=no \
    comment="Mark VoIP SIP"

/ip firewall mangle add \
    chain=prerouting \
    protocol=udp \
    dst-port=10000-20000 \
    action=mark-packet \
    new-packet-mark=voip-packet \
    passthrough=no \
    comment="Mark VoIP RTP"

# Mark HTTP/HTTPS traffic
/ip firewall mangle add \
    chain=prerouting \
    protocol=tcp \
    dst-port=80,443 \
    action=mark-packet \
    new-packet-mark=web-packet \
    passthrough=no \
    comment="Mark Web Traffic"

# Mark ICMP (ping)
/ip firewall mangle add \
    chain=prerouting \
    protocol=icmp \
    action=mark-packet \
    new-packet-mark=icmp-packet \
    passthrough=no \
    comment="Mark ICMP"

# Mark gaming traffic
/ip firewall mangle add \
    chain=prerouting \
    protocol=udp \
    dst-port=27015-27030 \
    action=mark-packet \
    new-packet-mark=game-packet \
    passthrough=no \
    comment="Mark Gaming"

# Mark streaming traffic
/ip firewall mangle add \
    chain=prerouting \
    protocol=tcp \
    dst-port=1935,554 \
    action=mark-packet \
    new-packet-mark=streaming-packet \
    passthrough=no \
    comment="Mark Streaming"

# ===========================================
# QUEUE TREE
# ===========================================
# Parent queue
/queue tree add \
    name="Parent-Queue" \
    parent=global \
    max-limit=100M/100M

# VoIP - Highest Priority
/queue tree add \
    name="VoIP" \
    parent=Parent-Queue \
    packet-mark=voip-packet \
    priority=1 \
    max-limit=2M/2M \
    limit-at=1M/1M

# Gaming - High Priority
/queue tree add \
    name="Gaming" \
    parent=Parent-Queue \
    packet-mark=game-packet \
    priority=2 \
    max-limit=5M/5M \
    limit-at=2M/2M

# ICMP - Management
/queue tree add \
    name="ICMP" \
    parent=Parent-Queue \
    packet-mark=icmp-packet \
    priority=3 \
    max-limit=500k/500k

# Web - Normal Priority
/queue tree add \
    name="Web" \
    parent=Parent-Queue \
    packet-mark=web-packet \
    priority=4 \
    max-limit=50M/70M \
    limit-at=10M/20M

# Streaming - Lower Priority
/queue tree add \
    name="Streaming" \
    parent=Parent-Queue \
    packet-mark=streaming-packet \
    priority=6 \
    max-limit=30M/50M \
    limit-at=5M/10M

# Downloads - Lowest Priority
/queue tree add \
    name="Default" \
    parent=Parent-Queue \
    priority=8 \
    max-limit=100M/100M \
    limit-at=5M/10M
```

## PCQ (Per Connection Queue)

### Konsep
PCQ membagi bandwidth secara adil per connection atau per user secara dinamis.

### PCQ Parameters
| Parameter | Description | Example |
|-----------|-------------|---------|
| pcq-classify-by | Field untuk klasifikasi | src-address, dst-address |
| pcq-rate | Rate limit per sub-stream | 2M |
| pcq-limit | Queue size per sub-stream | 50 |
| pcq-total-limit | Total queue size | 2000 |

### PCQ Configuration
```bash
# Step 1: Mark all traffic
/ip firewall mangle add \
    chain=prerouting \
    src-address=192.168.10.0/24 \
    action=mark-packet \
    new-packet-mark=all-packet \
    passthrough=no \
    comment="Mark All LAN Traffic"

# Step 2: Create PCQ queue
/queue tree add \
    name="PCQ-Download" \
    parent=global \
    packet-mark=all-packet \
    queue=pcq-download \
    max-limit=50M

/queue tree add \
    name="PCQ-Upload" \
    parent=global \
    packet-mark=all-packet \
    queue=pcq-upload \
    max-limit=20M

# Step 3: Define PCQ queue types
/queue type add \
    name=pcq-download \
    kind=pcq \
    pcq-rate=2M \
    pcq-limit=50 \
    pcq-classify-by=dst-address \
    pcq-total-limit=2000

/queue type add \
    name=pcq-upload \
    kind=pcq \
    pcq-rate=1M \
    pcq-limit=50 \
    pcq-classify-by=src-address \
    pcq-total-limit=2000
```

### PCQ Use Cases

#### 1. Fair Sharing per User
```bash
# Setiap user mendapat max 2M download, 1M upload
# Bandwidth dibagi adil secara dinamis

/queue type add \
    name=pcq-per-user \
    kind=pcq \
    pcq-rate=2M \
    pcq-limit=50 \
    pcq-classify-by=src-address \
    pcq-total-limit=2000
```

#### 2. Dynamic Bandwidth Sharing
```bash
# Bandwidth tersedia dibagi rata antar active users
# Jika 1 user aktif: dapat 10M
# Jika 5 user aktif: masing-masing dapat 2M
# Jika 10 user aktif: masing-masing dapat 1M

/queue type add \
    name=pcq-dynamic \
    kind=pcq \
    pcq-rate=0 \
    pcq-limit=100 \
    pcq-classify-by=src-address \
    pcq-total-limit=5000
```

## Queue Types

### Default Queue Types
| Type | Description | Use Case |
|------|-------------|----------|
| default | FIFO (First In First Out) | General purpose |
| sfq | Stochastic Fairness Queuing | Fair sharing |
| red | Random Early Detection | Congestion avoidance |
| pcq | Per Connection Queue | Dynamic fair sharing |
| multi-queue | Multiple queues | Multi-interface |

### Custom Queue Type
```bash
# SFQ for fair sharing
/queue type add \
    name=sfq-custom \
    kind=sfq \
    sfq-perturb=10 \
    sfq-allot=1514

# RED for congestion avoidance
/queue type add \
    name=red-custom \
    kind=red \
    red-min-threshold=10 \
    red-max-threshold=50 \
    red-limit=1000 \
    red-burst=20

# BFIFO for bulk transfers
/queue type add \
    name=bfifo-custom \
    kind=bfifo \
    bfifo-limit=50
```

## Monitoring & Troubleshooting

### Monitoring Commands
```bash
# View simple queues
/queue simple print

# View queue tree
/queue tree print

# View queue statistics
/queue simple print stats
/queue tree print stats

# Monitor queue in real-time
/queue simple monitor [queue-number]
/queue tree monitor [queue-number]

# View active queues
/queue active print

# Reset queue counters
/queue simple reset-counters
/queue tree reset-counters
```

### Queue Statistics Interpretation
```
name: "User-1"
target: 192.168.10.10/32
rate: 512k/1M        # Current upload/download rate
queued: 0/0          # Packets in queue
max-limit: 5M/10M    # Configured max limit
limit-at: 1M/2M      # Configured guaranteed
burst-limit: 8M/15M  # Configured burst limit
burst-state:         # Current burst status
```

### Troubleshooting Steps

#### 1. Queue Not Working
```bash
# Check if queue is enabled
/queue simple print

# Check target address
/queue simple print detail

# Check packet marks (for queue tree)
/ip firewall mangle print

# Verify traffic is being marked
/ip firewall mangle print stats
```

#### 2. Bandwidth Not Limited
```bash
# Check max-limit configuration
/queue simple print detail

# Check parent queue (for queue tree)
/queue tree print detail

# Verify no other queue overriding
/queue simple print
/queue tree print
```

#### 3. High Latency
```bash
# Check queue depth
/queue simple print stats

# Reduce queue limits if too high
# Adjust priority settings
/queue simple set [queue-number] priority=1/1
```

### Testing QoS
```bash
# Test bandwidth with speedtest
/tool bandwidth-test 192.168.10.10

# Test with iperf (external tool)
# Server: iperf3 -s
# Client: iperf3 -c server-ip

# Monitor while testing
/queue simple monitor 0
```

## Best Practices

### 1. Plan Your QoS Strategy
```
Priority 1: VoIP, Video Conference
Priority 2: Gaming, Interactive apps
Priority 3: Web browsing, Email
Priority 4: File transfers, Downloads
Priority 5: Background tasks
```

### 2. Set Realistic Limits
```bash
# Don't set limits too low
# Consider actual available bandwidth
# Leave headroom for burst

# Example: 100Mbps connection
# Allocate: 80Mbps for queues
# Reserve: 20Mbps for overhead
```

### 3. Use Appropriate Queue Types
```bash
# Simple queues for basic limiting
# Queue tree for application-based QoS
# PCQ for fair sharing among users
```

### 4. Monitor and Adjust
```bash
# Regularly check queue statistics
# Adjust limits based on usage patterns
# Update rules as network grows
```

### 5. Document Your Configuration
```bash
# Always add comments
/queue simple add comment="CEO-Office-Priority"
/queue tree add comment="VoIP-Critical-Business"
```

## Studi Kasus: Office QoS

### Scenario
- 100 Mbps Internet connection
- 50 employees
- VoIP phones (10 extensions)
- Web servers internal
- Priority for business applications

### Configuration
```bash
# ===========================================
# MANGLE - Traffic Classification
# ===========================================
# VoIP Traffic (Highest Priority)
/ip firewall mangle add \
    chain=prerouting \
    protocol=udp \
    dst-port=5060 \
    action=mark-packet \
    new-packet-mark=voip-sip \
    passthrough=no \
    comment="VoIP SIP"

/ip firewall mangle add \
    chain=prerouting \
    protocol=udp \
    dst-port=10000-20000 \
    action=mark-packet \
    new-packet-mark=voip-rtp \
    passthrough=no \
    comment="VoIP RTP"

# Business Applications
/ip firewall mangle add \
    chain=prerouting \
    dst-address=192.168.10.200 \
    protocol=tcp \
    dst-port=443 \
    action=mark-packet \
    new-packet-mark=business-app \
    passthrough=no \
    comment="Business App Server"

# Web Traffic
/ip firewall mangle add \
    chain=prerouting \
    protocol=tcp \
    dst-port=80,443 \
    action=mark-packet \
    new-packet-mark=web-traffic \
    passthrough=no \
    comment="Web Browsing"

# Streaming (Limited)
/ip firewall mangle add \
    chain=prerouting \
    protocol=tcp \
    dst-port=1935,554,8554 \
    action=mark-packet \
    new-packet-mark=streaming \
    passthrough=no \
    comment="Streaming Media"

# ===========================================
# QUEUE TREE
# ===========================================
# Parent Queue
/queue tree add \
    name="Total-Bandwidth" \
    parent=global \
    max-limit=90M/90M \
    comment="Total Available (90% of 100Mbps)"

# VoIP Queue (Priority 1)
/queue tree add \
    name="VoIP" \
    parent=Total-Bandwidth \
    packet-mark=voip-sip \
    priority=1 \
    max-limit=5M/5M \
    limit-at=2M/2M \
    comment="VoIP SIP Traffic"

/queue tree add \
    name="VoIP-RTP" \
    parent=Total-Bandwidth \
    packet-mark=voip-rtp \
    priority=1 \
    max-limit=10M/10M \
    limit-at=5M/5M \
    comment="VoIP RTP Traffic"

# Business Apps (Priority 2)
/queue tree add \
    name="Business-Apps" \
    parent=Total-Bandwidth \
    packet-mark=business-app \
    priority=2 \
    max-limit=30M/30M \
    limit-at=10M/10M \
    comment="Business Applications"

# Web Traffic (Priority 4)
/queue tree add \
    name="Web" \
    parent=Total-Bandwidth \
    packet-mark=web-traffic \
    priority=4 \
    max-limit=50M/60M \
    limit-at=20M/30M \
    comment="Web Browsing"

# Streaming (Priority 6 - Limited)
/queue tree add \
    name="Streaming" \
    parent=Total-Bandwidth \
    packet-mark=streaming \
    priority=6 \
    max-limit=10M/15M \
    limit-at=2M/5M \
    comment="Streaming Media Limited"

# Default Queue (Priority 8)
/queue tree add \
    name="Default" \
    parent=Total-Bandwidth \
    priority=8 \
    max-limit=90M/90M \
    limit-at=5M/10M \
    comment="Default/Other Traffic"

# ===========================================
# PCQ for Fair User Sharing
# ===========================================
# Mark all user traffic
/ip firewall mangle add \
    chain=prerouting \
    src-address=192.168.10.0/24 \
    packet-mark=web-traffic \
    action=mark-packet \
    new-packet-mark=user-web \
    passthrough=no \
    comment="Mark User Web"

# PCQ Queue Type
/queue type add \
    name=pcq-users \
    kind=pcq \
    pcq-rate=5M \
    pcq-limit=50 \
    pcq-classify-by=src-address \
    pcq-total-limit=2000

# PCQ Queue for Users
/queue tree add \
    name="PCQ-Users" \
    parent=Web \
    packet-mark=user-web \
    queue=pcq-users \
    comment="Per-User Fair Sharing"
```
