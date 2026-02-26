document.addEventListener('DOMContentLoaded', () => {
    const timelineItems = document.querySelectorAll('.timeline-item');

    // Create Modal Element
    const modal = document.createElement('div');
    modal.className = 'modal-container';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-btn">&times;</span>
            <div id="modal-body"></div>
        </div>
    `;
    document.body.appendChild(modal);

    const modalBody = document.getElementById('modal-body');
    const closeBtn = document.querySelector('.close-btn');

    // Close modal logic
    closeBtn.onclick = () => modal.style.display = 'none';
    window.onclick = (event) => {
        if (event.target == modal) modal.style.display = 'none';
    };

    // Module mapping
    const modules = {
        'mod1': 'modules/mod1-intro.md',
        'mod2': 'modules/mod2-dhcp.md',
        'mod3': 'modules/mod3-bridging.md',
        'mod4': 'modules/mod4-routing.md',
        'mod5': 'modules/mod5-wireless.md',
        'mod6': 'modules/mod6-firewall.md',
        'mod7': 'modules/mod7-qos.md',
        'mod8': 'modules/mod8-tunnels.md',
        'mod9': 'modules/mod9-misc.md'
    };

    // Simple Markdown Parser
    function parseMarkdown(markdown) {
        let html = markdown;

        // Headers (h1-h6)
        html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
        html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
        html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
        html = html.replace(/^#### (.*$)/gim, '<h4>$1</h4>');
        html = html.replace(/^##### (.*$)/gim, '<h5>$1</h5>');
        html = html.replace(/^###### (.*$)/gim, '<h6>$1</h6>');

        // Bold
        html = html.replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>');

        // Italic
        html = html.replace(/\*(.*)\*/gim, '<em>$1</em>');

        // Code blocks (```)
        html = html.replace(/```(\w*)\n([\s\S]*?)```/gim, (match, lang, code) => {
            return `<pre class="code-block"><code class="language-${lang}">${code.trim()}</code></pre>`;
        });

        // Inline code
        html = html.replace(/`([^`]+)`/gim, '<code class="inline-code">$1</code>');

        // Unordered lists
        html = html.replace(/^\s*[-*+]\s+(.*$)/gim, '<li>$1</li>');
        html = html.replace(/(<li>.*<\/li>\n?)+/gim, '<ul>$&</ul>');

        // Ordered lists
        html = html.replace(/^\s*\d+\.\s+(.*$)/gim, '<li class="ordered">$1</li>');

        // Tables
        html = html.replace(/^\|(.+)\|$/gim, (match, content) => {
            const cells = content.split('|').map(cell => cell.trim());
            const isHeader = cells.every(cell => cell.match(/^-+$/));
            if (isHeader) return '';
            const cellType = 'td';
            return `<tr>${cells.map(cell => `<${cellType}>${cell}</${cellType}>`).join('')}</tr>`;
        });
        html = html.replace(/(<tr>.*<\/tr>\n?)+/gim, (match) => {
            return `<table class="md-table">${match}</table>`;
        });

        // Blockquotes
        html = html.replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>');

        // Horizontal rule
        html = html.replace(/^---$/gim, '<hr>');

        // Line breaks
        html = html.replace(/\n\n/gim, '</p><p>');

        // Wrap in paragraph tags
        html = '<p>' + html + '</p>';

        // Clean up empty paragraphs
        html = html.replace(/<p>\s*<\/p>/gim, '');
        html = html.replace(/<p>\s*(<h[1-6]>)/gim, '$1');
        html = html.replace(/(<\/h[1-6]>)\s*<\/p>/gim, '$1');
        html = html.replace(/<p>\s*(<ul>)/gim, '$1');
        html = html.replace(/(<\/ul>)\s*<\/p>/gim, '$1');
        html = html.replace(/<p>\s*(<pre>)/gim, '$1');
        html = html.replace(/(<\/pre>)\s*<\/p>/gim, '$1');
        html = html.replace(/<p>\s*(<table>)/gim, '$1');
        html = html.replace(/(<\/table>)\s*<\/p>/gim, '$1');
        html = html.replace(/<p>\s*(<blockquote>)/gim, '$1');
        html = html.replace(/(<\/blockquote>)\s*<\/p>/gim, '$1');
        html = html.replace(/<p>\s*(<hr>)\s*<\/p>/gim, '$1');

        return html;
    }

    // Fetch and display module content
    async function loadModule(moduleId) {
        const modulePath = modules[moduleId];
        
        if (!modulePath) {
            return '<p>Module not found.</p>';
        }

        try {
            const response = await fetch(modulePath);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const markdown = await response.text();
            return parseMarkdown(markdown);
        } catch (error) {
            console.error(`Error loading ${modulePath}:`, error);
            return `<p>Error loading module content. Please make sure the file exists at ${modulePath}</p>`;
        }
    }

    // Add loading state and click handlers
    timelineItems.forEach(item => {
        item.addEventListener('click', async () => {
            const id = item.id;
            modalBody.innerHTML = '<div class="loading"><div class="spinner"></div><p>Loading module...</p></div>';
            modal.style.display = 'flex';
            
            const content = await loadModule(id);
            modalBody.innerHTML = content;

            // Add syntax highlighting classes
            document.querySelectorAll('pre.code-block').forEach(block => {
                block.classList.add('highlighted');
            });
        });
    });

    // Smooth scroll for navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Intersection Observer for fade-in animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    timelineItems.forEach(item => {
        item.classList.add('fade-in');
        observer.observe(item);
    });
});
