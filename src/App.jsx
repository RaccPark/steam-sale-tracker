import React, { useState, useEffect } from 'react';
import { Search, TrendingUp, Tag, ExternalLink, Users, Star, X } from 'lucide-react';
import { motion, AnimatePresence, animate } from 'framer-motion';
import './App.css';

const getRatingClass = (text) => {
  if (!text) return '';
  const excellent = ['Overwhelmingly Positive', 'Very Positive'];
  const good = ['Mostly Positive', 'Positive'];
  const neutral = ['Mixed'];
  const poor = ['Mostly Negative', 'Negative'];
  
  if (excellent.includes(text)) return 'rating-excellent';
  if (good.includes(text)) return 'rating-good';
  if (neutral.includes(text)) return 'rating-neutral';
  if (poor.includes(text)) return 'rating-poor';
  return 'rating-critical';
};

function App() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [sortBy, setSortBy] = useState('popularity');
  const [visibleCount, setVisibleCount] = useState(15);
  const [selectedDeal, setSelectedDeal] = useState(null);

  const genreKeywords = {
    'Action': ['action', 'war', 'combat', 'battle', 'warfare'],
    'RPG': ['rpg', 'role', 'fantasy', 'quest'],
    'Strategy': ['strategy', 'tactics', 'tycoon', 'manager', 'command'],
    'Shooter': ['shooter', 'fps', 'sniper', 'battlefield', 'titanfall', 'halo', 'doom'],
    'Survival': ['survive', 'survival', 'dead', 'zombie', 'craft', 'rust'],
    'Simulation': ['simulator', 'sim', 'management', 'farming', 'build'],
    'Sports': ['sports', 'football', 'fifa', 'nba', 'madden', 'golf', 'tennis'],
    'Racing': ['racing', 'race', 'car', 'nitro', 'speed', 'driving', 'f1'],
    'Indie': ['indie', 'rogue', 'pixel', 'retro'],
    'Horror': ['horror', 'scary', 'fear', 'resident', 'evil', 'silent'],
    'Open World': ['open world', 'sandbox', 'explore'],
    'Multiplayer': ['multiplayer', 'online', 'co-op', 'mmo', 'pvp'],
    'Puzzle': ['puzzle', 'logic', 'brain', 'mystery', 'card', 'board']
  };

  // Compute dynamic genres based on current deals
  const dynamicGenres = React.useMemo(() => {
    const activeGenres = new Set(['All']);
    let hasOthers = false;

    deals.forEach(deal => {
      const title = deal.title.toLowerCase();
      let matched = false;
      Object.entries(genreKeywords).forEach(([genre, keywords]) => {
        if (keywords.some(keyword => title.includes(keyword))) {
          activeGenres.add(genre);
          matched = true;
        }
      });
      if (!matched) hasOthers = true;
    });

    const genreList = Array.from(activeGenres);
    if (hasOthers) genreList.push('Others');
    return genreList;
  }, [deals]);

  useEffect(() => {
    fetchDeals();
  }, []);

  const fetchDeals = async () => {
    try {
      const response = await fetch('https://www.cheapshark.com/api/1.0/deals?storeID=1&lowerPrice=0');
      const data = await response.json();
      setDeals(data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch deals:', error);
      setLoading(false);
    }
  };

  // Reset pagination when filter/search/sort changes
  useEffect(() => {
    setVisibleCount(15);
  }, [searchTerm, activeTab, sortBy]);

  const getFilteredAndSortedDeals = () => {
    let result = deals.filter(deal => 
      deal.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (activeTab !== 'All') {
      if (activeTab === 'Others') {
        result = result.filter(deal => {
          const title = deal.title.toLowerCase();
          return !Object.values(genreKeywords).some(keywords => 
            keywords.some(keyword => title.includes(keyword))
          );
        });
      } else {
        const keywords = genreKeywords[activeTab] || [activeTab.toLowerCase()];
        result = result.filter(deal => {
          const title = deal.title.toLowerCase();
          return keywords.some(keyword => title.includes(keyword));
        });
      }
    }

    return result.sort((a, b) => {
      if (sortBy === 'price') return parseFloat(a.salePrice) - parseFloat(b.salePrice);
      if (sortBy === 'name') return a.title.localeCompare(b.title);
      if (sortBy === 'popularity') return parseInt(b.steamRatingCount) - parseInt(a.steamRatingCount);
      return 0;
    });
  };

  const allFilteredDeals = getFilteredAndSortedDeals();
  const filteredDealsSelection = allFilteredDeals.slice(0, visibleCount);

  return (
    <div className="container">
      <header className="header glass-panel">
        <div className="logo">
          <Tag className="logo-icon" />
          <span>STEAM SALE TRACKER</span>
        </div>
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="할인 중인 게임 검색..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <main className="content">
        <section className="hero">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            오늘의 최고의 <span className="highlight">할인 딜</span>
          </motion.h1>
          <div className="controls-row">
            <div className="filter-group">
              {dynamicGenres.map(genre => (
                <button 
                  key={genre}
                  className={`filter-chip ${activeTab === genre ? 'active' : ''}`}
                  onClick={() => setActiveTab(genre)}
                >
                  {genre === 'Others' ? '기타' : genre}
                </button>
              ))}
            </div>
            
            <div className="sort-container">
              <TrendingUp size={18} color="var(--primary)" />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>정렬 기준:</span>
              <select 
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="popularity">인기순 (평가 기반)</option>
                <option value="price">가격순 (낮은 순)</option>
                <option value="name">이름순 (A-Z)</option>
              </select>
            </div>
          </div>
        </section>

        {loading ? (
          <div className="loader-container">
            <div className="loader"></div>
          </div>
        ) : (
          <>
            <div className="deals-grid">
              {filteredDealsSelection.map((deal, index) => (
                <GameCard key={deal.dealID} deal={deal} index={index} onSelect={setSelectedDeal} />
              ))}
            </div>
            
            {visibleCount < allFilteredDeals.length && (
              <div className="load-more-container">
                <button 
                  className="load-more-btn"
                  onClick={() => setVisibleCount(prev => prev + 15)}
                >
                  더보기 (남은 게임: {allFilteredDeals.length - visibleCount}개)
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <AnimatePresence>
        {selectedDeal && (
          <GameDetailModal deal={selectedDeal} onClose={() => setSelectedDeal(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function GameDetailModal({ deal, onClose }) {
  const [details, setDetails] = useState(null);
  const [players, setPlayers] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFullDetails = async () => {
      try {
        const detailsUrl = `https://store.steampowered.com/api/appdetails?appids=${deal.steamAppID}`;
        const playersUrl = `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${deal.steamAppID}`;
        
        const [detailsRes, playersRes] = await Promise.all([
          fetch(`https://corsproxy.io/?${encodeURIComponent(detailsUrl)}`),
          fetch(`https://corsproxy.io/?${encodeURIComponent(playersUrl)}`)
        ]);
        
        const detailsData = await detailsRes.json();
        const playersData = await playersRes.json();

        if (detailsData[deal.steamAppID]?.success) {
          setDetails(detailsData[deal.steamAppID].data);
        }
        if (playersData.response?.result === 1) {
          setPlayers(playersData.response.player_count);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching game details:', error);
        setLoading(false);
      }
    };

    fetchFullDetails();
  }, [deal.steamAppID]);

  return (
    <motion.div 
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="modal-content glass-panel"
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose}>
          <X size={24} />
        </button>
        
        {loading ? (
          <div className="modal-loader">
            <div className="loader"></div>
            <p>상세 정보 불러오는 중...</p>
          </div>
        ) : details ? (
          <div className="modal-body">
            <div className="modal-header-visual">
              <img src={details.header_image} alt={deal.title} className="header-image" />
              <div className="header-overlay">
                <h2>{deal.title}</h2>
                <div className="modal-price-area">
                  <div className="modal-discount">-{Math.round(deal.savings)}% OFF</div>
                  <div className="modal-price-stack">
                    <span className="modal-normal-price">${deal.normalPrice}</span>
                    <span className="modal-sale-price">${deal.salePrice}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-grid">
              <div className="modal-main">
                <section>
                  <h3>게임 정보</h3>
                  <p dangerouslySetInnerHTML={{ __html: details.short_description }}></p>
                </section>

                <section>
                  <h3>스크린샷</h3>
                  <div className="screenshot-grid">
                    {details.screenshots?.slice(0, 4).map(ss => (
                      <img key={ss.id} src={ss.path_thumbnail} alt="screenshot" onClick={() => window.open(ss.path_full, '_blank')} />
                    ))}
                  </div>
                </section>
              </div>

              <div className="modal-side">
                <div className="side-card">
                  <div className="stat-item">
                    <Users size={20} color="var(--primary)" />
                    <div>
                      <span className="stat-value">{players?.toLocaleString() || '---'}</span>
                      <span className="stat-label">현재 접속자</span>
                    </div>
                  </div>
                  <div className={`stat-item ${getRatingClass(deal.steamRatingText)}`}>
                    <Star size={20} color="currentColor" fill="currentColor" />
                    <div>
                      <span className="stat-value">{deal.steamRatingPercent}%</span>
                      <span className="stat-label">{deal.steamRatingText}</span>
                    </div>
                  </div>
                </div>

                <div className="info-list">
                  <div className="info-item">
                    <strong>개발사:</strong> {details.developers?.join(', ')}
                  </div>
                  <div className="info-item">
                    <strong>장르:</strong> {details.genres?.map(g => g.description).join(', ')}
                  </div>
                </div>

                <a 
                  href={`https://store.steampowered.com/app/${deal.steamAppID}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="store-link-large"
                >
                  Steam 상점에서 보기 <ExternalLink size={18} />
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="modal-error">정보를 불러올 수 없습니다.</div>
        )}
      </motion.div>
    </motion.div>
  );
}

function GameCard({ deal, index, onSelect }) {
  const [isHovered, setIsHovered] = useState(false);

  // Define prices from props before using in states/effects
  const normalPrice = parseFloat(deal.normalPrice);
  const salePrice = parseFloat(deal.salePrice);
  
  const [animatedPrice, setAnimatedPrice] = useState(salePrice);

  useEffect(() => {
    if (isHovered) {
      // 2x faster counting animation (0.3s)
      const controls = animate(normalPrice, salePrice, {
        duration: 0.3,
        onUpdate: (latest) => setAnimatedPrice(latest)
      });
      return () => controls.stop();
    } else {
      setAnimatedPrice(salePrice);
    }
  }, [isHovered, normalPrice, salePrice]);

  return (
    <motion.div 
      className="game-card glass-panel"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ 
        duration: 0.4, 
        delay: (index % 15) * 0.05 
      }}
      whileHover={{ 
        scale: 1.05, 
        y: -8,
        transition: { delay: 0, duration: 0.2 } 
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onSelect(deal)}
    >
      <div className="card-thumb">
        <img src={deal.thumb} alt={deal.title} loading="lazy" />
        <div className="discount-badge">-{Math.round(deal.savings)}%</div>
      </div>
      
      <div className="card-info">
        <h3>{deal.title}</h3>
        <div className="price-row">
          <span className="normal-price">${deal.normalPrice}</span>
          <motion.span 
            className="sale-price"
            style={{ 
              transition: 'color 0.3s'
            }}
          >
            ${animatedPrice.toFixed(2)}
          </motion.span>
        </div>
        
        <div className="card-meta">
          <div className={`rating ${getRatingClass(deal.steamRatingText)}`}>
            <Star size={14} fill="currentColor" color="currentColor" />
            <span>{deal.steamRatingText || 'No rating'} ({deal.steamRatingPercent}%)</span>
          </div>
        </div>

        <div className="card-footer">
          상세 정보 보기
        </div>
      </div>
    </motion.div>
  );
}

export default App;
