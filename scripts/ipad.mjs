// Serves the game to a tablet or phone, plus the certificate it has to install first.
import { spawn } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { hostname, networkInterfaces } from 'node:os'

const certificate = await readFile('.cache/certs/ca.pem')
// Plain HTTP, because the iPad does not trust this computer yet. It serves this one public file only.
createServer((_, response) => {
  response.writeHead(200, { 'Content-Type': 'application/x-x509-ca-cert', 'Content-Disposition': 'attachment; filename="word-hunt.cer"' })
  response.end(certificate)
}).listen(4174)

const address = Object.values(networkInterfaces()).flat().find((i) => i.family === 'IPv4' && !i.internal)?.address
console.log(`
On the tablet or phone, on the same Wi-Fi:
  1. Certificate, first time only:  http://${address}:4174
  2. The game:                      https://${address}:4173
                                    (iPad also: https://${hostname()}.local:4173)
Android: install the downloaded file under Settings → Security → Encryption & credentials
→ Install a certificate → CA certificate, then open the game in Chrome.
Press Ctrl+C when the device says "Ready offline".
`)
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '--port', '4173', '--strictPort'], { stdio: 'inherit' })
server.on('exit', (code) => process.exit(code ?? 0))
