def hitung_pagerank(halaman, damping=0.85, iterasi=100):
    """Menghitung PageRank dengan metode iterasi sederhana.

    halaman berbentuk dictionary:
    {"A": ["B", "C"], "B": ["C"], ...}
    """
    if not isinstance(halaman, dict) or not halaman:
        raise ValueError("Data halaman harus berupa objek yang tidak kosong.")
    if not 0 <= damping < 1:
        raise ValueError("Damping factor harus >= 0 dan < 1.")
    if iterasi < 1 or iterasi > 10000:
        raise ValueError("Jumlah iterasi harus antara 1 sampai 10000.")

    nama_halaman = list(halaman.keys())
    n = len(nama_halaman)

    for sumber, tujuan in halaman.items():
        if not isinstance(tujuan, list):
            raise ValueError(f"Daftar link halaman {sumber} harus berupa list.")
        for target in tujuan:
            if target not in halaman:
                raise ValueError(f"Link dari {sumber} menuju halaman yang tidak ada: {target}")

    rank = {nama: 1 / n for nama in nama_halaman}

    for _ in range(iterasi):
        rank_baru = {nama: (1 - damping) / n for nama in nama_halaman}

        # Menangani halaman tanpa link keluar (dangling node).
        dangling = sum(rank[nama] for nama in nama_halaman if len(halaman[nama]) == 0)
        for nama in nama_halaman:
            rank_baru[nama] += damping * dangling / n

        for sumber, tujuan in halaman.items():
            if tujuan:
                kontribusi = damping * rank[sumber] / len(tujuan)
                for target in tujuan:
                    rank_baru[target] += kontribusi

        rank = rank_baru

    return dict(sorted(rank.items(), key=lambda item: item[1], reverse=True))
