# Kế hoạch redesign Admin Dashboard và Application Shell

**ShuttleVN · Phương án đã duyệt · 29/11/2026**

Kết quả mong muốn là quản trị viên nhận ra số đơn chờ, mở đúng đơn và đối chiếu tình hình trong ngày ngay từ dashboard. Nhân viên tiếp tục vào các trang được cấp quyền và tra cứu đơn qua cùng một shell. Người dùng đã nghiệm thu Phase 2 và 2.1, duyệt bố cục và nội dung Dashboard hiện tại, đồng thời thay phạm vi Phase 3 bằng motion cho Admin/Employee theo Kindstep. [Phân tích reference](REFERENCE_ANALYSIS.md) · [Design System đã duyệt](DESIGN_SYSTEM.md)

## Hiện trạng từ repository

Đối chiếu nhánh `refactor/ui-refactor` tại `c681f7a` với `AGENTS.md` và bộ tài liệu UI. Frontend dùng Next.js 16 App Router, React 19, TypeScript, Tailwind v4, Zustand cho phiên người dùng và TanStack Query cho dữ liệu server. `RootLayout` nạp Inter và Be Vietnam Pro với tập ký tự tiếng Việt. Theme hiện kết hợp biến CSS trong `globals.css` và utility trong `tailwind.config.mts`. [Quy tắc repo](../../../AGENTS.md) · [Frontend Discovery](../FRONTEND_DISCOVERY.md) · [Product](../PRODUCT.md) · [Định hướng trước đây](../DESIGN_DIRECTIONS.md)

| Khu vực | Entrypoint và hành vi hiện có |
| --- | --- |
| Shell và quyền | `src/app/(admin)/layout.tsx` dùng Zustand, chờ auth và điều hướng khách/phiên thiếu về `/courts`. `/dashboard/page.tsx` bọc `DashboardClient` trong `RoleGuard` cho Admin. Employee truy cập trực tiếp thấy trạng thái quyền với lối về `/schedule`. Proxy, guard và hook auth vẫn là nguồn quyết định quyền. |
| Sidebar và tài khoản | `AdminSidebar` có ba nhóm `NAV_GROUPS`, lọc link theo vai trò, xác định link hiện tại theo pathname và có drawer dưới `lg`. Sidebar desktop hiện rộng cố định 240 px. Logo của Employee về `/schedule`; của Admin về `/dashboard`. Popover có `/profile` và `useAuth().logout`, hiện xử lý `Escape` và click ngoài. |
| Header và tra cứu | `AdminHeader` mở `QuickLookupModal` qua nút hoặc `Ctrl/Cmd+K`, đóng khi route đổi. Modal xác thực từ khóa theo form hiện có, gọi `useQuickLookup` → `GET /quick-lookup`, hỗ trợ kết quả khách/đơn, phân trang, mở chi tiết và thử lại. `#admin-header-actions` hiện chỉ thấy tại điểm khai báo, nên giữ mount point trong đợt này. |
| Dữ liệu dashboard | `DashboardClient` gọi `useDashboardSummary` → `dashboardService.getSummary` → `GET /admin/dashboard`. Giữ query key, chu kỳ refetch 5 phút, load/error/retry và thứ tự dữ liệu. Summary chứa ngày, doanh thu, số hóa đơn đã thu, số đơn chờ và danh sách đơn chờ, số lượt và số giờ theo sân. Cờ mock có sẵn chỉ là cấu hình môi trường; nghiệm thu dùng API thật. |
| Hàng chờ và chi tiết | KPI đơn chờ và link xem tất cả vào `/booking-requests`. Chọn một dòng lưu `bookingId` trong state và mở `BookingDetailModal`, dùng hook lấy chi tiết hiện có. `pendingCount` và `pendingBookings.length` là hai giá trị độc lập ở UI. Giữ giá trị tổng do API trả và các dòng theo đúng thứ tự nhận được. |
| Doanh thu | `DashboardRevenueCard` dùng Recharts và `useRevenueStats` → `GET /admin/statistics/revenue`. Từ ngày và đến ngày cùng là `summary.date`, nhóm `Day` mặc định và có `Month`. Giữ fallback từ `summary.revenue` khi thiếu báo cáo, định nghĩa thực thu và link `/statistics`. |
| Sử dụng sân | `DashboardCourtUsageCard` và `CourtUsageTable` đọc từ summary. Giữ hai thước đo giờ đặt/hoàn thành, baseline thang 17 giờ được mở rộng theo giá trị lớn nhất, hàng tổng, và link `/schedule`. `CourtUsageTable` còn dùng hai lần trong `CourtUsageReportView` ở báo cáo thống kê. |

