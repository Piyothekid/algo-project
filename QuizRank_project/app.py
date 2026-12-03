
from flask import Flask, render_template, request, jsonify
from pagerank import hitung_pagerank
import json
from pathlib import Path

app = Flask(__name__)

DATA_FILE = Path(__file__).parent / "data" / "halaman.json"

# Nama setiap halaman kuis
NAMA_HALAMAN = {
    "A": "Kuis Informatika",
    "B": "Kuis Matematika",
    "C": "Kuis Pengetahuan Umum",
    "D": "Kuis Bahasa Indonesia",
    "E": "Kuis IPA"
}

def baca_data():
    with DATA_FILE.open("r", encoding="utf-8") as f:
        return json.load(f)

@app.route("/")
def index():
    return render_template("index.html")

# Menampilkan dataset
@app.route("/api/data")
def api_data():
    return jsonify(baca_data())

# Menghitung PageRank
@app.route("/api/hitung", methods=["POST"])
def api_hitung():
    payload = request.get_json(silent=True) or {}

    try:
        halaman = payload.get("halaman") or baca_data()
        iterasi = int(payload.get("iterasi", 100))
        damping = float(payload.get("damping", 0.85))

        if iterasi < 1:
            raise ValueError("Iterasi harus minimal 1.")

        if not 0 < damping < 1:
            raise ValueError("Damping harus antara 0 dan 1.")

        hasil = hitung_pagerank(
            halaman,
            damping=damping,
            iterasi=iterasi
        )

        ranking = [
            {
                "id": kode,
                "nama": NAMA_HALAMAN.get(kode, kode),
                "nilai": round(nilai, 6)
            }
            for kode, nilai in hasil.items()
        ]

        ranking.sort(key=lambda x: x["nilai"], reverse=True)

        for nomor, item in enumerate(ranking, start=1):
            item["peringkat"] = nomor

        return jsonify({
            "success": True,
            "ranking": ranking,
            "jumlah_halaman": len(halaman),
            "iterasi": iterasi,
            "damping": damping,
            "total_nilai": round(sum(hasil.values()), 6)
        })

    except (ValueError, TypeError, KeyError) as exc:
        return jsonify({
            "success": False,
            "error": str(exc)
        }), 400

if __name__ == "__main__":
    app.run(debug=True)
