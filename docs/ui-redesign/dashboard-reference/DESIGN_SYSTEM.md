# Design System cho Admin Dashboard

**ShuttleVN · Đã phê duyệt · 29/11/2026**

Phạm vi phần nhìn đã duyệt gồm `/dashboard` và shell dùng chung cho Admin/Employee, cùng sidebar desktop thu gọn. Phase 3 áp dụng quy tắc motion cho toàn bộ UI dưới Application Shell. Bố cục và cách trình bày Dashboard đang chạy là mốc nghiệm thu. Các đề xuất hình học dưới đây được giữ làm tham chiếu lịch sử. [Design System đã phê duyệt](../DESIGN_SYSTEM.md) · [DESIGN.md](../DESIGN.md)

## Định hướng và căn cứ

Quản trị viên cần nhận ra tình hình trong ngày và tìm đơn cần xử lý ngay. Nhân viên dùng cùng shell để vào lịch sân, hàng chờ, thanh toán và tra cứu ở quầy. Bố cục dùng rail sáng, panel làm việc trắng, một hàng KPI liền mạch và hàng chờ ưu tiên sát bên dưới. Đường chia giữa các ô giúp quét số liệu mà vẫn giữ chung một bề mặt. [Phân tích ảnh tham chiếu](REFERENCE_ANALYSIS.md)

