#!/bin/bash
# Webseite bauen per Doppelklick (Mac)
cd "$(dirname "$0")"
python3 build.py --oeffnen
echo
read -n 1 -s -r -p "Fertig. Bitte die Meldungen oben lesen – eine Taste drücken zum Schließen."
echo
