import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import app from './app.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const PORT = Number(process.env.API_PORT || 3001)

app.listen(PORT, () => {
  console.log(`Urvashi API running on http://127.0.0.1:${PORT}`)
  console.log(`Supabase: ${process.env.SUPABASE_URL}`)
})
