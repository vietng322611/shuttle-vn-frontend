# Tiến độ refactor giao diện ShuttleVN

**06/12/2026 · Đinh Nhật Khôi nghiệm thu có điều kiện dự án refactor UI/UX và phê duyệt Phase 07 trong phạm vi UI/UX.**

- **UI/UX REFACTOR READINESS — CONDITIONALLY APPROVED.**
- **UI/UX REFACTOR IMPLEMENTATION — COMPLETED (8/8 phases).**
- **PRODUCTION RELEASE READINESS — BLOCKED.** Việc triển khai production cần phê duyệt riêng. Bằng chứng hiện có gồm kiểm tra trợ năng theo phạm vi audit và hồi quy bằng fixture. Tích hợp backend thật, trình đọc màn hình và thiết bị vật lý còn chờ xác minh. [Biên bản nghiệm thu](../../../Plan/phase-07-2026-12-05/release-readiness.md)

03/12/2026 · **Phase 00 được Đinh Nhật Khôi phê duyệt có điều kiện.** Chủ dự án cho phép thực hiện riêng Phase 01 và chấp nhận bốn giới hạn baseline được ghi bên dưới. [Bối cảnh, inventory và tiêu chí](UI-Refactor-Context.md)

| Phase | Trạng thái | Thay đổi trong repo frontend |
| --- | --- | --- |
| 00 · Discovery, Design Analysis & Baseline | Phê duyệt có điều kiện | `docs/design/UI-Refactor-Context.md`, `docs/design/UI-Refactor-Progress.md` |
| 01 · Customer UI Foundation | Phê duyệt có điều kiện | Layout khách, điều hướng, tài khoản, hotline, khung `/courts`, landmark đặt sân và tài liệu |
| 02 · Authentication | Phê duyệt có điều kiện | Layout xác thực, Login, Register, Set Password, gửi lại liên kết và tài liệu |
| 03 · Court Discovery & Selection | Phê duyệt có điều kiện | `/courts`, lưới theo lịch Admin, chọn ngày và khung giờ |
| 04 · Booking Experience | Phê duyệt có điều kiện | `/booking`, `/booking/guest`, tóm tắt sân, báo giá, OTP, lỗi và kết quả |
| 05 · Booking Management & Lookup | Phê duyệt UI/UX có điều kiện | `/my-bookings`, `/lookup`, chi tiết, hóa đơn, hủy và đổi lịch khách |
| 06 · Profile & AI Assistant | Phê duyệt UI/UX có điều kiện ngày 05/12/2026 | `/profile`, trợ lý và vị trí nút mở trong thanh điều hướng khách |
| 07 · Final Audit & Regression | Hoàn tất và được phê duyệt UI/UX có điều kiện ngày 06/12/2026 | Reflow header khách, focus/SSE trợ lý, tương phản trường và mô tả xem trước avatar |

## Git lúc bắt đầu

| Repo | Branch và HEAD | Working tree và thay đổi có sẵn |
| --- | --- | --- |
| Frontend | `refactor/ui-refactor` · `a8e0a7674121aca98da902f79d55d74792cc6f83` | Sạch ban đầu, hơn upstream 1 commit. |
| Backend | `main` · `a0b38fc270249679bef9e5e796437497de802b1b` | Kém upstream 19 commit. Đã có thay đổi chưa stage `D ShuttleVNBackend.Api/Logs/log-20260917.txt`. |

## Kiểm tra kỹ thuật

| Kiểm tra | Kết quả baseline |
| --- | --- |
| `npm run type-check` | Pass. |
| `npm run check:api-error` | Pass 17 trường hợp. |
| `npm run build` | Pass với Next.js 16.3.8 khi truy cập được Google Fonts. Lần đầu trong sandbox lỗi tải Inter và Be Vietnam Pro, một giới hạn môi trường đã tái kiểm tra. |
| `npm run lint` | Lỗi có sẵn. Script gọi `next lint`, khiến Next coi `lint` là thư mục và báo `Invalid project directory provided`. |
| `npm run dev -- --hostname 127.0.0.1 --port 3017` | Chạy được. Playwright dùng phiên bản đã cache và Edge có sẵn. |
| Backend local | Lúc bắt đầu, `127.0.0.1:5062` từ chối kết nối và Docker Desktop Linux engine chưa chạy. Sau đó một tiến trình API local xuất hiện, `GET /openapi/v1.json` trả 200. Cấu hình mặc định backend trỏ tới DB ngoài loopback và chưa xác minh được kho dữ liệu của tiến trình đang chạy. |
| Design tools | Figma OAuth thành công, MCP đọc đúng file và trả metadata, design context, variables và ảnh. UI/UX Pro Max chạy `--design-system` và truy vấn UX về vùng chạm/lỗi form. Impeccable context 0.1.32 lỗi quyền tạo cache. Detector 0.1.27 có sẵn quét source và trả một advisory về motion của trợ lý. |

## Bằng chứng và vấn đề đã có

- [28 ảnh Playwright cục bộ](../../../Plan/phase-00-2026-12-03/playwright/) gồm Guest, Auth, Customer, Admin và Employee. Dùng desktop 1440×900, tablet 768×1024 và mobile 390×844 cho các mẫu đã chọn. [Manifest ảnh và route](../../../Plan/phase-00-2026-12-03/playwright/manifest.json)
- Guest truy cập trực tiếp các route công khai. Đường dẫn `/` và truy cập Guest vào `/dashboard`, `/my-bookings` đều kết thúc ở `/courts`. Ảnh `guest-*-api-offline.png` ghi nhận lỗi lúc API chưa chạy.
- Ảnh Customer/Admin/Employee dùng phản hồi API và cookie fixture chỉ trên loopback. Nhóm ảnh Auth dùng form thật và phản hồi 401 giả lập cho truy vấn phiên. Không có dữ liệu hoặc tài khoản production. Baseline ảnh chỉ chứng minh frontend render với đầu vào đã ghi, còn đăng nhập thật, kiểm soát quyền backend, ghi đặt sân, gửi OTP/email và SSE AI chưa được kiểm tra tích hợp.
- Ở 390 px, `/my-bookings` đo được 484 px và `/profile` 523 px chiều rộng tài liệu. Login hiện lỗi trường khi submit trống. Menu khách đóng bằng Escape, còn dialog chi tiết lịch sử vẫn mở sau Escape. [Kết quả tương tác](../../../Plan/phase-00-2026-12-03/playwright/interaction-manifest.json) · [Kết quả dialog](../../../Plan/phase-00-2026-12-03/playwright/dialog-manifest.json)
- [Bốn ảnh Figma nội bộ](../../../Plan/phase-00-2026-12-03/figma/) dùng cho đối chiếu trực quan. Giữ mặc định shared components và shell nội bộ, dùng biến hoặc variant có phạm vi khi triển khai phía khách. Baseline lấy Figma và thiết kế nội bộ đã duyệt làm chuẩn.

Phase 00 chỉ thêm hai tài liệu vào frontend. Backend giữ nguyên thay đổi có sẵn. Bốn giới hạn được chấp nhận khi duyệt gồm `next lint`, kiểm thử tích hợp backend thật, dữ liệu fixture dùng cho ảnh xác thực và Impeccable context trong sandbox.

## Phase 01 · Customer UI Foundation · 03/12/2026

Phase 01 triển khai trên `refactor/ui-refactor`, HEAD `a8e0a7674121aca98da902f79d55d74792cc6f83`. Lúc bắt đầu, working tree có hai tài liệu Phase 00 chưa được theo dõi. Backend vẫn ở `a0b38fc270249679bef9e5e796437497de802b1b`, cùng mục log đã bị xóa trước phiên này. Phạm vi diff frontend nằm trong nhóm route khách, các thành phần chỉ phục vụ khách và hai tài liệu. Root Layout, CSS toàn cục, Tailwind, package, auth, API và mã Admin/Employee giữ nguyên. Chưa commit, push hoặc merge.

### Thay đổi và công cụ thiết kế

