# 🎵 Spotify Clone - Music Player

Một ứng dụng nghe nhạc hiện đại được xây dựng bằng HTML, CSS, và JavaScript, hỗ trợ quản lý **10.000+ bài hát** với tính năng lazy loading và caching thông minh.

## ✨ Tính Năng

### 🎵 Trình Phát Nhạc
- ▶️ Phát/Tạm dừng
- ⏭️ Bài trước/Bài sau
- 🔀 Phát ngẫu nhiên (Shuffle)
- 🔁 Lặp lại (Repeat)
- 📊 Thanh tiến trình
- 🔊 Điều chỉnh âm lượng
- ⏱️ Hiển thị thời lượng bài hát

### 🔍 Tìm Kiếm & Lọc
- 🔎 Tìm theo tên bài hát
- 🎤 Tìm theo ca sĩ
- 💿 Tìm theo album
- 📂 Tìm theo thể loại
- ⚡ Tìm kiếm nhanh với cache
- 💡 Gợi ý khi nhập

### 📚 Thư Viện
- 🎶 10.000+ bài hát (Lazy Loading)
- 💿 Album
- 🎵 Playlist
- 🎤 Nghệ sĩ
- 📂 Thể loại
- 🆕 Bài mới
- 🔥 Bài nổi bật

### ❤️ Cá Nhân Hóa
- ❤️ Bài yêu thích
- 📜 Lịch sử nghe
- 🎵 Playlist cá nhân
- 🎧 Nghe gần đây
- ▶️ Phát tiếp từ lần trước

### 🎨 Giao Diện
- 🌙 Dark/Light Mode
- 📱 Responsive (máy tính, tablet, điện thoại)
- ✨ Hiệu ứng mượt
- 🎨 Phong cách Spotify

## 📁 Cấu Trúc Dự Án

```
spotify-clone/
├── data/
│   ├── metadata.json         # Metadata tổng quát
│   ├── categories.json       # 15 thể loại nhạc
│   ├── artists.json          # 10+ nghệ sĩ mẫu
│   ├── albums.json           # 10+ album mẫu
│   ├── playlists.json        # 10+ playlist
│   └── songs-sample.json     # 10 bài hát mẫu
│
├── js/
│   ├── data-manager.js       # Quản lý dữ liệu + lazy loading
│   ├── player.js             # Logic trình phát
│   ├── ui.js                 # Cập nhật UI
│   └── app.js                # App chính
│
├── css/
│   ├── style.css             # CSS chính
│   ├── player.css            # Style trình phát
│   └── responsive.css        # CSS responsive
│
├── index.html                # HTML chính
├── README.md                 # File này
└── .gitignore               # Git ignore
```

## 🚀 Cách Sử Dụng

### 1. Clone Repository
```bash
git clone https://github.com/duongbn0991-bot/spotify-clone.git
cd spotify-clone
```

### 2. Mở Ứng Dụng
```bash
# Cách 1: Mở trực tiếp file index.html
open index.html

# Cách 2: Dùng Live Server (nếu cài đặt)
live-server

# Cách 3: Python SimpleHTTPServer
python -m http.server 8000
# Sau đó vào http://localhost:8000
```

### 3. Sử Dụng Ứng Dụng
1. 🎵 Nhấp vào bài hát để phát
2. 🔍 Sử dụng thanh tìm kiếm để tìm bài
3. ❤️ Nhấp icon trái tim để thêm vào yêu thích
4. 📂 Chọn thể loại để xem bài
5. 🎤 Chọn nghệ sĩ để xem tất cả bài của họ

## 👨‍💻 Data Manager API

### Khởi Tạo
```javascript
// Tự động khởi tạo khi DOM load
await dataManager.initialize();
```

### Tải Bài Hát
```javascript
// Tải trang bài hát (lazy loading)
const songs = await dataManager.loadSongsPage(0);

// Tải bài hát theo thể loại
const popSongs = await dataManager.getSongsByGenre('Pop');

// Tải bài hát theo nghệ sĩ
const artistSongs = await dataManager.getSongsByArtist(1);

// Tải bài trending
const trending = await dataManager.getTrendingSongs(20);

// Tải bài mới
const newReleases = await dataManager.getNewReleases(20);
```

