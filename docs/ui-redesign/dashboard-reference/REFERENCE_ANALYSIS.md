# Phân tích giao diện tham chiếu

**ShuttleVN · Admin Dashboard và Application Shell · 29/11/2026**

## Nguồn quan sát

Playwright MCP **1.65.0** đã tải và render dashboard bằng Chromium headless ngày 29/11/2026. `browser_navigate` giữ nguyên URL đích. `browser_evaluate` ghi nhận **HTTP 200** và `document.readyState = complete`. Kiểm tra dùng `browser_evaluate`, `browser_resize`, `browser_take_screenshot` và thao tác qua các công cụ MCP. Phiên MCP chạy qua stdio từ bản cài cục bộ. Lần khởi chạy qua sandbox trả `spawn EPERM` (`errno -4048`) khi tạo tiến trình Node con. Lần chạy được cấp quyền đã khởi động MCP và tải trang. [Kindstep Dashboard](https://kindstep-six.vercel.app/dashboard)

Kindstep là nguồn tham chiếu chính về bố cục và phân cấp. Ba ảnh người dùng cung cấp cho thấy nhịp và mật độ tổng thể. Kích thước dưới đây là số đo xấp xỉ trên ảnh. Phần **Kiểm tra bằng Playwright MCP** ghi số đo bằng CSS px, dùng làm mốc cho thông số triển khai.

| Ảnh | Phần nhìn thấy |
| --- | --- |
| A · 1918 × 921 px | Shell desktop, sidebar, header, phần đầu dashboard và đầu hai panel ở hàng dưới. |
| B · 628 × 912 px | Header màn hình hẹp, tiêu đề, nhóm thao tác và toàn bộ lưới KPI. Phần dưới lưới chỉ thấy mép panel kế tiếp. |
| C · 315 × 292 px | Popover tài khoản đang mở ngay trên thẻ tài khoản ở chân sidebar. |

## Bố cục và phân cấp

| Khu vực | Quan sát trên ảnh |
| --- | --- |
| Khung desktop | Sidebar nền xám rất nhạt chiếm khoảng 340 px ở ảnh A. Khung làm việc trắng chiếm phần ngang còn lại, có viền và bo góc lớn ở hai góc trên. Header và nội dung nằm trong cùng khung. Mép trái nội dung cách khung khoảng 30 px. |
| Sidebar | Từ trên xuống gồm thương hiệu và nút biểu tượng dạng panel, một đường chia, ô tìm kiếm, nhóm menu, nhóm trợ giúp và thẻ tài khoản sát đáy. Mục Dashboard đang chọn có nền trắng, viền mảnh, bóng nhẹ và chữ đậm hơn. Icon nét và nhãn nằm trên cùng một hàng. |
| Header desktop | Cao khoảng 80 px trong ảnh. Tên workspace và tên trang ở trái, thanh tìm kiếm dạng pill ở giữa, cụm nút icon và avatar ở phải. Nhãn phím tắt xuất hiện cả ở thanh tìm kiếm trên header và trong sidebar. |
| Đầu trang | Tiêu đề lớn khoảng 40 px, phần tên người dùng có màu nhẹ hơn, tiếp theo là một dòng tóm tắt. Ba thao tác nằm bên phải cùng khối, hai nút viền và một nút nền đen. Mép đầu trang, KPI và các panel thẳng hàng theo cùng gutter. |
| Lưới KPI | Năm ô cùng chiều rộng trong một khung trắng, chung viền ngoài và có đường phân cách dọc. Mỗi ô có icon và nhãn, số lớn và ngữ cảnh ngắn, rồi dải chấm hoặc cột nhỏ ở đáy. Các số là điểm nhìn đầu tiên trong mỗi ô. |
| Panel ưu tiên | Một header chung và ba mục nằm cùng hàng, chia cột bằng đường kẻ. Mỗi mục đặt icon trạng thái cạnh tiêu đề, thông tin phụ bên dưới và thao tác ở hàng riêng. Panel bắt đầu cách lưới KPI khoảng 18 px. |
| Hàng dưới | Hai panel khoảng 63:37 với khe 17 px. Panel trái bắt đầu bằng header và bảng có hàng tiêu đề nền xám nhạt, avatar, nhãn trạng thái và các đoạn thể hiện tiến độ. Panel phải mở đầu bằng danh sách dọc có giờ, thông tin, vạch màu và nút hành động. Ảnh chỉ cho thấy phần đầu của hai panel. |

## Chữ, màu và bề mặt

- Kiểu chữ nhìn như sans-serif. Theo ảnh A, tiêu đề và số KPI khoảng 40 px, tiêu đề panel khoảng 20 px, nhãn và nội dung khoảng 15–18 px. Phân cấp dùng kích thước, độ đậm và khoảng trắng. Font và line-height đo được ghi ở phần live bên dưới.
- Nền trắng và xám nhạt chiếm phần lớn diện tích. Chữ chính gần đen, nhãn và mô tả dùng xám. Xanh lá, tím, xanh dương và đỏ/cam tập trung ở chỉ số, icon hoặc nhãn trạng thái. Một số số liệu có mũi tên hoặc cụm từ đi kèm màu.
- Nút và KPI có viền mảnh, khoảng 1 px trên ảnh. Nút bo khoảng 10–12 px, card khoảng 14–16 px, khung làm việc lớn bo khoảng 28 px. Bóng dưới các card và nút viền rất nhẹ. Popover tài khoản có bóng rõ hơn để tách khỏi bề mặt bên dưới.
- Padding KPI và header panel khoảng 24–26 px. Những vùng cùng cấp chia sẻ mép trái và mép phải, còn các đường chia nội bộ giúp phân vùng mà vẫn giữ một bề mặt liên tục.
- Dải chấm/cột KPI nhìn thấy như biểu đồ thu nhỏ. Ảnh cung cấp hình dạng, vị trí và màu; ý nghĩa theo trục, nguồn dữ liệu, hành vi khi trỏ hoặc chạm chưa xác định.

## Trạng thái tương tác và responsive trong ảnh

| Có thể xác nhận từ ảnh | Câu hỏi khi kiểm tra live |
| --- | --- |
| Mục Dashboard đang chọn, các nút nền đặc và viền, chấm đỏ trên icon, popover tài khoản đang mở với hành động cuối màu đỏ sau đường chia. | Hover, focus, pressed, disabled, loading, lỗi, thao tác phím và quy tắc đóng/mở popover. |
| Ở ảnh B, sidebar biến khỏi bố cục chính. Header còn nút menu, tên trang, nút tìm kiếm dạng icon, chuông và avatar. Đầu trang chuyển thành tiêu đề/mô tả trên, thao tác xuống hàng riêng. Gutter khoảng 19 px, tiêu đề khoảng 32 px. | Breakpoint chính xác, cơ chế mở sidebar, nút thu gọn desktop, cuộn/sticky, hành vi của phím tắt và điều hướng workspace. |
| KPI trên ảnh B chuyển thành hai cột cho bốn ô đầu, ô thứ năm chiếm cả hàng. Viền ngoài và các đường chia vẫn liên tục. | Lưới trên điện thoại hẹp hơn, cách xếp các panel phía dưới, cách bảng phản hồi khi thiếu chỗ, hỗ trợ zoom và trình đọc màn hình. |

## Kiểm tra bằng Playwright MCP

### DOM, kiểu chữ và bố cục

| Khu vực | Quan sát trong trình duyệt |
| --- | --- |
| Shell desktop ở 1920 × 940 | `aside` cố định ở trái, rộng **270 px**, padding bên trong `24px 20px 20px`. Khung trắng bắt đầu ở `x=272`, `y=10`, viền **1 px** và radius **24 px**. `main` có padding `24px 24px 40px`. Khi cuộn cửa sổ 400 px, sidebar và header đều ở `y=0`. |
| Điều hướng | Có skip link ở lần Tab đầu, với focus outline **2 px**. Sidebar dùng `aside` và `nav`. Link Dashboard có `aria-current="page"`, hàng cao **44 px**, radius **10 px**, chữ weight **600**, lớp nền trắng kèm viền và bóng nhẹ. Nút thu gọn đổi rail từ **270 px** còn **76 px** và nút mở rộng khôi phục kích thước ban đầu. |
| Header và thao tác | `header` sticky, cao **64 px**, padding ngang **24 px**, nền trắng 85% và `backdrop-filter: blur(8px)` ở desktop. Nút tìm kiếm desktop **400 × 40 px** ở 1920 px. Nút thông báo **36 × 36 px**, các nút hành động đầu trang cao **36 px**, radius **8 px**. |
| Typography | `GeistSans` tải được và dùng cho body, cỡ **16/24 px**, weight **400**. `h1` dùng family khai báo `gothic`, weight **600**, **30/36 px** từ 640 px và **24/36 px** ở 639 px. KPI **30/36 px**, weight **600**, `tabular-nums`. Tiêu đề panel **16/20 px**, weight **600**. Mô tả đầu trang **14/20 px**, tiêu đề cột **12/16 px**. |
| Bề mặt | Canvas `#F9F9F9`, panel `#FFFFFF`, chữ/CTA chính `#161618`, chữ phụ `#858585` và viền chính `#E6E8EA`. KPI và panel radius **12 px**, viền **1 px**, bóng `0 1px 2px` đen 5%. Chữ phụ trên trắng đạt khoảng **3,69:1** và tiêu đề bảng trên `#FAFAFA` khoảng **3,54:1**. Đề xuất ShuttleVN dùng màu chữ phụ tối hơn. |
| KPI và panel ưu tiên | Lưới KPI là `section` chứa **5 link** có nhãn truy cập. Ở 1920 px, cụm cao **158 px**, mỗi ô có padding **20 px**, đường chia **1 px** và vùng chấm/cột **32 px** được đánh dấu `aria-hidden`. Panel ưu tiên theo sau cách **14 px**. Header panel có padding `20px 20px 16px`, các mục có padding `16px 20px`. Nguồn và phép tính của các biểu đồ nhỏ chưa được xác minh. |
| Panel và bảng | Hai cột đo được **1125/434 px** ở 1920 px và **645/434 px** ở 1440 px, khe **14 px**. Bảng dùng `table`, `thead` và `th`; hàng đầu cao **40 px**, hàng dữ liệu đầu **57 px**. Bảng ở 390 px đo **667 px** trong vùng cuộn rộng **341 px**. Ở 1920 px, bảng hiện thêm cột điều phối viên. Bên dưới còn có khu vực yêu cầu chờ xem và hoạt động. |

### Responsive đã đo

| Cặp chiều rộng kiểm tra | Hành vi quan sát |
| --- | --- |
| 1279 / 1280 px | Từ một cột sang hai cột trong hàng bảng và lịch họp. Nút workspace xuất hiện ở header tại 1280 px. |
| 1023 / 1024 px | Tại 1023 px, sidebar desktop ẩn, header có nút menu, KPI hai cột với ô thứ năm chiếm cả hàng. Tại 1024 px, sidebar cố định và KPI lên năm cột. |
| 767 / 768 px | Tại 767 px, tìm kiếm dạng icon và các mục ưu tiên xếp một cột. Tại 768 px, tìm kiếm dạng pill và các mục ưu tiên chia ba cột. |
| 639 / 640 px | Gutter tăng từ **16** lên **24 px**, tiêu đề từ **24** lên **30 px** và nhóm thao tác chuyển từ hàng dưới lên cạnh tiêu đề ở bố cục được thử. |
| 479 / 480 px | Tại 479 px, KPI xếp một cột. Tại 480 px, lưới hai cột và ô cuối chiếm cả hàng. |
| 628 / 390 / 320 px | 628 px có tìm kiếm dạng icon, chuông, tin nhắn và avatar trong lần kiểm tra live. Ở 390 và 320 px, nút tin nhắn ẩn, KPI và panel xếp dọc. Tại các viewport đã đo, chiều rộng cuộn của trang không vượt chiều rộng viewport; bảng có vùng cuộn riêng. |

### Tương tác đã thử

- Popover tài khoản mở phía trên thẻ, đo **230 × 163 px**, radius **12 px**, nền trắng và hai lớp bóng. Escape và click bên ngoài đều đóng popover. Khi đóng bằng Escape, focus ở lại nút tài khoản.
- Phím `/` và `Ctrl+K` mở hộp thoại tìm kiếm và đưa focus vào ô nhập. Escape đóng hộp thoại trong hai lần thử.
- Nút menu ở 390 px mở một `aside` mobile rộng **290 px** kèm backdrop. Focus vẫn ở nút mở và drawer vẫn hiện sau lần thử Escape. Kế hoạch ShuttleVN có tiêu chí đưa focus vào drawer, đóng bằng Escape và trả focus về nút mở.
- Kiểm tra thực hiện trên Chromium headless với resize viewport. Chưa xác minh thiết bị cảm ứng thật, trình đọc màn hình, zoom, các thao tác ghi dữ liệu và trạng thái lỗi/loading của sản phẩm.

## Phase 3 · Motion đo trên trình duyệt

Playwright MCP 0.0.86 chạy Chromium tại 1440×900, 768×844 và 390×844. Thao tác gồm hover, giữ nút chuột, mở bằng click/phím tắt, Escape, click backdrop và điều hướng sang `/intake` hoặc `/participants`. Đọc computed style trước/trong/sau, CSS transition và animation, `getAnimations()`, tham số truyền vào Web Animations API và mẫu `requestAnimationFrame`. Các thời lượng CSS/WAAPI dưới đây là giá trị đọc trực tiếp. Dấu `≈` chỉ thời lượng hoặc biên độ suy từ các frame, đặc biệt với transform do spring chạy ngoài CSS. [Kindstep Dashboard](https://kindstep-six.vercel.app/dashboard)

`Standard` là `cubic-bezier(0.4, 0, 0.2, 1)`, `Arrive` là `cubic-bezier(0.22, 1, 0.36, 1)` và `Leave` là `cubic-bezier(0.55, 0, 1, 0.45)`. Delay bằng 0 ở các control và lớp phủ chính đã đo. Transform-origin mặc định là tâm nếu bảng không ghi khác.

| Thành phần | Kindstep đo và quan sát | ShuttleVN trước → sau | Quyết định và rủi ro |
| --- | --- | --- | --- |
| Rail desktop và khung | `width` 270↔76 px và `margin` khung 300 ms Arrive. Padding rail 20↔12 px, 300 ms Standard. | Đổi kích thước tức thì → transition `width` và `padding` 300 ms, khung đi cùng qua flex. | Width là thay đổi hình học có chủ đích duy nhất. Giữ padding, width và điểm cuối đã duyệt. |
| Navigation | Màu và transform 150 ms Standard, nhấn `scale(.98)`, icon hover `scale(1.1)` trong 300 ms Arrive. | Màu 150 ms → thêm press và icon hover, giữ màu hover/pressed của ShuttleVN. | Chỉ icon di chuyển khi hover. Nhấn luôn có phản hồi màu, gồm reduced motion. |
| Header search | Nền/bóng 200 ms Standard, nhấn `.99` tức thì, icon hover `rotate(-12deg) scale(1.1)` trong 300 ms Arrive. | Màu 150 ms → phản hồi 200 ms và cùng transform. | Giữ vị trí nút, shortcut và focus ring hiện có. |
| Nút và phân trang | Màu/bóng 200 ms Standard. Nút mẫu hover `y≈−1px`, giữ nút `scale(.96)`. | `transition-all` 150 ms, press `.98` → thuộc tính cụ thể trong 200 ms, press `.96`. | Giữ vùng hover đứng yên. Đo độc lập xác nhận dịch −1 px có thể làm mất hover tại mép nút. |
| Card tương tác | Nền con `opacity 0→1`, `scale(.95)→1` trong 300 ms Arrive. Nội dung con nhấn `.97` trong 150 ms Arrive. Card gốc đứng yên. | KPI đơn chờ đổi viền 150 ms → phản hồi trên lớp nền/nội dung con theo cùng thời lượng và scale. | Dùng token warning hiện có. Card tĩnh và card dữ liệu vẫn đứng yên. |
| Input, select | Search input `transition-duration:0s`. Input lọc của Intake/Participants 150 ms Standard, có `border-color` và `box-shadow`. Native select tương ứng chưa xác minh. | Transition màu 150 ms → ô từ khóa hiển thị focus tức thì, field dùng chung chuyển nền/viền/vòng focus trong 150 ms. | Input lọc là mẫu áp dụng cho field dùng chung. Menu của native select do trình duyệt quản lý. |
| Dropdown | Filter Participants dùng fade WAAPI 350 ms, spring có overshoot khoảng 1,04 ở tiến độ alpha. Panel khởi đầu gần `y−4px scale(.92)`, origin trên phải. Escape không đóng Filter trong lần thử. | Lịch custom mở tức thì → 350 ms, offset 4 px hướng từ trigger, scale `.92→1`. | Nội suy cho date picker theo vị trí thực, origin cạnh gần trigger. Giữ cách đóng riêng của lịch. |
| Popover tài khoản | Panel `y≈+4px scale(.92)→1`, fade WAAPI 350 ms spring, origin dưới trái. Các mục fade 180 ms Arrive với delay 0/20/40/80 ms. Close fade 120 ms Leave và thu nhẹ. | Hiện/ẩn tức thì → `opacity` và `transform` 350/120 ms. | Rút gọn spring thành `linear()` lấy mẫu. Giữ item sẵn dùng ngay và bỏ stagger. Khi đóng, panel inert ngay, kết thúc phần nhìn độc lập. |
| Search modal và dialog | Backdrop `0→1` 260 ms `ease-out`. Panel từ `y−10px scale(.96) opacity:0`, transform ổn định khoảng 350 ms, fade WAAPI 500 ms spring. Close panel 120 ms đến `y−4px scale(.98) opacity:0`, backdrop 180 ms Leave. Gợi ý có stagger 50 ms +20 ms/mục. | Overlay mở/đóng tức thì → native backdrop 260 ms, panel 500 ms fade và 350 ms transform. | Quick Lookup là đối chiếu trực tiếp. Các dialog nghiệp vụ và dialog lồng nội suy cùng cách mở. Native close, focus restoration và khóa cuộn kết thúc ngay, giữ nguyên vòng đời modal. Bỏ stagger trên dữ liệu tra cứu. |
| Drawer mobile và backdrop | Drawer rộng 290 px, đi từ `x−290px→0`, overshoot `≈3px`, ổn định `≈460ms`. Exit đi ngược về trái, unmount `≈230ms`. Backdrop fade 260/180 ms. | Hiện/ẩn tức thì → slide từ ngoài trái, exit đảo hướng và fade backdrop. | Dùng curve `linear()` nội suy cho enter và Leave cho exit. Drawer đóng trở thành inert ngay. Bỏ stagger các nhóm menu để Tab và focus luôn theo trạng thái thật. |
| Tooltip | Mục thu gọn dùng `title` gốc, không có transition CSS của tooltip. | Tooltip hover/focus riêng, hiện/ẩn tức thì → duy trì. | Giữ tooltip dùng bàn phím và Escape đã nghiệm thu. |
| Bảng | Row hover `transition-colors` 150 ms Standard. Bảng Dashboard có keyframe `fade` 180 ms Arrive với delay hàng đầu 60 ms. Đổi tab Intake ghi nhận row exit fade 300 ms. | Row hover 100 ms → 150 ms, bảng và kết quả giữ DOM theo dữ liệu. | Bỏ stagger và exit theo từng dòng để tránh trì hoãn bộ lọc, phân trang và chạy lại khi refetch. |
| Tabs | Tab Intake/Participants `transform` 150 ms Standard, nhấn `.96`. Không thấy transform panel toàn trang khi đổi tab. | Nút chọn chế độ/nhóm theo dùng màu và timing cục bộ → 150 ms và `.96`. | Áp dụng cho nhóm report, chế độ sân và ngày trong dialog. Giữ bàn phím và semantics hiện có. |
| Điều hướng trang | `main` không animation. Wrapper nội dung `/intake` có `fade` 180 ms Arrive, delay 0. Một số khối con Dashboard có `rise` 320 ms và biểu đồ trang trí `grow-y` 420 ms. | Chuyển route trực tiếp → giữ. Biểu đồ nghiệp vụ bỏ tween dữ liệu cũ. | Giữ nội dung đọc được ngay, tránh khởi động lại chuyển động khi query đổi. |
| Loading và reduced motion | Không bắt được skeleton/spinner tương ứng khi đổi route, kể cả khi làm chậm request RSC. Reduced motion đưa CSS duration về 0,01 ms và loại transform Search, trong khi fade WAAPI backdrop/gợi ý vẫn được gọi. | Pulse/spin hiện có theo trạng thái tải → giữ ở normal, dừng ở reduced, giữ trạng thái tải và disabled. | Chưa xác minh motion loading của Kindstep. ShuttleVN tắt chuyển động không thiết yếu, giữ feedback màu và focus. |

Các curve spring chính được đo qua WAAPI cho opacity và qua mẫu frame cho phần dịch chuyển. ShuttleVN dùng nội suy CSS, nên các điểm giữa không trùng từng frame. CSS animation cho fade dùng keyframes `opacity 0→1`. Transition drawer và popover lấy trạng thái đang hiển thị khi đảo chiều. Kiểm tra dùng viewport giả lập trong Chromium. Thiết bị cảm ứng thật, các engine khác và mã spring nội bộ của Kindstep chưa được xác minh.

## Ánh xạ sang ShuttleVN

| Mẫu tham chiếu | Ánh xạ đề xuất |
| --- | --- |
| Rail sáng và panel làm việc trắng | Giữ cấu trúc hai vùng trên desktop. Dùng logo, menu, liên kết và quy tắc vai trò sẵn có của ShuttleVN. |
| Tìm kiếm nổi bật trong header | Một điểm mở Tra cứu nhanh dùng nút pill trên desktop và icon trên mobile. Giữ phím tắt hiện tại. |
| Đầu trang mạnh và KPI liền khối | Giữ tiêu đề vận hành và ngày nghiệp vụ. Áp dụng khung liền mạch cho đúng ba KPI hiện có. |
| Panel việc ưu tiên dưới KPI | Dùng vùng đơn cần xử lý gấp và đường dẫn hiện có đến hàng chờ. Giữ từng đơn theo dữ liệu và thứ tự API đang cung cấp. |
| Hai panel bất đối xứng, bảng gọn | Ở 1440 px, **645 + 14 + 434 px** tương ứng khoảng **60:40** giữa hai panel. Ở 1920 px, **1125 + 14 + 434 px** tương ứng **72:28**. Cột phải đo được **434 px** ở cả hai mẫu. ShuttleVN dùng cột phải ổn định và cột doanh thu co giãn từ 1280 px, bảng sử dụng sân bên dưới. |
| Popover gắn với thẻ danh tính | Dùng tên, email/chức danh và chữ cái avatar của ShuttleVN. Hai hành động hiện có là Hồ sơ cá nhân và Đăng xuất. |

ShuttleVN đã duyệt sidebar desktop **270 px** khi mở và **76 px** khi thu gọn dựa trên số đo Kindstep. Nút chuyển trạng thái thuộc Phase 2 và độc lập với drawer mobile. Các vùng chuyển workspace, thông báo, lịch họp và gợi ý AI nằm ngoài luồng vận hành hiện có của Admin Dashboard. ShuttleVN dùng forest green cho hành động chính và giữ biểu đồ trong các panel có dữ liệu thực, với đơn vị và nhãn riêng. [Design System đã duyệt](DESIGN_SYSTEM.md)
