# WebGIS xâm nhập mặn TP. Hồ Chí Minh

Ứng dụng bản đồ tĩnh bằng tiếng Việt của Base27-CVNSS. Dữ liệu lưu ngày **22/12/2026**, múi giờ Việt Nam (UTC+7). Giao diện được xây dựng độc lập dựa trên [bản đồ tham khảo OpenGIS](https://xamnhapman.opengis.vn/ban-do) và bộ WFS do chủ kho cung cấp. Không yêu cầu tài khoản hoặc khóa API.

## Nguy cơ ngập đô thị 2026

- [Mở danh mục ngập](https://base27-cvnss.github.io/xamnhapman/#ngap) để lọc 83 mục do mưa và 39 do triều của PC08, đối chiếu 24 tuyến thường ngập nặng, xem các đường và giao lộ tham khảo trên lớp WFS, xuất CSV.
- [So sánh hai ảnh tại thiết bị](https://base27-cvnss.github.io/xamnhapman/#so-anh) hoặc [xem ba ví dụ đã đối chiếu](https://base27-cvnss.github.io/xamnhapman/#doi-chieu). Ảnh do người xem tự chọn, không gửi lên GitHub.
- [Đánh giá, giới hạn, nguồn và lộ trình kỹ thuật](NGAP-2026.md). Danh mục 2026 phản ánh nguy cơ. Chưa có dữ liệu ngập trực tiếp, camera tự động hoặc chỉ đường. Không cộng danh mục này vào 159 vị trí toàn thành phố.

## Mở ứng dụng

- [Bản đồ trên GitHub Pages](https://base27-cvnss.github.io/xamnhapman/) khi kho đã bật Pages.
- Chạy cục bộ từ thư mục gốc bằng `python -m http.server 8080 --bind 127.0.0.1`, sau đó mở [localhost](http://127.0.0.1:8080/). Trên Windows có thể dùng `py -m http.server 8080 --bind 127.0.0.1`.
- Để tạo bản HTML mở bằng nhấp đúp, chạy `python tools/portable.py Xam-nhap-man-TPHCM.html`. Bản này nhúng Leaflet, phông chữ, mã nguồn giao diện và các tệp bản đồ. Dùng Chrome, Edge, Firefox hoặc Safari hiện đại hỗ trợ DecompressionStream. Tệp index.html của dự án cần máy chủ HTTP.
- Phục vụ các tệp .bin dưới dạng byte nguyên bản. Không gắn tiêu đề Content-Encoding gzip cho nội dung gốc vì trình duyệt sẽ giải nén từng tệp trước khi ứng dụng ghép các phần.

## Tra cứu và phân tích

1. Nhấn **/** để tìm theo tên có hoặc không dấu, mã trạm, tên cống, đường, kênh hay địa danh. Dùng phím mũi tên và Enter để chọn kết quả. Danh sách vùng di chuyển tới địa phận được chọn.
2. Chọn lớp trong bảng bên trái. Bấm đối tượng trên bản đồ để xem các thuộc tính nguồn. Khi nhiều lớp trùng nhau, nút **Xem tiếp** chuyển giữa các đối tượng. Ba lớp sử dụng đất thay thế lẫn nhau để tránh phủ lấp.
3. Trong **Quan trắc**, mở từng điểm để xem hai kỳ đo có sẵn. Cống Kênh C thủ công (CKC) và cảm biến (CKC_IoT) là hai điểm riêng. Đơn vị độ mặn là ‰. Thời gian, nguồn và tần suất cần được đọc cùng giá trị.
4. Chọn **Dự báo**, chọn kỳ rồi kéo hoặc phát thanh thời gian. Bấm tên một trạm trong **Báo cáo nhanh** để đọc đồ thị hai giờ hoặc theo ngày, xuất CSV và định vị trên bản đồ.
5. Trong **Chú giải**, có thể nhập ba ngưỡng tự chọn tăng dần theo ‰ để đổi màu trạm và phân mức quan trắc trong báo cáo. Giá trị bằng ngưỡng thuộc mức cao hơn. Ngưỡng chỉ áp dụng trong phiên đang mở. Không có ngưỡng cảnh báo chính thức trong bộ tệp.
6. Nút thước và đa giác đo khoảng cách hoặc diện tích gần đúng trên mặt cầu. Chọn Xong, kéo đỉnh trong chế độ Chỉnh sửa, hoặc Xóa. Nhấn Esc để hủy. Định vị cần quyền trình duyệt và kết nối an toàn hoặc localhost.
7. Mục **Dữ liệu** xuất từng lớp dưới dạng GeoJSON WGS84. Số liệu gốc và đơn vị thuộc tính giữ theo tệp cung cấp. Nền địa lý hoạt động cục bộ. Nền đường phố OpenStreetMap và ảnh Esri cần mạng, gửi yêu cầu ô bản đồ tới nhà cung cấp khi được chọn.

## Dữ liệu và giới hạn

| Nguồn | Phạm vi |
|---|---|
| WFS | 21 lớp, 733.867 bản ghi, gồm 596.407 điểm độ cao. Có một tuyến thủy hệ thiếu hình học, được giữ khi xuất dưới dạng null. |
| Công trình | 3.659 cống, 23 trạm bơm, 1.341 đê và bờ bao, 2.205 kênh mương trong nhóm 2023. Bốn lớp khác thuộc nhóm 2030. Năm của lớp có thể khác năm cập nhật từng công trình. |
| Nền | Địa giới, địa phận, địa hình, mạng đường, thủy hệ, đất sản xuất nông nghiệp và hiện trạng 2020, quy hoạch 2030. Hai lớp cấp huyện cùng địa bàn. Số bản ghi không phải số đối tượng duy nhất. |
| API 002, 003 | 16 điểm khí tượng, thủy văn, đo mưa và hai hồ thượng lưu. Chỉ có thông tin trạm, chưa có chuỗi giá trị đo. |
| API 007 | Chín điểm đo mặn thủ công, tám điểm có lần đo cuối ngày 11/09/2026, riêng Kênh Xáng đứng 2 ngày 15/11/2025. |
| Thẻ trạm trên bản đồ OpenGIS | Ba cảm biến IoT, tọa độ và quan trắc 07:00 ngày 22/12/2026 trong data/iot.json. Số liệu 06:00 được tính ngược từ chênh lệch công bố. Tổng số bản ghi là thống kê tại nguồn, không phải toàn bộ chuỗi đã tải. |
| API 004 và 005 | Ba trạm IoT từ 22 đến 31/12/2026 và bảy điểm thủ công từ 12 đến 21/09/2026. Mỗi chuỗi gồm 120 mốc cách nhau hai giờ, tổng cộng 1.200 giá trị. Hai phản hồi 006 và 008 trùng nội dung chính. Bước ngày dùng dailyValues của nguồn. |

Đây là dữ liệu lưu trữ. Website không kết nối cảm biến trực tiếp, không nội suy ranh mặn, không phát hành cảnh báo và không có hệ thống đăng nhập. Không dùng kết quả làm căn cứ duy nhất để vận hành công trình, lấy nước hoặc xác định ranh pháp lý. Địa giới theo tệp cũ gồm 22 đơn vị cấp huyện và 273 đơn vị cấp xã, không đại diện toàn bộ địa giới hành chính hiện hành. Nền địa lý đã khái quát để hiển thị. Trên lớp độ cao, khi thu nhỏ, ứng dụng vẽ mẫu để giữ hiệu năng, từ mức 13 vẽ đầy đủ. Khi xuất luôn sử dụng mọi bản ghi có trong lớp.

## Cấu trúc và tái lập

- `assets/app.js` quản lý các điều khiển, tìm kiếm, dự báo và tương tác.
- `assets/atlas.js` chịu trách nhiệm giải nén, hiển thị Canvas, nhận diện và xuất GeoJSON. `assets/stations.js` quản lý nhãn và công cụ đo. `assets/reports.js` dựng báo cáo, biểu đồ và CSV.
- `data/layers.json` lưu danh mục, trường, kiểu hình học và thứ tự các phần .bin. Nối các phần theo danh mục rồi giải nén gzip một lần. Các hàng thường chứa mã, hộp bao, tọa độ và mảng thuộc tính. Điểm độ cao lưu kinh độ, vĩ độ, Z, mã và docao_m. Không dùng Z thay cho docao_m.
- Dùng Python 3.10 trở lên để chạy `python tests/check.py`. Bộ kiểm tra xác thực số bản ghi, hình học, tọa độ, chỉ mục và dự báo. Kiểm tra thao tác bằng `tests/browser.js` trên trang đã tải ở kích thước 1360 × 826.
- Kho đã chứa bản dựng dữ liệu. Nếu có bản xuất WFS ban đầu, giải nén ở ngoài dự án rồi chạy `python tools/build.py /path/to/wfs_data`. Giữ các thư mục api_capture và GeoJSON đúng cấu trúc. Đối chiếu lại dữ liệu IoT, ngày, bản tin, nhãn kỳ dự báo và các kiểm thử khi chuyển sang kỳ khác.
- Muốn dựng lại nền, dùng Python có GDAL/OGR và chạy `python tools/context.py /path/to/wfs_data /path/to/natural-earth /path/to/world_map.gpkg`. Cần hai lớp [Natural Earth 10m](https://github.com/nvkelso/natural-earth-vector/tree/master/10m_physical) ne_10m_lakes và ne_10m_rivers_lake_centerlines cùng lớp states_provinces trong gói QGIS world_map.gpkg.
- Để phát hành, dùng GitHub Pages với thư mục gốc của nhánh chứa bản dựng. Khi thay đổi phiên bản, cập nhật nhánh phát hành tương ứng.

## Ghi công

[Leaflet](https://leafletjs.com/) và [Inter](https://rsms.me/inter/) được lưu cục bộ cùng giấy phép trong vendor. Nền bản đồ tham khảo [Natural Earth](https://www.naturalearthdata.com/), [OpenStreetMap](https://www.openstreetmap.org/copyright) và [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9). Quyền sử dụng dữ liệu nguồn và dịch vụ nền thuộc các đơn vị tương ứng.
