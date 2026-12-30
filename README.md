# Gym: mô phỏng cơ khi tập

Web tĩnh mô phỏng 3D các bài tập gym: 68 bài, 39 loại máy, nhiều kiểu tay cầm, tiếng Việt và tiếng Anh. Phần tư vấn hiểu câu tự nhiên bằng một model nhỏ chạy ngay trên trình duyệt.

## Chạy

```
python -m http.server 8000 -d web
```

Mở http://localhost:8000. Phải chạy qua web server, mở thẳng `index.html` sẽ không tải được mô hình. Deploy: đưa thư mục `web/` lên static host bất kỳ.

## Cấu trúc

| File | Vai trò |
|---|---|
| `web/engine.js` | Rig, IK, skinning bằng dual quaternion, vật liệu cơ |
| `web/exercises.js` | Động tác, dụng cụ, mức làm việc của cơ |
| `web/grips.js` | Các kiểu tay cầm |
| `web/app.js` | Khung nhìn 3D và giao diện bài tập |
| `web/machines.js` | Tab máy tập |
| `web/advisor.js`, `web/nlu.js` | Chọn bài theo luật, chạy model hiểu câu |
| `web/i18n.js` | Nội dung tiếng Anh và chuyển ngôn ngữ |
| `web/model.json`, `imgs.json`, `nlu.json` | Mô hình cơ thể, ảnh dựng 3D, trọng số model |
| `train/` | Sinh dữ liệu, train và chấm model (xem `train/README.md`) |

Mức làm việc của cơ là ước lượng theo giải phẫu, không phải số đo EMG.

## Nguồn và giấy phép

- Mô hình cơ thể (`web/model.json` và các ảnh dựng từ nó trong `web/imgs.json`): BodyParts3D, © 2008 Life Science Integrated Database Center, [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). Đã giảm lưới, gắn xương và tô màu lại; bản sửa giữ cùng giấy phép.
- `web/three.min.js`: three.js, giấy phép MIT.
- Mã máy Panatta chỉ để tra cứu; dự án không liên kết với Panatta.
