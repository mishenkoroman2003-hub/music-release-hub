import { useState } from 'react'
import {
  Music, Upload, Disc3, BarChart3, User,
  Plus, ChevronRight, Image, FileAudio, X
} from 'lucide-react'

type Release = {
  title: string
  artist: string
  type: string
  genre: string
  language: string
  date: string
  coverName: string
  audioName: string
  status: string
}

export default function App() {
  const [tab, setTab] = useState('Главная')
  const [releases, setReleases] = useState<Release[]>([])
  const [showForm, setShowForm] = useState(false)

  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [type, setType] = useState('Сингл')
  const [genre, setGenre] = useState('')
  const [language, setLanguage] = useState('Русский')
  const [date, setDate] = useState('')
  const [cover, setCover] = useState<File | null>(null)
  const [audio, setAudio] = useState<File | null>(null)

  const tabs = [
    { name: 'Главная', icon: BarChart3 },
    { name: 'Релизы', icon: Disc3 },
    { name: 'Загрузка', icon: Upload },
    { name: 'Профиль', icon: User },
  ]

  function resetForm() {
    setTitle('')
    setArtist('')
    setType('Сингл')
    setGenre('')
    setLanguage('Русский')
    setDate('')
    setCover(null)
    setAudio(null)
  }

  function addRelease() {
    if (!title.trim() || !artist.trim()) {
      alert('Заполни название релиза и имя артиста')
      return
    }

    if (!cover || !audio) {
      alert('Добавь обложку и аудиофайл')
      return
    }

    setReleases([
      ...releases,
      {
        title,
        artist,
        type,
        genre,
        language,
        date,
        coverName: cover.name,
        audioName: audio.name,
        status: 'Черновик'
      }
    ])

    resetForm()
    setShowForm(false)
    setTab('Релизы')
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <div className="brand-icon"><Music /></div>
          <div>
            <b>WAVE DISTRIBUTION</b>
            <small>Музыка должна звучать</small>
          </div>
        </div>
        <div className="avatar">A</div>
      </header>

      <main>
        {tab === 'Главная' && (
          <>
            <div className="welcome">
              <span>АРТИСТ • ЛИЧНЫЙ КАБИНЕТ</span>
              <h1>Твоя музыка.<br /><em>Твой мир.</em></h1>
              <p>Управляй релизами и развивай свою музыкальную карьеру в одном месте.</p>
            </div>

            <div className="stats">
              <div className="stat">
                <span>Всего релизов</span>
                <strong>{releases.length}</strong>
                <small>В твоём каталоге</small>
              </div>
              <div className="stat">
                <span>На проверке</span>
                <strong>0</strong>
                <small>Ожидают проверки</small>
              </div>
            </div>

            <button className="primary" onClick={() => {
              setShowForm(true)
              setTab('Загрузка')
            }}>
              <Plus size={19} /> Создать релиз
            </button>

            <section>
              <div className="section-title">
                <h2>Последние релизы</h2>
                <button className="link" onClick={() => setTab('Релизы')}>
                  Все <ChevronRight size={16} />
                </button>
              </div>

              {releases.length === 0 ? (
                <div className="empty">
                  <Disc3 size={32} />
                  <b>Здесь пока тихо</b>
                  <p>Создай свой первый релиз.</p>
                </div>
              ) : releases.slice(-3).map((r, i) => (
                <div className="release" key={i}>
                  <div className="cover"><Music /></div>
                  <div className="release-info">
                    <b>{r.title}</b>
                    <small>{r.artist}</small>
                  </div>
                  <span className="draft">{r.status}</span>
                </div>
              ))}
            </section>
          </>
        )}

        {tab === 'Релизы' && (
          <section>
            <span className="eyebrow">ТВОЙ КАТАЛОГ</span>
            <h1>Мои релизы</h1>
            <p className="muted">Все твои музыкальные проекты в одном месте.</p>

            {releases.length === 0 ? (
              <div className="empty">
                <Disc3 size={32} />
                <b>Релизов пока нет</b>
                <p>Добавь первый релиз в каталог.</p>
              </div>
            ) : releases.map((r, i) => (
              <div className="release" key={i}>
                <div className="cover"><Music /></div>
                <div className="release-info">
                  <b>{r.title}</b>
                  <small>{r.artist} · {r.type}</small>
                  <small>{r.genre || 'Жанр не указан'}</small>
                </div>
                <span className="draft">{r.status}</span>
              </div>
            ))}

            <button className="primary" onClick={() => {
              setShowForm(true)
              setTab('Загрузка')
            }}>
              <Plus size={18} /> Новый релиз
            </button>
          </section>
        )}

        {tab === 'Загрузка' && (
          <section>
            <span className="eyebrow">НОВЫЙ ПРОЕКТ</span>
            <h1>Создание релиза</h1>
            <p className="muted">Заполни информацию о музыке и добавь файлы.</p>

            {!showForm ? (
              <button className="primary" onClick={() => setShowForm(true)}>
                <Plus /> Создать релиз
              </button>
            ) : (
              <div className="form">
                <label>Название релиза *</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Название песни или альбома"
                />

                <label>Имя артиста *</label>
                <input
                  value={artist}
                  onChange={e => setArtist(e.target.value)}
                  placeholder="Сценическое имя"
                />

                <label>Тип релиза</label>
                <select value={type} onChange={e => setType(e.target.value)}>
                  <option>Сингл</option>
                  <option>EP</option>
                  <option>Альбом</option>
                </select>

                <label>Жанр</label>
                <input
                  value={genre}
                  onChange={e => setGenre(e.target.value)}
                  placeholder="Например, Pop, Hip-Hop, Electronic"
                />

                <label>Язык релиза</label>
                <select value={language} onChange={e => setLanguage(e.target.value)}>
                  <option>Русский</option>
                  <option>Английский</option>
                  <option>Испанский</option>
                  <option>Французский</option>
                  <option>Другой</option>
                  <option>Инструментальный</option>
                </select>

                <label>Дата выхода</label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                />

                <label><Image size={16} /> Обложка релиза *</label>
                <label className="file-upload">
                  <Upload size={22} />
                  <span>{cover ? cover.name : 'Выбрать обложку'}</span>
                  <small>JPG или PNG</small>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={e => setCover(e.target.files?.[0] || null)}
                  />
                </label>

                {cover && (
                  <button className="link" onClick={() => setCover(null)}>
                    <X size={15} /> Удалить обложку
                  </button>
                )}

                <label><FileAudio size={16} /> Аудиофайл *</label>
                <label className="file-upload">
                  <Upload size={22} />
                  <span>{audio ? audio.name : 'Выбрать аудиофайл'}</span>
                  <small>WAV или FLAC</small>
                  <input
                    type="file"
                    accept=".wav,.flac,audio/wav,audio/flac"
                    onChange={e => setAudio(e.target.files?.[0] || null)}
                  />
                </label>

                {audio && (
                  <button className="link" onClick={() => setAudio(null)}>
                    <X size={15} /> Удалить аудио
                  </button>
                )}

                <button className="primary" onClick={addRelease}>
                  Сохранить черновик
                </button>

                <button className="link" onClick={() => {
                  resetForm()
                  setShowForm(false)
                }}>
                  Отмена
                </button>
              </div>
            )}
          </section>
        )}

        {tab === 'Профиль' && (
          <section>
            <span className="eyebrow">АККАУНТ</span>
            <h1>Профиль артиста</h1>
            <div className="profile-card">
              <div className="avatar large">A</div>
              <b>Мой профиль</b>
              <p className="muted">Настрой данные артиста и информацию о себе.</p>
            </div>
          </section>
        )}
      </main>

      <nav className="bottom">
        {tabs.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={tab === name ? 'active' : ''}
            onClick={() => {
              setTab(name)
              if (name !== 'Загрузка') setShowForm(false)
            }}
          >
            <Icon size={21} />
            <small>{name}</small>
          </button>
        ))}
      </nav>
    </div>
  )
}
