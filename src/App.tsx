import { useState } from 'react'
import {
  Music, Upload, Disc3, BarChart3, User,
  Plus, ChevronRight
} from 'lucide-react'

type Release = {
  title: string
  artist: string
  status: string
}

export default function App() {
  const [tab, setTab] = useState('Главная')
  const [releases, setReleases] = useState<Release[]>([])
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [showForm, setShowForm] = useState(false)

  const tabs = [
    { name: 'Главная', icon: BarChart3 },
    { name: 'Релизы', icon: Disc3 },
    { name: 'Загрузка', icon: Upload },
    { name: 'Профиль', icon: User },
  ]

  function addRelease() {
    if (!title.trim() || !artist.trim()) return

    setReleases([
      ...releases,
      { title, artist, status: 'Черновик' }
    ])

    setTitle('')
    setArtist('')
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
                  <small>{r.artist}</small>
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
            <h1>Новый релиз</h1>
            <p className="muted">Начни с основной информации о своей музыке.</p>

            {!showForm && (
              <button className="primary" onClick={() => setShowForm(true)}>
                <Plus /> Создать релиз
              </button>
            )}

            {showForm && (
              <div className="form">
                <label>Название релиза</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Название песни или альбома"
                />
                <label>Имя артиста</label>
                <input
                  value={artist}
                  onChange={e => setArtist(e.target.value)}
                  placeholder="Твоё сценическое имя"
                />
                <button className="primary" onClick={addRelease}>
                  Сохранить черновик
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
