import express from 'express'
import cors from 'cors'
import mysql from 'mysql2/promise'

const app = express()
app.use(cors())
app.use(express.json())

const pool = mysql.createPool({
  host: '127.0.0.1',
  port: 3306,
  user: 'root',
  password: 'rootroot',
  database: 'todos',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true
})

const PRIORITIES = ['low', 'medium', 'high']

function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Doğrulama: başlık zorunlu, öncelik geçerli, son tarih geçmişte olamaz
function validate(body, { isUpdate = false } = {}) {
  const errors = []
  const title = (body.title ?? '').trim()
  if (!title) errors.push('Başlık boş bırakılamaz.')
  if (body.priority && !PRIORITIES.includes(body.priority)) errors.push('Geçersiz öncelik değeri.')
  if (body.due_date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.due_date)) {
      errors.push('Son tarih formatı geçersiz (YYYY-AA-GG olmalı).')
    } else if (!isUpdate && body.due_date < todayStr()) {
      errors.push('Son tarih geçmişte bir tarih olamaz.')
    }
  }
  return errors
}

// Listeleme: ?filter=all|completed|active
app.get('/api/tasks', async (req, res) => {
  try {
    let sql = 'SELECT * FROM tasks'
    const { filter } = req.query
    if (filter === 'completed') sql += ' WHERE completed = 1'
    else if (filter === 'active') sql += ' WHERE completed = 0'
    sql += ' ORDER BY completed ASC, due_date IS NULL, due_date ASC, FIELD(priority, "high", "medium", "low"), created_at DESC'
    const [rows] = await pool.query(sql)
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ errors: ['Veritabanı hatası: ' + err.message] })
  }
})

// Ekleme
app.post('/api/tasks', async (req, res) => {
  const errors = validate(req.body)
  if (errors.length) return res.status(400).json({ errors })
  try {
    const { title, description, due_date, priority } = req.body
    const [result] = await pool.query(
      'INSERT INTO tasks (title, description, due_date, priority) VALUES (?, ?, ?, ?)',
      [title.trim(), description?.trim() || null, due_date || null, priority || 'medium']
    )
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [result.insertId])
    res.status(201).json(rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ errors: ['Veritabanı hatası: ' + err.message] })
  }
})

// Güncelleme (başlık, açıklama, son tarih, öncelik)
app.put('/api/tasks/:id', async (req, res) => {
  const errors = validate(req.body, { isUpdate: true })
  if (errors.length) return res.status(400).json({ errors })
  try {
    const { title, description, due_date, priority } = req.body
    // Mevcut (gecikmiş) tarihi korumaya izin ver, ama yeni seçilen tarih geçmişte olamaz
    const [existing] = await pool.query('SELECT due_date FROM tasks WHERE id = ?', [req.params.id])
    if (existing.length === 0) return res.status(404).json({ errors: ['Görev bulunamadı.'] })
    if (due_date && due_date < todayStr() && due_date !== existing[0].due_date) {
      return res.status(400).json({ errors: ['Son tarih geçmişte bir tarih olamaz.'] })
    }
    const [result] = await pool.query(
      'UPDATE tasks SET title = ?, description = ?, due_date = ?, priority = ? WHERE id = ?',
      [title.trim(), description?.trim() || null, due_date || null, priority || 'medium', req.params.id]
    )
    if (result.affectedRows === 0) return res.status(404).json({ errors: ['Görev bulunamadı.'] })
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id])
    res.json(rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ errors: ['Veritabanı hatası: ' + err.message] })
  }
})

// Tamamlandı / geri al
app.patch('/api/tasks/:id/toggle', async (req, res) => {
  try {
    const [result] = await pool.query(
      'UPDATE tasks SET completed = NOT completed WHERE id = ?',
      [req.params.id]
    )
    if (result.affectedRows === 0) return res.status(404).json({ errors: ['Görev bulunamadı.'] })
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id])
    res.json(rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ errors: ['Veritabanı hatası: ' + err.message] })
  }
})

// Silme
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM tasks WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) return res.status(404).json({ errors: ['Görev bulunamadı.'] })
    res.status(204).end()
  } catch (err) {
    console.error(err)
    res.status(500).json({ errors: ['Veritabanı hatası: ' + err.message] })
  }
})

const PORT = 3001
app.listen(PORT, () => console.log(`API hazır: http://localhost:${PORT}`))
