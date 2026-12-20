
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import {
  Music, Upload, Disc3, BarChart3, User,
  Plus, ChevronRight, X, FileAudio
} from 'lucide-react'

type Track = {
  title: string
  artist: string
  authors: string
  composer: string
  version: string
  isrc: string
  audio: File | null
}

type Release = {
  id?: string
  title: string
  artist: string
  type: string
  genre: string
  language: string
  date: string
  coverName: string
  tracks: Track[]
  status: string
  adminNote?: string | null
}

const newTrack = (): Track => ({
  title: '',
  artist: '',
  authors: '',
  composer: '',
  version: 'Clean',
  isrc: '',
  audio: null
})

export default function App() {
  const [session, setSession] = useState<any>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authLoading, setAuthLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [role, setRole] = useState<'artist' | 'admin'>('artist')
  const [adminReleases, setAdminReleases] = useState<any[]>([])
  const [adminLoading, setAdminLoading] = useState(false)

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
  const [tracks, setTracks] = useState<Track[]>([newTrack()])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setSession(session)
    )

    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) {
      setReleases([])
      setAdminReleases([])
      setRole('artist')
      return
    }

    async function loadReleases() {
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle()
      const currentRole = profile?.role === 'admin' ? 'admin' : 'artist'
      setRole(currentRole)

      const { data, error } = await supabase
        .from('releases')
        .select('*, tracks(*)')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })

      if (error) {
        alert('Ошибка загрузки релизов: ' + error.message)
        return
      }

      const loadedReleases: Release[] = (data || []).map((release: any) => ({
        id: release.id,
        title: release.title,
        artist: release.artist,
        type: release.release_type,
        genre: release.genre || '',
        language: release.language || '',
        date: release.release_date || '',
        coverName: release.cover_path || '',
        status: release.status,
        adminNote: release.admin_note || null,
        tracks: (release.tracks || []).map((track: any) => ({
          title: track.title,
          artist: track.artist || '',
          authors: track.lyricists || '',
          composer: track.composer || '',
          version: track.version || 'Clean',
          isrc: track.isrc || '',
          audio: null
        }))
      }))

      setReleases(loadedReleases)

      if (currentRole === 'admin') {
        setAdminLoading(true)
        const { data: allReleases, error: adminError } = await supabase
          .from('releases')
          .select('id, title, artist, status, admin_note, created_at, tracks(id)')
          .order('created_at', { ascending: false })
        if (adminError) alert('Ошибка панели менеджера: ' + adminError.message)
        else setAdminReleases(allReleases || [])
        setAdminLoading(false)
      }
    }

    loadReleases()
  }, [session])

  async function signIn() {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    })

    if (error) alert(error.message)
  }

  async function signUp() {
    const cleanEmail = email.trim()

    if (!cleanEmail || !password) {
      alert('Заполни email и пароль')
      return
    }

    const { error } = await supabase.auth.signUp({
      email: cleanEmail,
      password
    })

    if (error) {
      alert(error.message)
    } else {
      alert('Регистрация отправлена. Проверь почту.')
    }
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  const tabs = [
    { name: 'Главная', icon: BarChart3 },
    { name: 'Релизы', icon: Disc3 },
    { name: 'Загрузка', icon: Upload },
    ...(role === 'admin' ? [{ name: 'Менеджер', icon: User }] : []),
    { name: 'Профиль', icon: User },
  ]

  function updateTrack(
    index: number,
    field: keyof Track,
    value: string | File | null
  ) {
    setTracks(current =>
      current.map((track, i) =>
        i === index ? { ...track, [field]: value } : track
      )
    )
  }

  function resetForm() {
    setTitle('')
    setArtist('')
    setType('Сингл')
    setGenre('')
    setLanguage('Русский')
    setDate('')
    setCover(null)
    setTracks([newTrack()])
  }

  async function addRelease() {
    if (saving) return

    if (!session) {
      alert('Сначала войди в аккаунт')
      return
    }

    if (!title.trim() || !artist.trim()) {
      alert('Заполни название релиза и имя артиста')
      return
    }

    if (!cover) {
      alert('Добавь обложку релиза')
      return
    }

    if (!['image/jpeg', 'image/png'].includes(cover.type)) {
      alert('Обложка должна быть в формате JPG или PNG')
      return
    }

    if (cover.size > 10 * 1024 * 1024) {
      alert('Размер обложки не должен превышать 10 МБ')
      return
    }

    if (tracks.length === 0 || tracks.some(track => !track.title.trim() || !track.audio)) {
      alert('У каждого трека должны быть название и аудиофайл')
      return
    }

    for (const track of tracks) {
      const fileName = track.audio!.name.toLowerCase()
      if (!fileName.endsWith('.wav') && !fileName.endsWith('.flac')) {
        alert('Аудиофайл каждого трека должен быть в формате WAV или FLAC')
        return
      }
      if (track.audio!.size > 50 * 1024 * 1024) {
        alert('Размер каждого аудиофайла не должен превышать 50 МБ')
        return
      }
    }

    setSaving(true)

    const uploadedPaths: string[] = []

    try {
      // 1. Загружаем обложку
      const coverExtension = cover.type === 'image/png' ? 'png' : 'jpg'
      const coverPath =
        `${session.user.id}/covers/cover-${Date.now()}.${coverExtension}`

      const { error: coverError } = await supabase.storage
        .from('release-files')
        .upload(coverPath, cover, {
          contentType: cover.type,
          upsert: false
        })

      if (coverError) {
        throw new Error('Ошибка загрузки обложки: ' + coverError.message)
      }

      uploadedPaths.push(coverPath)

      // 2. Загружаем аудиофайлы всех треков
      const audioPaths: string[] = []

      for (let index = 0; index < tracks.length; index++) {
        const audioFile = tracks[index].audio!
        const extension = audioFile.name.toLowerCase().endsWith('.flac')
          ? 'flac'
          : 'wav'

        const audioPath =
          `${session.user.id}/audio/${Date.now()}-${index + 1}-${Math.random().toString(36).slice(2)}.${extension}`

        const contentType = extension === 'flac'
          ? 'audio/flac'
          : 'audio/wav'

        const { error: audioError } = await supabase.storage
          .from('release-files')
          .upload(audioPath, audioFile, {
            contentType: audioFile.type || contentType,
            upsert: false
          })

        if (audioError) {
          throw new Error(
            `Ошибка загрузки трека ${index + 1}: ${audioError.message}`
          )
        }

        uploadedPaths.push(audioPath)
        audioPaths.push(audioPath)
      }

      // 3. Сохраняем информацию о релизе
      const { data: savedRelease, error: releaseError } = await supabase
        .from('releases')
        .insert({
          user_id: session.user.id,
          title,
          artist,
          release_type: type,
          genre,
          language,
          release_date: date || null,
          cover_path: coverPath,
          status: 'Черновик'
        })
        .select()
        .single()

      if (releaseError) {
        throw new Error('Ошибка сохранения релиза: ' + releaseError.message)
      }

      // 4. Сохраняем треки вместе с путями к аудио
      const trackRows = tracks.map((track, index) => ({
        release_id: savedRelease.id,
        track_number: index + 1,
        title: track.title,
        artist: track.artist,
        lyricists: track.authors,
        composer: track.composer,
        version: track.version,
        isrc: track.isrc || null,
        audio_path: audioPaths[index]
      }))

      const { error: tracksError } = await supabase
        .from('tracks')
        .insert(trackRows)

      if (tracksError) {
        await supabase
          .from('releases')
          .delete()
          .eq('id', savedRelease.id)

        throw new Error('Ошибка сохранения треков: ' + tracksError.message)
      }

      // 5. Обновляем интерфейс
      setReleases(current => [
        {
          id: savedRelease.id,
          title,
          artist,
          type,
          genre,
          language,
          date,
          coverName: coverPath,
          tracks,
          status: 'Черновик',
          adminNote: null
        },
        ...current
      ])

      resetForm()
      setShowForm(false)
      setTab('Релизы')

      // Файлы успешно сохранены — больше не удаляем их
      uploadedPaths.length = 0

      alert('Релиз, обложка и аудиофайлы успешно сохранены!')

    } catch (error: any) {
      // Удаляем загруженные файлы при ошибке
      if (uploadedPaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from('release-files')
          .remove(uploadedPaths)

        if (cleanupError) {
          console.error('Ошибка очистки файлов:', cleanupError.message)
        }
      }

      alert('Произошла ошибка: ' + (error.message || error))

    } finally {
      setSaving(false)
    }
  }

  if (authLoading) {
    return <div className="app">Загрузка...</div>
  }

  if (!session) {
    return (
      <div className="app">
        <main className="form">
          <h1>WAVE DISTRIBUTION</h1>
          <p>Вход в кабинет артиста</p>

          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Твоя почта"
          />

          <label>Пароль</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Пароль"
          />

          <button className="primary" onClick={signIn}>
            Войти
          </button>

          <button className="secondary" onClick={signUp}>
            Зарегистрироваться
          </button>
        </main>
      </div>
    )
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
                <strong>{releases.filter(item => item.status === 'На проверке').length}</strong>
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
              ) : releases.slice(0, 3).map((release, i) => (
                <div className="release" key={i}>
                  <div className="cover"><Music /></div>
                  <div className="release-info">
                    <b>{release.title}</b>
                    <small>{release.artist} · {release.tracks.length} тр.</small>
                  </div>
                  <span className="draft">{release.status}</span>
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
            ) : releases.map((release, i) => (
              <div className="release" key={i}>
                <div className="cover"><Music /></div>
                <div className="release-info">
                  <b>{release.title}</b>
                  <small>{release.artist} · {release.type}</small>
                  <small>{release.tracks.length} тр. · {release.genre || 'Жанр не указан'}</small>
                </div>
                <div className="release-actions">
                  <span className="draft">{release.status}</span>
                  {release.adminNote && <small className="artist-note">Комментарий менеджера: {release.adminNote}</small>}
                  {release.id && ['Черновик', 'Нужны исправления'].includes(release.status) && (
                    <button className="mini-action" onClick={async () => {
                      const { error } = await supabase.from('releases').update({ status: 'На проверке', admin_note: null }).eq('id', release.id).eq('user_id', session.user.id)
                      if (error) alert('Не удалось отправить релиз: ' + error.message)
                      else { setReleases(items => items.map(item => item.id === release.id ? { ...item, status: 'На проверке', adminNote: null } : item)); alert('Релиз отправлен менеджеру на проверку.') }
                    }}>Отправить на проверку</button>
                  )}
                </div>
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
            <p className="muted">Заполни информацию о релизе и добавь его треки.</p>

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
                  placeholder="Pop, Hip-Hop, Electronic..."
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

                <label>Обложка релиза *</label>
                <div className="file-upload">
                  <Upload size={22} />
                  <span>{cover ? cover.name : 'Выбрать обложку JPG или PNG'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={e => setCover(e.target.files?.[0] || null)}
                  />
                </div>

                <div className="section-title">
                  <h2>Треки релиза ({tracks.length})</h2>
                </div>

                {tracks.map((track, index) => (
                  <div className="form" key={index}>
                    <div className="section-title">
                      <h2>Трек {index + 1}</h2>
                      {tracks.length > 1 && (
                        <button
                          className="link"
                          onClick={() =>
                            setTracks(current => current.filter((_, i) => i !== index))
                          }
                        >
                          <X size={16} /> Удалить
                        </button>
                      )}
                    </div>

                    <label>Название трека *</label>
                    <input
                      value={track.title}
                      onChange={e => updateTrack(index, 'title', e.target.value)}
                      placeholder="Название композиции"
                    />

                    <label>Исполнитель</label>
                    <input
                      value={track.artist}
                      onChange={e => updateTrack(index, 'artist', e.target.value)}
                      placeholder="Имя исполнителя"
                    />

                    <label>Авторы текста</label>
                    <input
                      value={track.authors}
                      onChange={e => updateTrack(index, 'authors', e.target.value)}
                      placeholder="Авторы текста"
                    />

                    <label>Композитор</label>
                    <input
                      value={track.composer}
                      onChange={e => updateTrack(index, 'composer', e.target.value)}
                      placeholder="Автор музыки"
                    />

                    <label>Версия трека</label>
                    <select
                      value={track.version}
                      onChange={e => updateTrack(index, 'version', e.target.value)}
                    >
                      <option value="Clean">Clean</option>
                      <option value="Explicit">Explicit</option>
                    </select>

                    <label>ISRC (если уже есть)</label>
                    <input
                      value={track.isrc}
                      onChange={e => updateTrack(index, 'isrc', e.target.value)}
                      placeholder="Код ISRC"
                    />

                    <label>Аудиофайл трека *</label>
                    <div className="file-upload">
                      <FileAudio size={22} />
                      <span>{track.audio ? track.audio.name : 'Выбрать WAV или FLAC'}</span>
                      <input
                        type="file"
                        accept=".wav,.flac,audio/wav,audio/flac"
                        onChange={e => updateTrack(index, 'audio', e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>
                ))}

                <button
                  className="secondary"
                  onClick={() => setTracks(current => [...current, newTrack()])}
                >
                  <Plus size={18} /> Добавить ещё трек
                </button>

                <button
                  className="primary"
                  onClick={addRelease}
                  disabled={saving}
                >
                  {saving ? 'Загрузка и сохранение...' : 'Сохранить черновик'}
                </button>

                <button
                  className="link"
                  disabled={saving}
                  onClick={() => {
                    resetForm()
                    setShowForm(false)
                  }}
                >
                  Отмена
                </button>
              </div>
            )}
          </section>
        )}

        {tab === 'Менеджер' && role === 'admin' && (
          <section>
            <span className="eyebrow">WAVE DISTRIBUTION • ADMIN</span>
            <h1>Панель менеджера</h1>
            <p className="muted">Проверка релизов артистов и управление статусами.</p>
            {adminLoading ? <p>Загрузка заявок...</p> : adminReleases.length === 0 ? (
              <div className="empty"><Disc3 size={32} /><b>Заявок пока нет</b><p>Здесь появятся релизы, отправленные артистами.</p></div>
            ) : adminReleases.map((item) => (
              <div className="admin-release" key={item.id}>
                <div className="section-title"><b>{item.title}</b><span className="draft">{item.status}</span></div>
                <p>{item.artist} · {(item.tracks || []).length} тр.</p>
                {item.admin_note && <p className="admin-note">Комментарий: {item.admin_note}</p>}
                {item.status === 'На проверке' && (
                  <div className="admin-actions">
                    <button className="mini-action" onClick={async () => {
                      const { error } = await supabase.from('releases').update({ status: 'Одобрен', admin_note: null }).eq('id', item.id)
                      if (error) alert('Ошибка: ' + error.message)
                      else setAdminReleases(rows => rows.map(row => row.id === item.id ? { ...row, status: 'Одобрен', admin_note: null } : row))
                    }}>Одобрить</button>
                    <button className="mini-action danger" onClick={async () => {
                      const note = window.prompt('Что нужно исправить артисту?')
                      if (note === null) return
                      const { error } = await supabase.from('releases').update({ status: 'Нужны исправления', admin_note: note }).eq('id', item.id)
                      if (error) alert('Ошибка: ' + error.message)
                      else setAdminReleases(rows => rows.map(row => row.id === item.id ? { ...row, status: 'Нужны исправления', admin_note: note } : row))
                    }}>Запросить исправления</button>
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        {tab === 'Профиль' && (
          <section>
            <span className="eyebrow">АККАУНТ</span>
            <h1>Профиль артиста</h1>
            <div className="profile-card">
              <div className="avatar large">A</div>
              <b>{session.user.email}</b>
              <p className="muted">{role === 'admin' ? 'Роль: менеджер' : 'Роль: артист'}</p>
              <button className="secondary" onClick={signOut}>
                Выйти из аккаунта
              </button>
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
