// Postgres 17 embutido para desenvolver sem Docker: dados em .data/pg.
// Deixe rodando em um terminal; Ctrl+C desliga.
import { existsSync } from 'node:fs'
import EmbeddedPostgres from 'embedded-postgres'

if (existsSync('.env')) process.loadEnvFile('.env')
const url = new URL(process.env.DATABASE_URL ?? 'postgresql://loja:loja@localhost:54330/loja')
if (!['localhost', '127.0.0.1'].includes(url.hostname)) throw new Error('DATABASE_URL não aponta para esta máquina.')

const pg = new EmbeddedPostgres({
  databaseDir: '.data/pg',
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  port: Number(url.port || 5432),
  persistent: true,
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
  onLog: () => {},
  onError: e => /error|fatal/i.test(String(e)) && console.error(String(e).trim()),
})
if (!existsSync('.data/pg/PG_VERSION')) await pg.initialise()
await pg.start()
const db = url.pathname.slice(1)
const client = pg.getPgClient()
await client.connect()
const { rowCount } = await client.query('select 1 from pg_database where datname = $1', [db])
await client.end()
if (!rowCount) await pg.createDatabase(db)
console.log(`Postgres no ar em localhost:${url.port}, banco "${db}". Ctrl+C desliga.`)
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, async () => { await pg.stop(); process.exit(0) })
setInterval(() => {}, 1 << 30)