Số đo CSS từ Playwright MCP là mốc cho kích thước và khoảng cách. Ba ảnh Kindstep là mốc cho nhịp bố cục và phân cấp thị giác. ShuttleVN giữ vùng bấm tối thiểu 44 px cho các nút shell và thao tác dashboard, cùng chữ phụ sẫm hơn để đạt mục tiêu tương phản. [Kết quả kiểm tra live](REFERENCE_ANALYSIS.md#kiểm-tra-bằng-playwright-mcp)

UI UX Pro Max trả về **Data-Dense Dashboard** từ truy vấn `operations analytics dashboard minimal --design-system`. Các đặc điểm phù hợp là lưới KPI, bảng dễ quét, mật độ có kiểm soát và hiệu ứng nhẹ. Truy vấn `keyboard focus modal --domain ux` và `accessible bar chart --domain chart` bổ sung quản lý focus, nhãn giá trị và phương án đọc dữ liệu bằng chữ. Truy vấn `responsive navigation --stack nextjs` xác nhận dùng lại `next/link` cho điều hướng nội bộ. Đề xuất dùng bố cục của ảnh, màu của ShuttleVN và font đang tải trong dự án thay cho pattern landing page Enterprise Gateway, bảng màu navy/amber và cặp font Fira từ kết quả tổng hợp. [UI UX Pro Max trong repo](../../../.agents/skills/ui-ux-pro-max/SKILL.md)

Rà soát cuối bằng truy vấn `responsive content density --domain ux` và `touch target size --domain ux` xác nhận cách xử lý bảng cuộn cục bộ, nội dung dài và vùng bấm. **44 CSS px là tiêu chí tiện dụng của ShuttleVN** cho những nút trong phạm vi. [UI UX Pro Max trong repo](../../../.agents/skills/ui-ux-pro-max/SKILL.md)

### Thứ tự áp dụng

| Ưu tiên | Nguồn | Quy tắc áp dụng |
| --- | --- | --- |
| 1 | Phạm vi và nghiệp vụ hiện hành | Mã nguồn, quyền, API và dữ liệu hiện có xác định hành vi phải bảo toàn. Quyết định duyệt của người dùng xác định phần triển khai. |
| 2 | Design System Dashboard Reference đã duyệt | Áp dụng các điều chỉnh có ghi tại đây cho phần nhìn của `/dashboard` và shared shell. Kindstep là căn cứ chính của geometry và visual hierarchy. |
| 3 | `docs/ui-redesign/DESIGN_SYSTEM.md` (v1.1.0) | Quy chuẩn đã duyệt cho màu ngữ nghĩa, component và những thuộc tính chưa có điều chỉnh cục bộ. Tài liệu dùng `#087F5B`/`#066649` và Inter/Be Vietnam Pro, khớp mã hiện tại. |
| 4 | `docs/ui-redesign/DESIGN.md` (v2.1.0) | Định hướng thiết kế rộng hơn. Các lựa chọn `#059669`, Hanken Grotesk và JetBrains Mono trong tài liệu này không được đưa vào đợt redesign dashboard. |

`src/app/layout.tsx` xác nhận font đang tải. `src/app/globals.css` và `tailwind.config.mts` xác nhận hai nơi khai báo token/utility hiện hành, với neutral toàn cục `#FDF8F8`, chữ `#172F4D` và brand `#087F5B`/`#066649`. Triển khai dự kiến dùng lại biến brand/status, thêm neutral dưới `.admin-shell` và giới hạn quy tắc riêng cho Dashboard tại wrapper trang. Giữ nguyên bảng màu toàn cục và mapping utility để tránh đổi giao diện ngoài phạm vi. [Quy chuẩn v1.1.0](../DESIGN_SYSTEM.md) · [Định hướng v2.1.0](../DESIGN.md) · [Font loader](../../../src/app/layout.tsx) · [Global CSS](../../../src/app/globals.css) · [Tailwind config](../../../tailwind.config.mts)

## Token đã duyệt

Phase 1 khai báo token bề mặt, chữ và kích thước dưới `.admin-shell` trên wrapper AdminLayout. `--admin-panel` tham chiếu `--color-surface-card`. Font tham chiếu `--font-inter` và `--font-display`. Thương hiệu và trạng thái dùng trực tiếp các biến ngữ nghĩa hiện có trong `globals.css`. Các phase sau áp dụng token vào phần nhìn của shell và dashboard. [Khai báo CSS](../../../src/app/globals.css)

| Vai trò | Giá trị | Áp dụng |
| --- | --- | --- |
| `--admin-canvas` | `#F7F8F7` | Nền ngoài và sidebar |
| `--admin-panel` | `#FFFFFF` | Khung nội dung, header, card, popover |
| `--admin-subtle` | `#F0F2F1` | Nút tra cứu pill, hover nhẹ, hàng tiêu đề bảng |
| `--admin-ink` | `#181C1A` | Tiêu đề, số KPI, chữ chính |
| `--admin-ink-secondary` | `#505A54` | Mô tả, nhãn điều hướng, nhãn số liệu |
| `--admin-ink-muted` | `#5F6B64` | Metadata, phím tắt và chú giải |
| `--admin-line` | `#DDE3DF` | Viền vùng và đường chia trang trí |
| `--admin-control-line` | `#7C8981` | Ranh giới khi cần để nhận biết control |
| Forest green · `--color-brand-strong` | `#066649` | Nút chính, nhãn mục đang chọn, link nhấn chính |
| Emerald · `--color-brand-primary` | `#087F5B` | Vòng focus, cột doanh thu, thanh giờ hoàn thành |
| `--color-brand-active` / `--color-brand-subtle` | `#05523A` / `#E8F6EF` | Pressed và nền chọn/trạng thái thành công |
| Warning | `#A45A0B` / `#FFF4E2` | Đơn chờ xử lý, kèm chữ |
| Danger | `#B42332` / `#FFF0F1` | Lỗi, đăng xuất, kèm chữ |
| Info | `#245B99` / `#EBF2FA` | Badge trạng thái thông tin theo ánh xạ hiện có |

Các cặp màu đặc tính theo công thức tương phản WCAG gồm chữ chính/trắng **17,22:1**, chữ phụ/canvas **6,73:1**, chữ nhạt/nền subtle **4,95:1**, trắng/forest **6,99:1**, forest/nền chọn **6,28:1**, warning/nền warning **4,77:1**, danger/nền danger **5,88:1**, info/nền info **6,14:1**. Viền control trên nền trắng đạt **3,65:1**, trên subtle đạt **3,25:1**. Văn bản nhỏ trên nền subtle hoặc nền chọn dùng forest green vì emerald trên hai nền này chỉ đạt **4,45:1** và **4,49:1**. Kiểm lại màu thực tế sau khi CSS được render, gồm hover, focus và biểu đồ.

## Chữ, khoảng cách và khung

| Hạng mục | Quy ước |
| --- | --- |
| Font | Dùng Be Vietnam Pro đã nạp cho thương hiệu và tiêu đề trang. Inter dùng cho điều hướng, nhãn, tiêu đề panel, số và bảng. Căn số bằng `tabular-nums`. Kiểm tra dấu tiếng Việt, dấu phân tách và ký hiệu tiền tệ khi xuống dòng. |
| Tiêu đề trang | **24/36 px** dưới 640 px, **30/36 px** từ 640 px, weight 600. Một `h1` cho Dashboard. |
| Số KPI | **30/36 px**, weight 600. Cho phép xuống dòng tại khoảng trắng nếu giá trị dài. Giữ toàn bộ số tiền và dấu phân tách. |
| Các cấp còn lại | Panel **16/20 px** weight 600, tên trang ở header **16/24 px** weight 600. Base **16/24 px**, nhãn và nội dung thao tác **14/20 px**, tiêu đề bảng **12/16 px**. Metadata nhiều dòng dùng **12/18 px** để dễ đọc tiếng Việt. |
| Khoảng cách | Gutter **16 px** dưới 640 px, **24 px** từ 640 px, theo số đo Kindstep. Khe giữa các panel và hai cột phân tích **14 px**. Dùng **20 px** cho padding KPI và header panel, giảm xuống **16 px** ở màn dưới 480 px khi cần chỗ cho chữ/số. |
| Hình học | Radius **8 px** cho control thường, **10 px** cho mục nav và thẻ tài khoản, **12 px** cho card/popover, **24 px** cho khung desktop. Pill tra cứu desktop dùng bán kính tròn. Viền 1 px, bóng card `0 1px 2px rgb(24 28 26 / 0.05)`, bóng popover `0 8px 24px rgb(24 28 26 / 0.12)`. |

Áp dụng mobile-first theo chiều rộng CSS. Các breakpoint dưới đây là quyết định của ShuttleVN dựa trên số lượng ô, nhãn tiếng Việt và diện tích làm việc cần sau khi trừ sidebar.

| Chiều rộng | Shell | Dashboard |
| --- | --- | --- |
| 320–479 px | Header 64 px, drawer, tra cứu dạng icon, gutter 16 px | KPI một cột, ngày nằm dưới tiêu đề, các panel xếp dọc |
| 480–639 px | Shell mobile, gutter 16 px | KPI hai cột, ô thứ ba chiếm cả hàng, các panel xếp dọc |
| 640–767 px | Shell mobile, gutter 24 px | KPI hai cột, ô thứ ba chiếm cả hàng, ngày có thể nằm cạnh tiêu đề khi đủ chỗ |
| 768–1023 px | Drawer, tra cứu dạng pill, gutter 24 px | KPI ba cột, các panel xếp dọc |
| 1024–1279 px | Sidebar mặc định **270 px**, thu gọn **76 px**, header 64 px, khung inset 10 px theo cạnh trên/phải, gutter 24 px | KPI ba cột, hai panel phân tích xếp dọc |
| Từ 1280 px | Giữ hình học shell ở mốc 1024 px, gồm cả hai phía 1439/1440 px | Doanh thu ở cột trái co giãn, giờ dùng sân ở cột phải mục tiêu **434 px**, khe **14 px**. Bảng sử dụng sân chiếm trọn bề ngang. |

Khung làm việc dùng phần ngang còn lại với `min-width: 0`. Trang dùng cuộn dọc tự nhiên; sidebar cuộn riêng phần danh sách khi chiều cao ngắn, giữ khối tài khoản còn truy cập được. Vùng bảng được phép cuộn ngang độc lập khi cần giữ đủ cột. Các panel phân tích co theo độ rộng container và hiển thị lại thành cột ở màn hẹp.

Ở mốc 1440 px, Kindstep đo được **645/434 px**; ở 1920 px, **1125/434 px**. Phương án dùng cột phải 434 px để tên sân, hai hàng “Giờ đặt”/“Hoàn thành”, giá trị và thanh tiến độ có độ rộng ổn định. Cột doanh thu nhận phần còn lại cho tổng VND, điều khiển nhóm và trục. Biểu đồ dùng khoảng ngày hiện có nên có thể chỉ có một kỳ. Giữ chiều cao biểu đồ hiện tại và bề rộng cột dữ liệu có giới hạn, tránh kéo giãn nội dung khi số sân làm panel bên phải cao hơn. Kiểm độ rộng và khoảng trống với dữ liệu thật ở 1280, 1440 và 1920 px. [Số đo hai panel](REFERENCE_ANALYSIS.md#kiểm-tra-bằng-playwright-mcp)

Sidebar desktop mặc định mở **270 px** và có nút chuyển sang **76 px**. Tái sử dụng `AdminSidebar`, giữ nguyên điều hướng, vai trò và trạng thái mục hiện tại. Mỗi mục icon-only phải có tên truy cập và tooltip phù hợp khi hover và focus. Trạng thái desktop độc lập với drawer mobile. Phase 1 khai báo hai chiều rộng; Phase 2 triển khai tương tác. [Sidebar desktop đã duyệt](DASHBOARD_REDESIGN_PLAN.md#sidebar-desktop-thu-gọn-đã-duyệt)

## Mẫu thành phần và trạng thái

| Thành phần | Mẫu đề xuất |
| --- | --- |
| Sidebar | Logo ShuttleVN ở đầu, ba nhóm hiện có, icon Material Symbols Outlined 18–20 px và nhãn đủ nghĩa. Link cao tối thiểu 44 px, có mục đang chọn tương phản rõ, viền nhẹ, forest green và `aria-current="page"`. |
| Tài khoản và popover | Thẻ trắng có avatar chữ cái, tên, email/chức danh và nút mở. Popover mở về phía còn đủ chỗ, viền rõ, đường chia trước Đăng xuất. Dùng disclosure với nút/link và thứ tự Tab tự nhiên. Giữ thẻ trong drawer ở mobile. |
| Header và Tra cứu nhanh | Tên trang dựa vào nhãn điều hướng đã có. Trang chi tiết hoặc đường dẫn chưa có nhãn dùng tên khu vực quản trị. Tra cứu dùng cùng nút và modal ở mọi kích cỡ. Nút có tên truy cập, vùng bấm ≥44 px và hint phím tắt ở nơi đủ chỗ. |
| Đầu trang | “Bảng điều khiển” và mô tả vận hành ở trái. Ngày nghiệp vụ lấy từ summary, trình bày như thông tin có icon lịch. Ngày có thể xuống hàng theo độ rộng. |
| KPI | Một card trắng, viền chia nội bộ, các ô cao tối thiểu **128 px** và tự tăng khi nội dung xuống dòng. Mức này giữ mật độ hiện hành. Kindstep đo **158 px** gồm vùng đồ họa **32 px**. ShuttleVN hiển thị ba KPI hiện có theo thứ tự doanh thu, đơn chờ, lượt đặt, với nhãn/icon → số → ngữ cảnh. Chỉ ô đơn chờ là link; dùng dấu hiệu điều hướng và sắc amber ở nhãn/ngữ cảnh tương ứng. |
| Hàng chờ ưu tiên | Header section và đường dẫn “Xem tất cả yêu cầu”, nội dung chia hàng. Tên khách và thông tin đơn bên trái; trạng thái và tiền bên phải hoặc xuống dòng khi hẹp. Hiện đủ giờ chơi, sân, mã đơn, ngày, trạng thái và tổng tiền. Hàng tương tác mở chi tiết đơn hiện có. |
| Doanh thu và giờ sử dụng sân | Header, đường chia, nội dung căn lề nhất quán. Giữ cột doanh thu Recharts và thanh giờ đặt/hoàn thành, tên sân, giá trị và đơn vị. Doanh thu có tổng VND, nhóm ngày/tháng và giá trị từng kỳ đọc được bằng chữ; tooltip bổ sung giá trị hiện có. Giờ đặt và hoàn thành luôn có nhãn và số, màu chỉ hỗ trợ. |
| Bảng sử dụng sân | Đầu bảng **40 px**, hàng dữ liệu và hàng tổng tối thiểu **44 px** vì các ô chủ yếu là số. Nền đầu bảng subtle, chữ có độ tương phản, số căn phải và `th scope="col"`. Vùng cuộn có tên và có thể thao tác bằng bàn phím khi cần. Giữ header/footer sticky bên trong vùng bảng. |
| Feedback | Skeleton kế thừa lưới và heading thực, khối loading có tên, `aria-busy` và giảm chuyển động theo hệ thống. Lỗi summary giữ retry, phân biệt số 0 hợp lệ với dữ liệu chưa tải. Trống theo từng khu vực, dùng câu ngắn về lý do hoặc thao tác liên quan sẵn có. |

Hover và pressed đổi nền/viền mà không làm dịch bố cục, trong khoảng 150–200 ms. `:focus-visible` có viền 2 px và khoảng đệm rõ, tránh cắt tại mép card và che bởi sticky header. Nút vô hiệu hóa giữ nhãn dễ đọc. Drawer đưa focus vào trong, giới hạn Tab, đóng bằng Escape/nút đóng/backdrop và trả focus hợp lý. Khi có nhiều lớp, Escape đóng lớp trên cùng. Giữ thứ tự DOM theo luồng đọc, hỗ trợ zoom và `prefers-reduced-motion`, không dùng màu đơn độc để diễn đạt trạng thái. [Kế hoạch triển khai và kiểm thử](DASHBOARD_REDESIGN_PLAN.md)

## Motion của Application Shell và Admin UI

Các giá trị dùng chung đặt trong `.admin-shell`. Easing chuẩn là `cubic-bezier(0.4, 0, 0.2, 1)`, easing tới là `cubic-bezier(0.22, 1, 0.36, 1)` và easing rời là `cubic-bezier(0.55, 0, 1, 0.45)`. Chuyển giữa hai trạng thái trực tiếp bắt đầu với delay 0. [Số đo Kindstep và bảng ánh xạ](REFERENCE_ANALYSIS.md#phase-3--motion-đo-trên-trình-duyệt) · [CSS motion](../../../src/app/%28admin%29/admin-motion.css)

| Nhóm | Quy tắc triển khai |
| --- | --- |
| Feedback | Viền, nền, chữ và focus field 150 ms easing chuẩn. Button và pagination 200 ms, press `.96`. Nav và tài khoản press `.98`. Search press `.99`, ô từ khóa hiện focus ngay. Icon nav hover `scale(1.1)`, icon search thêm `rotate(-12deg)`, 300 ms easing tới. |
| Card hành động | Lớp nền con 300 ms từ `opacity:0, scale(.95)` đến trạng thái đủ, easing tới. Nội dung con press `.97` trong 150 ms. Vùng click và bố cục giữ ổn định. |
| Rail và drawer | Rail desktop 270↔76 px, 300 ms easing tới cho width và easing chuẩn cho padding. Drawer mobile từ `translateX(-100%)` về 0, 460 ms spring nội suy, ra 230 ms easing rời. Backdrop 260/180 ms. |
| Popover | Tài khoản vào 350 ms từ `y:4px, scale(.92), opacity:0` với spring lấy mẫu. Thoát 120 ms, panel inert ngay. Lịch dùng chung spring 350 ms với offset ±4 px lấy từ vị trí của trigger. |
| Dialog Tra cứu | Panel vào từ `y:-10px, scale(.96)` trong 350 ms và fade 500 ms, cùng hướng giảm tốc theo spring lấy mẫu. Backdrop native fade 260 ms `ease-out`. CSS bắt đầu khi dialog mở. Điều khiển đóng, focus, Escape và khóa cuộn cập nhật theo thao tác hiện tại. |
| Tải, dữ liệu và reduced motion | Giữ skeleton và spinner đang có. Khi giảm chuyển động, hiện ngay trạng thái cuối, bỏ spatial motion, fade và vòng lặp. Phản hồi màu, focus ring, trạng thái loading và disabled vẫn nhìn thấy. Refetch cập nhật dữ liệu trực tiếp, không khởi động lại tween của biểu đồ hoặc animation của hàng. |

Chuyển động trang trí như stagger, nảy của nút khi hover và toàn trang fade không thuộc bộ quy tắc. Drawer và popover dùng transition để tiếp tục từ trạng thái đang hiển thị nếu thao tác đảo chiều. Nơi trình duyệt chưa hỗ trợ `interactivity: inert`, đóng tức thì để bảo toàn thao tác bàn phím.
