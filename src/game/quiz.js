/**
 * Bank soal Bio Blaster (IPA Kelas IX - Sistem Pertahanan Tubuh).
 * Untuk mengubah atau menambah soal cukup edit daftar ini.
 * q = pertanyaan, a = pilihan (JAWABAN BENAR SELALU YANG PERTAMA, urutan diacak saat tampil),
 * why = pembahasan.
 */
export const QUESTIONS_PER_LEVEL = 2;

export const QUIZ_BANK = {
  1: [
    { q: 'Apa peran utama leukosit (sel darah putih)?', a: ['Melawan patogen yang masuk ke tubuh', 'Mengangkut oksigen ke seluruh tubuh', 'Membekukan darah saat terluka', 'Mencerna makanan di usus'], why: 'Leukosit bertugas dalam pertahanan tubuh. Oksigen diangkut eritrosit, sedangkan pembekuan darah dibantu trombosit.' },
    { q: 'Di mana sel darah putih diproduksi?', a: ['Sumsum tulang', 'Lambung', 'Paru-paru', 'Kulit'], why: 'Leukosit dibentuk di sumsum tulang, lalu beredar melalui darah dan jaringan.' },
    { q: 'Apa sebutan untuk mikroorganisme atau agen yang menyebabkan penyakit?', a: ['Patogen', 'Antibodi', 'Eritrosit', 'Enzim'], why: 'Patogen adalah penyebab penyakit, contohnya virus, bakteri, dan parasit tertentu.' }
  ],
  2: [
    { q: 'Mengapa virus membutuhkan sel inang?', a: ['Untuk bereplikasi (memperbanyak diri)', 'Untuk membuat antibodi', 'Untuk berfotosintesis', 'Untuk membelah diri seperti bakteri'], why: 'Virus bukan sel, sehingga hanya dapat memperbanyak diri dengan memanfaatkan sel inang.' },
    { q: 'Manakah pernyataan yang benar tentang bakteri?', a: ['Organisme bersel satu yang dapat membelah diri', 'Bukan sel dan harus masuk ke sel inang', 'Selalu merugikan manusia', 'Termasuk jenis sel darah putih'], why: 'Bakteri adalah organisme bersel satu. Banyak bakteri justru bermanfaat, misalnya bakteri baik di usus.' },
    { q: 'Apa fungsi lendir dan silia di saluran napas?', a: ['Menjebak lalu menyapu kotoran dan patogen keluar', 'Menghasilkan sel darah merah', 'Menyerap sari makanan', 'Menyimpan antibodi hasil vaksin'], why: 'Lendir menjebak debu dan patogen, lalu gerakan silia mendorongnya keluar. Ini termasuk pertahanan nonspesifik.' }
  ],
  3: [
    { q: 'Apa yang dimaksud dengan fagositosis?', a: ['Proses sel menelan dan mencerna patogen', 'Proses pembentukan antibodi', 'Proses pembelahan bakteri', 'Proses pembekuan darah'], why: 'Pada fagositosis, sel fagosit mengelilingi, menelan, lalu mencerna patogen.' },
    { q: 'Manakah yang termasuk sel fagosit?', a: ['Makrofag dan neutrofil', 'Eritrosit dan trombosit', 'Virus dan bakteri', 'Sel saraf dan sel otot'], why: 'Makrofag dan neutrofil adalah leukosit yang mampu menelan patogen.' },
    { q: 'Bagian sel fagosit yang berisi enzim untuk mencerna patogen adalah ....', a: ['Lisosom', 'Ribosom', 'Inti sel', 'Mitokondria'], why: 'Lisosom mengandung enzim pencerna yang menghancurkan patogen setelah ditelan.' }
  ],
  4: [
    { q: 'Sel apa yang menghasilkan antibodi?', a: ['Limfosit B', 'Eritrosit', 'Trombosit', 'Sel kulit'], why: 'Limfosit B yang aktif berkembang menjadi sel plasma, yaitu sel yang menghasilkan antibodi.' },
    { q: 'Bagaimana antibodi mengenali patogen?', a: ['Dengan mengikat antigen yang cocok', 'Dengan mengikat semua sel tubuh', 'Dengan menelan patogen', 'Dengan mengubah patogen menjadi sel darah'], why: 'Tiap antibodi hanya cocok dengan antigen tertentu, seperti kunci dengan gemboknya.' },
    { q: 'Bagaimana vaksin membantu melindungi tubuh?', a: ['Melatih sistem imun membentuk sel memori', 'Membunuh semua bakteri di tubuh', 'Menambah jumlah sel darah merah', 'Menggantikan tugas kulit'], why: 'Vaksin mengenalkan antigen secara aman, sehingga sel memori merespons lebih cepat saat patogen asli datang.' }
  ],
  5: [
    { q: 'Manakah contoh pertahanan tubuh nonspesifik?', a: ['Kulit, lendir, dan fagositosis', 'Antibodi terhadap satu jenis virus', 'Sel memori setelah vaksinasi', 'Limfosit B yang mengenali satu antigen'], why: 'Pertahanan nonspesifik melawan berbagai patogen tanpa membedakan jenisnya.' },
    { q: 'Apa ciri pertahanan tubuh spesifik?', a: ['Mengenali antigen tertentu dan memiliki memori', 'Bekerja sama terhadap semua patogen', 'Hanya terdapat di kulit', 'Tidak melibatkan sel darah putih'], why: 'Pertahanan spesifik melibatkan limfosit B dan T yang mengenali antigen tertentu serta membentuk memori.' },
    { q: 'Mengapa respons imun kedua terhadap patogen yang sama lebih cepat?', a: ['Karena sudah ada sel memori', 'Karena patogennya selalu melemah', 'Karena jumlah eritrosit bertambah', 'Karena kulit menjadi lebih tebal'], why: 'Sel B dan T memori mengingat patogen, sehingga tubuh merespons lebih cepat dan kuat.' }
  ]
};

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Ambil soal acak untuk satu level dengan pilihan jawaban teracak. */
export function pickQuestions(levelId) {
  return shuffle(QUIZ_BANK[levelId]).slice(0, QUESTIONS_PER_LEVEL).map(({ q, a, why }) => ({
    q, why, options: shuffle(a.map((text, i) => ({ text, correct: i === 0 })))
  }));
}
