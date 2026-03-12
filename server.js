const Fastify = require('fastify')
const Database = require('better-sqlite3')

const fastify = Fastify({ logger: true })

// SQLite database
const db = new Database('signals.db')

// create table if not exists
db.prepare(`
CREATE TABLE IF NOT EXISTS signals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    signal TEXT,
    symbol TEXT,
    price REAL,
    timestamp INTEGER,
    raw TEXT
)
`).run()

// webhook endpoint
fastify.post('/webhook', async (request, reply) => {

    const body = request.body

    console.log("Received Signal:")
    console.log(body)

    try {

        const signal = body.signal || "UNKNOWN"
        const symbol = body.symbol || "UNKNOWN"
        const price = body.price || 0
        const time = body.time || Date.now()

        db.prepare(`
        INSERT INTO signals (signal, symbol, price, timestamp, raw)
        VALUES (?, ?, ?, ?, ?)
        `).run(
            signal,
            symbol,
            price,
            time,
            JSON.stringify(body)
        )

    } catch (err) {
        console.error("DB Error:", err)
    }

    return { status: "ok" }
})

// start server
fastify.listen({ port: 3000, host: '0.0.0.0' })
.then(() => {
    console.log("Webhook server running on port 3000")
})
.catch(err => {
    console.error(err)
    process.exit(1)
})
