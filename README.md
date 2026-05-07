# Vucar Loan Operating System

Prototype web app for operating dealer financing workflows.

## Features

- Tổng quan danh mục khoản vay với chart doanh số giải ngân theo tháng, lãi dự kiến thu theo tháng, dư nợ hiện tại, khoản vay active và dư nợ theo đại lý
- Quản lý thông tin đại lý: hạn mức, rủi ro, người liên hệ, dư nợ
- Quản lý khoản vay: đại lý, tài sản bảo đảm, giải ngân, lãi suất, đáo hạn, trạng thái
- Tab riêng để nhập khoản vay mới được giải ngân vào database nội bộ
- Chỉnh sửa thông tin khoản vay và đại lý hiện tại; bản chỉnh sửa được lưu vào database nội bộ và ưu tiên sau khi sync
- Khi chuyển khoản vay sang `Tất toán`, nhập được `Lãi thực thu`
- Công cụ copy tin nhắn báo dealer thanh toán khoản vay theo ngày thanh toán dự kiến
- Hỗ trợ thu hồi nợ: nhắc trước 7 ngày, trước 3 ngày, đúng ngày thu nợ, hồ sơ quá hạn, kết quả liên hệ, ngày hẹn tiếp theo, ghi chú xử lý
- Công cụ tính toán khoản vay: chọn khoản vay chưa tất toán, nhập ngày thanh toán dự kiến, hệ thống tự tính lãi theo công thức gốc x lãi suất / 360 x (số ngày chênh lệch + 1) và tạo tin nhắn gửi dealer
- Tự động đồng bộ Google Sheets khi mở app, kèm nút đồng bộ thủ công
- Database nội bộ trong trình duyệt: merge dữ liệu cũ từ Google Sheets với khoản vay mới được nhập trong LOS
- Xuất database đầy đủ dạng JSON để chuyển sang hệ thống khác

## Run

Open `index.html` in a browser. The app automatically syncs the configured Google Sheet on load. Local edits are saved in browser local storage until the next sheet sync or until you press `Khôi phục dữ liệu mẫu`.

## Deploy Online With Supabase Database

This app can run as a static site and save data into a shared Supabase database.

1. Create a Supabase project.
2. Open Supabase SQL Editor and run `supabase-schema.sql`.
3. In Supabase Project Settings > API, copy:
   - Project URL
   - anon public key
4. Open `database.config.js` and fill:
   - `url`
   - `anonKey`
5. Deploy the whole folder to Vercel.

When `database.config.js` has valid Supabase credentials, the app will:

- Load shared LOS data from Supabase on startup.
- Keep Google Sheets sync as the live import source.
- Save new loans, dealer edits, loan edits, collection updates, and merged sheet data back to Supabase.
- Keep browser local storage only as a fallback cache.

If `database.config.js` is empty, the app still works locally with browser storage only.

## Google Sheets Sync

The app is configured to sync this sheet:

- Sheet ID: `1N-FVFuHmaBbX5WxuFYVqy0aU-J4pqHeyVd9ZicQY-U0`
- GID: `367424412`

To let the app sync for everyone, set the Google Sheet sharing permission to `Anyone with the link can view`, or share the sheet with every user who will open the LOS.

Supported column names include common Vietnamese and English variants for dealer, loan ID, vehicle, principal, interest rate, due date, status, PIC, collection outcome, next follow-up date, and notes.

## Internal Database Behavior

- Google Sheets loans are stored with `source: "sheet"`.
- New loans created in the LOS are stored with `source: "internal"`.
- On each sheet sync, sheet rows are refreshed, then internal loans are merged back by loan ID.
- Edited sheet records are marked as local overrides so the edited version remains available after sync.
- If Supabase is configured, every saved change is also pushed to the shared online database.
- Use `Xuất database` to download the full merged data as JSON for migration to another system.
