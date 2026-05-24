document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // Starfield Canvas Background
    // ----------------------------------------------------
    const canvas = document.getElementById('starfield');
    const ctx = canvas.getContext('2d');

    let stars = [];
    let mouse = { x: null, y: null, active: false };
    const starCount = 120;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initStars();
    }

    class Star {
        constructor() {
            this.reset();
            // Stagger initial positions across the screen
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 1.8 + 0.5;
            this.baseOpacity = Math.random() * 0.6 + 0.2;
            this.opacity = this.baseOpacity;
            this.speedX = (Math.random() - 0.5) * 0.15;
            this.speedY = (Math.random() - 0.5) * 0.15;
            this.phase = Math.random() * Math.PI * 2;
            this.phaseSpeed = Math.random() * 0.02 + 0.005;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Twinkle effect
            this.phase += this.phaseSpeed;
            this.opacity = this.baseOpacity + Math.sin(this.phase) * 0.15;
            if (this.opacity < 0.1) this.opacity = 0.1;
            if (this.opacity > 1) this.opacity = 1;

            // Interactive mouse repulsion
            if (mouse.active && mouse.x !== null) {
                const dx = this.x - mouse.x;
                const dy = this.y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const repelDistance = 140;

                if (dist < repelDistance) {
                    const force = (repelDistance - dist) / repelDistance;
                    const angle = Math.atan2(dy, dx);
                    // Smoothly push away
                    this.x += Math.cos(angle) * force * 1.5;
                    this.y += Math.sin(angle) * force * 1.5;
                }
            }

            // Screen boundary check
            if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                this.reset();
                if (Math.random() > 0.5) {
                    this.x = this.speedX > 0 ? 0 : canvas.width;
                } else {
                    this.y = this.speedY > 0 ? 0 : canvas.height;
                }
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 215, 0, ${this.opacity})`;
            ctx.shadowBlur = this.size * 2;
            ctx.shadowColor = 'rgba(255, 215, 0, 0.4)';
            ctx.fill();
            ctx.shadowBlur = 0; // Reset shadow for performance
        }
    }

    function initStars() {
        stars = [];
        for (let i = 0; i < starCount; i++) {
            stars.push(new Star());
        }
    }

    function animateStars() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        stars.forEach(star => {
            star.update();
            star.draw();
        });
        requestAnimationFrame(animateStars);
    }

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
    });
    window.addEventListener('mouseleave', () => {
        mouse.active = false;
    });

    resizeCanvas();
    animateStars();

    // ----------------------------------------------------
    // Dynamic Connection Lines (SVG)
    // ----------------------------------------------------
    const svg = document.getElementById('connector-svg');
    const centerHub = document.getElementById('center-hub');
    const DESKTOP_MIN_WIDTH = 1200;

    // Mapping card nodes to their paths for structured highlights
    const connectionsList = [
        // Left side connections
        { from: 'center', to: 'node-sound-effects', side: 'left', outer: 'node-photography' },
        { from: 'center', to: 'node-color-grading', side: 'left', outer: 'node-videography' },
        { from: 'center', to: 'node-short-editing', side: 'left', outer: 'node-long-editing' },
        
        // Right side connections
        { from: 'center', to: 'node-premiere', side: 'right', outer: 'node-ai-tools' },
        { from: 'center', to: 'node-after-effects', side: 'right', outer: 'node-video-design' },
        { from: 'center', to: 'node-growth-hacks', side: 'right', outer: 'node-breakdown' }
    ];

    function getRelativeCoordinates(element, type) {
        const svgRect = svg.getBoundingClientRect();
        const elemRect = element.getBoundingClientRect();
        
        // Compute relative positions inside the SVG canvas container
        const rx = elemRect.left - svgRect.left;
        const ry = elemRect.top - svgRect.top;

        if (type === 'left') {
            return { x: rx, y: ry + elemRect.height / 2 };
        } else if (type === 'right') {
            return { x: rx + elemRect.width, y: ry + elemRect.height / 2 };
        } else { // Center anchor
            return { x: rx + elemRect.width / 2, y: ry + elemRect.height / 2 };
        }
    }

    function drawConnectionLines() {
        // Clear all previous drawn paths
        svg.innerHTML = '';

        // Only draw connector lines in full-desktop layout
        if (window.innerWidth < DESKTOP_MIN_WIDTH) return;

        const hubRect = centerHub.getBoundingClientRect();
        const svgRect = svg.getBoundingClientRect();
        
        // Center hub relative coordinates
        const hubCenter = getRelativeCoordinates(centerHub, 'center');
        const hubLeft = { x: hubCenter.x - hubRect.width / 2, y: hubCenter.y };
        const hubRight = { x: hubCenter.x + hubRect.width / 2, y: hubCenter.y };

        // Shared offset lines
        const trunkOffset = 45; // How far the line goes horizontally before splitting curves
        const leftTrunkX = hubLeft.x - trunkOffset;
        const rightTrunkX = hubRight.x + trunkOffset;

        connectionsList.forEach(conn => {
            const innerCard = document.getElementById(conn.to);
            const outerCard = document.getElementById(conn.outer);
            if (!innerCard || !outerCard) return;

            const innerAnchorType = conn.side === 'left' ? 'right' : 'left';
            const outerAnchorType = conn.side === 'left' ? 'left' : 'right';

            const pInner = getRelativeCoordinates(innerCard, innerAnchorType);
            const pOuter = getRelativeCoordinates(outerCard, outerAnchorType);
            const pInnerOpposite = getRelativeCoordinates(innerCard, outerAnchorType);

            // Determine routing coordinates
            const startX = conn.side === 'left' ? hubLeft.x : hubRight.x;
            const startY = hubLeft.y;
            const trunkX = conn.side === 'left' ? leftTrunkX : rightTrunkX;
            
            // 1. Path from Center Hub to Inner Card
            // Draw S-curves that exit trunkX and enter the cards horizontally
            const controlPointX1 = trunkX - (conn.side === 'left' ? 30 : -30);
            const controlPointX2 = pInner.x + (conn.side === 'left' ? 30 : -30);
            
            const innerPathD = `
                M ${startX} ${startY}
                L ${trunkX} ${startY}
                C ${controlPointX1} ${startY}, ${controlPointX2} ${pInner.y}, ${pInner.x} ${pInner.y}
            `.replace(/\s+/g, ' ').trim();

            // Create background glow path
            createSVGPath(innerPathD, `${conn.to} center-link`, conn.to);
            // Create flow path
            createSVGPath(innerPathD, `${conn.to} flow-path center-flow-link`, conn.to, true);

            // 2. Path from Inner Card to Outer Card (straight horizontal link)
            const outerPathD = `
                M ${pInnerOpposite.x} ${pInnerOpposite.y}
                L ${pOuter.x} ${pOuter.y}
            `.replace(/\s+/g, ' ').trim();

            // Create background path tagged with both card IDs
            createSVGPath(outerPathD, `${conn.outer} ${conn.to} outer-link`, `${conn.to},${conn.outer}`);
            // Create flow path
            createSVGPath(outerPathD, `${conn.outer} ${conn.to} flow-path outer-flow-link`, `${conn.to},${conn.outer}`, true);
        });
    }

    function createSVGPath(d, className, cardIds, isFlow = false) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        path.setAttribute('class', isFlow ? className : `connection-path ${className}`);
        path.setAttribute('data-target-cards', cardIds);
        svg.appendChild(path);
    }

    // ----------------------------------------------------
    // Auto-Scaling Grid Layout
    // ----------------------------------------------------
    const grid = document.getElementById('nodes-grid');
    const wrapper = document.querySelector('.grid-wrapper');
    const baseWidth = 1260; // Base width matching style.css
    const baseHeight = 380; // Base height matching style.css

    function adjustScale() {
        if (window.innerWidth >= DESKTOP_MIN_WIDTH) {
            const header = document.querySelector('.main-header');
            const headerHeight = header ? header.offsetHeight : 0;
            
            // Allow breathing room of 60px padding
            const availableWidth = window.innerWidth - 60;
            const availableHeight = window.innerHeight - headerHeight - 60;

            const scaleX = availableWidth / baseWidth;
            const scaleY = availableHeight / baseHeight;
            const scale = Math.min(scaleX, scaleY, 1); // Fit within bounds, no upscaling

            grid.style.transform = `scale(${scale})`;
            grid.style.transformOrigin = 'center center';

            // Shrink the wrapper box to prevent empty spaces and center the layout
            wrapper.style.width = `${baseWidth * scale}px`;
            wrapper.style.height = `${baseHeight * scale}px`;
        } else {
            // Reset for tablets and mobile devices
            grid.style.transform = '';
            grid.style.transformOrigin = '';
            wrapper.style.width = '';
            wrapper.style.height = '';
        }
    }

    function handleResize() {
        adjustScale();
        drawConnectionLines();
    }

    // Run layout line updates and scaling
    adjustScale();
    setTimeout(handleResize, 150); // Initial delay to ensure correct render widths
    window.addEventListener('resize', handleResize);

    // ----------------------------------------------------
    // Interactivity: Hover Highlights
    // ----------------------------------------------------
    const cards = document.querySelectorAll('.node-card');

    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            const cardId = card.id;
            
            // Find all paths that contain this card ID in their data-target-cards attribute
            const paths = svg.querySelectorAll(`path`);
            paths.forEach(path => {
                const targetCards = path.getAttribute('data-target-cards');
                if (targetCards && targetCards.split(',').includes(cardId)) {
                    path.classList.add('highlighted');
                }
            });
        });

        card.addEventListener('mouseleave', () => {
            const paths = svg.querySelectorAll(`path`);
            paths.forEach(path => {
                path.classList.remove('highlighted');
            });
        });
    });

    // ----------------------------------------------------
    // Interactivity: Course Detail Modal Window
    // ----------------------------------------------------
    const modalOverlay = document.getElementById('modal-overlay');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalTitle = document.getElementById('modal-title');
    const modalSubtitle = document.getElementById('modal-subtitle');
    const modalDesc = document.getElementById('modal-description');
    const modalTopicsList = document.getElementById('modal-topics-list');
    const modalIconContainer = document.getElementById('modal-icon-container');

    cards.forEach(card => {
        card.addEventListener('click', () => {
            // Get content attributes
            const title = card.getAttribute('data-title');
            const subtitle = card.getAttribute('data-subtitle');
            const desc = card.getAttribute('data-desc');
            const topicsRaw = card.getAttribute('data-topics');
            
            // Copy card details
            modalTitle.innerHTML = title;
            modalSubtitle.textContent = subtitle;
            modalDesc.textContent = desc;

            // Clone Icon element
            modalIconContainer.innerHTML = '';
            const cardIcon = card.querySelector('.icon-container svg');
            if (cardIcon) {
                const clonedIcon = cardIcon.cloneNode(true);
                modalIconContainer.appendChild(clonedIcon);
            }

            // Populate topics checklist
            modalTopicsList.innerHTML = '';
            if (topicsRaw) {
                const topics = topicsRaw.split(',');
                topics.forEach(topic => {
                    const li = document.createElement('li');
                    li.textContent = topic.trim();
                    modalTopicsList.appendChild(li);
                });
            }

            // Launch modal window
            modalOverlay.classList.add('active');
        });
    });

    // Modal dismiss controls
    function closeModal() {
        modalOverlay.classList.remove('active');
    }

    modalCloseBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    // ESC key closes modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
            closeModal();
        }
    });
});
