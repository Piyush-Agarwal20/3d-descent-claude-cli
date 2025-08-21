/**
 * 3D Infinite Scroll Well - Professional JavaScript Implementation
 * Features: Three.js 3D scene, GSAP animations, ScrollTrigger integration
 * Author: Professional Developer
 */

class WellDescentExperience {
    constructor() {
        // Core properties
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.clock = new THREE.Clock();
        
        // Geometry and materials
        this.wellGeometry = null;
        this.wellMaterial = null;
        this.wellMesh = null;
        this.particleSystem = null;
        
        // Animation state
        this.isDescending = false;
        this.currentDepth = 0;
        this.scrollProgress = 0;
        this.targetDepth = 0;
        
        // UI elements
        this.elements = {
            loading: document.getElementById('loading'),
            progressBar: document.getElementById('progressBar'),
            container: document.getElementById('container'),
            canvas: document.getElementById('three-canvas'),
            distanceValue: document.getElementById('distanceValue'),
            depthLevel: document.getElementById('depthLevel'),
            scrollProgress: document.getElementById('scrollProgress'),
            startStopBtn: document.getElementById('startStopBtn'),
            resetBtn: document.getElementById('resetBtn'),
            scrollIndicator: document.getElementById('scrollIndicator'),
            depthMarkers: document.querySelectorAll('.depth-marker')
        };
        
        // Configuration
        this.config = {
            camera: {
                fov: 75,
                near: 0.1,
                far: 10000,
                initialPosition: { x: 0, y: 0, z: 5 }
            },
            well: {
                radius: 2,
                depth: 1000,
                segments: 32,
                rings: 200
            },
            animation: {
                descentSpeed: 0.05,
                rotationSpeed: 0.01,
                maxDepth: 10000
            },
            particles: {
                count: 1000,
                size: 0.02,
                speed: 0.1
            }
        };
        
        // Performance monitoring
        this.performance = {
            frameCount: 0,
            lastTime: 0,
            fps: 0
        };
        
        this.init();
    }
    
    /**
     * Initialize the entire experience
     */
    async init() {
        try {
            await this.showLoadingScreen();
            await this.initThreeJS();
            await this.createWellGeometry();
            await this.createParticleSystem();
            await this.initLighting();
            await this.initGSAP();
            await this.bindEvents();
            await this.startRenderLoop();
            await this.hideLoadingScreen();
            
            console.log('🚀 3D Well Descent Experience initialized successfully');
        } catch (error) {
            console.error('❌ Failed to initialize experience:', error);
            this.handleError(error);
        }
    }
    