| Tệp | Thay đổi |
| --- | --- |
| `src/app/(customer)/layout.tsx` | Khung khách, footer, liên kết bỏ qua header và một landmark nội dung. |
| `src/components/layout/customer.module.css` | Container tối đa 1440 px, lề 16/24/40 px. Điều khiển 44 px, focus theo nền, trạng thái hover/active/disabled và panel bo 12 px từ hệ token sẵn có. |
| `src/components/layout/CustomerNav.tsx` | Wordmark, điều hướng theo trạng thái đăng nhập, điểm gãy 768 px, vị trí hiện tại và menu mobile dạng disclosure. |
| `src/components/ui/UserMenu.tsx`, `LoginButton.tsx`, `HotlineLink.tsx` | Tuỳ chọn hồ sơ/lịch sử/đăng xuất, tên tài khoản co theo viewport, CTA đăng nhập và biến thể trình bày hotline. Tra cứu và trợ lý tiếp tục dùng mặc định của `HotlineLink`. |
| `src/app/(customer)/courts/CourtsClient.tsx` | Áp dụng container dùng chung cho phần chứa lưới hiện có. |
| `src/app/(customer)/booking/member-booking-client.tsx`, `booking/guest/guest-booking-client.tsx` | Đổi wrapper bên trong từ `main` sang `div` để dùng landmark của layout. |
| `docs/design/UI-Refactor-Context.md`, `docs/design/UI-Refactor-Progress.md` | Ghi duyệt có điều kiện, quyết định Phase 01, giới hạn và bằng chứng. |

