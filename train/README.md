# AI hiểu câu tập gym (VI/EN)
- lex.py: từ vựng máy / phần cơ / khớp. Thêm từ mới ở đây trước.
- gen.py: sinh câu train có nhãn (không dấu, viết tắt, phủ định, trộn Anh Việt).
- train.py: `python3 train.py 16000` -> m.pt (CPU 2 nhân khoảng 14 phút).
- export.py: `python3 export.py test2.txt` -> nlu.json (int8). Ghi thẳng vào ../web/nlu.json.
- dev.txt, test.txt, test2.txt: câu chấm. Dạng `câu | H:có N:không có W:muốn tập X:không tập P:đau`.
Cần: Python 3, `pip install torch numpy`. Chạy các lệnh trong thư mục train.
Chạy web: đặt thư mục web lên bất kỳ static host nào, hoặc `python3 -m http.server -d web`.
Mô hình cơ thể (web/model.json): BodyParts3D, (c) 2008 Life Science Integrated Database Center, CC BY-SA 2.1 Japan, đã chỉnh sửa.
