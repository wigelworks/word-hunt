#!/bin/sh
# A private certificate authority for this home, so the iPad trusts this computer.
# It can only vouch for home-network addresses, never for sites on the internet.
# Run again if this computer's address changes; the iPad needs no new setup.
set -eu
cd "$(dirname "$0")/.."
dir=.cache/certs
mkdir -p "$dir"
chmod 700 "$dir"
umask 077
name=$(hostname)
address=$(hostname -I | cut -d' ' -f1)

if [ ! -f "$dir/ca.pem" ]; then
  # Our own config, so OpenSSL does not add a second copy of any extension.
  cat > "$dir/ca.cnf" <<END
[req]
distinguished_name=dn
prompt=no
x509_extensions=ext
[dn]
CN=Word hunt home
[ext]
basicConstraints=critical,CA:TRUE,pathlen:0
keyUsage=critical,keyCertSign,cRLSign
subjectKeyIdentifier=hash
nameConstraints=critical,permitted;DNS:localhost,permitted;DNS:local,permitted;IP:127.0.0.0/255.0.0.0,permitted;IP:10.0.0.0/255.0.0.0,permitted;IP:172.16.0.0/255.240.0.0,permitted;IP:192.168.0.0/255.255.0.0
END
  openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -config "$dir/ca.cnf" -keyout "$dir/ca.key" -out "$dir/ca.pem" 2>/dev/null
  rm "$dir/ca.cnf"
fi

openssl req -newkey rsa:2048 -nodes -subj "/CN=$name.local" -keyout "$dir/server.key" -out "$dir/server.csr" 2>/dev/null
cat > "$dir/server.ext" <<END
basicConstraints=CA:FALSE
keyUsage=critical,digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
subjectAltName=DNS:localhost,DNS:$name.local,IP:127.0.0.1,IP:$address
END
# Apple rejects server certificates valid for more than 825 days.
openssl x509 -req -in "$dir/server.csr" -CA "$dir/ca.pem" -CAkey "$dir/ca.key" -CAcreateserial -days 820 -extfile "$dir/server.ext" -out "$dir/server.pem" 2>/dev/null
rm "$dir/server.csr" "$dir/server.ext"
openssl verify -CAfile "$dir/ca.pem" "$dir/server.pem"
