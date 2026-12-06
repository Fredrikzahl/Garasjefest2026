#!/bin/bash
# Dobbeltklikk for å starte «Fra C:\> til AI» på denne Macen.
# Starter serveren, holder Macen våken og åpner presentasjonen i Chrome.
cd "$(dirname "$0")/presentasjon" || { echo "Fant ikke mappa «presentasjon» ved siden av denne fila."; read -r -p "Trykk Enter for å lukke …"; exit 1; }
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js mangler. Last ned LTS-versjonen fra https://nodejs.org, installer, og dobbeltklikk igjen."
  open "https://nodejs.org"; read -r -p "Trykk Enter for å lukke …"; exit 1
fi
PORT="${PORT:-8080}"
if lsof -ti tcp:"$PORT" >/dev/null 2>&1; then
  echo "Presentasjonen kjører allerede. Åpner den på nytt."
else
  PORT="$PORT" node server.js &
  SERVER=$!
  trap 'kill $SERVER 2>/dev/null' EXIT
  caffeinate -dims -w "$SERVER" &   # hindrer at skjermen slukkes og Macen sovner
  sleep 1.5
fi
URL="http://localhost:$PORT"
if [ -d "/Applications/Google Chrome.app" ]; then open -a "Google Chrome" "$URL"; else open "$URL"; fi
echo ""
echo "Presentasjonen kjører på $URL  (trykk F i nettleseren for fullskjerm)"
echo "La dette vinduet stå åpent. Lukk det eller trykk Ctrl+C for å stoppe."
wait