    /**
     * Show loading screen with progress animation
     */
    async showLoadingScreen() {
        return new Promise(resolve => {
            let progress = 0;
            const progressInterval = setInterval(() => {
                progress += Math.random() * 15;
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(progressInterval);
                    setTimeout(resolve, 500);
                }
                if (this.elements.progressBar) {
                    this.elements.progressBar.style.transform = `translateX(${progress - 100}%)`;
                }
            }, 100);
        });
    }
    
    /**
     * Hide loading screen
     */
    async hideLoadingScreen() {
        return new Promise(resolve => {
            if (this.elements.loading) {
                this.elements.loading.classList.add('hidden');
                setTimeout(resolve, 500);
            } else {
                resolve();
            }
        });
    }
    
    /**
     * Initialize Three.js scene, camera, and renderer
     */
    async initThreeJS() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xffffff);
        this.scene.fog = new THREE.Fog(0x000000, 50, 500);
        
        // Create camera
        const { fov, near, far, initialPosition } = this.config.camera;
        this.camera = new THREE.PerspectiveCamera(
            fov, 
            window.innerWidth / window.innerHeight, 
            near, 
            far
        );
        this.camera.position.set(
            initialPosition.x, 
            initialPosition.y, 
            initialPosition.z
        );
        
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.elements.canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1;
        
        console.log('✅ Three.js initialized');
    }
    
    /**
     * Create the main well geometry (large circle at the top)
     */
    async createWellGeometry() {
        const { radius, depth, segments, rings } = this.config.well;
        
        // Create well opening (large circle)
        const wellOpeningGeometry = new THREE.CircleGeometry(radius, segments);
        const wellOpeningMaterial = new THREE.MeshPhongMaterial({
            color: 0x8b5cf6,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        const wellOpening = new THREE.Mesh(wellOpeningGeometry, wellOpeningMaterial);
        wellOpening.rotation.x = -Math.PI / 2;
        wellOpening.position.y = 0;
        this.scene.add(wellOpening);
        
        // Create well walls (cylinder)
        const wellWallGeometry = new THREE.CylinderGeometry(
            radius, 
            radius * 0.5, 
            depth, 
            segments, 
            rings, 
            true
        );
        const wellWallMaterial = new THREE.MeshPhongMaterial({
            color: 0x4a5568,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide,
            wireframe: false
        });
        
        this.wellMesh = new THREE.Mesh(wellWallGeometry, wellWallMaterial);
        this.wellMesh.position.y = -depth / 2;
        this.scene.add(this.wellMesh);
        
        // Add some detail rings
        for (let i = 0; i < 10; i++) {
            const ringGeometry = new THREE.TorusGeometry(
                radius - 0.1, 
                0.05, 
                8, 
                segments
            );
            const ringMaterial = new THREE.MeshPhongMaterial({
                color: 0x2d3748,
                transparent: true,
                opacity: 0.6
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.position.y = -i * (depth / 10);
            ring.rotation.x = Math.PI / 2;
            this.scene.add(ring);
        }
        
        console.log('✅ Well geometry created');
    }
    
    /**
     * Create particle system for atmospheric effects
     */
    async createParticleSystem() {
        const { count, size } = this.config.particles;
        
        const particlesGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const scales = new Float32Array(count);
        
        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            
            // Random positions in cylinder
            const radius = Math.random() * this.config.well.radius * 0.9;
            const angle = Math.random() * Math.PI * 2;
            positions[i3] = Math.cos(angle) * radius;
            positions[i3 + 1] = Math.random() * -this.config.well.depth;
            positions[i3 + 2] = Math.sin(angle) * radius;
            
            // Random colors (dusty, earthy tones)
            colors[i3] = 0.8 + Math.random() * 0.2;
            colors[i3 + 1] = 0.7 + Math.random() * 0.3;
            colors[i3 + 2] = 0.5 + Math.random() * 0.2;
            
            // Random scales
            scales[i] = Math.random() * 0.5 + 0.5;
        }
        
        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        particlesGeometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));
        
        const particlesMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                size: { value: size }
            },
            vertexShader: `
                attribute float scale;
                uniform float time;
                uniform float size;
                varying vec3 vColor;
                
                void main() {
                    vColor = color;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    gl_PointSize = size * scale * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                
                void main() {
                    float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
                    if (distanceToCenter > 0.5) discard;
                    
                    float alpha = 1.0 - (distanceToCenter * 2.0);
                    gl_FragColor = vec4(vColor, alpha * 0.6);
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending
        });
        
        this.particleSystem = new THREE.Points(particlesGeometry, particlesMaterial);
        this.scene.add(this.particleSystem);
        
        console.log('✅ Particle system created');
    }
    
    /**
     * Initialize lighting setup
     */
    async initLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientLight);
        
        // Directional light (sunlight from above)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(0, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.1;
        directionalLight.shadow.camera.far = 50;
        this.scene.add(directionalLight);
        
        // Point lights for depth illumination
        const colors = [0xff6b6b, 0x4ecdc4, 0x45b7d1, 0x96ceb4];
        for (let i = 0; i < 4; i++) {
            const pointLight = new THREE.PointLight(colors[i], 0.5, 100);
            pointLight.position.set(
                Math.cos(i * Math.PI / 2) * 3,
                -i * 50,
                Math.sin(i * Math.PI / 2) * 3
            );
            this.scene.add(pointLight);
        }
        
        console.log('✅ Lighting initialized');
    }
    
    /**
     * Initialize GSAP and ScrollTrigger
     */
    async initGSAP() {
        gsap.registerPlugin(ScrollTrigger);
        
        // Main scroll trigger for descent animation
        ScrollTrigger.create({
            trigger: '.scroll-content',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
            onUpdate: (self) => {
                this.scrollProgress = self.progress;
                this.updateDescentAnimation(self.progress);
                this.updateUI();
            }
        });
        
        // Background color transition
        ScrollTrigger.create({
            trigger: '.scroll-content',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            onUpdate: (self) => {
                const progress = self.progress;
                const startColor = new THREE.Color(0xffffff);
                const endColor = new THREE.Color(0x000000);
                const currentColor = startColor.lerp(endColor, progress);
                
                this.scene.background = currentColor;
                document.body.style.background = `rgb(${Math.floor(currentColor.r * 255)}, ${Math.floor(currentColor.g * 255)}, ${Math.floor(currentColor.b * 255)})`;
                
                if (progress > 0.1) {
                    document.body.classList.add('dark-theme');
                } else {
                    document.body.classList.remove('dark-theme');
                }
            }
        });
        
        // Hide scroll indicator after scrolling starts
        ScrollTrigger.create({
            trigger: '.scroll-content',
            start: 'top 95%',
            end: 'top 90%',
            onEnter: () => {
                if (this.elements.scrollIndicator) {
                    this.elements.scrollIndicator.classList.add('hidden');
                }
            },
            onLeaveBack: () => {
                if (this.elements.scrollIndicator) {
                    this.elements.scrollIndicator.classList.remove('hidden');
                }
            }
        });
        
        console.log('✅ GSAP and ScrollTrigger initialized');
    }
    
    /**
     * Update descent animation based on scroll progress
     */
    updateDescentAnimation(progress) {
        this.targetDepth = progress * this.config.animation.maxDepth;
        
        // Smooth camera movement
        const targetY = -this.targetDepth * 0.1;
        this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetY, 0.05);
        
        // Rotate camera slightly for more dynamic feel
        this.camera.rotation.z = Math.sin(this.targetDepth * 0.001) * 0.02;
        
        // Update fog for depth perception
        this.scene.fog.near = 10 + progress * 40;
        this.scene.fog.far = 100 + progress * 400;
        
        // Animate particles
        if (this.particleSystem) {
            this.particleSystem.rotation.y += 0.001;
            this.particleSystem.material.uniforms.time.value = this.clock.getElapsedTime();
        }
        
        // Update depth markers visibility
        this.updateDepthMarkers();
    }
    
    /**
     * Update depth markers based on current depth
     */
    updateDepthMarkers() {
        this.elements.depthMarkers.forEach((marker, index) => {
            const depth = parseInt(marker.dataset.depth);
            const isVisible = this.targetDepth >= depth - 50 && this.targetDepth <= depth + 100;
            const isActive = Math.abs(this.targetDepth - depth) < 25;
            
            if (isVisible) {
                marker.classList.add('visible');
            } else {
                marker.classList.remove('visible');
            }
            
            if (isActive) {
                marker.classList.add('active');
            } else {
                marker.classList.remove('active');
            }
        });
    }
    
    /**
     * Update UI elements
     */
    updateUI() {
        if (this.elements.distanceValue) {
            this.elements.distanceValue.textContent = `${Math.floor(this.targetDepth)} meters`;
        }
        
        if (this.elements.scrollProgress) {
            this.elements.scrollProgress.textContent = `${Math.floor(this.scrollProgress * 100)}%`;
        }
        
        if (this.elements.depthLevel) {
            let level = 'Surface';
            if (this.targetDepth > 0) level = 'Shallow';
            if (this.targetDepth > 100) level = 'Deep';
            if (this.targetDepth > 500) level = 'Very Deep';
            if (this.targetDepth > 1000) level = 'Abyss';
            if (this.targetDepth > 5000) level = 'Extreme Depth';
            
            this.elements.depthLevel.textContent = level;
        }
    }
    
    /**
     * Bind event listeners
     */
    async bindEvents() {
        // Window resize
        window.addEventListener('resize', this.handleResize.bind(this));
        
        // Start/Stop button
        if (this.elements.startStopBtn) {
            this.elements.startStopBtn.addEventListener('click', this.toggleDescent.bind(this));
        }
        
        // Reset button
        if (this.elements.resetBtn) {
            this.elements.resetBtn.addEventListener('click', this.resetExperience.bind(this));
        }
        
        // Keyboard controls
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        
        console.log('✅ Events bound');
    }
    
    /**
     * Handle window resize
     */
    handleResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }
    
    /**
     * Toggle descent animation
     */
    toggleDescent() {
        this.isDescending = !this.isDescending;
        
        if (this.elements.startStopBtn) {
            const icon = this.elements.startStopBtn.querySelector('.btn-icon');
            const text = this.elements.startStopBtn.querySelector('.btn-text');
            
            if (this.isDescending) {
                icon.textContent = '⏸';
                text.textContent = 'Stop Descent';
                this.elements.startStopBtn.dataset.action = 'stop';
            } else {
                icon.textContent = '▶';
                text.textContent = 'Start Descent';
                this.elements.startStopBtn.dataset.action = 'start';
            }
        }
        
        if (this.isDescending) {
            this.startAutoDescent();
        }
    }
    
    /**
     * Start automatic descent
     */
    startAutoDescent() {
        if (this.isDescending) {
            window.scrollBy({
                top: 10,
                behavior: 'smooth'
            });
            requestAnimationFrame(() => this.startAutoDescent());
        }
    }
    
    /**
     * Reset experience to initial state
     */
    resetExperience() {
        this.isDescending = false;
        this.scrollProgress = 0;
        this.targetDepth = 0;
        
        // Reset scroll position
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        
        // Reset camera
        this.camera.position.y = this.config.camera.initialPosition.y;
        this.camera.rotation.z = 0;
        
        // Reset background
        this.scene.background = new THREE.Color(0xffffff);
        document.body.style.background = '';
        document.body.classList.remove('dark-theme');
        
        // Reset UI
        this.updateUI();
        
        // Reset button state
        if (this.elements.startStopBtn) {
            const icon = this.elements.startStopBtn.querySelector('.btn-icon');
            const text = this.elements.startStopBtn.querySelector('.btn-text');
            icon.textContent = '▶';
            text.textContent = 'Start Descent';
            this.elements.startStopBtn.dataset.action = 'start';
        }
        
        // Show scroll indicator
        if (this.elements.scrollIndicator) {
            this.elements.scrollIndicator.classList.remove('hidden');
        }
        
        console.log('🔄 Experience reset');
    }
    
    /**
     * Handle keyboard controls
     */
    handleKeyDown(event) {
        switch (event.code) {
            case 'Space':
                event.preventDefault();
                this.toggleDescent();
                break;
            case 'KeyR':
                event.preventDefault();
                this.resetExperience();
                break;
            case 'ArrowUp':
                event.preventDefault();
                window.scrollBy({ top: -50, behavior: 'smooth' });
                break;
            case 'ArrowDown':
                event.preventDefault();
                window.scrollBy({ top: 50, behavior: 'smooth' });
                break;
        }
    }
    
    /**
     * Start the render loop
     */
    async startRenderLoop() {
        const animate = () => {
            requestAnimationFrame(animate);
            
            // Update performance monitoring
            this.updatePerformance();
            
            // Render the scene
            this.renderer.render(this.scene, this.camera);
        };
        
        animate();
        console.log('✅ Render loop started');
    }
    
    /**
     * Update performance monitoring
     */
    updatePerformance() {
        this.performance.frameCount++;
        const currentTime = performance.now();
        
        if (currentTime - this.performance.lastTime >= 1000) {
            this.performance.fps = this.performance.frameCount;
            this.performance.frameCount = 0;
            this.performance.lastTime = currentTime;
            
            // Log performance periodically
            if (this.performance.fps < 30) {
                console.warn(`⚠️  Low FPS detected: ${this.performance.fps}`);
            }
        }
    }
    
    /**
     * Handle errors gracefully
     */
    handleError(error) {
        console.error('💥 Experience Error:', error);
        
        // Hide loading screen if still visible
        if (this.elements.loading && !this.elements.loading.classList.contains('hidden')) {
            this.elements.loading.innerHTML = `
                <div style="text-align: center; color: #ef4444; font-family: var(--font-family);">
                    <h2>⚠️ Error Loading Experience</h2>
                    <p>Please refresh the page to try again.</p>
                    <p style="font-size: 0.875rem; margin-top: 1rem; opacity: 0.7;">
                        Error: ${error.message}
                    </p>
                </div>
            `;
        }
    }
    
    /**
     * Cleanup resources when needed
     */
    destroy() {
        // Remove event listeners
        window.removeEventListener('resize', this.handleResize);
        document.removeEventListener('keydown', this.handleKeyDown);
        
        // Dispose of Three.js resources
        if (this.renderer) {
            this.renderer.dispose();
        }
        
        if (this.scene) {
            this.scene.traverse((child) => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) {
                    if (Array.isArray(child.material)) {
                        child.material.forEach(material => material.dispose());
                    } else {
                        child.material.dispose();
                    }
                }
            });
        }
        
        // Kill GSAP animations
        ScrollTrigger.killAll();
        
        console.log('🧹 Experience cleanup completed');
    }
}

// Initialize the experience when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Check for WebGL support
    if (!window.WebGLRenderingContext) {
        console.error('❌ WebGL not supported');
        document.body.innerHTML = `
            <div style="display: flex; justify-content: center; align-items: center; height: 100vh; font-family: var(--font-family); text-align: center; color: #ef4444;">
                <div>
                    <h1>⚠️ WebGL Required</h1>
                    <p>This experience requires WebGL support.<br>Please use a modern browser.</p>
                </div>
            </div>
        `;
        return;
    }
    
    // Initialize the experience
    window.wellExperience = new WellDescentExperience();
    
    // Add cleanup on page unload
    window.addEventListener('beforeunload', () => {
        if (window.wellExperience) {
            window.wellExperience.destroy();
        }
    });
});

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WellDescentExperience;
}