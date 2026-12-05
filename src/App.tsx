import React, { useState } from 'react';
import { Gamepad2, BookOpen, Image as ImageIcon, Sparkles, Shield, Award, Info, ExternalLink } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'game' | 'storyboard' | 'assets' | 'science'>('game');
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <div className="min-h-screen bg-[#070D1C] text-slate-100 flex flex-col font-sans select-none">
      {/* Top Header Navigation */}
      <header className="bg-[#101B35]/90 border-b border-sky-500/30 px-4 py-3 sticky top-0 z-50 backdrop-blur-md shadow-lg shadow-sky-950/40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-400 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/30 border border-sky-300">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-xl sm:text-2xl tracking-wide bg-gradient-to-r from-yellow-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent drop-shadow">
                BIO BLASTER: THE IMMUNE DEFENSE
              </h1>
              <p className="text-xs text-sky-300/80 font-medium">
                Game Arcade 2D Edukasi IPA Kelas IX • Sistem Pertahanan Tubuh Manusia
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-sky-500/30">
            <button
              onClick={() => setActiveTab('game')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'game'
                  ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-blue-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Gamepad2 className="w-4 h-4" />
              <span>Main Game</span>
            </button>
            <button
              onClick={() => setActiveTab('storyboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'storyboard'
                  ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-blue-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Info className="w-4 h-4" />
              <span>Storyboard</span>
            </button>
            <button
              onClick={() => setActiveTab('assets')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'assets'
                  ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-blue-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Asset Sheet</span>
            </button>
            <button
              onClick={() => setActiveTab('science')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'science'
                  ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-blue-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Materi IPA</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 flex flex-col items-center justify-center p-2 sm:p-6 max-w-7xl mx-auto w-full">
        {activeTab === 'game' && (
          <div className="w-full flex flex-col items-center gap-4">
            <div className="w-full flex items-center justify-between px-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-sky-300 bg-sky-950/60 px-3 py-1.5 rounded-full border border-sky-500/30">
                <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
                <span>Gunakan Keyboard (WASD/Panah + Spasi) atau Kontrol Sentuh di HP. Putar ke Landscape untuk pengalaman terbaik!</span>
              </div>
              <a
                href="/assets/aistudio/bio_blaster_the_immune_defense_5f0b642a.html"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-xs font-bold text-yellow-300 hover:text-yellow-200 bg-amber-500/20 hover:bg-amber-500/30 px-3 py-1.5 rounded-full border border-amber-500/40 transition"
              >
                <span>Buka Fullscreen Mandiri</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Game Iframe Container (16:9 Arcade Ratio) */}
            <div className="w-full aspect-video max-h-[82vh] rounded-2xl overflow-hidden border-2 border-sky-500/50 shadow-2xl shadow-sky-900/50 bg-black relative">
              <iframe
                src="/assets/aistudio/bio_blaster_the_immune_defense_5f0b642a.html"
                title="Bio Blaster - The Immune Defense Game"
                className="w-full h-full border-0"
              />
            </div>
          </div>
        )}

        {activeTab === 'storyboard' && (
          <div className="w-full bg-[#101B35]/90 border border-sky-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-sky-500/20 pb-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-yellow-300 flex items-center gap-3">
                  <span>📋 Storyboard Game & Alur Permainan</span>
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  Panduan visual 12 panel alur permainan Bio Blaster sesuai spesifikasi Kurikulum IPA Kelas IX.
                </p>
              </div>
              <a
                href="/assets/aistudio/Bio_Blaster_Immune_Defense_Storyboard__1__c583b232.png"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-sm font-bold transition shadow-md"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Lihat Gambar Asli</span>
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
              <div className="rounded-2xl overflow-hidden border-2 border-sky-400/40 shadow-xl bg-slate-900">
                <img
                  src="/assets/aistudio/Bio_Blaster_Immune_Defense_Storyboard__1__c583b232.png"
                  alt="Bio Blaster Storyboard"
                  className="w-full h-auto object-contain hover:scale-105 transition duration-300 cursor-pointer"
                  onClick={() => window.open('/assets/aistudio/Bio_Blaster_Immune_Defense_Storyboard__1__c583b232.png', '_blank')}
                />
              </div>

              <div className="flex flex-col gap-4">
                <div className="bg-slate-900/80 border border-sky-500/30 p-4 rounded-2xl">
                  <h3 className="font-bold text-yellow-300 mb-2 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center text-xs font-black">1</span>
                    Konsep & Alur Umum
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Game bergenre <b>Arcade Shooter 2D</b> di mana pemain mengendalikan leukosit (WBC-01) untuk melindungi aliran darah dari patogen (virus, bakteri, parasit) sekaligus mempelajari materi sistem pertahanan tubuh manusia.
                  </p>
                </div>

                <div className="bg-slate-900/80 border border-sky-500/30 p-4 rounded-2xl">
                  <h3 className="font-bold text-yellow-300 mb-2 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center text-xs font-black">2</span>
                    12 Panel Storyboard Terintegrasi
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Mulai dari Menu Utama, How to Play, Pemilihan 5 Level (Bloodstream Valley hingga Final Immune Battle), Aksi In-Game, Pertarungan Boss di setiap level, Kartu Bio Knowledge IPA, hingga layar Victory & Game Over.
                  </p>
                </div>

                <div className="bg-slate-900/80 border border-sky-500/30 p-4 rounded-2xl">
                  <h3 className="font-bold text-yellow-300 mb-2 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center text-xs font-black">3</span>
                    Mekanisme Edukatif & 10 Boost
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Menampilkan fakta biologi nyata: Fagositosis (Makrofag), pengikatan antigen spesifik oleh Antibodi Y, serta 10 power-up boost seperti Antibody Shield, Cryo-Freeze, dan Plasma Nova.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'assets' && (
          <div className="w-full bg-[#101B35]/90 border border-sky-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-sky-500/20 pb-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-yellow-300 flex items-center gap-3">
                  <span>🎨 Game Asset Sheet & Karakter</span>
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  Koleksi aset visual kartun WBC-01, musuh patogen, boss level 1-5, proyektil, dan elemen UI.
                </p>
              </div>
              <a
                href="/assets/aistudio/WBC-01_Cartoon_Game_Asset_Sheet_14559780.png"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-sm font-bold transition shadow-md"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Lihat Gambar Asli</span>
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
              <div className="rounded-2xl overflow-hidden border-2 border-sky-400/40 shadow-xl bg-slate-900">
                <img
                  src="/assets/aistudio/WBC-01_Cartoon_Game_Asset_Sheet_14559780.png"
                  alt="WBC-01 Cartoon Game Asset Sheet"
                  className="w-full h-auto object-contain hover:scale-105 transition duration-300 cursor-pointer"
                  onClick={() => window.open('/assets/aistudio/WBC-01_Cartoon_Game_Asset_Sheet_14559780.png', '_blank')}
                />
              </div>

              <div className="flex flex-col gap-4">
                <div className="bg-slate-900/80 border border-sky-500/30 p-4 rounded-2xl">
                  <h3 className="font-bold text-yellow-300 mb-2">WBC-01 (Sel Darah Putih Utama)</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Karakter utama berwujud leukosit fluffy berwarna biru lembut dengan ekspresi penuh tekad, lengkap dengan animasi sprite idle, bergerak, menembak, dan terkena serangan.
                  </p>
                </div>

                <div className="bg-slate-900/80 border border-sky-500/30 p-4 rounded-2xl">
                  <h3 className="font-bold text-yellow-300 mb-2">Patogen & Boss Bertingkat</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Meliputi Virus (merah), Bakteri (hijau berflagela), Parasit (ungu), Virus Mutan, serta 5 Boss unik: Bacterial Giant, Mutant Virus, Parasite King, Virus Commander, dan Virus Overlord.
                  </p>
                </div>

                <div className="bg-slate-900/80 border border-sky-500/30 p-4 rounded-2xl">
                  <h3 className="font-bold text-yellow-300 mb-2">10 Power-Up & Efek Khusus</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Antibody Shield, Energy Cell, Dual Blaster, Spread Blaster, Rapid Defense, Extra Life, Bio-Rocket, Cryo-Freeze, dan Plasma Nova.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'science' && (
          <div className="w-full bg-[#101B35]/90 border border-sky-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-6">
            <div className="border-b border-sky-500/20 pb-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-yellow-300 flex items-center gap-3">
                <span>🧬 Materi IPA Kelas IX: Sistem Pertahanan Tubuh</span>
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                Rangkuman konsep ilmiah biologi yang direpresentasikan secara interaktif di dalam game Bio Blaster.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900/80 border border-sky-500/30 p-5 rounded-2xl">
                <h3 className="text-lg font-bold text-sky-300 mb-2 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-yellow-400" />
                  1. Leukosit (Sel Darah Putih)
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Leukosit adalah unit pertahanan utama tubuh manusia yang berpatroli melalui aliran darah untuk mendeteksi, melawan, dan menghancurkan patogen asing yang masuk ke dalam tubuh.
                </p>
              </div>

              <div className="bg-slate-900/80 border border-sky-500/30 p-5 rounded-2xl">
                <h3 className="text-lg font-bold text-sky-300 mb-2 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-yellow-400" />
                  2. Virus vs Bakteri
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <b>Virus</b> adalah agen infeksius aseluler yang memerlukan sel inang untuk bereplikasi. <b>Bakteri</b> adalah organisme sel tunggal mandiri (prokariotik) yang dapat berkembang biak secara cepat di dalam jaringan tubuh.
                </p>
              </div>

              <div className="bg-slate-900/80 border border-sky-500/30 p-5 rounded-2xl">
                <h3 className="text-lg font-bold text-sky-300 mb-2 flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-400" />
                  3. Fagositosis (Level 3)
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Proses di mana sel fagosit (seperti makrofag) memperluas sitoplasmanya (pseudopodia) untuk menelan dan mencerna patogen secara langsung menggunakan enzim pencernaan di dalam lisosom.
                </p>
              </div>

              <div className="bg-slate-900/80 border border-sky-500/30 p-5 rounded-2xl">
                <h3 className="text-lg font-bold text-sky-300 mb-2 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-yellow-400" />
                  4. Antibodi & Antigen (Level 4–5)
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <b>Antibodi</b> adalah protein berbentuk huruf Y yang dihasilkan oleh limfosit B untuk mengikat <b>antigen</b> secara spesifik pada permukaan patogen, melumpuhkan pergerakannya dan menandainya untuk dihancurkan.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-sky-400/70 border-t border-sky-500/20 bg-slate-950/40">
        Bio Blaster: The Immune Defense • Game Edukasi IPA Berbasis HTML5 Canvas & Web Audio API
      </footer>
    </div>
  );
}
