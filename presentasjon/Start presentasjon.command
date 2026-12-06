#!/bin/bash
# Dobbeltklikk for å starte «Fra C:\> til AI» på denne Mac-en.
# Starter den lokale serveren og åpner presentasjonen i Chrome.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js mangler. Last det ned fra https://nodejs.org (LTS), installer, og dobbeltklikk igjen."
  open "https://nodejs.org"; read -r -p "Trykk Enter for å lukke …"; exit 1
fi
PORT="${PORT:-8080}"
if lsof -ti tcp:"$PORT" >/dev/null 2>&1; then
  echo "Noe kjører allerede på port $PORT. Åpner presentasjonen."
else
  PORT="$PORT" node server.js &
  SERVER=$!
  trap 'kill $SERVER 2>/dev/null' EXIT
  sleep 1.5
fi
URL="http://localhost:$PORT"
if [ -d "/Applications/Google Chrome.app" ]; then open -a "Google Chrome" "$URL"; else open "$URL"; fi
echo ""
echo "Presentasjonen kjører på $URL"
echo "Trykk F i nettleseren for fullskjerm. La dette vinduet stå åpent."
echo "Lukk vinduet eller trykk Ctrl+C for å stoppe."
wait
