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
  ],
  6: [
    { q: 'Apa yang terjadi di kelenjar getah bening saat ada infeksi?', a: ['Limfosit mengenali antigen dan mulai merespons', 'Makanan dicerna menjadi sari makanan', 'Oksigen diikat oleh eritrosit', 'Urine disaring dari darah'], why: 'Kelenjar getah bening adalah tempat berkumpulnya limfosit, sehingga antigen dapat dikenali di sana.' },
    { q: 'Apa yang dimaksud dengan antigen?', a: ['Zat yang dikenali sistem imun dan dapat memicu respons imun', 'Sel darah yang mengangkut oksigen', 'Obat untuk membunuh bakteri', 'Enzim pencerna makanan'], why: 'Antigen, misalnya protein di permukaan virus, dikenali oleh sistem imun sebagai sasaran.' },
    { q: 'Apa peran sel dendritik?', a: ['Menunjukkan antigen kepada limfosit T', 'Membekukan darah', 'Mengangkut karbon dioksida', 'Menghasilkan keringat'], why: 'Sel dendritik adalah penghubung antara pertahanan nonspesifik dan spesifik.' }
  ],
  7: [
    { q: 'Manakah tanda-tanda inflamasi (peradangan)?', a: ['Kemerahan, panas, bengkak, dan nyeri', 'Pucat, dingin, dan mati rasa', 'Rambut rontok dan kuku rapuh', 'Mata berair dan mengantuk'], why: 'Aliran darah yang meningkat ke daerah luka menimbulkan kemerahan, panas, bengkak, dan nyeri.' },
    { q: 'Apa peran histamin saat jaringan terluka?', a: ['Melebarkan pembuluh darah', 'Mencerna bakteri secara langsung', 'Membentuk tulang baru', 'Mengikat oksigen'], why: 'Pembuluh darah yang melebar membuat leukosit lebih mudah mencapai daerah luka.' },
    { q: 'Inflamasi termasuk jenis pertahanan apa?', a: ['Pertahanan nonspesifik', 'Pertahanan spesifik', 'Kekebalan buatan pasif', 'Kekebalan karena vaksin'], why: 'Inflamasi terjadi terhadap berbagai penyebab luka atau infeksi tanpa membedakan jenis patogennya.' }
  ],
  8: [
    { q: 'Di mana limfosit T mengalami pematangan?', a: ['Kelenjar timus', 'Sumsum tulang', 'Hati', 'Lambung'], why: 'Limfosit T dibentuk di sumsum tulang, lalu matang di timus.' },
    { q: 'Di mana limfosit B manusia mengalami pematangan?', a: ['Sumsum tulang', 'Kelenjar timus', 'Paru-paru', 'Ginjal'], why: 'Limfosit B dibentuk dan matang di sumsum tulang.' },
    { q: 'Sel apa saja yang dibentuk di sumsum tulang?', a: ['Eritrosit, leukosit, dan trombosit', 'Hanya eritrosit', 'Sel saraf dan sel otot', 'Sel kulit dan sel rambut'], why: 'Sumsum tulang membentuk semua jenis sel darah.' }
  ],
  9: [
    { q: 'Kekebalan yang diperoleh melalui vaksinasi termasuk ....', a: ['Kekebalan aktif buatan', 'Kekebalan pasif alami', 'Kekebalan pasif buatan', 'Kekebalan aktif alami'], why: 'Tubuh membentuk antibodi sendiri (aktif) karena antigen sengaja diberikan (buatan).' },
    { q: 'Bayi menerima antibodi dari ibu melalui ASI. Ini contoh kekebalan ....', a: ['Pasif alami', 'Aktif alami', 'Aktif buatan', 'Pasif buatan'], why: 'Bayi menerima antibodi yang sudah jadi (pasif) secara alami dari ibunya.' },
    { q: 'Apa yang biasanya terkandung dalam vaksin?', a: ['Patogen yang dilemahkan atau dimatikan, atau bagiannya', 'Patogen ganas yang masih aktif penuh', 'Sel darah merah dari donor', 'Antibiotik dosis tinggi'], why: 'Vaksin memuat atau membawa petunjuk pembuatan antigen agar sistem imun belajar tanpa menimbulkan penyakitnya.' }
  ],
  10: [
    { q: 'Apa yang terjadi pada penyakit autoimun?', a: ['Sistem imun menyerang sel tubuh sendiri', 'Sistem imun menjadi kebal terhadap semua patogen', 'Tubuh kekurangan sel darah merah saja', 'Bakteri baik di usus bertambah'], why: 'Pada autoimun, sistem imun keliru mengenali sel tubuh sendiri sebagai benda asing.' },
    { q: 'HIV melemahkan sistem imun dengan menyerang ....', a: ['Limfosit T (sel T pembantu)', 'Trombosit', 'Eritrosit', 'Sel kulit'], why: 'Berkurangnya sel T pembantu membuat tubuh mudah terkena infeksi lain. Tahap lanjutnya disebut AIDS.' },
    { q: 'Apa yang dimaksud dengan alergi?', a: ['Respons imun berlebihan terhadap zat yang umumnya tidak berbahaya', 'Infeksi yang disebabkan parasit', 'Kekurangan vitamin C', 'Penyakit menular melalui udara'], why: 'Zat pemicu alergi disebut alergen, misalnya debu, serbuk sari, atau makanan tertentu.' }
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
