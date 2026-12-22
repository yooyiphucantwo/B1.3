SINH NHẬT VY — BUILD 1/8: FOUNDATION

Yêu cầu: mở trang qua GitHub Pages hoặc máy chủ HTTP tĩnh. Không mở index.html bằng file:// vì ES modules và import map cần HTTP(S).

Triển khai GitHub Pages:
1. Giải nén và tải toàn bộ nội dung thư mục lên thư mục gốc repository.
2. Giữ nguyên index.html, .nojekyll, css/, js/, data/ và assets/.
3. Trong Settings > Pages, chọn Deploy from a branch, chọn branch và thư mục /(root).
4. Mở URL Pages. CDN Three.js cần kết nối Internet.

Build 1 gồm phòng thử nghiệm 3D, cần điều khiển cảm ứng, nhìn bằng thao tác kéo, chạy, nhảy, vẫy tay, tương tác qua tâm ngắm, đồng hồ 2.5x, tua 10 phút, cài đặt lưu localStorage và bảng lỗi.

Cài đặt được lưu trên thiết bị hiện tại với khóa localStorage: sinhnhatvy.settings.v1.
Tệp nhạc gốc đã được sao chép vào assets/audio/happy-birthday.m4a. Nút nghe thử trong Cài đặt phát tệp này sau thao tác chạm của người chơi.

Đồ họa Thấp/Trung bình/Cao điều chỉnh pixel ratio và bóng đổ. Thấp tắt bóng đổ; Trung bình dùng bóng 512; Cao dùng bóng 1024 và giới hạn pixel ratio 1.5.

Điều khiển điện thoại:
- Cần bên trái: di chuyển.
- Kéo vùng bên phải: nhìn quanh.
- Chạy: bật/tắt chạy.
- Nhảy: nhảy khi đang chạm đất.
- Vẫy tay: hoạt ảnh bàn tay mở, dùng làm cử chỉ vui vẻ không tiếp xúc.
- Nút tương tác chỉ hiện khi tâm ngắm trúng khối lập phương.

Điều khiển máy tính để kiểm tra:
- WASD hoặc phím mũi tên: di chuyển.
- Kéo chuột trên nửa phải: nhìn quanh.
- Shift: chạy; Space: nhảy; H: vẫy tay; E: tương tác.

Lưu ý: đây là phòng kiểm thử nền tảng, chưa phải ngôi nhà hoàn chỉnh trong cốt truyện.