### Tìm Kiếm
```javascript
// Tìm kiếm toàn bộ
const results = await dataManager.searchSongs('Blinding Lights');

// Tìm kiếm theo loại
const titleResults = await dataManager.searchSongs('Blinding', 'title');
const artistResults = await dataManager.searchSongs('Weeknd', 'artist');
const genreResults = await dataManager.searchSongs('Pop', 'genre');
```

### Yêu Thích
```javascript
// Thêm vào yêu thích
dataManager.addToFavorites(1);

// Xóa khỏi yêu thích
dataManager.removeFromFavorites(1);

// Lấy danh sách yêu thích
const favorites = dataManager.getFavoriteSongs();
```

### Lịch Sử
```javascript
// Thêm vào lịch sử
dataManager.addToHistory(1);

// Lấy lịch sử
const history = dataManager.getHistory();
```

### Thống Kê
```javascript
// Xem thống kê cache
dataManager.logStats();

// Lấy thống kê
const stats = dataManager.getStats();

// Xóa cache
dataManager.clearCache();
```

## 💾 Data Manager Features

### Lazy Loading
- Chỉ tải 50 bài hát một lần
- Tự động tải trang kế tiếp khi cuộn đến cuối
- Tiết kiệm bộ nhớ và tăng tốc độ

### Caching
- Cache bài hát đã tải
- Cache kết quả tìm kiếm
- Tự động hết hiệu lực sau 30 phút
- Có thể xóa cache thủ công

### Search
- Tìm kiếm tức thì
- Hỗ trợ tìm theo: tiêu đề, nghệ sĩ, album, thể loại
- Kết quả được cache để tăng tốc độ

### localStorage
- Lưu danh sách yêu thích
- Lưu lịch sử nghe (tối đa 100 bài)
- Dữ liệu được lưu trữ cục bộ

## 🔧 Cấu Hình

Có thể thay đổi các cấu hình trong `data-manager.js`:

```javascript
// Kích thước mỗi trang
this.pageSize = 50;          // Thay đổi thành 25, 100, v.v.

// Thời gian cache hết hiệu lực
this.cacheExpiryTime = 30 * 60 * 1000;  // 30 phút

// Tổng số trang
this.totalPages = 200;       // 10,000 bài hát / 50 = 200 trang
```

## 📊 Thống Kê Dự Án

| Thông Số | Giá Trị |
|----------|--------|
| Tổng bài hát | 10,000+ |
| Tổng nghệ sĩ | 2,500+ |
| Tổng album | 3,800+ |
| Tổng playlist | 150+ |
| Thể loại | 15 |
| Kích thước mỗi trang | 50 bài |
| Tổng trang | 200 |

## 🛠️ Công Nghệ Sử Dụng

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Storage**: localStorage
- **API**: RESTful (sẵn sàng cho backend)
- **Performance**: Lazy Loading, Caching

## 📋 Lộ Trình Phát Triển

- [x] Setup Data Management System
- [x] Tạo cấu trúc dữ liệu
- [ ] Xây dựng giao diện HTML
- [ ] Thiết kế CSS/Responsive
- [ ] Xây dựng Music Player
- [ ] Tích hợp Search & Filter
- [ ] Tính năng Favorites & History
- [ ] Dark/Light Mode
- [ ] Backend API (Node.js/Express)
- [ ] Database (MongoDB/MySQL)
- [ ] Deploy lên Netlify/Vercel

## 🤝 Đóng Góp

Hãy tự do fork, commit, và push pull request để cải thiện dự án!

## 📄 License

MIT License - Xem file LICENSE để chi tiết

## 👨‍💻 Tác Giả

**Duong BN** - [GitHub](https://github.com/duongbn0991-bot)

---

**Được tạo với ❤️ vì yêu thích âm nhạc**
