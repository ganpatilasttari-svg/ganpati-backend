import React, { useState, useEffect, useRef, createContext, useContext, useCallback, useMemo, Suspense, lazy, memo } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import './App.css';

const API_BASE = '/api';

const AuthContext = createContext(null);

const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('taru_token');
    const userData = localStorage.getItem('taru_user');
    if (storedToken && userData) {
      try {
        const payload = JSON.parse(atob(storedToken.split('.')[1]));
        if (payload.exp * 1000 > Date.now()) {
          setToken(storedToken);
          setUser(JSON.parse(userData));
        }
      } catch (e) {
        localStorage.removeItem('taru_token');
        localStorage.removeItem('taru_user');
        localStorage.removeItem('taru_refresh_token');
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback((newToken, refreshToken, userData) => {
    localStorage.setItem('taru_token', newToken);
    if (refreshToken) localStorage.setItem('taru_refresh_token', refreshToken);
    localStorage.setItem('taru_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    const storedToken = localStorage.getItem('taru_token');
    if (storedToken) {
      fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${storedToken}`, 'Content-Type': 'application/json' }
      }).catch(() => {});
    }
    localStorage.removeItem('taru_token');
    localStorage.removeItem('taru_user');
    localStorage.removeItem('taru_refresh_token');
    setToken(null);
    setUser(null);
    window.location.href = '/auth.html';
  }, []);

  const isLoggedIn = useMemo(() => !!token && !!user, [token, user]);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, isLoggedIn }}>
      {children}
    </AuthContext.Provider>
  );
}

function App() {
  const [loading, setLoading] = useState(true);
  const [splashComplete, setSplashComplete] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSplashComplete(true);
      setTimeout(() => setLoading(false), 800);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <LoadingScreen complete={splashComplete} />;

  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app">
          <ParticleBackground />
          <NebulaBackground />
          <GlassNavbar />
          <main className="main-content">
            <HeroSection />
            <MarqueeSection />
            <StatsSection />
            <AboutSection />
            <InstagramSection />
            <EventsSection />
            <TechWheelSection />
            <AchievementsSection />
            <RoadmapSection />
            <PlacementSection />
            <TestimonialsSection />
            <AlumniSection />
            <TeamSection />
            <FAQSection />
            <CTASection />
            <FooterSection />
          </main>
          <MobileBottomNav />
          <BackToTop />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

function LoadingScreen({ complete }) {
  const [progress, setProgress] = useState(0);
  const [text, setText] = useState('Initializing...');

  useEffect(() => {
    const stages = [
      { end: 20, text: 'Loading Assets...', duration: 400 },
      { end: 45, text: 'Preparing UI...', duration: 400 },
      { end: 70, text: 'Loading Content...', duration: 400 },
      { end: 90, text: 'Almost Ready...', duration: 400 },
      { end: 100, text: 'Welcome!', duration: 300 }
    ];

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < stages.length) {
        setProgress(stages[currentIndex].end);
        setText(stages[currentIndex].text);
        currentIndex++;
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`loading-screen ${complete ? 'exit' : ''}`}>
      <div className="loading-content">
        <div className="loading-logo">
          <span className="logo-icon-animated">🌿</span>
          <span className="logo-text-animated">TARU</span>
          <span className="logo-text-accent">GUARDIANS</span>
        </div>
        <div className="loading-bar-container">
          <div className="loading-bar" style={{width: `${progress}%`}}></div>
        </div>
        <div className="loading-text">{text}</div>
        <div className="loading-percentage">{progress}%</div>
      </div>
      <div className="loading-particles">
        {[...Array(20)].map((_, i) => (
          <div key={i} className="particle" style={{--delay: `${i * 0.1}s`, --x: `${Math.random() * 100}%`, --duration: `${2 + Math.random() * 3}s`}}></div>
        ))}
      </div>
    </div>
  );
}

function ParticleBackground() {
  const canvasRef = useRef(null);
  const animationRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particles = [];
    const particleCount = Math.min(100, Math.floor((width * height) / 15000));
    const colors = ['#00f0ff', '#ff00ff', '#ffff00', '#00ff88', '#ff6b6b', '#9b59b6'];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 3 + 1,
        speedX: (Math.random() - 0.5) * 0.8,
        speedY: (Math.random() - 0.5) * 0.8,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.6 + 0.2,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.02
      });
    }

    const mouse = { x: width / 2, y: height / 2 };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      
      particles.forEach((p, i) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.pulse += p.pulseSpeed;
        
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          p.x -= dx * 0.01;
          p.y -= dy * 0.01;
        }

        const currentAlpha = p.alpha * (0.5 + Math.sin(p.pulse) * 0.5);
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = currentAlpha;
        ctx.shadowBlur = 15;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = (1 - dist / 120) * 0.12;
            ctx.lineWidth = 0.5;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    window.addEventListener('mousemove', handleMouseMove);

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="particle-canvas" />;
}

function NebulaBackground() {
  return (
    <div className="nebula-bg">
      <div className="nebula nebula-1"></div>
      <div className="nebula nebula-2"></div>
      <div className="nebula nebula-3"></div>
      <div className="grid-overlay"></div>
    </div>
  );
}

function GlassNavbar() {
  const { user, logout, isLoggedIn } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  return (
    <>
      <nav className={`glass-navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-brand">
          <Link to="/" className="nav-logo-link">
            <div className="nav-logo-animated">
              <span className="logo-leaf">🌿</span>
              <span className="logo-text-glow">TARU</span>
            </div>
          </Link>
        </div>
        <div className="nav-actions">
          <button className={`nav-search-btn ${searchOpen ? 'active' : ''}`} onClick={() => setSearchOpen(!searchOpen)}>
            <i className="fas fa-search"></i>
          </button>
          {isLoggedIn ? (
            <div className="nav-user-area">
              <Link to="/dashboard.html" className="nav-dashboard-link">
                <div className="user-avatar-nav">
                  <span>{user?.name?.charAt(0) || 'U'}</span>
                </div>
              </Link>
              <button onClick={logout} className="nav-logout-btn">
                <i className="fas fa-sign-out-alt"></i>
              </button>
            </div>
          ) : (
            <Link to="/auth.html" className="nav-login-btn-glow">
              <span>Login</span>
              <i className="fas fa-arrow-right"></i>
            </Link>
          )}
          <button className={`hamburger-btn ${menuOpen ? 'active' : ''}`} onClick={() => setMenuOpen(!menuOpen)}>
            <span></span><span></span><span></span>
          </button>
        </div>
      </nav>

      {searchOpen && (
        <div className="search-overlay">
          <div className="search-container">
            <i className="fas fa-search search-icon"></i>
            <input 
              type="text" 
              placeholder="Search events, team, roadmaps..." 
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            <button className="search-close" onClick={() => setSearchOpen(false)}>
              <i className="fas fa-times"></i>
            </button>
          </div>
          {searchQuery && (
            <div className="search-results">
              <p className="search-hint">Press Enter to search for "{searchQuery}"</p>
            </div>
          )}
        </div>
      )}

      <div className={`mobile-nav-overlay ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(false)}>
        <div className="mobile-nav-panel" onClick={e => e.stopPropagation()}>
          <div className="nav-panel-header">
            <div className="nav-logo-animated">
              <span className="logo-leaf">🌿</span>
              <span className="logo-text-glow">MENU</span>
            </div>
            <button className="close-panel-btn" onClick={() => setMenuOpen(false)}>✕</button>
          </div>
          <div className="nav-panel-search">
            <input type="text" placeholder="Search..." className="panel-search-input" />
          </div>
          <div className="nav-panel-links">
            {[
              { id: 'home', icon: '🏠', label: 'Home' },
              { id: 'about', icon: 'ℹ️', label: 'About' },
              { id: 'events', icon: '🎪', label: 'Events' },
              { id: 'roadmap', icon: '🗺️', label: 'Roadmap' },
              { id: 'team', icon: '👥', label: 'Team' },
              { id: 'alumni', icon: '🎓', label: 'Alumni' },
            ].map((item, i) => (
              <a key={item.id} href={`#${item.id}`} className="nav-panel-link" style={{animationDelay: `${i * 0.08}s`}} onClick={() => setMenuOpen(false)}>
                <span className="link-icon">{item.icon}</span>
                <span className="link-text">{item.label}</span>
                <i className="fas fa-chevron-right link-arrow"></i>
              </a>
            ))}
          </div>
          <div className="nav-panel-social">
            <a href="https://instagram.com/_taruguardians_" target="_blank" rel="noopener noreferrer" className="social-icon-link">
              <i className="fab fa-instagram"></i>
            </a>
            <a href="https://linkedin.com/company/taruguardians" target="_blank" rel="noopener noreferrer" className="social-icon-link">
              <i className="fab fa-linkedin"></i>
            </a>
            <a href="https://github.com/taruguardians" target="_blank" rel="noopener noreferrer" className="social-icon-link">
              <i className="fab fa-github"></i>
            </a>
          </div>
          <div className="nav-panel-footer">
            {isLoggedIn ? (
              <>
                <Link to="/dashboard.html" className="panel-dashboard-btn">
                  <i className="fas fa-user-circle"></i>
                  My Dashboard
                </Link>
                <button onClick={logout} className="panel-logout-btn">
                  <i className="fas fa-sign-out-alt"></i>
                  Logout
                </button>
              </>
            ) : (
              <Link to="/auth.html" className="panel-auth-btn" onClick={() => setMenuOpen(false)}>
                <i className="fas fa-rocket"></i>
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function HeroSection() {
  const [loaded, setLoaded] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    { emoji: '💻', title: 'Learn Coding', subtitle: 'From basics to advanced' },
    { emoji: '🚀', title: 'Build Projects', subtitle: 'Real world experience' },
    { emoji: '🏆', title: 'Win Hackathons', subtitle: 'Compete & excel' },
    { emoji: '🌟', title: 'Grow Together', subtitle: 'Community learning' }
  ];

  useEffect(() => {
    setTimeout(() => setLoaded(true), 100);
    
    const handleMouseMove = (e) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 30,
        y: (e.clientY / window.innerHeight - 0.5) * 30
      });
    };
    
    window.addEventListener('mousemove', handleMouseMove);

    const slideInterval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % slides.length);
    }, 3000);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearInterval(slideInterval);
    };
  }, []);

  return (
    <section id="home" className={`hero-section ${loaded ? 'loaded' : ''}`}>
      <div className="hero-orb-container" style={{transform: `translate(${mousePos.x * 0.5}px, ${mousePos.y * 0.5}px)`}}>
        <div className="hero-orb orb-1"></div>
        <div className="hero-orb orb-2"></div>
        <div className="hero-orb orb-3"></div>
        <div className="hero-orb orb-4"></div>
        <div className="hero-orb orb-5"></div>
      </div>
      
      <div className="hero-content">
        <div className="hero-badge-entrance">
          <span className="badge-pulse"></span>
          <span className="badge-text">
            <i className="fas fa-bolt"></i>
            TECH CLUB HIT HALDIA
          </span>
        </div>
        
        <div className="hero-title-container">
          <h1 className="hero-title">
            <span className="title-main">TARU</span>
            <span className="title-gradient">GUARDIANS</span>
          </h1>
        </div>
        
        <div className="hero-slideshow">
          {slides.map((slide, i) => (
            <div key={i} className={`hero-slide ${i === currentSlide ? 'active' : ''}`}>
              <span className="slide-emoji">{slide.emoji}</span>
              <span className="slide-title">{slide.title}</span>
              <span className="slide-subtitle">{slide.subtitle}</span>
            </div>
          ))}
          <div className="slide-dots">
            {slides.map((_, i) => (
              <span key={i} className={`slide-dot ${i === currentSlide ? 'active' : ''}`}></span>
            ))}
          </div>
        </div>
        
        <p className="hero-tagline">Where Code Meets Creativity</p>
        <p className="hero-subtagline">Beyond the Code, Beyond the Ordinary</p>
        
        <div className="hero-mission">
          <div className="mission-bar">
            <span className="mission-label">
              <i className="fas fa-laptop-code"></i>
              Tech
            </span>
            <div className="mission-fill-wrap">
              <div className="mission-fill tech" data-width="95"></div>
            </div>
            <span className="mission-percent">95%</span>
          </div>
          <div className="mission-bar">
            <span className="mission-label">
              <i className="fas fa-palette"></i>
              Non-Tech
            </span>
            <div className="mission-fill-wrap">
              <div className="mission-fill nontech" data-width="5"></div>
            </div>
            <span className="mission-percent">5%</span>
          </div>
        </div>
        
        <div className="hero-cta-group">
          <a href="#events" className="cta-btn-primary">
            <span className="btn-icon">🚀</span>
            <span className="btn-text">Explore Events</span>
            <span className="btn-glow"></span>
          </a>
          <a href="#roadmap" className="cta-btn-secondary">
            <span className="btn-icon">🗺️</span>
            <span className="btn-text">View Roadmap</span>
          </a>
        </div>

        <div className="hero-scroll-indicator">
          <div className="scroll-line"></div>
          <span>Scroll to explore</span>
        </div>
      </div>
    </section>
  );
}