- **Figma MCP** mở phiên OAuth đọc đúng file, lấy design context kèm ảnh `3325:442` và biến của `3325:442`, `3325:425`. Dùng footer `3325:432` trong context. Giữ thanh navy 64 px, wordmark Be Vietnam Pro, điều hướng Inter, CTA xanh và footer trắng. Ảnh Admin `3314:28` và Employee `3325:2585` từ Phase 00 là tham chiếu phụ cho nhận diện. [Node lịch sân](https://www.figma.com/design/oKgloxLTqAdsZG599iDolt/Nh%E1%BA%ADt-Kh%C3%B4i-s-team-library--Copy-?node-id=3325-442) · [Ảnh Figma Phase 00](../../../Plan/phase-00-2026-12-03/figma/)
- **UI/UX Pro Max** chạy `--design-system` cho `sports court booking reservation`, truy vấn `--domain ux` về thứ tự bàn phím, focus và vùng chạm, cùng `--stack nextjs` về điều hướng. Áp dụng thứ tự Tab theo bố cục, focus nhìn thấy, vùng chạm 44 px, khoảng cách 8 px giữa điều khiển chính và `next/link`. Bảng màu, font và cấu trúc lấy từ Figma vì kết quả thiết kế tổng hợp hướng đến landing page thể thao.
- **Impeccable** chạy launcher Windows. Engine 0.1.32 vẫn không tạo được cache trong sandbox. Một lần thử qua `IMPECCABLE_BIN` chạy được engine 0.1.27 và xác định đúng tệp layout, nhưng loader tìm ở gốc dự án nên không nhận `PRODUCT.md` và `DESIGN.md` trong `docs/ui-redesign`. Đọc trực tiếp hai tài liệu và áp dụng `operate`, `adapt`, `craft-floor` và rubric critique để rà thứ bậc, bố cục, độ tương phản, focus và độ dài tên. Detector 0.1.27 quét `src`, exit 0 và chỉ báo advisory `animate-bounce` đã có trong `ChatMessageItem.tsx`. [Kết quả detector](../../../Plan/phase-01-2026-12-03/impeccable-detect.json)

### Playwright và đối chiếu bảo vệ

Edge headless dùng cùng fixture sân, đơn, hồ sơ, cookie loopback, locale `vi-VN`, múi giờ `Asia/Ho_Chi_Minh`, giảm chuyển động và viewport 390×844, 768×1024, 1440×900. Chụp 25 ảnh route và 6 ảnh tương tác. Kiểm tra `/courts` cho cả Guest/Customer, `/lookup`, `/booking/guest`, `/booking`, `/my-bookings`, `/profile` và bốn ảnh bảo vệ. [Ảnh và trình chạy](../../../Plan/phase-01-2026-12-03/playwright/) · [Manifest](../../../Plan/phase-01-2026-12-03/playwright/manifest.json) · [Tổng quan trực quan](../../../Plan/phase-01-2026-12-03/playwright/customer-review.png)

| Kiểm tra | Kết quả |
| --- | --- |
| Guest desktop và mobile | Qua. Route bảo vệ chuyển về `/courts`. Liên kết lịch sân, tra cứu và đăng nhập đi đúng đích. Mobile menu mở bằng Enter, đóng bằng Escape, nhấp ngoài hoặc Tab ra khỏi menu. Focus trả về nút mở sau Escape. |
| Tài khoản Customer và tablet | Qua. Link hồ sơ, lịch sử và trạng thái active đúng route. Tab vào tùy chọn, Escape trả focus và mở menu tài khoản đóng điều hướng mobile. Tên rất dài vừa trong khung ở 320, 390, 480, 768, 1024 và 1440 px. |
| Hotline, footer và tiếp cận | Qua trong phạm vi shell. Hotline dùng `tel:19001234`. Liên kết bỏ qua điều hướng chuyển focus đến `main`. Kiểm tra outline 2 px qua bàn phím. Các cặp chữ chính đạt 13,55:1 (trắng/navy), 6,99:1 (trắng/CTA) và 7,69:1 (chữ phụ/footer). |
| Đăng xuất fixture | Qua. Kiểm tra nút chờ vô hiệu hóa, một POST `/api/auth/logout` và header CSRF từ cookie fixture. Phản hồi giả lập xóa cookie, đưa về `/courts` và hiển thị đăng nhập. Lần đầu nút mất focus làm panel đóng sớm, đã sửa và chạy lại. |
| Reflow và landmarks | Khung header/footer không tăng chiều rộng trang. `/booking` và `/booking/guest` còn một `main` ở ba viewport. Tại 390 px, `/my-bookings` vẫn rộng 484 px và `/profile` 523 px như Phase 00. |
| Admin Dashboard và Employee Schedule | Bốn ảnh desktop/mobile có **0 pixel khác** khi so với Phase 00. Ảnh lịch nhân viên cố định thời gian fixture để tái tạo khung giờ đang hiển thị. Lần chụp đầu có lỗi tải Material Symbols ở ảnh Employee. Đã chụp lại với font tải hoàn tất. [Đối chiếu pixel](../../../Plan/phase-01-2026-12-03/playwright/protected-comparison.json) |
| Console và mạng | Không có exception JavaScript hoặc HTTP lỗi ngoài `401 /api/auth/me` của Guest fixture. Manifest ghi một lỗi tải font QUIC đã phục hồi khi thử lại và một request chunk bị hủy trong lượt chạy. |

### Kiểm tra kỹ thuật

| Lệnh | Kết quả |
| --- | --- |
| `npm run type-check` | Qua. |
| `npm run check:api-error` | Qua 17 trường hợp. |
| `npm run build` | Qua với Next.js 16.3.8. |
| `npm run lint` | Lỗi baseline `Invalid project directory provided` do script gọi `next lint`. |
| `git diff --check` | Qua. Không có thay đổi dependency, cấu hình build hoặc dữ liệu fixture trong mã ứng dụng. |

### Giới hạn và phần chuyển tiếp

- **Phase 02** xử lý các `h1` thiếu ở trang xác thực. Kiểm tra auth trong Phase 01 chỉ đi theo link đăng nhập và truy vấn phiên bằng fixture.
- **Phase 04** xử lý ngữ nghĩa riêng của form đặt sân, gồm nhãn và lỗi trường. Phase 01 đã gỡ `main` lồng ở wrapper. Chưa chạy giao dịch đặt sân, xác nhận giá mới hoặc OTP thật.
- **Phase 05** xử lý tab lịch sử làm tràn ngang, `h1` và Escape trong chi tiết đơn. Lỗi Escape và timeout locator ở Phase 00 giữ nguyên trạng thái đã ghi vì Phase 01 chỉ kiểm tra đường vào lịch sử. Tra cứu thật, hủy/đổi đơn và hóa đơn chưa được chạy.
- **Phase 06** xử lý lưới `280px 1fr` làm hồ sơ tràn ngang, `h1` hồ sơ và advisory animation trợ lý. Chỉnh sửa hồ sơ, đổi mật khẩu và SSE chưa được kiểm chứng tích hợp.
- Backend thật, phiên xác thực thật và bảo vệ CSRF phía máy chủ vẫn chưa được xác minh. Bốn giới hạn Phase 00 còn được ghi nhận, gồm `next lint`, backend thật, ảnh xác thực dùng fixture và engine Impeccable được launcher yêu cầu trong sandbox.

**Phase 01 được Đinh Nhật Khôi phê duyệt có điều kiện ngày 03/12/2026.** Chủ dự án cho phép thực hiện riêng Phase 02 và giữ các giới hạn đã chấp nhận.

## Phase 02 · Authentication UI Refactor · 03/12/2026

Frontend bắt đầu ở `refactor/ui-refactor`, HEAD `5b5766e9ae8c5dc16dd4dfcd6f1a9a7ea2d0ef02`, cây làm việc sạch. `customer.module.css` và hai tài liệu thiết kế đều đã được Git theo dõi ở HEAD đó. Backend chỉ đọc, vẫn ở `a0b38fc270249679bef9e5e796437497de802b1b` với mục xóa log có từ trước. Phase 02 không stage, commit, push, merge hay chỉnh UI Customer, Admin, Employee.

### Tệp và quyết định

| Tệp | Nội dung |
| --- | --- |
| `src/app/(auth)/layout.tsx`, `login/page.tsx`, `register/page.tsx`, `set-password/page.tsx` | Header xác thực, nội dung từng trang, một H1 và một landmark chính. |
| `src/app/(auth)/auth.module.css`, `racket.svg` | CSS chỉ áp dụng cho auth và SVG gốc từ Figma, đóng gói thành tài nguyên tĩnh của Next.js. |
| `src/components/auth/AuthPage.tsx`, `AuthField.tsx` | Khung dùng lại cho ba trang, input có labels, autofill, lỗi gắn với trường và nút hiện mật khẩu bằng bàn phím. |
| `src/components/auth/LoginForm.tsx`, `RegisterForm.tsx`, `SetPasswordForm.tsx`, `ResendSetupLinkButton.tsx` | Phản hồi chờ, lỗi, thành công và hỗ trợ kích hoạt trong form. |
| `docs/design/UI-Refactor-Context.md`, `UI-Refactor-Progress.md` | Quyết định, phạm vi đã duyệt, kiểm tra và liên kết bằng chứng. |

- **Figma MCP** dùng kết nối OAuth, đọc metadata section `3325:112`, design context và variables của bảy node `118/119/121/122/124/125/126`, lưu tám ảnh, xuất SVG qua Figma Use ở `3325:145`. Ba frame mặc định là desktop, ba frame ghép cặp là bảng trạng thái. CSS kế thừa màu, font và bán kính hiện có. Trên mobile/tablet đưa hướng dẫn cần thiết vào form. [Tham chiếu Figma](../../../Plan/phase-02-2026-12-03/figma/)
- **UI/UX Pro Max** đã chạy ba truy vấn `--domain ux` về nhãn, lỗi, khôi phục, autofill, paste OTP/mật khẩu, bàn phím, vùng chạm và phản hồi tải. Truy vấn `--stack nextjs` bổ sung kiểm tra triển khai. Áp dụng nhãn rõ ràng, lỗi theo trường, giữ giá trị sau lỗi, thứ tự Tab, vùng chạm 44 px và thông báo ngay cạnh thao tác. [Kết quả truy vấn](../../../Plan/phase-02-2026-12-03/ui-ux-pro-max.txt)
- **Impeccable** chạy launcher 0.1.32 một lần và vẫn bị chặn tạo cache. Đọc trực tiếp PRODUCT/DESIGN và áp dụng hướng dẫn theo comp, Operate, Craft Floor và rubric critique. Detector 0.1.27 chạy trực tiếp trên `src`, exit 0 với advisory `animate-bounce` ngoài nhóm auth. Engine 0.1.27 vẫn cần cung cấp ngữ cảnh thủ công ở cấu trúc repo này. [Detector](../../../Plan/phase-02-2026-12-03/impeccable-detect.json)
- **Luồng xác thực** tiếp tục dùng Cookie/HttpOnly, CSRF, Zustand, React Query, Axios, route, payload và validation hiện có. Gỡ liên kết giả “Quên mật khẩu?”. Register giữ xác nhận mật khẩu và 6 ký tự tối thiểu theo schema, giữ cơ chế backend từ chối gửi lại khi còn mã OTP. Set Password giữ cơ chế đọc/xóa token và gửi lại 60 giây hoặc theo `Retry-After`. [Bối cảnh auth](UI-Refactor-Context.md#giao-diện-xác-thực-trong-phase-02)

### Kiểm tra trực quan, tương tác và khả năng truy cập

- **Playwright** qua 13 kịch bản ở Edge 158.0.4370.45 và 12 lượt chụp ở 320 × 600, 390 × 844, 768 × 1024, 1440 × 900. Đã xem ảnh mặc định cùng bảng Figma và các ảnh trạng thái lỗi, chờ, kích hoạt, OTP và gửi lại. Header SVG ban đầu bị proxy chuyển hướng khi phục vụ từ `public`. Đã sửa bằng cách import asset SVG của Next.js, giữ nguyên proxy và xác minh ảnh tải đủ 28 × 28 ở tất cả viewport. [Tổng quan ảnh](../../../Plan/phase-02-2026-12-03/screenshot-overview.png) · [Manifest](../../../Plan/phase-02-2026-12-03/playwright/interaction-manifest.json)
- **Login** đã kiểm tra submit trống, sai định dạng email, Tab và focus, dán và hiện/ẩn mật khẩu, chờ submit, sai thông tin xác thực, chưa kích hoạt, gửi lại và bộ đếm 60 giây, chuyển hướng thật của frontend theo phản hồi fixture Customer/Employee/Admin.
- **Register** đã kiểm tra trường bắt buộc, email/điện thoại sai, mật khẩu và xác nhận, gửi OTP và chờ, dán mã bắt đầu bằng 0, HTTP 409 khi mã trước còn hiệu lực, email trùng, mã sai/hết hạn, giữ dữ liệu, chờ đăng ký và chuyển về Login.
- **Set Password** đã kiểm tra token tổng hợp và xóa khỏi URL, thiếu token, token bị API từ chối, email dài, lỗi mạng, password mismatch và hiện/ẩn, gửi lại, bộ đếm mặc định và HTTP 429 `Retry-After`, trạng thái chờ và chuyển về Login sau khi thành công.
- **Khả năng truy cập** có một `main`, một `h1`, labels và autocomplete ở ba route. Kiểm tra liên kết lỗi, focus ở trường sai hoặc thông báo mất hiệu lực, vùng chạm 44 px, prefers-reduced-motion và reflow ở 320 CSS px. Tương phản đo trên trang mặc định lần lượt là 3,24:1 cho viền input, 5,35:1 cho placeholder, 13,55:1 cho chữ trong input và 6,99:1 cho CTA chính. Các kiểm tra trong trình duyệt chỉ bao phủ các tiêu chí được ghi. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **Critique Impeccable** ghi nhận hành động chính dễ nhận biết, nhãn và lỗi theo trường, OTP và hướng dẫn kích hoạt vẫn thấy ở màn hình hẹp, form đăng ký cuộn được. Hai lượt rà ảnh phát hiện SVG khách bị chuyển hướng và nút DevTools che phần form trong ảnh dev. Đã dùng SVG đóng gói và chụp lại auth trên bản production, rồi kiểm tra chuỗi thao tác bằng bàn phím, thông báo dài và các trạng thái vô hiệu hóa.
- **Console và mạng** không có exception JavaScript. Manifest ghi HTTP 401 fixture khi truy vấn phiên khách, các lỗi HTTP được thử có chủ đích và một request ngắt mạng giả lập. Không gửi email và không có yêu cầu thay đổi dữ liệu backend thật.

### Đối chiếu giao diện bảo vệ

Admin Dashboard và Employee Schedule ở desktop/mobile có 0 pixel khác so với mỗi baseline Phase 00 và Phase 01. Với `/courts` Guest và Customer, desktop/mobile có 0 pixel khác so với Phase 01. Tablet lệch 8.810 pixel mỗi ảnh, giới hạn trong vùng hero y=64–323, mức chênh màu tối đa 3/255 trên một kênh và 11 pixel mỗi ảnh chênh hơn 1/255. Header, điều hướng, lưới sân và footer khớp pixel. Thời gian fixture được cố định theo bằng chứng trước để so đúng vị trí khung giờ. [Kết quả đối chiếu](../../../Plan/phase-02-2026-12-03/playwright/protected-comparison.json)

### Kiểm tra kỹ thuật và giới hạn

| Lệnh | Kết quả |
| --- | --- |
| `npm run type-check` | Qua. |
| `npm run check:api-error` | Qua 17 trường hợp. |
| `npm run build` | Qua với Next.js 16.3.8. Lần chạy trong sandbox gặp `spawn EPERM`, sau đó build với quyền khởi chạy tiến trình con. |
| `git diff --check` | Qua. Patch kèm đủ bốn tệp mới, không stage. |
| `npm run lint` | Baseline vẫn lỗi `Invalid project directory provided` do `next lint`. |

Chưa chạy tích hợp backend thật, phiên xác thực thật, xác minh CSRF ở máy chủ, phát email/OTP thật, trình đọc màn hình hoặc bàn phím và trình quản lý mật khẩu trên thiết bị thật. Không có môi trường test backend an toàn kèm tài khoản được xác nhận. Bằng chứng Playwright dùng fixture. Hạn chế Impeccable 0.1.32 và ngữ cảnh thủ công của 0.1.27 tiếp tục được ghi nhận. [Bằng chứng và cách chạy lại](../../../Plan/phase-02-2026-12-03/README.md) · [Patch đầy đủ](../../../Plan/phase-02-2026-12-03/phase-02.patch)

### Điều chỉnh để giảm cuộn

Giảm khoảng đệm dọc, căn khung desktop theo chiều cao khả dụng, đưa nút OTP cạnh email và ghép các trường liên quan của Register ở màn hình rộng. Playwright xác nhận trạng thái ban đầu của cả ba trang vừa viewport ở 1280 × 720, 1366 × 768, 1440 × 900, 768 × 1024, 375 × 812 và 390 × 844. Trang tiếp tục cuộn khi nội dung dài vượt khung, ví dụ Register ở 375 × 667. [Ảnh Register desktop](../../../Plan/phase-02-2026-12-03/viewport-fit/register-1280x720.png) · [Ảnh Register mobile](../../../Plan/phase-02-2026-12-03/viewport-fit/register-375x812.png) · [Số đo](../../../Plan/phase-02-2026-12-03/viewport-fit/measurements.json)

**Phase 02 được Đinh Nhật Khôi phê duyệt có điều kiện ngày 04/12/2026.** Chủ dự án ủy quyền riêng Phase 03 và chấp nhận các giới hạn đã ghi về lint, tích hợp thật, fixture và Impeccable.

## Phase 03 · Court Discovery & Selection · 04/12/2026

Frontend bắt đầu ở `refactor/ui-refactor`, HEAD `103c9285a799eeb3604efbf66a9bd2ab82c35430`, cây làm việc sạch và không có tệp chưa theo dõi. Backend ở `a0b38fc270249679bef9e5e796437497de802b1b`, giữ mục xóa log có sẵn. [Trạng thái đầu phiên](../../../Plan/phase-03-2026-12-04/git-starting-state.txt) · [Phạm vi cuối phiên](../../../Plan/phase-03-2026-12-04/scope-check.txt)

### Triển khai

| Tệp | Thay đổi |
| --- | --- |
| `src/app/(customer)/courts/CourtsClient.tsx`, `courts.module.css` | Tiêu đề gọn, nút ngày và Hôm nay, nhịp tự cập nhật và container Phase 01. |
| `src/components/court/CourtGrid.tsx`, `CourtSlotCell.tsx`, `court-selection.module.css` | Biến thể khách dùng bảng native, cột tên cố định, 34 cột giờ, chú giải có biểu tượng và ô giờ trống điều khiển được bằng bàn phím/cảm ứng. Giữ mặc định `readOnly` và `showBookingDetails` cho `/schedule`. |
| `src/components/court/SlotPopup.tsx` | Hộp thoại native `showModal`, dạng bảng nổi giữa màn hình hoặc panel sát đáy mobile. Gồm sân/ngày/khoảng giờ, 5 mốc thời lượng, báo giá `totalCost`, lỗi và thử lại. Escape đóng và khôi phục focus. |
| `src/components/ui/CustomDatePicker.tsx` | Biến thể khách có ngày tiếng Việt đầy đủ, chuyển focus vào ngày chọn, nút tháng, nhãn ngày và Escape trả focus. CSS chỉ gắn vào bộ chọn ngày `/courts`. |
| `src/hooks/useBooking.ts` | `useAllMyBookings` nhận tùy chọn `enabled`, mặc định vẫn là `true`. Customer dùng chính query/key hiện có khi lịch có ô đã đặt để nhận diện đơn của mình qua `bookingId`. |
| `docs/design/UI-Refactor-Context.md`, `UI-Refactor-Progress.md` | Ghi phê duyệt có điều kiện Phase 02, cập nhật các mục `main`, liên kết giữ chỗ và viewport auth, cùng kết quả Phase 03. |

- **Figma MCP** đọc `3325:442`, `3325:438`, `3325:514`, `3325:520` cùng các node con `3325:835`, `3325:864`, `3325:988`, đối chiếu header `3325:425`, footer `3325:432` và lịch nội bộ `3325:2585`. Frame chính mô tả trạng thái đang tải. Đưa tên trang, bộ ngày, lưới bo 12 px, mốc giờ và cột tên sân vào cùng thứ bậc. Thêm chú giải từ dữ liệu thực, dùng hướng dẫn cuộn trong khu vực lịch và bỏ phần mô tả lặp lại tác vụ. [Ảnh, metadata và biến](../../../Plan/phase-03-2026-12-04/figma/)
- **UI/UX Pro Max** chạy truy vấn tập trung về đặt chỗ thể thao, lịch/ngày, cuộn ngang, báo giá/lỗi, focus hộp thoại, vùng chạm và biểu tượng trạng thái. Áp dụng ngày theo locale, vùng chạm chính 44 px, giữ ngữ cảnh trong lúc tải, retry tại vị trí lỗi, không cuộn ngang toàn trang và trạng thái phân biệt bằng biểu tượng. Truy vấn Next.js xác nhận giữ phần tương tác trong client component. Kết quả product hướng đến landing cho đội thể thao và không được dùng làm thiết kế cho lịch. [Đầu ra truy vấn](../../../Plan/phase-03-2026-12-04/ui-ux-pro-max.txt)
- **Impeccable** launcher 0.1.32 báo lỗi quyền cache. Đã đọc `PRODUCT.md`, `DESIGN.md` và áp dụng thủ công hướng dẫn Operate, Craft Floor, bố cục, kiểu chữ, thích nghi responsive, critique, hardening và polish qua ảnh Playwright. Các lượt rà phát hiện tràn ngang từ phần tử ẩn của bảng, ngày bị cắt ở 320 px, khác biệt ngày giữa render máy chủ và trình duyệt, cùng nền/hiệu ứng modal kế thừa. Đã sửa trong phạm vi `/courts`. Detector 0.1.27 thực thi trên `src`, exit 0, còn advisory `animate-bounce` có sẵn trong trợ lý. [Detector](../../../Plan/phase-03-2026-12-04/impeccable-detect.json)
- **Hợp đồng** giữ `GET courts/grid`, `GET bookings/price-preview`, query keys, refresh 30 giây, toàn bộ trạng thái API, giờ Việt Nam và tham số điều hướng. Giá trên UI lấy từ server. Việc xác nhận xung đột cuối cùng vẫn thuộc luồng đặt sân hiện hành. Lịch cũ được giữ trong lúc refresh hoặc khi refresh lỗi. Lỗi cập nhật khóa lựa chọn đến khi tải lại thành công.

### Viewport và kiểm tra chức năng

| Viewport | Y đầu lưới Guest trước → sau | Chiều cao tài liệu Guest | Mép dưới nút tiếp tục |
| --- | ---: | ---: | ---: |
| 320 × 600 | 472 → 371 px | 829 px | 583 px |
| 375 × 812 | 355 px sau sửa | 813 px | 795 px |
| 390 × 844 | 355 px sau sửa | 844 px | 827 px |
| 768 × 1024 | 269 px sau sửa | 1024 px | 662,5 px |
| 1280 × 720 | 408 → 269 px | 720 px | 510,5 px |
| 1366 × 768 | 408 → 269 px | 768 px | 534,5 px |
| 1440 × 900 | 269 px sau sửa | 900 px | 600,5 px |

Guest và Customer đều có chiều rộng tài liệu bằng viewport ở cả bảy kích thước. Hộp thoại và CTA nằm trong viewport khi mở trong các ảnh đo. Ở 768 px, chú giải Customer thêm một hàng do có mục “Đơn của bạn”. Ở 320 px vẫn cuộn dọc tự nhiên để xem đủ sân. Hai ảnh laptop dùng bản production cục bộ. [1280 × 720](../../../Plan/phase-03-2026-12-04/playwright/after/guest-1280x720.png) · [1366 × 768](../../../Plan/phase-03-2026-12-04/playwright/after/customer-1366x768-selection.png) · [Số đo đầy đủ](../../../Plan/phase-03-2026-12-04/playwright/viewport-measurements.json)

- Playwright qua 23/23 lượt trên Edge 158.0.4370.45, gồm 14 lượt chụp Guest/Customer và 9 kịch bản tương tác. Dùng locale `vi-VN`, giờ Việt Nam cố định và reduced motion. Đã thử đổi ngày/tháng, ngày quá khứ, Hôm nay, 34 cột, tên dài, đủ 5 trạng thái, vuốt rồi chạm ô ở 320 px, tải, rỗng, lỗi và thử lại. Kiểm tra nhịp cập nhật, dữ liệu cũ trong lúc tải lại, xung đột khi đang chọn và khóa tiếp tục khi báo giá lỗi hoặc thiếu giờ liền kề. Guest và Customer vào đúng route với đủ `courtId`, `date`, `startTime`, `endTime`. Không có exception JavaScript. Mạng ghi 401 của Guest và các phản hồi 503 giả lập cho lịch/báo giá. [Manifest](../../../Plan/phase-03-2026-12-04/playwright/interaction-manifest.json)
- Kiểm tra một `main` và một `h1`, Tab, vòng focus hộp thoại, Escape, tên theo sân/giờ/trạng thái, ô bấm tối thiểu 44 px, cuộn ngang cục bộ và ngày/giờ Việt Nam khi trình duyệt dùng múi giờ Los Angeles. Tương phản đo được cho tiêu đề hộp thoại là 13,55:1, CTA 6,99:1 và biểu tượng trống/đã đặt/đơn của bạn từ 6,28:1 đến 6,99:1. Kiểm tra này bao phủ các tiêu chí đã ghi. [Kết quả khả năng truy cập](../../../Plan/phase-03-2026-12-04/playwright/accessibility-results.json) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

### Hồi quy giao diện bảo vệ

- Admin Dashboard và Employee Schedule desktop/mobile khớp pixel với bốn ảnh Phase 02. Kiểm tra bổ sung `/schedule` cho Employee và Admin tại hai kích thước xác nhận 34 cột, ô booked có tooltip giờ, không mở hộp đặt sân khi bấm ô booked, đổi tháng/ngày và tự làm mới. Ảnh so sánh dùng fixture Phase 02 gốc. Kiểm tra tương tác dùng fixture `HH:mm` đúng hợp đồng.
- Bộ chọn ngày mặc định qua kiểm tra tại `/statistics`, `/all-bookings`, `/audits`, hộp xác nhận `/booking-requests` và hộp đổi lịch `/my-bookings`. Khung khách giữ điều hướng, menu tài khoản và Escape trả focus. Sáu vùng header khớp pixel. Các crop footer lệch 1.859–1.958 pixel trong vùng chữ do ảnh cũ khử răng cưa xám và ảnh mới thể hiện màu subpixel ở mép glyph. Đã đối chiếu vị trí, nội dung và liên kết giờ Việt Nam/hotline. [Đối chiếu pixel](../../../Plan/phase-03-2026-12-04/playwright/protected-comparison.json) · [Phóng đại footer](../../../Plan/phase-03-2026-12-04/playwright/footer-raster.png) · [Tương tác bảo vệ](../../../Plan/phase-03-2026-12-04/playwright/protected-interactions.json)
- `/login`, `/register`, `/set-password` khớp 6/6 ảnh Phase 02 **sau điều chỉnh viewport** ở 1280 × 720 và 375 × 812. Chạy lại 32 phép đo chiều cao, tất cả mốc bắt buộc đạt. Chạy lại 13 kịch bản auth và 12 lượt chụp fixture. [Số đo auth](../../../Plan/phase-03-2026-12-04/playwright/auth/measurements.json) · [Kịch bản auth](../../../Plan/phase-03-2026-12-04/playwright/auth/interactions/interaction-manifest.json)

### Kiểm tra kỹ thuật và giới hạn

`npm run type-check`, `npm run check:api-error` (17 trường hợp), `npm run build` với Next.js 16.3.8 và `git diff --check` đều qua. `npm run lint` giữ lỗi baseline do script gọi `next lint`. Patch UTF-8 có đủ hai module CSS mới. Toàn bộ thay đổi nằm ở frontend và tài liệu Phase 03. Mã backend, dependency, auth, shell và tuyến đặt sân giữ nguyên. [Log kiểm tra](../../../Plan/phase-03-2026-12-04/checks/) · [Patch](../../../Plan/phase-03-2026-12-04/phase-03.patch)

Chưa xác minh phiên đăng nhập thật, giao dịch đặt sân, gửi OTP/email thật, trình đọc màn hình hoặc cảm ứng trên thiết bị vật lý. Bộ kiểm tra tương tác dùng fixture loopback. Phần đối chiếu bên dưới có thêm kiểm tra GET lịch qua frontend cổng 3000 và backend local. Impeccable 0.1.32 vẫn vướng quyền cache. Ngữ cảnh thiết kế của detector 0.1.27 được đọc và áp dụng thủ công. [Tổng hợp bằng chứng và cách chạy lại](../../../Plan/phase-03-2026-12-04/README.md)

### Điều chỉnh theo lịch sân Admin

Chủ dự án yêu cầu dùng lịch sân Admin làm mẫu cho lưới khách. Hai route dùng chung hàng tiêu đề có ngày và nhịp cập nhật, cột giờ 72 px, kiểu ô trống, nhãn “Đã đặt”, nền sọc và chú giải cuối bảng. Cột tên sân trên desktop dùng 148 px như Admin. Bản khách vẫn có cột tên hẹp hơn trên mobile, ô trống là nút có nhãn, và đơn của mình có chữ “Của bạn”. Dữ liệu, báo giá và luồng đặt sân giữ nguyên. Ảnh và số đo ở phần trước ghi lại lượt triển khai ban đầu. [Bằng chứng bản điều chỉnh](../../../Plan/phase-03-2026-12-04/admin-grid/)

Playwright qua lại 23/23 lượt sau điều chỉnh. Đối chiếu style xác nhận kích thước cột, header, ô trống, ô đã đặt và nền sọc khớp Admin. Bốn ảnh Admin/Employee khớp ngoài vùng nút TanStack Query Devtools giữa các bản dev và production. Lượt đọc thật trên `localhost:3000/courts` nhận HTTP 200 và hiển thị một sân với 34 khung giờ ngày 04/12/2026. TypeScript, kiểm tra lỗi API, build và kiểm tra patch đều qua. [Manifest](../../../Plan/phase-03-2026-12-04/admin-grid/localhost-verification/interaction-manifest.json) · [Ảnh cổng 3000](../../../Plan/phase-03-2026-12-04/admin-grid/courts-port-3000.png)

**Phase 03 được Đinh Nhật Khôi phê duyệt có điều kiện ngày 04/12/2026.** Bản lưới theo lịch Admin là chuẩn để đối chiếu các phase tiếp theo. [Ảnh cổng 3000](../../../Plan/phase-03-2026-12-04/admin-grid/courts-port-3000.png) · [Thông số lưới](../../../Plan/phase-03-2026-12-04/admin-grid/shared-grid-results.json) · [Tương tác](../../../Plan/phase-03-2026-12-04/admin-grid/localhost-verification/) · [Đối chiếu nội bộ](../../../Plan/phase-03-2026-12-04/admin-grid/protected-comparison.json)

## Phase 04 · Member & Guest Booking · 04/12/2026

**Đinh Nhật Khôi phê duyệt có điều kiện phần triển khai UI/UX Phase 04 ngày 04/12/2026 và chỉ ủy quyền Phase 05.** Ba vấn đề trước phát hành gồm yêu cầu OTP lần nữa cho cùng email sau khi gửi thành công, HTTP 409 khi sửa OTP sai và giữ khóa, và xung đột idempotency khi thử lại sau lỗi mạng không rõ kết quả với báo giá đã làm mới. Cả ba cần duyệt riêng về nghiệp vụ.

Phase 04 bắt đầu từ frontend `refactor/ui-refactor`, HEAD `103c9285a799eeb3604efbf66a9bd2ab82c35430`, với thay đổi Phase 03 còn trong working tree. Backend `main` tại `a0b38fc270249679bef9e5e796437497de802b1b` có mục xóa log từ trước. [Trạng thái bắt đầu](../../../Plan/phase-04-2026-12-04/shuttle-vn-frontend-start.txt) · [Phạm vi và kiểm tra](../../../Plan/phase-04-2026-12-04/checks/)

### Triển khai và công cụ

- Bốn tệp route và client trong `src/app/(customer)/booking` dùng bố cục chung và fallback Suspense với một `h1`. `ReservationForm.tsx` hiển thị tên sân từ endpoint công khai, ngày tiếng Việt, giờ, thời lượng, mức giá theo từng khoảng do API cung cấp và tổng tiền. Thêm `BookingLoading.tsx` và `reservation.module.css` cho riêng hai route.
- Figma MCP lấy design context và ảnh của Member `3325:454`, Guest `3325:466`, giá đổi `3325:854`, khung giờ xung đột `3325:864`, OTP `3325:874`, kết quả `3325:888`, trạng thái route `3325:995`, thông báo `3325:435` và input `3325:129/136/139`. Hai cột giữ phân cấp của Figma desktop. Mobile đặt tóm tắt trước liên hệ. Lỗi và nội dung động được đặt cạnh thao tác tương ứng. [Ảnh, metadata và biến](../../../Plan/phase-04-2026-12-04/figma/)
- UI/UX Pro Max chạy tám truy vấn UX. Áp dụng nhãn rõ ràng, giữ trường sau lỗi, cho dán OTP, thông báo bất đồng bộ, vùng chạm 44 px và bảo vệ khi gửi. Impeccable 0.1.32 vướng quyền cache. Hướng dẫn thiết kế được áp dụng thủ công theo ngữ cảnh dự án. Detector 0.1.27 chạy trực tiếp trên tệp Phase 04 và trả về 0 phát hiện. [UI/UX Pro Max](../../../Plan/phase-04-2026-12-04/ui-ux-pro-max.txt) · [Impeccable](../../../Plan/phase-04-2026-12-04/impeccable-detect.json)
- Báo giá phải có `totalCost` hữu hạn, không âm và `quoteFingerprint` có giá trị. HTTP 409 có báo giá hợp lệ yêu cầu xác nhận riêng. Tạo đơn dùng lại khóa sau lỗi mạng thông thường và tạo khóa mới khi chấp nhận báo giá thay thế. Cả hai route giữ hooks, request body và cache hiện có. Guest gửi đúng loại `QuickBooking`; đổi email xóa mã và bỏ qua phản hồi xác minh đến muộn. Trang kết quả chỉ mở sau phản hồi tạo đơn thành công, với mã đơn và liên kết `/lookup` hoặc `/my-bookings`.

### Kiểm chứng

| Viewport | Chiều cao tài liệu Member / Guest | Mép dưới CTA Member / Guest |
| --- | ---: | ---: |
| 320 × 600 | 820 / 1175 px | 710 / 1065 px |
| 375 × 812 | 812 / 1133 px | 686 / 1023 px |
| 390 × 844 | 844 / 1133 px | 666 / 1023 px |
| 768 × 1024 | 1024 / 1024 px | 371 / 598 px |
| 1280 × 720 | 720 / 720 px | 380 / 607 px |
| 1366 × 768 | 768 / 768 px | 380 / 607 px |
| 1440 × 900 | 900 / 900 px | 380 / 607 px |

Playwright fixture qua 14 lượt đo, 11 kịch bản đặt sân và kiểm tra CTA ở 320 px khi lỗi dài. Tất cả viewport có chiều rộng tài liệu bằng viewport, với một `main` và một `h1`. OTP và nút xác nhận cao 44 px. Đã kiểm tra trạng thái Suspense, khách bị chuyển khỏi route Member, lựa chọn thiếu/sai, báo giá đang tải/lỗi/thử lại, tên sân dự phòng, payload Member và Guest, khóa idempotency, gửi trùng, OTP có số 0 ở đầu khi dán, đổi email đang gửi mã, OTP sai/hết hạn, 409 liên tiếp, xác nhận rõ ràng, focus, reduced motion và điều hướng sau thành công. Dùng Edge, dữ liệu fixture, ngày cố định, locale `vi-VN` và múi giờ `Asia/Ho_Chi_Minh`. [Tổng quan ảnh](../../../Plan/phase-04-2026-12-04/screenshot-overview.png) · [Số đo](../../../Plan/phase-04-2026-12-04/playwright/viewport-measurements.json) · [Manifest](../../../Plan/phase-04-2026-12-04/playwright/interaction-manifest.json) · [Mạng đã lược thông tin nhạy cảm](../../../Plan/phase-04-2026-12-04/playwright/sanitized-network.json)

Lưới bảo vệ giữ đúng 148 px và 72 px, nhãn “Đã đặt”, sọc, chú giải cuối bảng và trạng thái “Của bạn”. Bộ Phase 03 qua 23/23 lượt, gồm bộ chọn ngày, SlotPopup, đổi thời lượng, báo giá và điều hướng từ lịch với đủ bốn tham số cho Guest/Customer. Dashboard Admin, Schedule Employee và ảnh lưới khách khớp 10/10 ảnh baseline Phase 03 theo từng pixel. Menu tài khoản trả focus khi bấm Escape. Login, Register và Set Password qua 12 lượt chụp và 13 kịch bản cũ. [Lịch sân](../../../Plan/phase-04-2026-12-04/playwright/courts/interaction-manifest.json) · [Đối chiếu ảnh](../../../Plan/phase-04-2026-12-04/playwright/protected-comparison.json) · [Kích thước và menu](../../../Plan/phase-04-2026-12-04/playwright/protected-details.json) · [Auth](../../../Plan/phase-04-2026-12-04/playwright/auth/interaction-manifest.json)

`npm run type-check`, `npm run check:api-error` (17 trường hợp), `npm run build` và `git diff --check` đều qua. `npm run lint` vẫn báo lỗi baseline của `next lint`. Patch UTF-8 gồm cả tệp mới, và được kiểm tra áp dụng ngược trên working tree mà không stage. [Log](../../../Plan/phase-04-2026-12-04/checks/) · [Patch](../../../Plan/phase-04-2026-12-04/phase-04.patch)

Kiểm tra backend thật chỉ gồm GET lưới và chi tiết sân qua cổng 3000. Giao dịch đặt sân, OTP/email, phiên đăng nhập, xác minh CSRF và ghi cơ sở dữ liệu chỉ được mô phỏng trong kiểm tra trình duyệt. Tại lần kiểm tra Phase 04, QuickBooking chỉ gửi một lần khi còn cùng email. Backend khi đó có thể lưu lần nhập OTP sai theo khóa idempotency và trả 409 khi payload đã sửa dùng lại khóa đó. Phase 04 ghi nhận giới hạn này để chủ dự án duyệt riêng. Trình đọc màn hình và cảm ứng vật lý chưa được kiểm tra. [Giới hạn, cách chạy lại và bằng chứng](../../../Plan/phase-04-2026-12-04/README.md)

## Phase 05 · Booking Management & Lookup · 04/12/2026

**Đinh Nhật Khôi phê duyệt có điều kiện phần UI/UX ngày 05/12/2026 và chỉ ủy quyền Phase 06.** Frontend bắt đầu Phase 05 sạch trên `refactor/ui-refactor`, HEAD `9f9df8ec60aca05c9dca4bfe229e8e360c2b1921`. Backend `main` ở `d2f13ad12b8d614919b069838b5aee162ebd4580`, có một mục xóa log từ trước. [Trạng thái Git và patch UTF-8](../../../Plan/phase-05-2026-12-04/scope-check.txt) · [Patch](../../../Plan/phase-05-2026-12-04/phase-05.patch)

### Triển khai

- Figma MCP lấy metadata, biến và ảnh cho lịch sử `3325:478`, tra cứu `3325:490`, hủy/đổi lịch `3325:516`, trạng thái `3325:520`, thông báo `3325:435`, input `3325:126` và báo giá `3325:514`. Giữ thẻ lịch sử 960 px, form tra cứu 560 px, Be Vietnam Pro, Inter, xanh đậm và navy. UI/UX Pro Max chạy tám truy vấn về lọc, thẻ, nhãn, focus, xác nhận và phản hồi. Impeccable 0.1.32 vướng cache. Hướng dẫn được áp dụng thủ công và detector 0.1.27 chạy với 0 phát hiện. [Figma](../../../Plan/phase-05-2026-12-04/figma/) · [UI/UX Pro Max](../../../Plan/phase-05-2026-12-04/ui-ux-pro-max.txt) · [Detector](../../../Plan/phase-05-2026-12-04/impeccable-detect.json)
- Dãy lọc nguyên khối và chiều rộng tối thiểu của bố cục thẻ cũ được thay bằng bố cục có thể xuống hàng. Baseline đo 484 px ở viewport 320 và 390 px. Thẻ mới tách trạng thái đặt sân và thanh toán, giữ tìm/lọc, thứ tự, 10 đơn mỗi trang và dữ liệu API. Màn hình phân biệt đang tải, chưa có đơn, không khớp bộ lọc và lỗi có thử lại.
- Hộp thoại khách dùng lại `ModalDialog`, có Escape, focus ban đầu, giới hạn focus và trả focus về nút mở. Chi tiết và hóa đơn dùng endpoint hiện có. Hủy cần thao tác xác nhận, giữ điều kiện, payload và hành vi cache. Biến thể Customer trong `RescheduleBookingModal` hiển thị lịch và giá trước/sau, yêu cầu xác nhận riêng. Giữ báo giá server, `expectedState`, `quoteFingerprint`, quy tắc khóa và nhánh hoàn tiền Staff.
- Tra cứu giữ GET theo mã và đối chiếu số điện thoại tùy chọn ở frontend. Nhãn phản ánh hợp đồng đang chạy. Kết quả công khai rút gọn dữ liệu hiển thị và bỏ tên khách. Có hướng khôi phục khi lỗi, không tìm thấy, hotline và liên kết về lịch sân.

### Kiểm tra và giới hạn

- Playwright qua 26/26 kịch bản Phase 05 sau khi chạy lại riêng hai lượt 1440 × 900 bị timeout ở sự kiện `load`. Bảy viewport từ 320 × 600 đến 1440 × 900 có chiều rộng tài liệu bằng viewport. Mã và tên sân dài giữ đúng 320 và 390 px. Ở ba viewport desktop, ô tìm bắt đầu tại y=178 px, đơn đầu ở y=238 px, mép dưới nút tra cứu ở y=431 px và mép dưới dialog chi tiết trong viewport. Danh sách 10 đơn cuộn tự nhiên. Form tra cứu ban đầu vừa chiều cao ở cả ba viewport desktop. Hộp thoại đóng bằng Escape, giữ focus bên trong và trả về nút mở. Các nhóm màu đo được từ 4,77 đến 7,69:1. [Manifest](../../../Plan/phase-05-2026-12-04/playwright/interaction-manifest.json) · [Số đo](../../../Plan/phase-05-2026-12-04/playwright/viewport-measurements.json) · [Trợ năng](../../../Plan/phase-05-2026-12-04/playwright/accessibility-results.json) · [Mạng fixture](../../../Plan/phase-05-2026-12-04/playwright/sanitized-network.json)
- Hồi quy fixture qua 10 ảnh shell/Admin Dashboard/Employee Schedule khớp từng pixel, 13 kịch bản auth, 23 kiểm tra lịch sân và 11 kịch bản đặt sân Phase 04. Liên kết thành công Member và Guest mở đúng tiêu đề của lịch sử và tra cứu. 91/97 ảnh đối chiếu khớp từng pixel. Hai ảnh auth khác 19 và 25 pixel ở mép bo, với chênh lệch màu tối đa 7/255 mỗi kênh. Ba ảnh OTP/giá khác ở vùng nút đếm ngược có từ commit trước Phase 05. Ảnh chờ báo giá khác ở dòng tên sân do trạng thái tải tại thời điểm chụp. Kiểm tra trực tiếp chi tiết Admin, hộp thoại từ chối và hóa đơn Staff qua fixture. [Đối chiếu](../../../Plan/phase-05-2026-12-04/playwright/protected-comparison.json)
- `npm run type-check`, `npm run check:api-error` với 17 trường hợp, `npm run build` và `git diff --check` qua. `next lint` vẫn lỗi baseline. Cổng 3000 trả 200 cho GET tra cứu và 307 chuyển khách khỏi lịch sử. Phiên đăng nhập thật, ghi backend, gửi OTP/email, trình đọc màn hình và thiết bị thật chưa được kiểm chứng. [Log](../../../Plan/phase-05-2026-12-04/checks/)
- Hai sửa đổi OTP/idempotency đã có trước Phase 05 ở frontend `9f9df8e` và backend `1cdf083`. Ba tình huống cần kiểm chứng nghiệp vụ riêng trước khi phát hành là gửi lại OTP, sửa OTP sau HTTP 400 và thử lại sau lỗi mạng với báo giá được làm mới. Kịch bản Phase 04 được cập nhật kỳ vọng trong bộ chạy fixture của Phase 05 theo HEAD hiện tại. Launcher ChatWidget cố định có thể che một phần nhãn thanh toán ở 320 px trước khi cuộn. Tiếp tục theo dõi ở Phase 06.

[Tổng hợp và cách tái tạo bằng chứng Phase 05](../../../Plan/phase-05-2026-12-04/README.md)

### Các việc xác minh riêng trước phát hành

- Kiểm tra lại gửi OTP cho cùng email sau cooldown và sửa mã sau HTTP 400 trên môi trường an toàn. Giữ riêng việc rà idempotency khi yêu cầu chưa rõ kết quả gặp báo giá mới. Hai sửa đổi trước Phase 05 nằm ở frontend `9f9df8e` và backend `1cdf083`.
- Bằng chứng Phase 05 ghi nhận tra cứu theo mã trước khi đối chiếu số điện thoại tùy chọn ở trình duyệt. Việc ẩn thông tin cá nhân ở UI không thiết lập quyền truy cập phía máy chủ. Trước Phase 06, frontend `dcbe5b3` và backend `c439351` đã chuyển sang yêu cầu thông tin liên hệ, DTO công khai rút gọn và giới hạn tần suất tại API. Cần xác minh riêng đối chiếu đúng/sai, dữ liệu trả về và giới hạn tần suất trong tích hợp an toàn.
- Phiên xác thực thật, CSRF ở máy chủ và thao tác ghi thật tiếp tục cần kiểm tra tích hợp. Lỗi `next lint` và quyền cache Impeccable 0.1.32 là giới hạn công cụ đã ghi nhận.

## Phase 06 · Hồ sơ và trợ lý AI · 05/12/2026

**Đinh Nhật Khôi phê duyệt có điều kiện phần UI/UX ngày 05/12/2026 và ủy quyền Phase 07.** Frontend bắt đầu sạch ở `dcbe5b34af5e8c9cb3a43cf3268af1a1350cff19`. Backend `main` ở `c43935120a6d290a09b2f5b16e874afe8d589bb8` có sẵn một mục xóa log. Trạng thái backend đầu và cuối phiên trùng nhau. [Phạm vi và patch](../../../Plan/phase-06-2026-12-05/scope-check.txt)

### Triển khai

- Figma MCP trả metadata, design context, biến và ảnh của `3325:502` hồ sơ, `3325:518` trợ lý, `3325:520` trạng thái, `3325:435` thông báo, `3325:126` input và `3325:425` điều hướng. Giữ khung hồ sơ 960 px, panel trợ lý 440 px, Be Vietnam Pro, Inter, nút xanh đậm và thẻ trắng có viền. Hồ sơ giữ tab và số liệu hiện có. Dùng quy tắc frontend và backend thực tế cho số điện thoại và mật khẩu. [Figma](../../../Plan/phase-06-2026-12-05/figma/)
- `/profile` co theo viewport, có một `h1` và một `main`. Tên, email và số điện thoại dài xuống hàng. Thống kê phân biệt tải, lỗi và giá trị 0, giữ query và phép cộng chi phí các đơn Completed. Ảnh đại diện xem trước cục bộ với hướng dẫn rõ. Rà thấy nhánh vô hiệu hóa tài khoản không có lối mở và chưa có API, nên gỡ mã giữ chỗ. Form dùng mẫu `AuthField` Phase 02, giữ payload, validation, ánh xạ lỗi và cập nhật auth store từ phản hồi máy chủ.
- Nút trợ lý chuyển từ góc cố định lên header khách, giữ vùng chạm tối thiểu 44 px. Panel nổi không modal giữ header, lịch sử cuộn và composer, dùng `dvh`, safe area cùng điều chỉnh visual viewport khi composer có focus. Tab hoạt động ngoài panel. Escape trong panel thu gọn và trả focus. Đóng xóa hội thoại. Đổi tài khoản hoặc đăng xuất đóng phiên trợ lý và hủy stream đang chạy. Bỏ `animate-bounce`, hiển thị trạng thái bằng chữ và chỉ thông báo các mốc khi stream.
- UI/UX Pro Max chạy truy vấn về vùng chạm, form, quản lý mật khẩu, bàn phím, z-index, viewport, streaming và khôi phục lỗi. Impeccable 0.1.32 báo lỗi cache một lần. Đọc ngữ cảnh và dùng thủ công Operate, Craft Floor, kiểu chữ, adapt, critique, audit, hardening và polish. Detector 0.1.27 thực thi với 0 phát hiện. [Đầu ra truy vấn](../../../Plan/phase-06-2026-12-05/ui-ux-pro-max.txt) · [Detector](../../../Plan/phase-06-2026-12-05/impeccable-detect.json)

### Kết quả

- Playwright qua 18/18 kịch bản tương tác và 24/24 lượt chụp, đo và kiểm tra định vị trên bản cuối. Bản trước ghi 523 px ở 320 và 390 px, tăng đến 1461 px với fixture nội dung dài. Bản cuối khớp viewport ở cả hai bề rộng và cả hai fixture. Mép dưới nút lưu và nút đổi mật khẩu đều ở khoảng y=511 px tại 1280 × 720, 1366 × 768 và 1440 × 900. Panel 320 × 600 cao 516 px với mép dưới composer y=581 px. Các cặp màu ngữ nghĩa đo từ 5,88 đến 13,55:1. [Số đo](../../../Plan/phase-06-2026-12-05/playwright/after/viewport-measurements.json) · [Trợ năng](../../../Plan/phase-06-2026-12-05/playwright/interactions/accessibility-results.json) · [Tương phản](../../../Plan/phase-06-2026-12-05/playwright/contrast.json)
- Hit-test baseline tái hiện nút cũ che tâm nhãn thanh toán ở 320 px và giao với vùng hotline, xác nhận đặt sân ở các vị trí cuộn đã đo. Bản cuối có 0 giao điểm trong mẫu launcher đóng. Kiểm tra thêm ngày, SlotPopup, chi tiết, hóa đơn, hủy, đổi lịch, menu khách, OTP và xác nhận đặt sân bằng fixture. Fixture SSE xác nhận payload, nhiều delta, tool, done, error, giới hạn ký tự/lịch sử, 429 và thời gian chờ, thử lại, timeout, hủy và reset phiên. [Hit-test](../../../Plan/phase-06-2026-12-05/playwright/after/widget-overlap.json) · [Tương tác](../../../Plan/phase-06-2026-12-05/playwright/interactions/interaction-manifest.json) · [Mạng đã lược dữ liệu](../../../Plan/phase-06-2026-12-05/playwright/interactions/sanitized-network.json)
- Bốn bộ hồi quy shell, auth, lịch sân và đặt sân đều qua. Bảy ảnh nội bộ Admin/Employee khớp từng pixel với Phase 05. Ở 15 ảnh đối chiếu trước–sau của cổng khách, thay đổi chính nằm ở launcher cũ và cụm header mới. Bốn ảnh Guest rộng 375/390 px có thêm 136 pixel sai khác ở mép các nút header. Ba ảnh auth có 20–45 pixel khác ở mép bo so với Phase 05. Nội dung chính của các ảnh khách đối chiếu khớp từng pixel ngoài vùng widget. [Đối chiếu vùng](../../../Plan/phase-06-2026-12-05/playwright/region-comparison.json) · [Bộ hồi quy](../../../Plan/phase-06-2026-12-05/playwright/protected-comparison.json)
- `npm run type-check`, `npm run check:api-error` (17 trường hợp), `npm run build` và `git diff --check` qua. `next lint` lỗi baseline. Phiên thật, xác minh CSRF phía máy chủ, ghi backend, nhà cung cấp AI, trình đọc màn hình và bàn phím trên thiết bị vật lý chưa được kiểm chứng. Giữ các việc riêng trước phát hành của Phase 05 về OTP, idempotency và quyền tra cứu. [Log và cách chạy lại](../../../Plan/phase-06-2026-12-05/README.md)

## Phase 07 · Final Audit & Regression · 05/12/2026

Frontend bắt đầu sạch tại `refactor/ui-refactor` ở `46446ae42637bc4be81b3890e516085e95ed20bd`. Backend `main` ở `c43935120a6d290a09b2f5b16e874afe8d589bb8` có mục xóa log từ trước. [Phạm vi Git](../../../Plan/phase-07-2026-12-05/git-scope-check.md)

### Kết quả audit ngày 05/12/2026

- Bảy viewport dùng dữ liệu thông thường và dài. Đã sửa lỗi menu desktop gây tràn ngang ở 768 px khi phóng cỡ chữ gốc 200%, focus tra cứu bị trợ lý che ở 320 px, viền trường thiếu tương phản, mô tả ảnh xem trước thiếu đích và thông báo hoàn tất SSE chưa chứa câu trả lời. [Ảnh](../../../Plan/phase-07-2026-12-05/screenshot-overview.md) · [Trợ năng](../../../Plan/phase-07-2026-12-05/accessibility-results.md)
- Hồi quy Phase 01–06 đi qua các bộ fixture của từng phase. Phase 05 đạt 26/26 và Phase 06 đạt 18/18 tương tác cộng 24/24 kiểm tra ảnh/định vị. Các ảnh Admin/Employee đã duyệt được đối chiếu lại, và các route nội bộ được kiểm tra bằng fixture desktop/mobile. [Hồi quy](../../../Plan/phase-07-2026-12-05/regression-manifest.md) · [Bảo vệ Admin/Employee](../../../Plan/phase-07-2026-12-05/protected-ui-comparison.md)
- `npm run type-check`, `npm run check:api-error`, `npm run build` và `git diff --check` chạy qua. `next lint` tiếp tục lỗi baseline trên Next.js 16.3.8. ESLint hiện thiếu cấu hình dự án. Figma MCP trả metadata và token. Impeccable 0.1.32 lỗi quyền cache, detector 0.1.27 chạy và các playbook được áp dụng thủ công. [Log và cách chạy lại](../../../Plan/phase-07-2026-12-05/README.md)
- Đề xuất nghiệm thu UI/UX có điều kiện. Production bị chặn do chưa kiểm chứng tích hợp P0 với môi trường test an toàn và kiểm tra tĩnh chưa thấy xác thực antiforgery trong source backend. Hai bộ unit test backend chạy qua 68 trường hợp. [Tích hợp](../../../Plan/phase-07-2026-12-05/integration-results.md) · [Điều kiện nghiệm thu](../../../Plan/phase-07-2026-12-05/release-readiness.md)

### Bàn giao ngày 06/12/2026

- Giới hạn gửi lại OTP QuickBooking ghi nhận ở Phase 04 đã được xử lý. Bản hiện tại cho gửi lại cùng email sau thời gian chờ và dùng khóa mới khi gửi lại mã đã sửa sau HTTP 400 (`9f9df8e`). Backend cho cấp lại mã và bỏ lưu phản hồi lỗi validation vào bảng idempotency (`1cdf083`). Kịch bản email và OTP thật vẫn chờ kiểm chứng. Idempotency khi chưa rõ kết quả đặt sân và báo giá thay đổi vẫn là phát hiện còn mở. [Đối chiếu tích hợp](../../../Plan/phase-07-2026-12-05/integration-results.md)
- Đối chiếu liên hệ tùy chọn ở trình duyệt là hành vi lịch sử của Phase 05. Tra cứu hiện xác minh liên hệ phía máy chủ, dùng DTO công khai rút gọn và áp dụng giới hạn tần suất (`dcbe5b3`, `c439351`). Quyền riêng tư và giới hạn tần suất trên API test vẫn chờ kiểm chứng. [Đối chiếu tích hợp](../../../Plan/phase-07-2026-12-05/integration-results.md)
- Lỗi tràn ngang của lịch sử đặt sân và hồ sơ đã được xử lý lần lượt ở Phase 05 và Phase 06. Nút mở trợ lý ở header khách. Các kết quả hồi quy và trợ năng Phase 07 mô tả bản bàn giao. [Hồi quy](../../../Plan/phase-07-2026-12-05/regression-manifest.md) · [Trợ năng](../../../Plan/phase-07-2026-12-05/accessibility-results.md)
- Các mục còn mở thuộc công việc riêng trước phát hành gồm xác thực antiforgery phía máy chủ, idempotency khi báo giá đổi sau yêu cầu chưa rõ kết quả, tích hợp thật phiên/vai trò/quyền sở hữu/CSRF, OTP/email, tra cứu công khai, giao dịch đặt/hủy/đổi lịch, hồ sơ/đổi mật khẩu và AI SSE/cô lập dữ liệu. Kiểm tra thiết bị vật lý, trình đọc màn hình và lỗi lint hiện có cũng còn mở. [Danh mục bàn giao](../../../Plan/phase-07-2026-12-05/release-readiness.md) · [Patch UTF-8 Phase 07](../../../Plan/phase-07-2026-12-05/phase-07.patch)
