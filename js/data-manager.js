/**
 * 🎵 Data Management System cho Music Player
 * Quản lý 10.000+ bài hát với lazy loading, caching, và tìm kiếm nhanh
 */

class DataManager {
  constructor() {
    // Cache management
    this.cache = new Map();
    this.searchCache = new Map();
    this.memoryCache = {
      songs: [],
      artists: [],
      albums: [],
      categories: [],
      playlists: []
    };

    // Pagination
    this.pageSize = 50;
    this.currentPage = 0;
    this.isLoading = false;

    // Tracking
    this.loadedPages = new Set();
    this.totalPages = 200; // 10,000 songs / 50 per page
    this.initialized = false;

    // Performance
    this.cacheExpiryTime = 30 * 60 * 1000; // 30 phút
    this.lastCacheUpdate = {};
  }

  /**
   * 🚀 Khởi tạo Data Manager
   */
  async initialize() {
    if (this.initialized) {
      console.log('✅ Data Manager đã được khởi tạo');
      return;
    }

    try {
      console.log('⏳ Khởi tạo Data Manager...');

      // Tải metadata trước (nhỏ nhất)
      await this.loadMetadata();

      // Tải dữ liệu cơ bản (song, artists, albums)
      await Promise.all([
        this.loadCategories(),
        this.loadArtists(),
        this.loadAlbums(),
        this.loadPlaylists()
      ]);

      // Tải trang đầu tiên của songs
      await this.loadSongsPage(0);

      this.initialized = true;
      console.log('✅ Data Manager khởi tạo thành công!');
      this.logStats();
    } catch (error) {
      console.error('❌ Lỗi khởi tạo Data Manager:', error);
    }
  }

  /**
   * 📊 Tải metadata (thông tin tổng quát)
   */
  async loadMetadata() {
    if (this.isCacheValid('metadata')) {
      return this.cache.get('metadata');
    }

    try {
      const response = await fetch('/data/metadata.json');
      const data = await response.json();
      this.cache.set('metadata', data);
      this.lastCacheUpdate['metadata'] = Date.now();
      return data;
    } catch (error) {
      console.error('❌ Lỗi tải metadata:', error);
      return { totalSongs: 10000, version: '1.0' };
    }
  }

  /**
   * 📂 Tải danh sách thể loại
   */
  async loadCategories() {
    if (this.memoryCache.categories.length > 0) {
      return this.memoryCache.categories;
    }

    try {
      const response = await fetch('/data/categories.json');
      const data = await response.json();
      this.memoryCache.categories = data.categories || [];
      this.cache.set('categories', data);
      this.lastCacheUpdate['categories'] = Date.now();
      return this.memoryCache.categories;
    } catch (error) {
      console.error('❌ Lỗi tải categories:', error);
      return [];
    }
  }

  /**
   * 🎤 Tải danh sách nghệ sĩ
   */
  async loadArtists() {
    if (this.memoryCache.artists.length > 0) {
      return this.memoryCache.artists;
    }

    try {
      const response = await fetch('/data/artists.json');
      const data = await response.json();
      this.memoryCache.artists = data.artists || [];
      this.cache.set('artists', data);
      this.lastCacheUpdate['artists'] = Date.now();
      return this.memoryCache.artists;
    } catch (error) {
      console.error('❌ Lỗi tải artists:', error);
      return [];
    }
  }

  /**
   * 💿 Tải danh sách album
   */
  async loadAlbums() {
    if (this.memoryCache.albums.length > 0) {
      return this.memoryCache.albums;
    }

    try {
      const response = await fetch('/data/albums.json');
      const data = await response.json();
      this.memoryCache.albums = data.albums || [];
      this.cache.set('albums', data);
      this.lastCacheUpdate['albums'] = Date.now();
      return this.memoryCache.albums;
    } catch (error) {
      console.error('❌ Lỗi tải albums:', error);
      return [];
    }
  }

  /**
   * 🎵 Tải danh sách playlist
   */
  async loadPlaylists() {
    if (this.memoryCache.playlists.length > 0) {
      return this.memoryCache.playlists;
    }

    try {
      const response = await fetch('/data/playlists.json');
      const data = await response.json();
      this.memoryCache.playlists = data.playlists || [];
      this.cache.set('playlists', data);
      this.lastCacheUpdate['playlists'] = Date.now();
      return this.memoryCache.playlists;
    } catch (error) {
      console.error('❌ Lỗi tải playlists:', error);
      return [];
    }
  }