function MarqueeSection() {
  const items = [
    '⚡ 95% Tech Content', '🌿 Rooted in Nature', '💻 Learn Coding', '🏆 Win Hackathons',
    '🚀 Build Projects', '👥 Community', '🔥 Premium Quality', '⭐ Top Notch'
  ];

  return (
    <div className="marquee-section">
      <div className="marquee-track">
        {[...items, ...items].map((item, i) => (
          <span key={i} className="marquee-item">{item}</span>
        ))}
      </div>
    </div>
  );
}

function AboutSection() {
  return (
    <section id="about" className="section about-section">
      <div className="section-header-reveal">
        <span className="section-badge-glow">
          <i className="fas fa-info-circle"></i>
          About Us
        </span>
        <h2 className="section-title-animated">
          <span className="title-word">Who</span>
          <span className="title-word gradient">We Are</span>
        </h2>
      </div>

      <div className="about-content">
        <div className="about-text">
          <p className="about-para">
            <span className="highlight-text">TaruGuardians</span> is the official tech club of 
            <span className="highlight-text"> HIT Haldia</span>. We are a community of passionate 
            tech enthusiasts dedicated to <span className="highlight-text">learning, building, and innovating</span>.
          </p>
          <p className="about-para">
            Our mission is to bridge the gap between academics and industry by organizing workshops, 
            hackathons, and projects that prepare students for the real world.
          </p>
        </div>

        <div className="about-features">
          {[
            { icon: '🎯', title: 'Our Mission', desc: 'Empower students with tech skills' },
            { icon: '💡', title: 'Our Vision', desc: 'Create future tech leaders' },
            { icon: '🤝', title: 'Our Values', desc: 'Collaboration & Innovation' }
          ].map((feature, i) => (
            <div key={i} className="about-feature-card" style={{animationDelay: `${i * 0.15}s`}}>
              <span className="feature-icon">{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StatsSection() {
  const [visible, setVisible] = useState(false);
  const [counters, setCounters] = useState({});
  const sectionRef = useRef(null);

  const statsData = [
    { id: 'members', value: 500, label: 'Members', icon: '👥', color: '#00f0ff', suffix: '+' },
    { id: 'events', value: 50, label: 'Events', icon: '🎪', color: '#ff00ff', suffix: '+' },
    { id: 'projects', value: 20, label: 'Projects', icon: '💻', color: '#ffff00', suffix: '+' },
    { id: 'wins', value: 15, label: 'Hackathon Wins', icon: '🏆', color: '#00ff88', suffix: '' }
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !visible) {
          setVisible(true);
          statsData.forEach(stat => {
            let current = 0;
            const increment = stat.value / 50;
            const timer = setInterval(() => {
              current += increment;
              if (current >= stat.value) {
                current = stat.value;
                clearInterval(timer);
              }
              setCounters(prev => ({ ...prev, [stat.id]: Math.floor(current) }));
            }, 30);
          });
        }
      },
      { threshold: 0.3 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <section ref={sectionRef} className="stats-section">
      <div className={`stats-grid ${visible ? 'visible' : ''}`}>
        {statsData.map((stat, i) => (
          <div key={stat.id} className="stat-card" style={{animationDelay: `${i * 0.12}s`}}>
            <div className="stat-icon-wrap">
              <span className="stat-icon" style={{color: stat.color}}>{stat.icon}</span>
            </div>
            <div className="stat-value" style={{color: stat.color}}>
              {counters[stat.id] || 0}{stat.suffix}
            </div>
            <div className="stat-label">{stat.label}</div>
            <div className="stat-glow" style={{background: `linear-gradient(90deg, transparent, ${stat.color}, transparent)`}}></div>
            <div className="stat-border" style={{borderColor: stat.color}}></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function InstagramSection() {
  const posts = [
    { id: 1, type: 'reel', img: 'Event 1.png', title: 'Tech Workshop 2024', likes: '2.5K', views: '15K' },
    { id: 2, type: 'post', img: 'Event 2.png', title: 'Coding Bootcamp', likes: '1.8K', views: '10K' },
    { id: 3, type: 'reel', img: 'Event 3.png', title: 'Project Showcase', likes: '3.2K', views: '20K' },
    { id: 4, type: 'post', img: 'Event 4.png', title: 'Hackathon Winners', likes: '4.1K', views: '25K' },
    { id: 5, type: 'reel', img: 'Event 5.png', title: 'Team Building', likes: '1.5K', views: '8K' },
    { id: 6, type: 'post', img: 'Event 6.png', title: 'Tech Fest', likes: '5.3K', views: '30K' }
  ];

  return (
    <section id="instagram" className="section instagram-section">
      <div className="section-header-reveal">
        <span className="section-badge-glow">
          <i className="fab fa-instagram"></i>
          Our Instagram
        </span>
        <h2 className="section-title-animated">
          <span className="title-word">Latest</span>
          <span className="title-word gradient">Posts</span>
        </h2>
        <p className="section-subtitle">@_taruguardians_</p>
      </div>
      
      <div className="instagram-grid">
        {posts.map((post, i) => (
          <div key={post.id} className="instagram-card" style={{animationDelay: `${i * 0.08}s`}}>
            <div className="card-image-wrap">
              <img src={post.img} alt={post.title} loading="lazy" className="card-image" />
              <div className="card-overlay">
                <div className="overlay-stats">
                  <span className="stat-item">
                    <i className="fas fa-heart"></i>
                    {post.likes}
                  </span>
                  <span className="stat-item">
                    <i className="fas fa-eye"></i>
                    {post.views}
                  </span>
                </div>
                <span className="post-type-badge">{post.type === 'reel' ? '▶ REEL' : '📸 POST'}</span>
              </div>
            </div>
            <div className="card-info">
              <h3>{post.title}</h3>
            </div>
          </div>
        ))}
      </div>
      
      <a href="https://instagram.com/_taruguardians_" target="_blank" rel="noopener noreferrer" className="instagram-follow-btn">
        <i className="fab fa-instagram"></i>
        <span>Follow @_taruguardians_</span>
        <i className="fas fa-arrow-right"></i>
      </a>
    </section>
  );
}

function EventsSection() {
  const [activeTab, setActiveTab] = useState('upcoming');
  
  const eventsData = {
    upcoming: [
      { id: 1, title: 'AI & ML Workshop', date: '2024-12-20', img: 'Event 1.png', desc: 'Learn Artificial Intelligence from basics', color: '#00f0ff' },
      { id: 2, title: 'Hackathon 2024', date: '2024-12-25', img: 'Event 2.png', desc: '24 hour coding challenge', color: '#ff00ff' }
    ],
    ongoing: [
      { id: 3, title: 'Code Sprint', date: '2024-12-15', img: 'Event 3.png', desc: '48 hour coding marathon', color: '#00ff88' }
    ],
    completed: [
      { id: 4, title: 'Tech Fest 2024', date: '2024-11-25', img: 'Event 4.png', desc: 'Annual technology festival', color: '#888' },
      { id: 5, title: 'Web Dev Bootcamp', date: '2024-11-20', img: 'Event 5.png', desc: 'Intensive web training', color: '#888' }
    ]
  };

  return (
    <section id="events" className="section events-section">
      <div className="section-header-reveal">
        <span className="section-badge-glow">
          <i className="fas fa-calendar-star"></i>
          Events
        </span>
        <h2 className="section-title-animated">
          <span className="title-word">Upcoming</span>
          <span className="title-word gradient">Events</span>
        </h2>
        <p className="section-subtitle">Don't miss out on exciting events</p>
      </div>

      <div className="events-tabs">
        {['upcoming', 'ongoing', 'completed'].map(tab => (
          <button 
            key={tab} 
            className={`event-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
            style={{'--tab-color': tab === 'upcoming' ? '#00f0ff' : tab === 'ongoing' ? '#00ff88' : '#888'}}
          >
            {tab === 'upcoming' && <i className="fas fa-clock"></i>}
            {tab === 'ongoing' && <i className="fas fa-play-circle"></i>}
            {tab === 'completed' && <i className="fas fa-check-circle"></i>}
            <span>{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
          </button>
        ))}
      </div>

      <div className="events-cards">
        {eventsData[activeTab].map((event, i) => (
          <div key={event.id} className="event-card" style={{animationDelay: `${i * 0.1}s`, '--event-color': event.color}}>
            <div className="event-image-wrap">
              <img src={event.img} alt={event.title} loading="lazy" className="event-image" />
              <div className="event-date-badge">
                <span className="date-day">{new Date(event.date).getDate()}</span>
                <span className="date-month">{new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}</span>
              </div>
              <div className="event-status-badge" data-status={activeTab}>
                {activeTab === 'upcoming' && '🔮 Upcoming'}
                {activeTab === 'ongoing' && '⚡ LIVE NOW'}
                {activeTab === 'completed' && '✅ Completed'}
              </div>
            </div>
            <div className="event-content">
              <h3 className="event-title">{event.title}</h3>
              <p className="event-desc">{event.desc}</p>
              <div className="event-meta">
                <span className="event-time">
                  <i className="fas fa-calendar"></i>
                  {new Date(event.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              {activeTab !== 'completed' && (
                <button className="event-register-btn">
                  <i className="fas fa-ticket-alt"></i>
                  Register Now
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function TechWheelSection() {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedWing, setSelectedWing] = useState(null);

  const wings = [
    { name: 'Web Dev', icon: '🌐', color: '#00f0ff', desc: 'Full Stack Development', members: '25+' },
    { name: 'App Dev', icon: '📱', color: '#ff00ff', desc: 'Mobile Applications', members: '20+' },
    { name: 'Graphics', icon: '🎨', color: '#ffff00', desc: 'Visual Design', members: '15+' },
    { name: 'Video', icon: '🎬', color: '#ff6b6b', desc: 'Video Editing', members: '10+' },
    { name: 'Content', icon: '✍️', color: '#00ff88', desc: 'Content Writing', members: '12+' },
    { name: 'PR', icon: '📢', color: '#ff9500', desc: 'Public Relations', members: '8+' },
    { name: 'Photo', icon: '📷', color: '#9b59b6', desc: 'Photography', members: '10+' },
    { name: 'CP', icon: '🏆', color: '#e74c3c', desc: 'Competitive Programming', members: '30+' }
  ];

  const spinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    const spinAngle = 1800 + Math.random() * 720;
    const newRotation = rotation + spinAngle;
    setRotation(newRotation);
    
    setTimeout(() => {
      setIsSpinning(false);
      const normalizedAngle = newRotation % 360;
      const segmentAngle = 45;
      const selectedIndex = Math.floor((360 - normalizedAngle) / segmentAngle) % 8;
      setSelectedWing(wings[selectedIndex]);
    }, 4000);
  };

  return (
    <section id="tech-wheel" className="section tech-wheel-section">
      <div className="section-header-reveal">
        <span className="section-badge-glow">
          <i className="fas fa-circle-notch"></i>
          TARU WINGS
        </span>
        <h2 className="section-title-animated">
          <span className="title-word">Tech</span>
          <span className="title-word gradient">Wheels</span>
        </h2>
        <p className="section-subtitle">Explore our technical domains - Spin the wheel!</p>
      </div>

      <div className="wheel-wrapper">
        <div className="wheel-glow"></div>
        <div className="wheel-container">
          <div 
            className={`tech-wheel ${isSpinning ? 'spinning' : ''}`} 
            style={{transform: `rotate(${rotation}deg)`}}
          >
            {wings.map((wing, i) => (
              <div 
                key={wing.name} 
                className="wheel-segment"
                style={{
                  '--rotation': `${i * 45}deg`,
                  '--color': wing.color
                }}
              >
                <span className="segment-icon">{wing.icon}</span>
                <span className="segment-name">{wing.name}</span>
              </div>
            ))}
          </div>
          <div className="wheel-center">
            <span className="center-text">TARU</span>
          </div>
          <div className="wheel-pointer"></div>
        </div>
        <button className="wheel-spin-btn" onClick={spinWheel} disabled={isSpinning}>
          <i className={`fas ${isSpinning ? 'fa-spinner fa-spin' : 'fa-sync-alt'}`}></i>
          {isSpinning ? 'Spinning...' : 'SPIN'}
        </button>
      </div>

      {selectedWing && (
        <div className="wing-selected" style={{'--wing-color': selectedWing.color}}>
          <span className="wing-selected-icon">{selectedWing.icon}</span>
          <h3>{selectedWing.name}</h3>
          <p>{selectedWing.desc}</p>
          <span className="wing-members">{selectedWing.members} Members</span>
        </div>
      )}

      <div className="wings-grid">
        {wings.map((wing, i) => (
          <div key={wing.name} className="wing-card" style={{'--wing-color': wing.color, animationDelay: `${i * 0.08}s`}}>
            <div className="wing-icon-wrap">
              <span className="wing-icon">{wing.icon}</span>
            </div>
            <div className="wing-info">
              <h3>{wing.name}</h3>
              <p>{wing.desc}</p>
              <span className="wing-members-count">{wing.members} Members</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function AchievementsSection() {
  const achievements = [
    { id: 1, title: 'Best Tech Club 2024', org: 'HIT Haldia', year: '2024', icon: '🏆', color: '#ffd700' },
    { id: 2, title: 'Hackathon Winners', org: 'TechFest National', year: '2024', icon: '🥇', color: '#c0c0c0' },
    { id: 3, title: 'Innovation Award', org: 'College Fest', year: '2024', icon: '💡', color: '#cd7f32' },
    { id: 4, title: 'Community Excellence', org: 'Student Council', year: '2023', icon: '⭐', color: '#00f0ff' }
  ];

  return (
    <section className="section achievements-section">
      <div className="section-header-reveal">
        <span className="section-badge-glow">
          <i className="fas fa-trophy"></i>
          Achievements
        </span>
        <h2 className="section-title-animated">
          <span className="title-word">Our</span>
          <span className="title-word gradient">Wins</span>
        </h2>
      </div>

      <div className="achievements-grid">
        {achievements.map((ach, i) => (
          <div key={ach.id} className="achievement-card" style={{'--ach-color': ach.color, animationDelay: `${i * 0.1}s`}}>
            <div className="achievement-icon">{ach.icon}</div>
            <div className="achievement-info">
              <h3>{ach.title}</h3>
              <p>{ach.org}</p>
              <span className="achievement-year">{ach.year}</span>
            </div>
            <div className="achievement-glow"></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function RoadmapSection() {
  const [activeRoadmap, setActiveRoadmap] = useState(null);
  
  const roadmaps = [
    { 
      id: 1, 
      title: 'Web Development', 
      icon: '🌐', 
      progress: 85, 
      color: '#00f0ff', 
      steps: ['HTML/CSS', 'JavaScript', 'React', 'Node.js', 'MongoDB', 'DevOps'],
      description: 'Master full-stack web development from scratch'
    },
    { 
      id: 2, 
      title: 'App Development', 
      icon: '📱', 
      progress: 70, 
      color: '#ff00ff', 
      steps: ['Dart', 'Flutter', 'State Mgmt', 'Firebase', 'App Store'],
      description: 'Build beautiful mobile applications'
    },
    { 
      id: 3, 
      title: 'Data Science', 
      icon: '📊', 
      progress: 55, 
      color: '#ffff00', 
      steps: ['Python', 'NumPy', 'Pandas', 'ML Basics', 'Deep Learning'],
      description: 'Analyze data and build ML models'
    },
    { 
      id: 4, 
      title: 'Competitive Programming', 
      icon: '🏆', 
      progress: 90, 
      color: '#00ff88', 
      steps: ['C++ Basics', 'STL', 'Algorithms', 'Data Structures', 'CP Practice'],
      description: 'Master coding competitions'
    },
    { 
      id: 5, 
      title: 'Machine Learning', 
      icon: '🤖', 
      progress: 45, 
      color: '#ff6b6b', 
      steps: ['Mathematics', 'Python', 'TensorFlow', 'Projects', 'Deployment'],
      description: 'Create intelligent systems'
    },
    { 
      id: 6, 
      title: 'Cloud & DevOps', 
      icon: '☁️', 
      progress: 40, 
      color: '#9b59b6', 
      steps: ['Linux', 'Docker', 'AWS', 'CI/CD', 'Kubernetes'],
      description: 'Master cloud infrastructure'
    }
  ];

  return (
    <section id="roadmap" className="section roadmap-section">
      <div className="section-header-reveal">
        <span className="section-badge-glow">
          <i className="fas fa-map-marked-alt"></i>
          Roadmaps
        </span>
        <h2 className="section-title-animated">
          <span className="title-word">Your</span>
          <span className="title-word gradient">Journey</span>
        </h2>
        <p className="section-subtitle">Follow our curated learning paths</p>
      </div>

      <div className="roadmap-timeline">
        {roadmaps.map((roadmap, i) => (
          <div 
            key={roadmap.id} 
            className={`roadmap-item ${activeRoadmap === roadmap.id ? 'expanded' : ''}`}
            style={{animationDelay: `${i * 0.1}s`}}
            onClick={() => setActiveRoadmap(activeRoadmap === roadmap.id ? null : roadmap.id)}
          >
            <div className="roadmap-marker" style={{background: roadmap.color, boxShadow: `0 0 30px ${roadmap.color}`}}>
              {roadmap.icon}
            </div>
            <div className="roadmap-content">
              <div className="roadmap-header">
                <div className="roadmap-title-wrap">
                  <h3>{roadmap.title}</h3>
                  <span className="roadmap-expand-icon">
                    <i className={`fas ${activeRoadmap === roadmap.id ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
                  </span>
                </div>
                <span className="roadmap-progress" style={{color: roadmap.color}}>{roadmap.progress}%</span>
              </div>
              <p className="roadmap-desc">{roadmap.description}</p>
              <div className="roadmap-bar">
                <div className="roadmap-fill" style={{width: `${roadmap.progress}%`, background: `linear-gradient(90deg, ${roadmap.color}, ${roadmap.color}88)`}}></div>
              </div>
              <div className={`roadmap-steps ${activeRoadmap === roadmap.id ? 'visible' : ''}`}>
                {roadmap.steps.map((step, j) => (
                  <span key={j} className="step-tag" style={{borderColor: roadmap.color, color: roadmap.color}}>
                    {j + 1}. {step}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function PlacementSection() {
  const resources = [
    { id: 1, title: 'Interview Prep', icon: '💼', type: 'Guide', color: '#00f0ff', items: ['Resume Building', 'Aptitude', 'HR Questions', 'Mock Interviews'] },
    { id: 2, title: 'Company Prep', icon: '🏢', type: 'Materials', color: '#ff00ff', items: ['FAANG Prep', 'Startup Tips', 'Salary Negotiation', 'Offer Letters'] },
    { id: 3, title: 'Coding Interview', icon: '💻', type: 'Practice', color: '#ffff00', items: ['LeetCode', 'InterviewBit', 'GFG', 'HackerRank'] },
    { id: 4, title: 'Aptitude Test', icon: '🧮', type: 'Practice', color: '#00ff88', items: ['Quantitative', 'Logical', 'Verbal', 'Puzzles'] }
  ];

  return (
    <section id="placement" className="section placement-section">
      <div className="section-header-reveal">
        <span className="section-badge-glow">
          <i className="fas fa-briefcase"></i>
          Placement Guide
        </span>
        <h2 className="section-title-animated">
          <span className="title-word">Crack</span>
          <span className="title-word gradient">Your Dream</span>
        </h2>
        <p className="section-subtitle">Resources to land your first job</p>
      </div>

      <div className="placement-cards">
        {resources.map((res, i) => (
          <div key={res.id} className="placement-card" style={{'--place-color': res.color, animationDelay: `${i * 0.1}s`}}>
            <div className="placement-icon-wrap">
              <span className="placement-icon">{res.icon}</span>
              <span className="placement-type">{res.type}</span>
            </div>
            <h3>{res.title}</h3>
            <div className="placement-items">
              {res.items.map((item, j) => (
                <span key={j} className="placement-item">
                  <i className="fas fa-check"></i>
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <a href="responsive interview.html" target="_blank" className="view-all-resource-btn">
        <i className="fas fa-arrow-right"></i>
        View All Interview Resources
      </a>
    </section>
  );
}

function TestimonialsSection() {
  const testimonials = [
    { id: 1, name: 'Rahul Verma', role: 'Ex President', quote: 'TaruGuardians transformed my coding skills. Best decision I made in college!', avatar: 'R', color: '#00f0ff' },
    { id: 2, name: 'Priya Sharma', role: 'Current VP', quote: 'The community here is amazing. Learned so much from workshops and projects.', avatar: 'P', color: '#ff00ff' },
    { id: 3, name: 'Amit Singh', role: 'Alumni, SDE at Google', quote: 'The skills I learned here helped me crack Google interview. Forever grateful!', avatar: 'A', color: '#ffff00' }
  ];

  return (
    <section className="section testimonials-section">
      <div className="section-header-reveal">
        <span className="section-badge-glow">
          <i className="fas fa-quote-left"></i>
          Testimonials
        </span>
        <h2 className="section-title-animated">
          <span className="title-word">What</span>
          <span className="title-word gradient">They Say</span>
        </h2>
      </div>

      <div className="testimonials-track">
        {testimonials.map((t, i) => (
          <div key={t.id} className="testimonial-card" style={{'--test-color': t.color, animationDelay: `${i * 0.15}s`}}>
            <div className="testimonial-avatar" style={{background: t.color}}>{t.avatar}</div>
            <p className="testimonial-quote">"{t.quote}"</p>
            <div className="testimonial-info">
              <h4>{t.name}</h4>
              <span>{t.role}</span>
            </div>
            <div className="testimonial-stars">
              {[...Array(5)].map((_, i) => (
                <i key={i} className="fas fa-star"></i>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function AlumniSection() {
  const alumni = [
    { id: 1, name: 'Saurabh Kumar', role: 'SDE at Amazon', year: '2022', img: 'alumni1.jpg' },
    { id: 2, name: 'Anjali Patel', role: 'Data Scientist at Microsoft', year: '2021', img: 'alumni2.jpg' },
    { id: 3, name: 'Vikram Singh', role: 'Founder at TechStart', year: '2020', img: 'alumni3.jpg' },
    { id: 4, name: 'Pooja Reddy', role: 'ML Engineer at Google', year: '2023', img: 'alumni4.jpg' }
  ];

  return (
    <section id="alumni" className="section alumni-section">
      <div className="section-header-reveal">
        <span className="section-badge-glow">
          <i className="fas fa-graduation-cap"></i>
          Alumni
        </span>
        <h2 className="section-title-animated">
          <span className="title-word">Our</span>
          <span className="title-word gradient">Alumni</span>
        </h2>
        <p className="section-subtitle">Success stories from TaruGuardians family</p>
      </div>

      <div className="alumni-grid">
        {alumni.map((a, i) => (
          <div key={a.id} className="alumni-card" style={{animationDelay: `${i * 0.1}s`}}>
            <div className="alumni-avatar">{a.name.charAt(0)}</div>
            <h3>{a.name}</h3>
            <p className="alumni-role">{a.role}</p>
            <span className="alumni-year">Batch {a.year}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function TeamSection() {
  const team = [
    { id: 1, name: 'Aditya Kumar', role: 'President', img: 'aditya.jpg', social: { linkedin: '#', github: '#' }, color: '#00f0ff' },
    { id: 2, name: 'Priya Sharma', role: 'Vice President', img: 'priya.jpg', social: { linkedin: '#', github: '#' }, color: '#ff00ff' },
    { id: 3, name: 'Rahul Verma', role: 'Technical Head', img: 'rahul.jpg', social: { linkedin: '#', github: '#' }, color: '#ffff00' },
    { id: 4, name: 'Sneha Patel', role: 'Design Lead', img: 'sneha.jpg', social: { linkedin: '#', github: '#' }, color: '#00ff88' },
    { id: 5, name: 'Amit Singh', role: 'Events Coord', img: 'amit.jpg', social: { linkedin: '#', github: '#' }, color: '#ff6b6b' },
    { id: 6, name: 'Neha Gupta', role: 'PR Head', img: 'neha.jpg', social: { linkedin: '#', github: '#' }, color: '#9b59b6' }
  ];

  return (
    <section id="team" className="section team-section">
      <div className="section-header-reveal">
        <span className="section-badge-glow">
          <i className="fas fa-users"></i>
          Team
        </span>
        <h2 className="section-title-animated">
          <span className="title-word">Meet</span>
          <span className="title-word gradient">The Guardians</span>
        </h2>
        <p className="section-subtitle">The team behind TaruGuardians</p>
      </div>

      <div className="team-grid">
        {team.map((member, i) => (
          <div key={member.id} className="team-card" style={{animationDelay: `${i * 0.1}s`, '--team-color': member.color}}>
            <div className="member-avatar-wrap">
              <div className="member-avatar">{member.name.charAt(0)}</div>
              <div className="avatar-ring-animated"></div>
              <div className="member-role-badge" style={{background: member.color}}>{member.role}</div>
            </div>
            <h3 className="member-name">{member.name}</h3>
            <div className="member-socials">
              <a href={member.social.linkedin} className="social-btn linkedin">
                <i className="fab fa-linkedin-in"></i>
              </a>
              <a href={member.social.github} className="social-btn github">
                <i className="fab fa-github"></i>
              </a>
            </div>
          </div>
        ))}
      </div>

      <a href="https://linkedin.com/company/taruguardians" target="_blank" rel="noopener noreferrer" className="join-team-btn">
        <i className="fas fa-handshake"></i>
        Join Our Team
      </a>
    </section>
  );
}

function FAQSection() {
  const [openFAQ, setOpenFAQ] = useState(null);
  
  const faqs = [
    { q: 'How can I join TaruGuardians?', a: 'Simply attend our orientation or register through our website. Membership is open to all HIT Haldia students.' },
    { q: 'Are there any fees?', a: 'No, TaruGuardians is completely free. We believe in free education and community learning.' },
    { q: 'Do I need prior coding experience?', a: 'Not at all! We welcome beginners and provide resources to help you learn from scratch.' },
    { q: 'What events do you organize?', a: 'Workshops, hackathons, coding competitions, tech talks, and project showcases.' },
    { q: 'Can I start my own project?', a: 'Absolutely! We encourage members to lead projects. Get support from seniors and mentors.' }
  ];

  return (
    <section className="section faq-section">
      <div className="section-header-reveal">
        <span className="section-badge-glow">
          <i className="fas fa-question-circle"></i>
          FAQ
        </span>
        <h2 className="section-title-animated">
          <span className="title-word">Frequently</span>
          <span className="title-word gradient">Asked</span>
        </h2>
      </div>

      <div className="faq-list">
        {faqs.map((faq, i) => (
          <div 
            key={i} 
            className={`faq-item ${openFAQ === i ? 'open' : ''}`}
            style={{animationDelay: `${i * 0.08}s`}}
          >
            <button className="faq-question" onClick={() => setOpenFAQ(openFAQ === i ? null : i)}>
              <span>{faq.q}</span>
              <i className={`fas ${openFAQ === i ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
            </button>
            <div className="faq-answer">
              <p>{faq.a}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="cta-section">
      <div className="cta-glow"></div>
      <div className="cta-particles">
        {[...Array(30)].map((_, i) => (
          <div key={i} className="cta-particle" style={{--delay: `${i * 0.2}s`, --x: `${Math.random() * 100}%`, --duration: `${3 + Math.random() * 4}s`}}></div>
        ))}
      </div>
      <div className="cta-content">
        <h2>Ready to Start Your Journey?</h2>
        <p>Join TaruGuardians and transform your tech career</p>
        <div className="cta-buttons">
          <a href="/auth.html" className="cta-primary-btn">
            <i className="fas fa-rocket"></i>
            Get Started Free
          </a>
          <a href="https://linkedin.com/company/taruguardians" target="_blank" rel="noopener noreferrer" className="cta-secondary-btn">
            <i className="fab fa-linkedin"></i>
            Connect With Us
          </a>
        </div>
        <div className="cta-trust">
          <span className="trust-item">
            <i className="fas fa-check-circle"></i>
            Free Forever
          </span>
          <span className="trust-item">
            <i className="fas fa-check-circle"></i>
            No Coding Required
          </span>
          <span className="trust-item">
            <i className="fas fa-check-circle"></i>
            Join 500+ Members
          </span>
        </div>
      </div>
    </section>
  );
}

function FooterSection() {
  return (
    <footer className="footer-section">
      <div className="footer-main">
        <div className="footer-brand">
          <div className="footer-logo-wrap">
            <span className="footer-logo-icon">🌿</span>
            <span className="footer-logo-text">TARU GUARDIANS</span>
          </div>
          <p className="footer-tagline">Just as trees grow with deep roots, we grow with deep tech. From seeds of code to canopies of change.</p>
          <p className="footer-tagline-sub">ROOTED IN NATURE, DRIVEN BY TECH</p>
          <div className="footer-socials">
            <a href="https://instagram.com/_taruguardians_" target="_blank" rel="noopener noreferrer" className="footer-social-btn">
              <i className="fab fa-instagram"></i>
            </a>
            <a href="https://linkedin.com/company/taruguardians" target="_blank" rel="noopener noreferrer" className="footer-social-btn">
              <i className="fab fa-linkedin"></i>
            </a>
            <a href="https://github.com/taruguardians" target="_blank" rel="noopener noreferrer" className="footer-social-btn">
              <i className="fab fa-github"></i>
            </a>
            <a href="https://medium.com/@TARUGUARDIANS_HIT-HALDIA" target="_blank" rel="noopener noreferrer" className="footer-social-btn">
              <i className="fab fa-medium"></i>
            </a>
          </div>
        </div>

        <div className="footer-links-grid">
          <div className="footer-column">
            <h4>Quick Links</h4>
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#events">Events</a>
            <a href="#roadmap">Roadmap</a>
          </div>
          <div className="footer-column">
            <h4>Resources</h4>
            <a href="#placement">Placement</a>
            <a href="#team">Team</a>
            <a href="#alumni">Alumni</a>
            <a href="#faq">FAQ</a>
          </div>
          <div className="footer-column">
            <h4>Contact</h4>
            <p><i className="fas fa-envelope"></i> Taru.Guardians@gmail.com</p>
            <p><i className="fas fa-map-marker-alt"></i> HIT Haldia, WB</p>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p>&copy; 2024 TaruGuardians. All rights reserved.</p>
          <p>Made with ❤️ by Tech Enthusiasts</p>
        </div>
      </div>
    </footer>
  );
}

function MobileBottomNav() {
  const [active, setActive] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'about', 'events', 'roadmap', 'team'];
      const scrollPos = window.scrollY + 300;
      
      sections.forEach(section => {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActive(section);
          }
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'home', icon: '🏠', label: 'Home' },
    { id: 'about', icon: 'ℹ️', label: 'About' },
    { id: 'events', icon: '🎪', label: 'Events' },
    { id: 'roadmap', icon: '🗺️', label: 'Roadmap' },
    { id: 'team', icon: '👥', label: 'Team' }
  ];

  return (
    <nav className="mobile-bottom-nav">
      {navItems.map(item => (
        <a 
          key={item.id} 
          href={`#${item.id}`} 
          className={`bottom-nav-item ${active === item.id ? 'active' : ''}`}
          onClick={() => setActive(item.id)}
        >
          <span className="nav-item-icon">{item.icon}</span>
          <span className="nav-item-label">{item.label}</span>
        </a>
      ))}
    </nav>
  );
}

function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 500);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!visible) return null;

  return (
    <button className="back-to-top" onClick={scrollToTop}>
      <i className="fas fa-chevron-up"></i>
    </button>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