### Đối chiếu baseline audit

| Phát hiện trong audit | Đối chiếu với mã hiện tại |
| --- | --- |
| Sidebar cố định 220 px gây lỗi mobile | Sidebar hiện rộng 240 px với drawer dưới 1024 px. CSS translate khi đóng chưa tự loại link khỏi thứ tự Tab; kiểm thử focus, backdrop, cuộn và chuyển breakpoint. |
| Header 52 px và phụ thuộc custom event | Header hiện 56 px, điều khiển Quick Lookup bằng state cục bộ và shortcut. Nút mở menu 40 px và nút đóng drawer 28 px cần nâng vùng bấm. |
| KPI phẳng và thiếu trọng tâm | Ba thẻ hiện đã có số 32 px và nền riêng xanh/amber/blue. Đề xuất gom thành bề mặt liên tục với số trung tính và amber tập trung ở thông tin chờ xử lý. |
| Tiêu đề bảng `text-slate-400` | `CourtUsageTable` hiện dùng `text-ink-secondary` trên `bg-status-info-soft`. Kiểm tương phản theo token mới và giữ thẻ bảng ngữ nghĩa. |
| Modal thiếu focus trap hoặc Escape | Quick Lookup và chi tiết đơn đã có listener Escape. Đường focus vào, giới hạn focus, trả focus và Escape ở modal lồng cần xác nhận trên trình duyệt. |

Các nhận định trên đến từ đọc mã và tài liệu. [UI/UX Baseline Audit, mục 2.3, 3.1 và 7.1](../UI_UX_BASELINE_AUDIT.md)

## Đánh giá phương án theo Impeccable