  /**
   * 🎶 Tải bài hát theo trang (Lazy Loading)
   * @param {number} page - Số trang (0-based)
   */
  async loadSongsPage(page = 0) {
    // Kiểm tra cache
    if (this.loadedPages.has(page)) {
      const cacheKey = `songs-page-${page}`;
      return this.cache.get(cacheKey) || [];
    }

    // Tránh load nhiều lần cùng lúc
    if (this.isLoading) {
      console.log(`⏳ Đang load trang ${page}...`);
      return [];
    }

    this.isLoading = true;

    try {
      console.log(`📥 Tải trang ${page}...`);
      
      // Trong thực tế, fetch từ API
      const response = await fetch('/data/songs-sample.json');
      const data = await response.json();

      // Simulate pagination
      const startIndex = page * this.pageSize;
      const endIndex = startIndex + this.pageSize;
      const paginatedSongs = data.songs.slice(startIndex, endIndex);

      const cacheKey = `songs-page-${page}`;
      this.cache.set(cacheKey, paginatedSongs);
      this.memoryCache.songs = [...this.memoryCache.songs, ...paginatedSongs];
      this.loadedPages.add(page);

      console.log(`✅ Đã tải trang ${page} (${paginatedSongs.length} bài)`);
      return paginatedSongs;
    } catch (error) {
      console.error(`❌ Lỗi tải trang ${page}:`, error);
      return [];
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * 🔍 Tìm kiếm bài hát
   * @param {string} query - Từ khóa tìm kiếm
   * @param {string} type - Loại tìm: 'all', 'title', 'artist', 'album', 'genre'
   */
  async searchSongs(query, type = 'all') {
    if (!query || query.trim().length === 0) return [];

    const cacheKey = `search-${type}-${query.toLowerCase()}`;
    
    // Kiểm tra search cache
    if (this.searchCache.has(cacheKey)) {
      console.log(`💾 Lấy kết quả từ cache: ${query}`);
      return this.searchCache.get(cacheKey);
    }

    try {
      console.log(`🔎 Tìm kiếm: "${query}" (${type})`);
      
      const response = await fetch('/data/songs-sample.json');
      const data = await response.json();
      
      let results = data.songs;

      // Filter based on search type
      if (type === 'title') {
        results = results.filter(song => 
          song.title.toLowerCase().includes(query.toLowerCase())
        );
      } else if (type === 'artist') {
        results = results.filter(song => 
          song.artist.toLowerCase().includes(query.toLowerCase())
        );
      } else if (type === 'album') {
        results = results.filter(song => 
          song.album.toLowerCase().includes(query.toLowerCase())
        );
      } else if (type === 'genre') {
        results = results.filter(song => 
          song.genre.toLowerCase().includes(query.toLowerCase())
        );
      } else {
        // Search all fields
        results = results.filter(song => {
          const lowerQuery = query.toLowerCase();
          return (
            song.title.toLowerCase().includes(lowerQuery) ||
            song.artist.toLowerCase().includes(lowerQuery) ||
            song.album.toLowerCase().includes(lowerQuery) ||
            song.genre.toLowerCase().includes(lowerQuery)
          );
        });
      }

      // Lưu vào cache
      this.searchCache.set(cacheKey, results);
      
      // Tự động xóa cache sau 10 phút
      setTimeout(() => this.searchCache.delete(cacheKey), 10 * 60 * 1000);

      console.log(`✅ Tìm thấy ${results.length} kết quả`);
      return results;
    } catch (error) {
      console.error('❌ Lỗi tìm kiếm:', error);
      return [];
    }
  }

  /**
   * 🎸 Lấy bài hát theo nghệ sĩ
   */
  async getSongsByArtist(artistId, limit = 50) {
    try {
      const response = await fetch('/data/songs-sample.json');
      const data = await response.json();
      return data.songs.filter(s => s.artistId === artistId).slice(0, limit);
    } catch (error) {
      console.error('❌ Lỗi lấy bài theo nghệ sĩ:', error);
      return [];
    }
  }

  /**
   * 🎵 Lấy bài hát theo thể loại
   */
  async getSongsByGenre(genre, limit = 50) {
    try {
      const response = await fetch('/data/songs-sample.json');
      const data = await response.json();
      return data.songs
        .filter(s => s.genre.toLowerCase() === genre.toLowerCase())
        .slice(0, limit);
    } catch (error) {
      console.error('❌ Lỗi lấy bài theo thể loại:', error);
      return [];
    }
  }

  /**
   * 🔥 Lấy bài hát trending (được nghe nhiều nhất)
   */
  async getTrendingSongs(limit = 20) {
    const cacheKey = 'trending-songs';
    if (this.isCacheValid(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const response = await fetch('/data/songs-sample.json');
      const data = await response.json();
      const trending = data.songs
        .sort((a, b) => b.plays - a.plays)
        .slice(0, limit);
      this.cache.set(cacheKey, trending);
      this.lastCacheUpdate[cacheKey] = Date.now();
      return trending;
    } catch (error) {
      console.error('❌ Lỗi lấy bài trending:', error);
      return [];
    }
  }

  /**
   * 🆕 Lấy bài phát hành mới
   */
  async getNewReleases(limit = 20) {
    const cacheKey = 'new-releases';
    if (this.isCacheValid(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const response = await fetch('/data/songs-sample.json');
      const data = await response.json();
      const newReleases = data.songs
        .sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate))
        .slice(0, limit);
      this.cache.set(cacheKey, newReleases);
      this.lastCacheUpdate[cacheKey] = Date.now();
      return newReleases;
    } catch (error) {
      console.error('❌ Lỗi lấy bài phát hành mới:', error);
      return [];
    }
  }

  /**
   * ❤️ Lấy bài hát yêu thích (từ localStorage)
   */
  getFavoriteSongs() {
    try {
      const favorites = localStorage.getItem('favorites');
      return favorites ? JSON.parse(favorites) : [];
    } catch (error) {
      console.error('❌ Lỗi lấy bài yêu thích:', error);
      return [];
    }
  }

  /**
   * ❤️ Thêm bài hát vào yêu thích
   */
  addToFavorites(songId) {
    try {
      let favorites = this.getFavoriteSongs();
      if (!favorites.includes(songId)) {
        favorites.push(songId);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        console.log(`❤️ Đã thêm bài ${songId} vào yêu thích`);
      }
    } catch (error) {
      console.error('❌ Lỗi thêm yêu thích:', error);
    }
  }

  /**
   * 💔 Xóa bài hát khỏi yêu thích
   */
  removeFromFavorites(songId) {
    try {
      let favorites = this.getFavoriteSongs();
      favorites = favorites.filter(id => id !== songId);
      localStorage.setItem('favorites', JSON.stringify(favorites));
      console.log(`💔 Đã xóa bài ${songId} khỏi yêu thích`);
    } catch (error) {
      console.error('❌ Lỗi xóa yêu thích:', error);
    }
  }

  /**
   * 📜 Lấy lịch sử nghe (từ localStorage)
   */
  getHistory() {
    try {
      const history = localStorage.getItem('playHistory');
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('❌ Lỗi lấy lịch sử:', error);
      return [];
    }
  }

  /**
   * 📝 Thêm bài hát vào lịch sử
   */
  addToHistory(songId) {
    try {
      let history = this.getHistory();
      // Xóa nếu đã tồn tại để đưa lên đầu
      history = history.filter(id => id !== songId);
      history.unshift(songId);
      // Giữ tối đa 100 bài
      history = history.slice(0, 100);
      localStorage.setItem('playHistory', JSON.stringify(history));
    } catch (error) {
      console.error('❌ Lỗi thêm lịch sử:', error);
    }
  }

  /**
   * 🎵 Lấy bài hát by ID
   */
  async getSongById(songId) {
    try {
      const response = await fetch('/data/songs-sample.json');
      const data = await response.json();
      return data.songs.find(s => s.id === songId);
    } catch (error) {
      console.error('❌ Lỗi lấy bài hát:', error);
      return null;
    }
  }

  /**
   * 🎤 Lấy thông tin nghệ sĩ
   */
  async getArtistById(artistId) {
    try {
      const response = await fetch('/data/artists.json');
      const data = await response.json();
      return data.artists.find(a => a.id === artistId);
    } catch (error) {
      console.error('❌ Lỗi lấy thông tin nghệ sĩ:', error);
      return null;
    }
  }

  /**
   * ✅ Kiểm tra cache còn hiệu lực
   */
  isCacheValid(key) {
    if (!this.cache.has(key)) return false;
    
    const lastUpdate = this.lastCacheUpdate[key] || 0;
    const now = Date.now();
    
    return (now - lastUpdate) < this.cacheExpiryTime;
  }

  /**
   * 🗑️ Xóa cache
   */
  clearCache() {
    console.log('🗑️ Xóa tất cả cache...');
    this.cache.clear();
    this.searchCache.clear();
    this.loadedPages.clear();
    this.memoryCache.songs = [];
    console.log('✅ Cache đã được xóa');
  }

  /**
   * 📊 Hiển thị thống kê
   */
  logStats() {
    console.table({
      'Cache Size': this.cache.size,
      'Search Cache': this.searchCache.size,
      'Loaded Pages': this.loadedPages.size,
      'Total Cached Songs': this.memoryCache.songs.length,
      'Categories': this.memoryCache.categories.length,
      'Artists': this.memoryCache.artists.length,
      'Albums': this.memoryCache.albums.length,
      'Playlists': this.memoryCache.playlists.length
    });
  }

  /**
   * 📈 Lấy thống kê
   */
  getStats() {
    return {
      cacheSize: this.cache.size,
      searchCacheSize: this.searchCache.size,
      loadedPages: this.loadedPages.size,
      cachedSongs: this.memoryCache.songs.length,
      categories: this.memoryCache.categories.length,
      artists: this.memoryCache.artists.length,
      albums: this.memoryCache.albums.length,
      playlists: this.memoryCache.playlists.length
    };
  }
}

// 🌍 Tạo instance global
const dataManager = new DataManager();

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  dataManager.initialize();
});
