#!/bin/sh
# Baut Werkbank-SharePoint.zip: Inhalt in die Bibliothek "SiteAssets" der Website hochladen.
cd "$(dirname "$0")/SiteAssets" && zip -qr ../Werkbank-SharePoint.zip werkbank klar kontext && echo "Werkbank-SharePoint.zip"