Áp dụng chế độ **Operate**, quy trình **Shape** và tiêu chí về nhận biết, quyền kiểm soát, nhất quán và phục hồi lỗi trong rubric **Critique**. CLI `context --target /dashboard` đã chạy trong đợt phân tích nhưng diễn giải route thành đường dẫn tuyệt đối và bỏ sót các tài liệu dưới `docs/ui-redesign/`. Rà soát cuối đối chiếu trực tiếp tài liệu, mã hiện tại và số đo Playwright MCP đã ghi nhận. Các số đo 1440 và 1920 px đủ để đánh giá hai cột. Đánh giá ShuttleVN ở mức đề xuất vì chưa có bản render triển khai. [Skill Impeccable](../../../.agents/skills/impeccable/SKILL.md) · [Kết quả kiểm tra live](REFERENCE_ANALYSIS.md#kiểm-tra-bằng-playwright-mcp)

| Câu hỏi thẩm định | Quyết định và cách kiểm tra sau duyệt |
| --- | --- |
| Admin có nhìn thấy việc tiếp theo ngay không? | KPI và hàng chờ nằm liên tiếp, CTA xem hàng chờ dùng động từ hiện có. Tại viewport desktop kiểm xem người dùng tìm được đơn chờ từ tiêu đề hoặc KPI và mở đúng chi tiết. |
| Employee đi đúng lối ở quầy không? | Giữ menu theo role và tra cứu phím tắt. Tại mobile kiểm lịch sân, yêu cầu đặt sân, thanh toán, khách hàng và đăng xuất vẫn truy cập được qua drawer. |
| Người dùng hiểu số liệu và trạng thái hệ thống không? | Giữ đơn vị, ngày nguồn, giờ chơi và nhãn trạng thái. Kiểm số 0, dữ liệu rỗng, request lỗi và trạng thái fallback báo cáo với cùng bộ dữ liệu. |
| Người dùng bàn phím có quay về đúng chỗ không? | Dùng focus có thể thấy, giữ Escape theo lớp, trả focus về nút hoặc hàng phát sinh thao tác. Kiểm hoàn chỉnh bằng Tab, Shift+Tab, Enter/Space và Escape. |

### Sidebar desktop thu gọn đã duyệt

Kindstep có rail mở **270 px** và rail thu gọn **76 px**. Trong ShuttleVN, `isSidebarOpen` điều khiển drawer mobile; `lg:translate-x-0` luôn hiển thị sidebar 240 px trên desktop và nút menu/đóng đều ẩn ở `lg`. Mã hiện tại chưa có trạng thái, nút hoặc cách trình bày icon-only dành cho desktop. [Admin layout](../../../src/app/%28admin%29/layout.tsx) · [AdminSidebar](../../../src/components/layout/AdminSidebar.tsx) · [AdminHeader](../../../src/components/layout/AdminHeader.tsx)

Người dùng đã duyệt rail **270/76 px** với nút chuyển trạng thái. Phase 2 dùng lại một cây navigation trong `AdminSidebar`, bộ lọc theo vai trò và active state hiện có. Mặc định mở 270 px, state desktop cục bộ và độc lập với drawer mobile. Mục icon-only có accessible name giữ nguyên nhãn và tooltip hoạt động khi hover hoặc focus. Kiểm focus sau toggle, menu tài khoản và cả hai phía của breakpoint desktop. Phase 1 cung cấp token 270/76 px.

### Bố cục hai panel dashboard · đề xuất lịch sử

Phase 3 tiếp tục dùng bố cục Dashboard đang chạy theo quyết định scope mới.

| Viewport | Kindstep đo trực tiếp | Tỷ lệ 5:3 trên cùng phần ngang |
| --- | --- | --- |
| 1440 px | 645 px trái · 14 px khe · 434 px phải, khoảng 60:40 | Khoảng 674/405 px |
| 1920 px | 1125 px trái · 14 px khe · 434 px phải, khoảng 72:28 | Khoảng 974/585 px |

Phương án đã duyệt xếp dọc dưới 1280 px. Từ 1280 px, dùng cột phải **434 px**, cột trái lấy phần còn lại, khe **14 px**, hai header căn cùng mép trên. Giờ sử dụng sân cần chỗ ổn định cho tên sân, hai nhãn, thanh và giá trị. Doanh thu có trục, tổng tiền, ngày và nhóm `Day`/`Month` trong cùng khoảng ngày nên có thể chỉ có một kỳ. Giữ vùng vẽ **110 px** và giới hạn bề rộng cột đang dùng để tránh kéo giãn biểu đồ theo số sân. Nghiệm thu bố cục phụ thuộc kết quả trình duyệt với dữ liệu thật tại 1280, 1440 và 1920 px. Kiểm bọc nhãn Việt, khoảng trống, chiều cao và giá trị. [Số đo Kindstep](REFERENCE_ANALYSIS.md#kiểm-tra-bằng-playwright-mcp)

## Trình tự và file dự kiến

Đường dẫn tính từ repo frontend. Các thay đổi ưu tiên cấu trúc hiển thị và override cục bộ. Đọc hướng dẫn Next.js trong `node_modules/next/dist/docs/` theo `AGENTS.md` khi bắt đầu sửa code.

| Phase | Phạm vi |
| --- | --- |
| **1. Design Foundation** | Ghi baseline, khai báo token, gắn `.admin-shell` vào wrapper hiện có và kiểm tra CSS. |
| **2. Application Shell** | Áp dụng token cho khung, sidebar, header, drawer và tra cứu. Triển khai rail desktop 270/76 px đã duyệt. |
| **3. Reference-driven Motion & Micro-interactions** | Đo Kindstep trực tiếp, ánh xạ timing và easing, triển khai CSS trong `.admin-shell`, đối chiếu Chromium và chạy hồi quy. Áp dụng cho cả Admin và Employee dùng shell. |
| **4. Quality Assurance** | Kiểm responsive, accessibility, ảnh trước/sau và hồi quy đầy đủ với dữ liệu thật. |

| Bước | File dự kiến | Công việc và ranh giới |
| --- | --- | --- |
| 1. Tokens và global styles | `src/app/globals.css`, `src/app/(admin)/layout.tsx` | Khai báo token scope `.admin-shell` và gắn lớp này lên wrapper hiện có để cung cấp token cho Admin/Employee. Giữ style đang dùng tại wrapper, `:root`, `body`, mapping Tailwind và font loader. |
| 2. Application Shell | `src/app/(admin)/layout.tsx` | Thêm wrapper và khung inset desktop, landmark `main`, cơ chế chuyển focus giữa shell và drawer, điểm bỏ qua điều hướng. Giữ route effect, guard và cấu trúc `children`. Kiểm phần cuộn, clipping, backdrop và sticky. |
| 3. Sidebar | `src/components/layout/AdminSidebar.tsx` | Áp dụng toggle desktop 270/76 px và tinh chỉnh drawer hiện có, trạng thái mục hiện tại, thẻ tài khoản và popover. Tái sử dụng `NAV_GROUPS`, `next/link`, `useAuth`, Zustand và icon. Dùng lại một nguồn nhãn cho header; nếu cần tách hằng, đối chiếu từng nhãn, route, role trước/sau. |
| 4. Header | `src/components/layout/AdminHeader.tsx` | Bố trí nút menu, nhãn trang và trigger Tra cứu nhanh. Giữ cùng modal, shortcut, điểm mount action và đóng khi đổi route. Dùng `Button` hiện có nếu variant và class cục bộ đáp ứng, giữ nút ngữ nghĩa cho icon. |
| 5. Đo và ánh xạ motion | `REFERENCE_ANALYSIS.md`, `DESIGN_SYSTEM.md` | Lấy computed style, WAAPI và frame theo thời gian. Dùng chỉ số đo cho component tương ứng, ghi rõ giả định cho biến thể đặc thù. |
| 6. Motion Admin/Employee | `src/app/(admin)/admin-motion.css`, Application Shell và component hiện có | Dùng cùng scope cho feedback, rail, drawer, popover, dialog, form, bảng và trạng thái tải. Giữ màu, typography, bố cục, lọc và cách hiển thị dữ liệu đã nghiệm thu. |
| 7. Xác minh và rà soát | Hai bộ test Playwright hiện có và mới, Impeccable audit/critique | Kiểm desktop mở/thu gọn, tablet, mobile và reduced motion. Chạy 23 ca Phase 2/2.1 cùng ca motion mới và kiểm kỹ thuật. |

`OperationsState` tiếp tục là nguồn trạng thái loading/error. Tái sử dụng `Button`, `Input`, `Select`, `Pagination` và các dialog hiện có. CSS motion áp dụng trong AdminLayout, bao gồm các route Employee được cấp quyền qua shell. Customer/Auth dùng quy tắc hiện hành của các primitive.

Giữ nguyên backend, API, DTO, database, xác thực, phân quyền, logic nghiệp vụ và dữ liệu thật. Dùng framework và dependency hiện có. Mọi chức năng mới cần phê duyệt riêng. Áp dụng YAGNI, KISS và DRY bằng cách tái sử dụng luồng/data hook hiện hành, một nguồn nhãn điều hướng và số lượng token cục bộ tối thiểu.

## Kiểm chứng Phase 1

Baseline tại `c681f7a` có ba tài liệu review chưa được Git theo dõi. Frontend chưa có sửa đổi source. Theme chung dùng `globals.css` và `tailwind.config.mts`; RootLayout dùng Inter và Be Vietnam Pro. Phase 1 chỉ thêm custom properties dưới `.admin-shell` và gắn lớp này vào wrapper AdminLayout hiện có.

| Kiểm tra | Baseline | Sau Phase 1 |
| --- | --- | --- |
| `npm run type-check` | Đạt | Đạt |
| `npm run check:api-error` | 17/17 đạt | 17/17 đạt |
| `npm run build` | Trong sandbox không tải được hai font từ Google. Production build đạt khi được cấp quyền mạng. | Đạt cùng điều kiện quyền mạng, 22/22 trang sinh thành công. |
| `npm run lint` | Lỗi `Invalid project directory provided` do script gọi `next lint`. | Cùng lỗi baseline. Script giữ nguyên. |
| Phạm vi CSS | Dùng CSS biên dịch bằng PostCSS/Tailwind làm bản so sánh. | CSS ngoài ba rule `.admin-shell` khớp baseline. Không có cảnh báo biên dịch CSS. |
| Playwright MCP 1.65.0 | Đo màu, font và token chung trên fixture CSS baseline. | Fixture tính đúng kích thước, chữ, viền, bóng và token kế thừa ở 14 viewport từ 320 đến 1920 px. Production `/login` trả HTTP 200, giữ màu và biến font hiện hành, không có token admin. |

Phase 1 chuẩn bị token và điểm kế thừa cho Phase 2. Shell hiện tại vẫn dùng các lớp hiển thị cũ. Trình duyệt đã kiểm CSS và trang đăng nhập; giao diện admin đã xác thực, toggle 270/76 px và bố cục dữ liệu thật của cột 434 px sẽ được kiểm khi các phần đó được triển khai.

## Kiểm chứng Phase 2

Playwright MCP 1.65.0 đã đối chiếu Kindstep và ShuttleVN sau khi đăng nhập Admin thật tại 1920×940, 1440×900, 1280×800, 1023/1024×800, 768×1024, 390×844 và 320×844. Rail desktop đo 270/76 px, frame bo 24 px, header sticky cao 64 px, gutter 16/24 px và không có cuộn ngang trên Dashboard. Tra cứu cao 44 px so với pill 40 px của Kindstep. Drawer rộng 290 px tại 390 px. Ảnh chụp từ bản production cục bộ, đã che email tài khoản. [Desktop mở](phase-2-screenshots/desktop-expanded.png) · [Desktop thu gọn](phase-2-screenshots/desktop-collapsed.png) · [Drawer mobile](phase-2-screenshots/mobile-drawer.png)

13/13 ca Playwright trong phiên Admin đạt. Các ca kiểm gồm 10 link Admin, active route, tooltip khi hover/focus, skip link, focus indicator, popover tài khoản, focus trap và focus return của drawer, khóa cuộn, chuyển 1023/1024 px, reduced motion, mục tiêu chạm 44 px, Ctrl/Cmd+K, Tra cứu đóng khi đổi route, truy cập Hồ sơ cá nhân và Đăng xuất. Tra cứu qua API thật trả 200; Đăng xuất trả 204. Cả năm URL yêu cầu mở được bằng Admin và chuyển về `/courts` khi chưa đăng nhập. `/login` giữ nền hiện có.

Fixture độc lập xác nhận bốn link Employee; quyền và `RoleGuard` trong phiên Employee thật chưa được kiểm. Impeccable detector báo 0 phát hiện trên bốn file shell. Review trực quan theo Operate ghi nhận tên trang và Tra cứu dễ định vị; rail thu gọn giữ diện tích nội dung và dùng tooltip để duy trì khả năng nhận biết. Type-check, 17/17 kiểm tra lỗi API và production build đã đạt. Lỗi `next lint` trùng baseline.

## Kết quả Phase 2.1 · Targeted Remediation

**29/11/2026. Đề xuất nghiệm thu Application Shell của Phase 2.** Playwright MCP 0.0.86 chạy Chromium trên bản production cục bộ với phiên Admin xác thực và API thật. Đạt **23/23** ca, gồm 13 ca hồi quy theo danh sách Phase 2, 9 ca P1 trên desktop mở 1440×900, desktop thu gọn 1440×900 và mobile 390×844, cùng 1 ca P3. [Bộ kiểm thử Playwright](../../../scripts/check-admin-shell.playwright.cjs)

| Hạng mục | Kết quả |
| --- | --- |
| P1 trước sửa | Independent Critique ghi nhận Shift+Tab từ ô từ khóa về nút Đóng, lần tiếp theo về nút Tra cứu ở header rồi đi tiếp vào sidebar. `role="dialog"` và `aria-modal` chỉ khai báo ngữ nghĩa. Lớp phủ thiếu cơ chế cô lập focus nền và quay vòng Tab. Hai modal còn dùng listener Escape riêng trên `window`. |
| P1 sau sửa | `ModalDialog` dùng `<dialog>.showModal()` để cô lập nền và xếp lớp theo trình duyệt. Vòng Tab cập nhật theo DOM, bỏ qua control ẩn hoặc disabled. Nút và Ctrl/Cmd+K đưa focus vào ô từ khóa. Escape, nút Đóng, backdrop và đổi route trả focus về phần tử mở hoặc nút Tra cứu khi phần tử đó đã ẩn hay biến mất. Khi kết quả đổi làm mất focus, focus quay về ô từ khóa. |
| Dialog lồng | Cả ba cấu hình đạt kiểm tra thứ tự hiển thị, vòng Tab của lớp trên cùng, nút Đóng, backdrop, Escape từng lớp và trả focus về đúng nút Chi tiết rồi về shell. Keyword, thứ tự kết quả, phân trang và khóa cuộn được giữ khi đóng chi tiết. Đổi route khi hai lớp đang mở khôi phục focus và trạng thái cuộn. API Tra cứu và Chi tiết đều trả 200. |
| Dữ liệu phân trang | API kiểm thử có 12 đơn, dưới kích thước trang 20. Phiên thật xác nhận trạng thái trang 1 và bỏ qua các nút phân trang disabled. Rà soát độc lập bằng Chromium với các component thật và fixture nhiều trang xác nhận giữ trang 2, từ khóa, kết quả và focus nút chi tiết. |
| P3 | Trước sửa, hover và pressed có cùng giá trị màu. Sau sửa, link điều hướng và nút Tra cứu dùng `--color-brand-subtle` và `--color-brand-active` khi nhấn. Avatar thu gọn dùng lại tooltip của sidebar, hiển thị khi hover/focus và đóng bằng Escape. Ca P3 trên phiên Admin đạt. |
| Employee RBAC | **Not Verified.** Phiên kiểm thử được cung cấp là Admin. Chênh lệch menu Employee và `RoleGuard` ở `/manage-courts` chờ xác minh yêu cầu nghiệp vụ riêng. |
| Kiểm tra kỹ thuật | `npm run type-check` đạt. `npm run check:api-error` đạt 17/17. `npm run build` đạt, sinh 22/22 trang. `npm run lint` còn lỗi baseline `Invalid project directory provided` từ `next lint`. |
| Impeccable audit | Detector báo 0 phát hiện trên sáu file UI đã sửa. Kiểm tra render ở 320, 390, 1024 và 1440 px xác nhận panel nằm trong viewport, trang không tràn ngang và khóa cuộn hoạt động. Màu tiêu đề Tra cứu trên panel trắng đo 13,55:1. Nút Đóng hiện có đo 32 px ở 320 px và 36 px ở các viewport còn lại, dưới mục tiêu 44 px, nằm ngoài hai finding P3 của đợt này. |

Điểm thay đổi chính gồm vòng đời dialog dùng chung, phục hồi focus tại header và callback mở chi tiết từ dòng kết quả. `BookingDetailModal` dùng dialog gốc khi mở từ Tra cứu. Các caller hiện có tiếp tục dùng luồng mặc định. [ModalDialog](../../../src/components/ui/ModalDialog.tsx) · [QuickLookupModal](../../../src/components/booking/QuickLookupModal.tsx) · [QuickLookupResults](../../../src/components/booking/QuickLookupResults.tsx) · [BookingDetailModal](../../../src/components/booking/BookingDetailModal.tsx) · [AdminHeader](../../../src/components/layout/AdminHeader.tsx) · [AdminSidebar](../../../src/components/layout/AdminSidebar.tsx)

## Phase 3 · Motion và micro-interactions theo Kindstep

**29/11/2026.** Đo trực tiếp Kindstep bằng Playwright MCP và dùng nền tảng motion đó cho UI hiện có. Rail và drawer là chuyển động điều hướng chính. Phản hồi ở nút, nav, card hành động, bảng và form dùng timing ngắn. Lớp overlay thay đổi trạng thái tương tác ngay khi người dùng thao tác. [Bảng đối chiếu trước/sau](REFERENCE_ANALYSIS.md#phase-3--motion-đo-trên-trình-duyệt) · [Quy tắc motion](DESIGN_SYSTEM.md#motion-của-application-shell-và-admin-ui)

| Phạm vi | File |
| --- | --- |
| CSS và shell | `src/app/(admin)/admin-motion.css`, `src/app/(admin)/layout.tsx`, `AdminHeader.tsx`, `AdminSidebar.tsx` |
| Các primitive | `Button.tsx`, `CustomDatePicker.tsx`. Field, nút, pagination, bảng và dialog được áp dụng qua selector có scope. |
| Motion cục bộ | `DashboardStats.tsx`, `DashboardCourtUsageCard.tsx`, `DashboardRevenueCard.tsx`, `RevenueChart.tsx`, `CourtOperationsModal.tsx`, `StatisticsClient.tsx`. Các sửa đổi chỉ liên quan feedback, press hoặc việc chạy lại animation dữ liệu. |
| Kiểm thử | `scripts/check-admin-motion.playwright.cjs` và hồi quy từ `scripts/check-admin-shell.playwright.cjs` |
| Tài liệu | `REFERENCE_ANALYSIS.md`, `DESIGN_SYSTEM.md` và kế hoạch này |

Shell đã được kiểm tra qua Admin ở `/dashboard`, `/statistics`, `/schedule`, `/booking-requests`, `/payments`, `/manage-courts`, `/employees`, `/all-bookings`, `/audits`, `/customers` và `/customers/[id]`. Các route Employee đi qua cùng `.admin-shell`. Employee thật vẫn **Not Verified** do thiếu phiên kiểm thử được cung cấp. `/profile` chạy ngoài AdminLayout, tương tự Customer/Auth.

Playwright MCP trên bản production với phiên Admin và API thật đạt **9/9 ca motion** cùng **23/23 ca hồi quy Phase 2/2.1**. Rail và Search được đối chiếu ở desktop mở/thu gọn 1440×900, drawer ở tablet 768×844 và mobile 390×844. Bộ test kiểm cả reduced motion, focus trong native dialog, lớp lồng và refetch giữ nguyên hàng kết quả. Playwright lưu 16 frame so sánh Search/Tra cứu ở normal và reduced trong thư mục tạm. Đo timing chính dựa trên CSS/WAAPI và mẫu frame, vì thời gian ghi ảnh còn phụ thuộc độ trễ chụp. [Bộ test motion](../../../scripts/check-admin-motion.playwright.cjs) · [Bộ test hồi quy](../../../scripts/check-admin-shell.playwright.cjs)

`npm run type-check` đạt, `npm run check:api-error` đạt 17/17 và `npm run build` sinh 22/22 trang. `npm run lint` vẫn báo `Invalid project directory provided` từ script `next lint`, trùng baseline.

Impeccable detector báo hai advisory về spring. Curve có overshoot nhỏ lấy từ số đo Kindstep và được giữ theo yêu cầu fidelity. Independent Critique tái hiện hai bất ổn và xác nhận đã xử lý trong Chromium fixture. Mép nút giữ nguyên vùng hover, popover/drawer tiếp tục từ frame đang hiển thị khi mở lại giữa lúc đóng. Drawer và popover đóng tương tác ngay trong phần exit, tooltip cập nhật điểm neo khi rail dừng. Native dialog đóng tức thì để giữ vòng đời focus/scroll và Escape theo lớp. Stagger, tween dữ liệu và fade toàn trang được bỏ qua theo bảng ánh xạ.

## Kiểm thử hồi quy cho các phase tiếp theo

| Luồng | Kiểm tra và kết quả kỳ vọng |
| --- | --- |
| Quyền và điều hướng | Admin thấy đủ 10 liên kết và `/dashboard`; Employee thấy `/schedule`, `/booking-requests`, `/payments`, `/customers` và nhận trạng thái chặn tại `/dashboard`; Customer/khách bị đưa về `/courts` theo luồng hiện tại. Kiểm direct URL, chuyển trang, back/forward, logo, `/profile` và đăng xuất. |
| Tra cứu nhanh | Nút desktop/mobile, `Ctrl+K` và `Cmd+K`; từ khóa hợp lệ theo mã đơn, email, điện thoại; validation sai; tìm lại, rỗng, lỗi, retry, phân trang và chi tiết lồng. Khi đóng chi tiết, kết quả và trang đang xem vẫn còn. Đảm bảo modal nguyên trạng khi chuyển viewport và đóng khi đổi route. |
| Summary và hàng chờ | Kiểm request và cadence trên Network với cùng cấu hình API; loading, lỗi rồi retry, số 0, hàng chờ rỗng, có nhiều đơn và `pendingCount` khác số hàng trả về. Đối chiếu ID, thứ tự, ngày, số tiền và trạng thái trước/sau. Click hàng mở đúng đơn và các liên kết đi đúng trang. |
| Doanh thu và sử dụng sân | So sánh request `Day`/`Month` cùng ngày summary; số tổng, VND, giá trị kỳ, giá trị fallback, doanh thu bằng 0 và lỗi endpoint. Đối chiếu giờ đặt/hoàn thành, mẫu số, dữ liệu trống và các tổng với summary. Kiểm dropdown bằng bàn phím, nhãn biểu đồ và tooltip. |
| Breakpoint, zoom và focus | Kiểm 320, 390, 479/480, 628, 639/640, 767/768, 1023/1024, 1279/1280, 1439/1440 và 1920 px, cùng viewport ngắn và zoom 200%. Không có cuộn ngang ở trang. Bảng cuộn được với chạm và bàn phím. Đo 44 px cho nút ngoài vùng dữ liệu và nút thao tác trên dashboard. Kiểm focus ring, Escape, focus return, lớp phủ và reduced motion. |
| 479/480 px | KPI một cột → hai cột với ô thứ ba chiếm cả hàng. Kiểm giá trị VND, thứ tự DOM, skeleton, đường chia và focus của link đơn chờ ở cả hai phía. |
| 767/768 px | Tra cứu icon → pill và KPI hai → ba cột. Kiểm nút mở drawer, vòng focus, kết quả tra cứu nếu modal đang mở, nhãn dài và hàng chờ dưới KPI. |
| 1439/1440 px | Rail giữ 270 px khi mở và 76 px khi thu gọn, gutter 24 px, cột phải 434 px và khe 14 px. Kiểm chuyển kích thước liên tục, Recharts resize, mức độ wrap và bề rộng thanh sử dụng sân, với cùng dữ liệu ở hai phía. |
| Sidebar thu gọn desktop | Kiểm mở mặc định, toggle 270/76 px bằng chuột/bàn phím, tên truy cập và tooltip theo hover/focus, active states, menu theo role, focus sau toggle và chuyển qua 1023/1024 px mà drawer mobile hoạt động độc lập. |
| Phạm vi dùng chung | So sánh nhanh `/statistics`, `/schedule`, `/booking-requests` và `/payments` dưới shell mới. Xác nhận bảng trong thống kê, sticky table, modal hiện có và hành vi trang khách/auth bằng snapshot hoặc kiểm trình duyệt trước/sau. Nếu điều chỉnh mặc định hoặc cách gọi `BookingDetailModal`, đối chiếu thêm `/all-bookings` và danh sách đơn trong trang khách hàng admin. |

Ghi lại ảnh trước/sau và kích thước đã kiểm trên trình duyệt khi có bản triển khai. Với Impeccable, kiểm ảnh render ở desktop và mobile sau khi áp dụng CSS, chạy detector trên file thay đổi khi có UI để đánh giá. Dùng các script hiện có `npm run type-check`, `npm run check:api-error`, `npm run build`. `npm run lint` gọi `next lint` và có lỗi tương thích đã ghi trong Frontend Discovery. Xác nhận tình trạng khi nghiệm thu và ghi rõ nếu lặp lại. [Frontend Discovery, mục 9](../FRONTEND_DISCOVERY.md)

## Khác biệt và rủi ro cần duyệt

| Quyết định | Rủi ro và cách kiểm soát |
| --- | --- |
| Dùng forest green, ba KPI và panel ưu tiên của ShuttleVN. Giữ chức năng của từng vùng theo sản phẩm hiện tại. | Các tiêu đề, số ô và lượng dữ liệu làm ảnh qua từng viewport khác với Kindstep. So theo thứ tự ưu tiên, mép lưới, tỷ lệ cột và khoảng thở. |
| Sidebar 270 px và một trigger tra cứu trên header. Tài khoản nằm trong sidebar hoặc drawer. | Tên/nhãn dài, menu Admin nhiều mục và shell còn ít chiều ngang tại 1024 px. Test chiều cao thấp, zoom, mở drawer bằng bàn phím và đo vùng khả dụng còn lại. |
| Cột phải 434 px và biểu đồ doanh thu nhận phần ngang còn lại. | Với nhiều sân hoặc chỉ một kỳ doanh thu, hai card có thể lệch chiều cao và vùng vẽ có khoảng trống. Cần render với dữ liệu thật để kiểm trục, tooltip, độ dài tên sân và phần nội dung nhìn thấy trước khi cuộn. |
| Dùng neutral mới ở scope admin với token brand/status hiện có. | Styles toàn cục hoặc clip của khung inset có thể ảnh hưởng portal và trang khác. So computed styles và thứ tự layer của drawer, header, popover, lookup và booking detail. |
| Giữ dữ liệu thực và đọc trạng thái theo từng truy vấn. | Dữ liệu dài đẩy vỡ lưới và report lỗi dễ bị đọc thành 0. Giữ số đầy đủ, đặt nhãn theo nguồn dữ liệu, kiểm các trạng thái lỗi/rỗng và completion ở môi trường test có dữ liệu thật. |
| Duy trì `CourtUsageTable` dùng chung. | Đổi mặc định có thể lan sang thống kê. Giới hạn selector theo dashboard và kiểm hai bảng báo cáo sau khi đổi. |

### Phạm vi được phép triển khai

Phase 2 và 2.1 đã nghiệm thu. Phase 3 áp dụng motion theo Kindstep trên shell và các route Admin/Employee hiện có. Phase 4 chờ người dùng review Phase 3.
