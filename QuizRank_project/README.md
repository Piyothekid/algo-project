# QuizRank – Simulasi PageRank

Aplikasi sederhana untuk mensimulasikan algoritma PageRank pada kumpulan halaman kuis.

## Fitur
- Mengatur jumlah iterasi dan damping factor.
- Melihat data hubungan tautan antarhalaman.
- Menghitung nilai PageRank melalui Python.
- Melihat ranking dan visualisasi graf halaman.
- Menampilkan informasi aplikasi.

## Menjalankan aplikasi
1. Pastikan Python 3 sudah terpasang.
2. Buka terminal pada folder proyek.
3. Buat virtual environment (opsional tetapi disarankan):
   - Windows: `python -m venv venv`
   - Windows: `venv\\Scripts\\activate`
4. Instal dependensi: `pip install -r requirements.txt`
5. Jalankan: `python app.py`
6. Buka browser pada `http://127.0.0.1:5000`.

## Dataset
Dataset awal berada di `data/halaman.json`. Setiap key adalah halaman dan isi list adalah halaman tujuan tautannya.

Contoh:
```json
{
  "A": ["B", "C"],
  "B": ["C"]
}
```

## Catatan
Data yang digunakan adalah data simulasi yang dibuat untuk keperluan demonstrasi tugas. Hasil PageRank mengukur kepentingan berdasarkan struktur tautan, bukan tingkat kesulitan atau kualitas soal kuis.
